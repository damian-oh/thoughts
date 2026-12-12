import assert from "node:assert/strict"
import { describe, test } from "node:test"
import type { FilePath, FullSlug } from "../../util/path"
import type { QuartzPluginData } from "../vfile"
import { generateEssayFeed } from "./essayRss"

const site = { baseUrl: "thoughts.example.org", pageTitle: "Thoughts" }

function essay(slug: string, created = "2026-12-01") {
  return {
    slug: slug as FullSlug,
    filePath: `content/${slug}.md` as FilePath,
    frontmatter: { title: slug, created },
    description: "A short excerpt.",
  } satisfies QuartzPluginData
}

function titles(xml: string) {
  return Array.from(xml.matchAll(/<item>\s*<title>(.*?)<\/title>/g), (match) => match[1])
}

describe("essay RSS", () => {
  test("includes only public source essays with valid creation dates", () => {
    const draft = essay("draft")
    const xml = generateEssayFeed(site, [
      essay("music/essay"),
      essay("index"),
      essay("music/index"),
      { ...essay("tags/music"), filePath: undefined, relativePath: "tags/music.md" as FilePath },
      { ...draft, frontmatter: { ...draft.frontmatter, draft: true } },
      { ...essay("unlisted"), unlisted: true },
      { ...essay("encrypted"), encrypted: true },
      { ...essay("undated"), frontmatter: { title: "undated" } },
      essay("invalid", "not a date"),
      essay("invalid-day", "2026-02-30"),
    ])
    assert.deepEqual(titles(xml), ["music/essay"])
  })

  test("takes the latest ten unique slugs and uses the full slug to break ties", () => {
    const pages = Array.from({ length: 11 }, (_, i) => essay(`note-${i}`, `2026-11-${10 + i}`))
    const newest = essay("a/new", "2026-11-20")
    newest.frontmatter.title = "Zebra"
    const xml = generateEssayFeed(site, [...pages, newest, newest])
    assert.deepEqual(titles(xml), [
      "Zebra",
      "note-10",
      "note-9",
      "note-8",
      "note-7",
      "note-6",
      "note-5",
      "note-4",
      "note-3",
      "note-2",
    ])
    assert.equal(xml, generateEssayFeed(site, [newest, ...pages.toReversed()]))
  })

  test("a new essay displaces the oldest one, and deleting it restores the feed", () => {
    const pages = Array.from({ length: 10 }, (_, i) => essay(`note-${i}`, `2026-11-${10 + i}`))
    const original = generateEssayFeed(site, pages)
    pages.push(essay("new"))
    const updated = titles(generateEssayFeed(site, pages))
    assert.deepEqual(updated, ["new", ...titles(original).slice(0, 9)])
    pages.pop()
    assert.equal(generateEssayFeed(site, pages), original)
  })

  test("keeps the authored UTC date and canonical GUID when an essay is edited", () => {
    const page = essay("music/café", "2024-02-29")
    const xml = generateEssayFeed(site, [page])
    const url = "https://thoughts.example.org/music/caf%C3%A9"
    assert.ok(xml.includes(`<link>${url}</link>`))
    assert.ok(xml.includes(`<guid>${url}</guid>`))
    assert.ok(xml.includes("<pubDate>Thu, 29 Feb 2024 00:00:00 GMT</pubDate>"))
    const edited = { ...page, frontmatter: { ...page.frontmatter, modified: "2026-12-11" } }
    assert.equal(generateEssayFeed(site, [edited]), xml)
  })

  test("escapes XML and preserves HTML entities in excerpts", () => {
    const page = essay("music/a&b")
    page.frontmatter.title = "A & B < C"
    page.description = "A &amp; B ]]> C"
    const xml = generateEssayFeed({ ...site, pageTitle: "Music & More" }, [page])
    assert.ok(xml.includes("<title>Music &amp; More</title>"))
    assert.ok(xml.includes("<title>A &amp; B &lt; C</title>"))
    assert.ok(xml.includes("<link>https://thoughts.example.org/music/a&amp;b</link>"))
    assert.ok(xml.includes("<description><![CDATA[A &amp; B ]]&gt; C]]></description>"))

    const description = "A & B < C"
    const authored = { ...page, description, frontmatter: { ...page.frontmatter, description } }
    assert.ok(generateEssayFeed(site, [authored]).includes("<![CDATA[A &amp; B &lt; C]]>"))
  })
})
