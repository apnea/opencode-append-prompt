import { mkdir, readFile, writeFile } from "node:fs/promises"
import { homedir } from "node:os"
import path from "node:path"

// Append-prompt plugin — appends a configurable string to the end of every
// user prompt before it is stored or sent to the model, via the session
// `prompt` hook. A `/append` command sets, clears or restores the text.
//
// State lives in memory and mirrors to STATE so the choice survives
// /restart. The file is deliberately outside the watched config/plugins
// trees: writes there would re-trigger plugin re-activation on every toggle.

const STATE_DIR = path.join(homedir(), ".local/state/opencode")
const STATE = path.join(STATE_DIR, "append-prompt.txt")
const DEFAULT = "\n\nAnswer terse and without colorful / jargon metaphors."

const state = { text: DEFAULT }

async function persist(): Promise<void> {
  try {
    await mkdir(STATE_DIR, { recursive: true })
    await writeFile(STATE, state.text)
  } catch {
    // Persistence is best-effort; the in-memory value keeps working.
  }
}

export default {
  id: "append-prompt",
  setup: async (ctx: any) => {
    try {
      const stored = await readFile(STATE, "utf8")
      // An empty stored file means explicitly off; only fall back to the
      // default when there is no state file at all.
      state.text = stored
    } catch {
      state.text = DEFAULT
    }

    await ctx.session.hook("prompt", (event: any) => {
      if (state.text) event.prompt.text += state.text
    })

    await ctx.command.transform((editor: any) => {
      editor.add({
        name: "append",
        description: "set or clear text appended to every prompt: on | off | <text>",
        execute: async (input: any) => {
          const arg = String(input?.prompt?.text ?? "").trim()
          if (arg === "off") state.text = ""
          else if (arg === "on") state.text = DEFAULT
          else if (arg) state.text = "\n\n" + arg
          await persist()
        },
      })
    })
  },
}
