# append-prompt

An [OpenCode](https://opencode.ai) plugin that appends a string to the end of every
prompt you submit, before it is stored or sent to the model. A `/append` slash
command sets, clears, or restores the text without leaving the session.

Works with the OpenCode v2 Promise plugin API (`session.prompt` hook plus a
command registered via `ctx.command.transform`). Tested on OpenCode v2.4.x.

## Install

Copy the plugin into your user plugins directory so it loads for every project:

```sh
mkdir -p ~/.config/opencode/plugins
curl -o ~/.config/opencode/plugins/append-prompt.ts \
  https://raw.githubusercontent.com/apnea/opencode-append-prompt/main/append-prompt.ts
```

OpenCode watches that directory and hot-loads the file. If `/append` does not
appear immediately, run `/reload`.

## Usage

| Command | Effect |
| --- | --- |
| `/append <text>` | Appends `<text>` to every prompt |
| `/append on` | Restores the built-in default text |
| `/append off` | Disables appending |

The built-in default is:

```text
Answer terse and without colorful / jargon metaphors.
```

Edit the `DEFAULT` constant in `append-prompt.ts` to change it.

## Notes

- The hook runs for every prompt through the server, including subagent and
  SDK/automation prompts — not only the TUI. Filter inside the hook if you
  need narrower scope.
- The command consumes the line you type after `/append`; nothing is sent to
  the model.
- Current text lives in memory and mirrors to
  `~/.local/state/opencode/append-prompt.txt`, so your choice survives
  `/restart`. An empty file means explicitly off.
- The state file is kept outside the watched config and plugins trees on
  purpose: writes there would re-trigger plugin re-activation on every toggle.
- Cost: the string is roughly 10 tokens per prompt. History is resent every
  turn, so a session reaching N prompts carries about N×10 extra tokens of
  context.

## License

MIT
