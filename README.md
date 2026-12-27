# append-prompt

An [OpenCode](https://opencode.ai) plugin that appends a string to the end of every
prompt you submit, before it is stored or sent to the model. A `/append` slash
command sets, clears, or restores the text without leaving the session.

Works with the OpenCode v2 Promise plugin API (`session.prompt` hook plus a
command registered via `ctx.command.transform`). Tested on OpenCode v2.4.x.

## Why

Per-prompt instructions steer answer style more reliably than settings the
model must recall from a system prompt many turns back, and retyping one on
every prompt is tedious. This plugin appends the instruction for you. The
default is a style nudge ("Terse, plain, literal answers."); almost any text
works via `/append`.

## Install

User-level, loads in every project:

```sh
mkdir -p ~/.config/opencode/plugins
curl -o ~/.config/opencode/plugins/append-prompt.ts \
  https://raw.githubusercontent.com/apnea/opencode-append-prompt/main/append-prompt.ts
```

Per-repo, loads only in that repo:

```sh
mkdir -p .opencode/plugins
curl -o .opencode/plugins/append-prompt.ts \
  https://raw.githubusercontent.com/apnea/opencode-append-prompt/main/append-prompt.ts
```

OpenCode watches both directories and hot-loads the file. If `/append` does
not appear immediately, run `/reload`. Install it in one place only: two
loaded copies each append their text.

Your `/append` choice mirrors to `~/.local/state/opencode/append-prompt.txt`
on first use and survives `/restart`. Startup precedence:

- Stored file wins over the built-in default.
- Empty file: off.
- No file: default applies.

The file sits outside the watched config and plugins trees, since writes
there would re-trigger plugin loading on every toggle.

## Usage

| Command | Effect |
| --- | --- |
| `/append <text>` | Appends `<text>` to every prompt |
| `/append on` | Restores the built-in default text |
| `/append off` | Disables appending (empties the state file) |

The built-in default is:

```text
Terse, plain, literal answers.
```

Edit the `DEFAULT` constant in `append-prompt.ts` to change it.

## Notes

- The hook runs for every prompt through the server, including subagent and
  SDK/automation prompts — not only the TUI. Filter inside the hook if you
  need narrower scope.
- The command consumes the line you type after `/append`; nothing is sent to
  the model.
- Cost: the default string is roughly 5 tokens per prompt. History is resent
  every turn, so a session reaching N prompts carries about N×5 extra tokens
  of context.

## License

MIT
