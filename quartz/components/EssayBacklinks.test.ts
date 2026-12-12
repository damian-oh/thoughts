import assert from "node:assert/strict"
import { describe, test } from "node:test"
import type { QuartzPluginData } from "../plugins/vfile"
import type { FilePath, FullSlug } from "../util/path"
import EssayBacklinks from "./EssayBacklinks"
import type { QuartzComponent, QuartzComponentProps } from "./types"

function page(slug: string): QuartzPluginData {
  return { slug: slug as FullSlug, filePath: `content/${slug}.md` as FilePath }
}

describe("EssayBacklinks", () => {
  const excluded: QuartzPluginData[] = [
    page("index"),
    page("music/index"),
    { slug: "tags/jazz" as FullSlug, relativePath: "tags/jazz.md" as FilePath },
    { ...page("unlisted"), unlisted: true },
    { ...page("encrypted"), encrypted: true },
    { ...page("draft"), frontmatter: { title: "Draft", draft: true } },
    { ...page("quoted"), frontmatter: { title: "Quoted", draft: "true" } },
  ]

  test("delegates with only other public essays and preserves props and resources", () => {
    const Backlinks: QuartzComponent = () => null
    Backlinks.displayName = "Backlinks"
    Backlinks.css = "styles"
    Backlinks.beforeDOMLoaded = "before"
    Backlinks.afterDOMLoaded = "after"
    const Wrapped = EssayBacklinks(Backlinks)
    const fileData = page("music/current")
    const other = page("sports/other")
    const allFiles = [other, ...excluded, { ...fileData }]
    const props = { fileData, allFiles, displayClass: "desktop-only" } as QuartzComponentProps

    const result = Wrapped(props)
    assert.equal(result.type, Backlinks)
    assert.deepEqual(result.props, { ...props, allFiles: [other] })
    assert.equal(props.allFiles, allFiles)
    assert.equal(Wrapped.displayName, Backlinks.displayName)
    assert.equal(Wrapped.css, Backlinks.css)
    assert.equal(Wrapped.beforeDOMLoaded, Backlinks.beforeDOMLoaded)
    assert.equal(Wrapped.afterDOMLoaded, Backlinks.afterDOMLoaded)
  })

  test("hides backlinks on non-essay and non-public pages", () => {
    const Wrapped = EssayBacklinks(() => null)
    for (const fileData of excluded) {
      const props = { fileData, allFiles: [page("music/essay")] } as QuartzComponentProps
      assert.equal(Wrapped(props), null)
    }
  })
})
