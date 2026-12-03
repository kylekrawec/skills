#!/usr/bin/env node
/*
 * Copy a Markdown email to the macOS clipboard as Rich Text, so it pastes
 * into Outlook as plain paragraphs, bold, underlines and real lists that edit
 * like text typed there, with plain text alongside for apps that only take
 * text.
 *
 * Usage:
 *   node rich-copy.mjs <file.md> [--after-divider] [--size <pt>]
 *
 * --after-divider copies only what follows the file's last `---` line, so a
 * note can keep internal material (frontmatter, notes for yourself) above a
 * divider and the message below it.
 *
 * The text is Arial 12pt; --size sets another size in points.
 *
 * Needs macOS (textutil, osascript) and pandoc (`brew install pandoc`).
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const defaultSize = 12;

/*
 * The Markdown to copy: the whole file, or with --after-divider only what
 * follows its last `---` line (the frontmatter's own fences come earlier).
 */
export function messageOf(text, afterDivider) {
	if (!afterDivider) return text;
	const lines = text.split('\n');
	const last = lines.lastIndexOf('---');
	if (last === -1) throw new Error('no --- divider in the file');
	return lines.slice(last + 1).join('\n');
}

// Run pandoc on the Markdown and return its output in the given format.
function pandoc(markdown, to) {
	return execFileSync('pandoc', ['-f', 'markdown', '-t', to, '--wrap=none'], { input: markdown, encoding: 'utf8' });
}

// A heading: a paragraph that is only bold, or bold and underlined, text.
const heading = /^<p><strong>(?:<u>)?[^<]*(?:<\/u>)?<\/strong><\/p>$/;

// An empty paragraph, which pastes as an empty line the reader can delete like a typed one.
const emptyLine = '<p><br></p>';

// Pandoc's HTML split into its top-level blocks (paragraphs and lists), with nested lists kept inside their block.
function blocksOf(html) {
	const blocks = [];
	const tags = /<(\/?)(p|ul|ol|li|h[1-6]|blockquote|pre|div)\b[^>]*>/g;
	let depth = 0;
	let start = 0;
	for (const tag of html.matchAll(tags)) {
		if (!tag[1]) {
			if (depth === 0) start = tag.index;
			depth++;
		} else if (--depth === 0) {
			blocks.push(html.slice(start, tag.index + tag[0].length));
		}
	}
	return blocks;
}

/*
 * Spacing made of empty lines, not margins, so it edits in Outlook like
 * spacing typed there. Every block has no margin; one empty line separates
 * a heading from what it introduces and any two other blocks, and two empty
 * lines go above each heading to separate sections and above the sign-off
 * (the last paragraph). Paragraphs inside a numbered item collapse to single
 * line breaks, so they are joined with a blank line instead.
 */
export function spacing(html) {
	const blocks = blocksOf(html).map((block) => (block.startsWith('<ol') ? block.replace(/<\/p>\s*<p>/g, '<br><br>') : block));
	const gapAbove = (block, i) => (i === 0 ? 0 : heading.test(block) || i === blocks.length - 1 ? 2 : 1);
	return blocks.map((block, i) => emptyLine.repeat(gapAbove(block, i)) + block).join('');
}

/*
 * The email as Rich Text, through macOS's own converter (textutil), from
 * plain HTML with one stylesheet. The size is given in CSS points, which
 * textutil writes a third larger in the RTF; Outlook reads RTF sizes a third
 * smaller, so the two cancel and 12pt pastes as 12 (px would paste small).
 */
export function rtfOf(html, size) {
	const pt = size || defaultSize;
	// Each list item gets two thirds of a line below it, like Outlook's "Add Space After Paragraph", so bullets don't run together.
	const css = `body { font-family: Arial; font-size: ${pt}pt; } p, ul, ol { margin: 0; } li { margin: 0 0 ${(pt * 2) / 3}pt 0; } ul { list-style-type: disc; }`;
	const page = `<html><head><meta charset="utf-8"><style>${css}</style></head><body>${spacing(html)}</body></html>`;
	// Send the page as UTF-8 bytes: an `encoding` option would also re-encode the input and drop curly quotes.
	const rtf = execFileSync('textutil', ['-stdin', '-format', 'html', '-convert', 'rtf', '-stdout'], { input: Buffer.from(page, 'utf8') }).toString('latin1');
	// textutil ends the last paragraph with a break, which pastes as an empty line before the signature.
	return Buffer.from(rtf.replace(/\\\n\}\s*$/, '}'), 'latin1');
}

/*
 * The Rich Text as HTML, the way macOS converts it for apps that edit HTML
 * (Outlook among them), with list margins set to zero. macOS leaves a list's
 * margin out, so the editor falls back to the browser's gap of about a line
 * above and below every list, on top of the draft's own empty lines.
 */
export function htmlOf(rtf) {
	const html = execFileSync('textutil', ['-stdin', '-format', 'rtf', '-convert', 'html', '-stdout'], { input: rtf }).toString('utf8');
	return html.replace(/([uo]l\.[uo]l\d+ \{)/g, '$1margin: 0.0px 0.0px 0.0px 0.0px; ');
}

/*
 * Put the Rich Text, its HTML and the plain text on the clipboard together,
 * through AppKit, so each app takes the richest form it understands.
 */
function copy(rtf, text) {
	const dir = mkdtempSync(join(tmpdir(), 'rich-copy-'));
	try {
		writeFileSync(join(dir, 'a.rtf'), rtf);
		writeFileSync(join(dir, 'a.html'), htmlOf(rtf));
		writeFileSync(join(dir, 'a.txt'), text);
		const script = `
ObjC.import('AppKit');
function run(argv) {
	const pb = $.NSPasteboard.generalPasteboard;
	pb.clearContents;
	pb.setDataForType($.NSData.dataWithContentsOfFile(argv[0]), $.NSPasteboardTypeRTF);
	pb.setDataForType($.NSData.dataWithContentsOfFile(argv[1]), $.NSPasteboardTypeHTML);
	pb.setStringForType($.NSString.stringWithContentsOfFileEncodingError(argv[2], $.NSUTF8StringEncoding, null), $.NSPasteboardTypeString);
}`;
		execFileSync('osascript', ['-l', 'JavaScript', '-e', script, join(dir, 'a.rtf'), join(dir, 'a.html'), join(dir, 'a.txt')]);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

function main() {
	const args = process.argv.slice(2);
	const file = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--size');
	if (!file) throw new Error('usage: node rich-copy.mjs <file.md> [--after-divider] [--size <pt>]');
	const sizeAt = args.indexOf('--size');
	const size = sizeAt === -1 ? '' : args[sizeAt + 1];
	if (sizeAt !== -1 && !/^\d+(\.\d+)?$/.test(size ?? '')) throw new Error('--size takes a number of points, e.g. --size 12');
	const markdown = messageOf(readFileSync(file, 'utf8'), args.includes('--after-divider'));
	copy(rtfOf(pandoc(markdown, 'html'), size), pandoc(markdown, 'plain'));
	console.log('Copied as Rich Text (with HTML and plain text) to the clipboard.');
}

try {
	main();
} catch (error) {
	console.error(error.message);
	process.exit(1);
}
