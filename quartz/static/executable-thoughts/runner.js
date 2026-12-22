export function mount(panel) {
  panel.innerHTML = `
    <div class="runner-controls">
      <button type="button">Run</button>
      <button type="button" disabled>Stop</button>
      <button type="button" disabled>Clear</button>
      <span role="status">Ready</span>
    </div>
    <pre tabindex="0" aria-label="Program output"></pre>`
  const [run, stop, clear] = panel.querySelectorAll("button")
  const status = panel.querySelector("[role=status]")
  const output = panel.querySelector("pre")
  let worker
  let timer

  function append(text) {
    const follow = output.scrollHeight - output.clientHeight - output.scrollTop < 16
    output.append(text + "\n")
    if (follow) output.scrollTop = output.scrollHeight
    clear.disabled = false
  }

  function finish(state, message) {
    clearTimeout(timer)
    worker?.terminate()
    worker = undefined
    run.disabled = false
    run.textContent = "Run Again"
    stop.disabled = true
    status.textContent = state
    if (message) append(message)
  }

  function clearOutput() {
    output.replaceChildren()
    output.scrollLeft = 0
    clear.disabled = true
  }
  clear.onclick = clearOutput
  stop.onclick = () => finish("Stopped")
  run.onclick = () => {
    if (worker) return
    clearOutput()
    run.disabled = true
    stop.disabled = false
    status.textContent = "Loading..."
    try {
      const current = new Worker(new URL("./worker.mjs", import.meta.url), { type: "module" })
      worker = current
      timer = setTimeout(() => finish("Error", "Loading timed out. Please try again."), 90000)
      current.onmessage = ({ data }) => {
        if (current !== worker) return
        switch (data.type) {
          case "ready":
            clearTimeout(timer)
            status.textContent = "Running"
            break
          case "stdout":
          case "stderr":
            append(data.text)
            break
          case "completed":
            finish("Completed")
            break
          case "error":
            finish("Error", data.text)
            break
        }
      }
      current.onerror = () => {
        if (current === worker) finish("Error", "Could not start Python. Please try again.")
      }
      current.postMessage({ type: "run", id: panel.dataset.script })
    } catch {
      finish("Error", "Could not start a Web Worker. Try a different browser.")
    }
  }

  return () => {
    finish("Stopped")
    panel.replaceChildren()
  }
}
