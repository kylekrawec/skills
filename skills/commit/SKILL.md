---
name: commit
description: >
  Writes git commit messages that strictly follow the Conventional Commits
  v1.0.0 specification — `type(scope)!: description`, with an optional body and
  git-trailer footers for breaking changes and issue references. Use when
  committing code, writing or editing commit messages, or when the user asks to
  commit changes.
---

# Commit — Conventional Commits v1.0.0

Strictly follows the [Conventional Commits v1.0.0
specification](https://www.conventionalcommits.org/en/v1.0.0/). No emoji, no
prefixes, no decorations the spec does not define.

## Message structure

```
<type>[optional scope][optional !]: <description>

[optional body]

[optional footer(s)]
```

```
feat(auth): add refresh token rotation

Access tokens now expire in 15 minutes. Rotating refresh tokens limits
the blast radius of a leaked token to a single request window.

Refs: PROJ-42
```

Rules, in spec order:

1. The header is mandatory: type, optional `(scope)`, optional `!`, then `: `
   (colon **and** space), then the description.
2. The body, if present, starts one blank line after the header, and is
   free-form across as many paragraphs as needed.
3. Footers, if present, start one blank line after the body.

## Types

`feat` and `fix` are the two the spec defines; the rest are conventional and
carry no semver meaning on their own. Use only these eleven — they are the set
`@commitlint/config-conventional` enforces, so the history stays machine-readable:

| Type       | Use for                                                     | semver |
| ---------- | ----------------------------------------------------------- | ------ |
| `feat`     | a new feature                                               | MINOR  |
| `fix`      | a bug fix                                                   | PATCH  |
| `docs`     | documentation only                                          | —      |
| `style`    | formatting/whitespace, no change in behavior                 | —      |
| `refactor` | neither fixes a bug nor adds a feature                      | —      |
| `perf`     | a performance improvement                                   | —      |
| `test`     | adding or correcting tests                                  | —      |
| `build`    | build system or external dependencies                       | —      |
| `ci`       | CI configuration files and scripts                          | —      |
| `chore`    | maintenance with no production-code change                  | —      |
| `revert`   | reverts a previous commit (see Reverts)                     | —      |

Any type combined with a breaking change is MAJOR.

If a change genuinely spans two types, that is the signal to split it into two
commits — not to invent a type.

## Scope

Optional. A noun naming the section of the codebase affected, in parentheses,
directly after the type: `fix(parser): …`. Use the name the reader of a
generated changelog would recognize — a package, module, or directory. Prefer
the scopes already present in `git log`. Omit the scope when a change is
cross-cutting; an omitted scope is correct, a vague one is not.

## Description

- Imperative, present tense: "add", not "added" or "adds".
- Lowercase first letter; keep proper nouns, acronyms, and identifiers as-is.
- No trailing period.
- Aim for a header under 72 characters; 100 is the hard limit.

## Body

Optional, and worth writing for anything non-trivial. Explain **why** — the
motivation, and how the new behavior differs from the old. The diff already
says what changed. Wrap at 100 characters.

## Footers

Each footer is a git trailer: a token, then either `: ` or ` #`, then a value.
The token uses `-` in place of spaces (`Reviewed-by`, `Refs`). Values may span
multiple lines; a footer ends where the next valid token begins.

```
Reviewed-by: Z
Refs: #133
```

### Issue and ticket references

Reference work in a footer, never in the header — the spec has no bracketed-suffix
form, and a ticket in the description pollutes the changelog.

- `Refs: PROJ-42` — related to.
- `Closes: PROJ-42` — resolved by this commit.
- `Refs: #133` or `Closes: #133` — bare GitHub issues.

Include a reference only when the user supplies one. Never ask for a ticket,
never block a commit on having one, and never invent one. If the user gives a
bare number ("commit the changes on 25"), pair it with the project prefix
already in use in the branch name or recent `git log`; if no prefix is known,
ask which project it belongs to rather than guessing.

## Breaking changes

Indicate a breaking change in the header, in a footer, or both.

`!` before the colon — the description then describes the break:

```
feat(api)!: require Node 18
```

`BREAKING CHANGE:` footer — uppercase, and the one token allowed to contain a
space. `BREAKING-CHANGE:` is synonymous:

```
feat(api): drop the legacy request builder

BREAKING CHANGE: `buildRequest()` is removed. Call `request()` with the
same options object instead.
```

Both together is the clearest form for anything users must migrate: `!` flags
it in the log, the footer explains the migration.

## Reverts

Use the `revert` type, with the reverted commit's header as the description and
the SHA in a footer:

```
revert: feat(auth): add refresh token rotation

Rotation broke SSO sessions on token refresh.

Refs: a1b2c3d
```

## Workflow

1. Inspect the changes: `git status`, `git diff`, `git diff --cached`.
2. If the staged changes mix distinct concerns, propose splitting them into
   separate commits before writing any message.
3. Choose the type, then a scope if one area is clearly affected.
4. Write the description — imperative, lowercase, no period.
5. Add a body explaining why, for anything non-trivial.
6. Add footers: breaking change first, then references.
7. Check the project for local conventions — `CLAUDE.md`, `AGENTS.md`,
   `.claude/CLAUDE.md`, `commitlint.config.*`, `CONTRIBUTING.md`. A configured
   type or scope list overrides the defaults here.
8. Show the full message and **get approval before committing**.

Never add `Co-authored-by` or generated-by trailers unless the user asks.

## More examples

```
docs: correct spelling of CHANGELOG
```

```
refactor(forms): extract validation into a shared util

Three form handlers carried near-identical validation. Consolidating
them makes the next rule change a one-line edit.
```

```
chore(deps)!: upgrade to eslint 9

BREAKING-CHANGE: the flat config format is now required. Rename
`.eslintrc.json` to `eslint.config.js` and export an array.

Closes: #482
```
