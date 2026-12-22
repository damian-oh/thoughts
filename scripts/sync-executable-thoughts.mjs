// Run from thoughts with the six original repositories checked out beside it.
import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../", import.meta.url))
const assets = resolve(root, "quartz/static/executable-thoughts")
const manifest = {}
for (const id of [
  "consciousness-oscillation",
  "existential-paralysis",
  "final-recursion",
  "null-subject",
  "transparent-observer",
  "ugly-clearness",
]) {
  const cwd = resolve(root, "..", id)
  const git = (...args) => execFileSync("git", args, { cwd })
  const commit = git("rev-parse", "HEAD").toString().trim()
  const filename = id.replaceAll("-", "_") + ".py"
  const repository = "https://github.com/damian-oh/" + id
  const path = "scripts/" + id + "/"
  const target = resolve(assets, path)
  mkdirSync(target, { recursive: true })
  writeFileSync(resolve(target, filename), git("show", commit + ":src/" + filename))
  writeFileSync(resolve(target, "LICENSE"), git("show", commit + ":LICENSE"))
  manifest[id] = { source: path + filename, repository, commit }
  const page = resolve(root, "content/executable-thoughts", id + ".md")
  const text = readFileSync(page, "utf8")
  const link = "[View source on GitHub](" + repository + ")"
  if (!text.includes(link)) {
    const updated = text.replace(/\[View source on GitHub\]\([^)]+\)/, link)
    if (updated === text) throw new Error("Missing source link in " + page)
    writeFileSync(page, updated)
  }
}
writeFileSync(resolve(assets, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n")
