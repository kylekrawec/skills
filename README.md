# Skills

[![skills.sh](https://skills.sh/b/kylekrawec/skills)](https://skills.sh/kylekrawec/skills)

A small collection of agent skills I use with Claude Code. They're meant to be
read, adapted, and made your own — each is a single self-contained folder under
[`skills/`](./skills).

## Quickstart

Install with the [skills.sh](https://skills.sh) installer:

```bash
npx skills@latest add kylekrawec/skills
```

Pick the skills you want and which agents to install them on. That's it — they're
ready to use.

> [!NOTE]
> `npx skills` copies the whole skill folder into your agent's skills directory
> and re-copies it on every update. Per-user data (e.g. `teach`'s learning
> workspaces) lives outside the skill folder so it survives updates.

## Reference

- **[alembic](./skills/alembic/SKILL.md)** — Develop with one persistent
  implementing agent that retains context, runs verification tools directly,
  and corrects its own work. Established project checks and acceptance criteria
  remain required. Independent review is selective: required for specified
  consequential changes, requested when another perspective would help, and
  occasionally sampled to check the implementer's confidence. The optional
  [reviewer guidance](./skills/alembic/REVIEWER.md) emphasizes requirements,
  evidence, and focused follow-up. Mutation testing and complexity metrics
  support judgment without becoming universal score targets.

  *Why "alembic"?* An alembic is a still. The metaphor is refinement through
  evidence and correction, with verified work as the distillate. Its physical
  parts do not dictate agent roles or require an assembly line of handoffs.
- **[commit](./skills/commit/SKILL.md)** — Write git commit messages that
  strictly follow [Conventional Commits
  v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/): `type(scope)!:
  description`, an optional body explaining why, and git-trailer footers for
  breaking changes and issue references. Use when committing or writing commit
  messages.
- **[simple](./skills/simple/SKILL.md)** — Brief response mode. Answers get
  straight to the point in plain, grammatical English — no fluff, no narration,
  no hedging. Trigger with "simple", "be brief", or `/simple`.
- **[omarchy](./skills/omarchy/SKILL.md)** — Customize an
  [Omarchy](https://omarchy.org/) Linux desktop: Hyprland, Waybar, Walker,
  terminals, themes, keybindings, monitors, and other `~/.config` tweaks.
- **[teach](./skills/teach/SKILL.md)** — Teach you a new skill or concept over
  multiple sessions, using a persistent per-topic workspace to track progress.
  Run with `/teach <topic>`.
