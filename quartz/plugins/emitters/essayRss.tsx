import type { GlobalConfiguration } from "../../cfg"
import { canonicalPageUrl } from "../../util/canonical"
import { escapeHTML } from "../../util/escape"
import type { FullSlug } from "../../util/path"
import type { QuartzEmitterPlugin } from "../types"
import type { QuartzPluginData } from "../vfile"
import { write } from "./helpers"

const limit = 10

interface Essay {
  slug: FullSlug
  date: Date
  title: string
  url: string
  excerpt: string
}

// Quartz's computed dates can fall back to the build time. Only use the authored date.
function creationDate(created?: string): Date | undefined {
  if (typeof created !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(created)) return
  const date = new Date(created)
  if (Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === created) return date
}

function renderItem({ date, title, url, excerpt }: Essay): string {
  const link = escapeHTML(url)
  return `    <item>
      <title>${escapeHTML(title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <description><![CDATA[${excerpt.replaceAll("]]>", "]]&gt;")}]]></description>
      <pubDate>${date.toUTCString()}</pubDate>
    </item>`
}

export function generateEssayFeed(
  { baseUrl, pageTitle }: Pick<GlobalConfiguration, "baseUrl" | "pageTitle">,
  pages: readonly QuartzPluginData[],
): string {
  if (!baseUrl) throw new Error("EssayRSS requires a baseUrl for absolute links")

  const essays = new Map<FullSlug, Essay>()
  for (const { slug, filePath, frontmatter, unlisted, encrypted, description } of pages) {
    // Virtual pages have a synthetic relativePath but no Markdown source file.
    if (!filePath?.endsWith(".md") || !slug || slug === "index" || slug.endsWith("/index")) continue
    if (unlisted || encrypted || frontmatter?.draft === true || frontmatter?.draft === "true") {
      continue
    }

    const date = creationDate(frontmatter?.created)
    const url = canonicalPageUrl(baseUrl, slug)
    if (!date || !url || !frontmatter?.title) continue

    // The description plugin HTML-escapes generated excerpts, but passes authored ones through.
    const excerpt = frontmatter.description
      ? escapeHTML(description ?? frontmatter.description)
      : (description ?? "")
    essays.set(slug, { slug, date, title: frontmatter.title, url, excerpt })
  }

  const items = [...essays.values()]
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.slug.localeCompare(b.slug, "en"))
    .slice(0, limit)
    .map(renderItem)
    .join("\n")

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeHTML(pageTitle)}</title>
    <link>https://${escapeHTML(baseUrl)}</link>
    <description>Latest essays on ${escapeHTML(pageTitle)}</description>
${items}
  </channel>
</rss>
`
}

export const EssayRSS: QuartzEmitterPlugin = () => ({
  name: "EssayRSS",
  externalResources: ({ cfg }) => ({
    additionalHead: [
      <link
        rel="alternate"
        type="application/rss+xml"
        title={cfg.configuration.pageTitle}
        href="/index.xml"
      />,
    ],
  }),
  async emit(ctx, content) {
    const feed = generateEssayFeed(
      ctx.cfg.configuration,
      content.map(([, file]) => file.data),
    )
    return [await write({ ctx, slug: "index" as FullSlug, ext: ".xml", content: feed })]
  },
})
