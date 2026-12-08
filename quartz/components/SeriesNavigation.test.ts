import test, { describe } from "node:test"
import assert from "node:assert"
import { resolveSeriesNeighbors } from "./seriesOrder"
import type { QuartzPluginData } from "../plugins/vfile"
import type { FullSlug, SimpleSlug } from "../util/path"

function makePage(
  slug: string,
  title: string,
  links: string[] = [],
  aliases: string[] = [],
): QuartzPluginData {
  return {
    slug: slug as FullSlug,
    frontmatter: { title, tags: [] },
    links: links as SimpleSlug[],
    aliases: aliases as FullSlug[],
  } as unknown as QuartzPluginData
}

describe("resolveSeriesNeighbors", () => {
  const indexPage = makePage("harmony-and-explanation/index", "Harmony and Explanation", [
    "harmony-and-explanation/the-question-before-the-scale",
    "harmony-and-explanation/what-does-suitable-mean",
    "harmony-and-explanation/two-paths-of-inquiry",
  ])
  const first = makePage(
    "harmony-and-explanation/the-question-before-the-scale",
    "The Question Before the Scale",
  )
  const second = makePage(
    "harmony-and-explanation/what-does-suitable-mean",
    "What Does Suitable Mean?",
  )
  const third = makePage("harmony-and-explanation/two-paths-of-inquiry", "Two Paths of Inquiry")
  const nonSeries = makePage("music/the-second-jam", "The Second Jam")
  const allFiles = [indexPage, third, first, second, nonSeries]

  test("returns only next on the first entry in index order", () => {
    const res = resolveSeriesNeighbors(first.slug, allFiles)
    assert.ok(res)
    assert.strictEqual(res.prev, undefined)
    assert.strictEqual(res.next?.slug, second.slug)
  })

  test("returns both prev and next on middle entries", () => {
    const res = resolveSeriesNeighbors(second.slug, allFiles)
    assert.ok(res)
    assert.strictEqual(res.prev?.slug, first.slug)
    assert.strictEqual(res.next?.slug, third.slug)
  })

  test("returns only prev on the final entry", () => {
    const res = resolveSeriesNeighbors(third.slug, allFiles)
    assert.ok(res)
    assert.strictEqual(res.prev?.slug, second.slug)
    assert.strictEqual(res.next, undefined)
  })

  test("returns null on series index pages or non-series folders", () => {
    assert.strictEqual(resolveSeriesNeighbors(indexPage.slug, allFiles), null)
    assert.strictEqual(resolveSeriesNeighbors(nonSeries.slug, allFiles), null)
  })

  test("resolves neighbors when index links use shortest alias slugs", () => {
    const aliasIndex = makePage("harmony-and-explanation/index", "Harmony and Explanation", [
      "the-question-before-the-scale",
      "what-does-suitable-mean",
    ])
    const aliasFirst = makePage(
      "harmony-and-explanation/the-question-before-the-scale",
      "The Question Before the Scale",
      [],
      ["the-question-before-the-scale"],
    )
    const aliasSecond = makePage(
      "harmony-and-explanation/what-does-suitable-mean",
      "What Does Suitable Mean?",
      [],
      ["what-does-suitable-mean"],
    )
    const files = [aliasIndex, aliasSecond, aliasFirst]
    const res = resolveSeriesNeighbors(aliasFirst.slug, files)
    assert.ok(res)
    assert.strictEqual(res.prev, undefined)
    assert.strictEqual(res.next?.slug, aliasSecond.slug)
  })
})
