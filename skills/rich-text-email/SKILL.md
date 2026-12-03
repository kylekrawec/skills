---
name: rich-text-email
description: Draft an email or message as Markdown and copy it to the clipboard as Rich Text that pastes cleanly into Outlook. Use when the user asks to write, edit, clean up or copy an email or message, or to put part of one on their clipboard.
---

# Rich text email

The **draft** lives in one Markdown file, and the clipboard is only ever a copy of it. The user edits in Outlook and pastes their version back; the file follows their wording.

## Steps

1. **Keep the draft in a file.** Use the note the user is working in, or a new `.md` file in a durable place (their notes, or the project folder they name). Anything not for the reader (sources, decisions, reminders) goes above a line holding only `---`; the message goes below it. Done when the whole message is in the file and nothing for the reader sits above the divider.
2. **Write it** by the rules under *Writing* and *Layout*.
3. **Copy it** with the bundled script, which puts Rich Text (Arial 12) and plain text on the clipboard:

   ```sh
   node <this skill's folder>/rich-copy.mjs <draft.md> --after-divider
   ```

   To copy one section, sentence or bullet, write just that excerpt to a scratch `.md` file and run the script on it without `--after-divider`. A numbered item keeps its number (`4. **Title**` copies as item 4). When the user asks for plain text only, `pbcopy` the plain wording instead. Done when the script prints that it copied.
4. **Sync every pasted version.** When the user pastes their edited email back, rewrite the draft to match it word for word before changing anything else, and never revert their edits. Suggest changes as before and after, apply only what they approve, then copy again.

## Writing

- **First person,** in the user's voice ("I need access…", not "we").
- **Contractions** wherever they read naturally (I've, there's, it's, I'd). Leave clause-final ones ("as they are today") and ones that read oddly ("you've Zoho One") uncontracted.
- **Hedge what isn't confirmed** ("may be able to", "I haven't confirmed this yet, so I'm testing it"). Say what's known as fact and nothing more.
- **Preferences, not decisions,** for anything that's the reader's call: "I'd prefer X, because Y. Let me know if you'd still prefer Z."
- **Ask about their plans instead of predicting them.** When the reader owns a system you don't know, ask how it works or what they intend.
- **Invite correction** when restating what you've understood: "Please correct me where I've got it wrong."
- **Plain words for a non-technical reader.** Translate jargon ("cleaner architecture" becomes "a simpler setup").
- **Proofread for:**
  - a word repeated within a sentence;
  - overstatement ("I can't build anything" when only part is blocked);
  - scare quotes that read as sarcasm;
  - "you" shifting between audiences;
  - subject-verb agreement ("there are a lot of unknowns").

## Layout

Outlook rewrites pasted lists, so the Markdown has to stay within what survives a paste.

- **Section headings** are a paragraph of only bold text: `**Zoho access**`. Underline one (`**[Zoho access]{.underline}**`) only when the user asks for it. The script spaces the email with empty lines, not margins: one between a heading and what follows it and between any two paragraphs or lists, and two above each heading to separate sections.
- **Bullets** with a bold lead-in: `- **Quote requests:** emailed to the dealer…`. Items without a full stop at the end are fine when they're fragments. The script adds two thirds of a line below each bullet, like Outlook's "Add Space After Paragraph".
- **Prefer unnumbered headings.** If sections must be numbered, each numbered item holds its heading, its paragraphs, then **at most one bullet list, last**. Indent its content four spaces. Outlook merges every list inside an item into one and pulls any text after a list above it, so split a section that needs two lists into two items.
- **End on the sign-off** ("Thanks,"). The script puts two empty lines above it and no space below it. A blank line between the sign-off and the signature is Outlook's own, not the draft's.
- Straight apostrophes in the Markdown become curly ones in the copy.
