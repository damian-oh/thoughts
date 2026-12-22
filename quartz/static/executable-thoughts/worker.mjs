const runtime = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/"

async function fetchText(path) {
  const response = await fetch(new URL(path, import.meta.url))
  if (!response.ok) throw new Error("Unable to load " + path)
  return response.text()
}

async function loadSource(id) {
  const scripts = JSON.parse(await fetchText("manifest.json"))
  if (!Object.hasOwn(scripts, id)) throw new Error("Unknown program")
  return fetchText(scripts[id].source)
}

self.onmessage = async ({ data }) => {
  if (data.type !== "run") return
  let ready = false
  try {
    const [{ loadPyodide }, source] = await Promise.all([
      import(runtime + "pyodide.mjs"),
      loadSource(data.id),
    ])
    const py = await loadPyodide({ indexURL: runtime })
    py.setStdout({ batched: (text) => postMessage({ type: "stdout", text }) })
    py.setStderr({ batched: (text) => postMessage({ type: "stderr", text }) })
    const filename = data.id.replaceAll("-", "_") + ".py"
    py.FS.writeFile(filename, source)
    py.globals.set("filename", filename)
    ready = true
    postMessage({ type: "ready" })
    // Run as a script, including programs that finish with SystemExit(0).
    py.runPython(`
import runpy
try:
    runpy.run_path(filename, run_name="__main__")
except SystemExit as exit_status:
    if exit_status.code not in (None, 0):
        raise RuntimeError(f"Exit status: {exit_status.code}") from None
`)
    postMessage({ type: "completed" })
  } catch (error) {
    postMessage({
      type: "error",
      text: ready
        ? String(error)
        : "Could not load Python or the program. Check your connection and try again.",
    })
  }
}
