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

/*
 * Spacing textutil would otherwise lose. A heading (a paragraph that is only
 * bold, or bold and underlined, text) sits half a line above the paragraph
 * it introduces, with one blank line above it to separate sections (a
 * leading <br>: textutil ignores CSS margin-top). Paragraphs inside a
 * numbered item collapse to single line breaks, so they are joined with a
 * blank line. The last paragraph (the sign-off) gets no space below it, so
 * the signature follows straight on.
 */
export function spacing(html, pt) {
	let out = html.replace(/<p>(<strong>(?:<u>)?[^<]*(?:<\/u>)?<\/strong>)<\/p>\s*<p>/g, `<p style="margin-bottom: ${pt / 2}pt"><br>$1</p><p>`);
	out = out.replace(/<ol[^>]*>[\s\S]*<\/ol>/g, (list) => list.replace(/<\/p>\s*<p>/g, '<br><br>'));
	/*
	 * The gap after a list goes on what follows it, as a leading blank line,
	 * not on the last bullet: Outlook copies a bullet's spacing to every new
	 * bullet typed after it. A heading already starts with one.
	 */
	out = out.replace(/(<\/ul>\s*)<p>/g, '$1<p><br>');
	const last = out.lastIndexOf('<p>');
	if (last !== -1) out = `${out.slice(0, last)}<p style="margin-bottom: 0">${out.slice(last + 3)}`;
	return out;
}

/*
 * The email as Rich Text, through macOS's own converter (textutil), from
 * plain HTML with one stylesheet. The size is given in CSS points, which
 * textutil writes a third larger in the RTF; Outlook reads RTF sizes a third
 * smaller, so the two cancel and 12pt pastes as 12 (px would paste small).
 */
export function rtfOf(html, size) {
	const pt = size || defaultSize;
	const css = `body { font-family: Arial; font-size: ${pt}pt; } p { margin: 0 0 ${pt}pt 0; } ul { list-style-type: disc; }`;
	const page = `<html><head><meta charset="utf-8"><style>${css}</style></head><body>${spacing(html, pt)}</body></html>`;
	// Send the page as UTF-8 bytes: an `encoding` option would also re-encode the input and drop curly quotes.
	const rtf = execFileSync('textutil', ['-stdin', '-format', 'html', '-convert', 'rtf', '-stdout'], { input: Buffer.from(page, 'utf8') }).toString('latin1');
	// textutil ends the last paragraph with a break, which pastes as an empty line before the signature.
	return Buffer.from(rtf.replace(/\\\n\}\s*$/, '}'), 'latin1');
}

/*
 * Put the Rich Text and the plain text on the clipboard together, through
 * AppKit, so each app takes the richest form it understands.
 */
function copy(rtf, text) {
	const dir = mkdtempSync(join(tmpdir(), 'rich-copy-'));
	try {
		writeFileSync(join(dir, 'a.rtf'), rtf);
		writeFileSync(join(dir, 'a.txt'), text);
		const script = `
ObjC.import('AppKit');
function run(argv) {
	const pb = $.NSPasteboard.generalPasteboard;
	pb.clearContents;
	pb.setDataForType($.NSData.dataWithContentsOfFile(argv[0]), $.NSPasteboardTypeRTF);
	pb.setStringForType($.NSString.stringWithContentsOfFileEncodingError(argv[1], $.NSUTF8StringEncoding, null), $.NSPasteboardTypeString);
}`;
		execFileSync('osascript', ['-l', 'JavaScript', '-e', script, join(dir, 'a.rtf'), join(dir, 'a.txt')]);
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
	console.log('Copied as Rich Text (and plain text) to the clipboard.');
}

try {
	main();
} catch (error) {
	console.error(error.message);
	process.exit(1);
}
