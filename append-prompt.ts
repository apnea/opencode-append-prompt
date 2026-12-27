import { mkdir, readFile, writeFile } from "node:fs/promises"
import { homedir } from "node:os"
import path from "node:path"

// Append-prompt plugin — appends a configurable string to the end of every
// user prompt before it is stored or sent to the model, via the session
// `prompt` hook. A `/append` command sets, clears or restores the text.
//
// State lives in memory and mirrors to a per-project file under STATE_DIR,
// so the choice survives /restart and stays scoped to one repo. The file
// sits outside the watched config/plugins trees on purpose: writes there
// would re-trigger plugin re-activation on every toggle. Projects start
// off; `/append on` restores DEFAULT.

const STATE_DIR = path.join(homedir(), ".local/state/opencode/append-prompt")
const DEFAULT = "\n\nTerse, plain, literal answers."

const state = { text: "", file: "" }

// One state file per project, named after the project path.
function stateFile(project: string): string {
  const safe = project.replace(/[^a-zA-Z0-9._-]/g, "_")
  return path.join(STATE_DIR, `${safe}.txt`)
}

async function persist(): Promise<void> {
  try {
    await mkdir(STATE_DIR, { recursive: true })
    await writeFile(state.file, state.text)
  } catch {
    // Persistence is best-effort; the in-memory value keeps working.
  }
}

export default {
  id: "append-prompt",
  setup: async (ctx: any) => {
    const project =
      ctx.location?.project?.canonical ?? ctx.location?.directory ?? process.cwd()
    state.file = stateFile(project)

    try {
      state.text = await readFile(state.file, "utf8")
    } catch {
      state.text = ""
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
