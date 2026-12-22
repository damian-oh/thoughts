import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { mount } from "../quartz/static/executable-thoughts/runner.js"

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8")
const assets = "quartz/static/executable-thoughts/"
const pages = "content/executable-thoughts/"

test("each published program has a page, pinned source and license", () => {
  const programs = JSON.parse(read(assets + "manifest.json"))
  assert.equal(Object.keys(programs).length, 6)
  for (const [id, { source, repository, commit }] of Object.entries(programs)) {
    const page = read(pages + id + ".md")
    const title = page.match(/^title: (.+)$/m)[1]
    assert.ok(read(pages + "index.md").includes("[[" + title + "]]"))
    assert.ok(page.includes('data-script="' + id + '"'))
    assert.match(commit, /^[a-f0-9]{40}$/)
    assert.ok(page.includes("[View source on GitHub](" + repository + ")"))
    assert.match(read(assets + source), /__main__/)
    assert.match(read(assets + "scripts/" + id + "/LICENSE"), /MIT License/)
  }
})

test("run, stop, clear, retry and navigation isolate each worker", (t) => {
  const workers = []
  class FakeWorker {
    constructor() {
      workers.push(this)
    }
    postMessage(data) {
      assert.deepEqual(data, { type: "run", id: "ugly-clearness" })
    }
    send(type, text) {
      this.onmessage({ data: { type, text } })
    }
    terminate() {
      this.terminated = true
    }
  }
  const previous = globalThis.Worker
  globalThis.Worker = FakeWorker
  t.after(() => {
    if (previous === undefined) delete globalThis.Worker
    else globalThis.Worker = previous
  })
  const status = {}
  const output = {
    text: "",
    append(value) {
      this.text += value
    },
    replaceChildren() {
      this.text = ""
    },
  }
  const [run, stop, clear] = [{}, {}, {}]
  const cleanup = mount({
    dataset: { script: "ugly-clearness" },
    querySelectorAll: () => [run, stop, clear],
    querySelector: (selector) => (selector === "pre" ? output : status),
    replaceChildren() {},
  })
  t.after(cleanup)
  assert.equal(workers.length, 0)
  run.onclick()
  stop.onclick()
  assert.ok(workers[0].terminated)
  run.onclick()
  workers[0].send("completed")
  assert.equal(status.textContent, "Loading...")
  workers[1].send("ready")
  workers[1].send("stdout", "   <text>")
  stop.onclick()
  assert.equal(status.textContent, "Stopped")
  assert.equal(output.text, "   <text>\n")
  clear.onclick()
  assert.equal(output.text, "")
  run.onclick()
  workers[2].send("error", "Offline")
  assert.equal(status.textContent, "Error")
  assert.equal(run.disabled, false)
  run.onclick()
  assert.equal(output.text, "")
  workers[3].send("completed")
  assert.equal(status.textContent, "Completed")
  run.onclick()
  cleanup()
  assert.ok(workers.every((worker) => worker.terminated))
})
