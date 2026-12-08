import type { QuartzPluginData } from "../plugins/vfile"
import { simplifySlug, SimpleSlug } from "../util/path"

export const DEFAULT_SERIES_FOLDERS = [
  "harmony-and-explanation",
  "uncertainty-and-participation",
] as const

export interface SeriesNeighbors {
  prev?: QuartzPluginData
  next?: QuartzPluginData
}

export function resolveSeriesNeighbors(
  slug: string | undefined,
  allFiles: readonly QuartzPluginData[],
  seriesFolders: readonly string[] = DEFAULT_SERIES_FOLDERS,
): SeriesNeighbors | null {
  if (!slug || slug.endsWith("/index")) return null

  const folder = seriesFolders.find((prefix) => slug.startsWith(`${prefix}/`))
  if (!folder) return null

  const indexSlug = `${folder}/index`
  const indexPage = allFiles.find((page) => page.slug === indexSlug)
  const indexLinks = (indexPage?.links as SimpleSlug[] | undefined) ?? []
  if (indexLinks.length === 0) return null

  const pagesBySimpleSlug = new Map<SimpleSlug, QuartzPluginData>()
  const folderPages: QuartzPluginData[] = []
  for (const page of allFiles) {
    if (!page.slug || page.slug === indexSlug || !page.slug.startsWith(`${folder}/`)) continue
    folderPages.push(page)
    pagesBySimpleSlug.set(simplifySlug(page.slug), page)
  }
  const aliasTargets = new Map<SimpleSlug, QuartzPluginData | null>()
  for (const page of folderPages) {
    const aliases = (page.aliases as (typeof page.slug)[] | undefined) ?? []
    for (const alias of aliases) {
      if (!alias) continue
      const simpleAlias = simplifySlug(alias)
      const existing = aliasTargets.get(simpleAlias)
      aliasTargets.set(simpleAlias, existing === undefined || existing === page ? page : null)
    }
  }
  for (const [simpleAlias, target] of aliasTargets) {
    if (target !== null && !pagesBySimpleSlug.has(simpleAlias)) {
      pagesBySimpleSlug.set(simpleAlias, target)
    }
  }

  const orderedPages: QuartzPluginData[] = []
  const seen = new Set<string>()
  for (const link of indexLinks) {
    const target = pagesBySimpleSlug.get(link)
    if (target?.slug && !seen.has(target.slug)) {
      seen.add(target.slug)
      orderedPages.push(target)
    }
  }

  const currentIndex = orderedPages.findIndex((page) => page.slug === slug)
  if (currentIndex === -1) return null

  const prev = currentIndex > 0 ? orderedPages[currentIndex - 1] : undefined
  const next = currentIndex < orderedPages.length - 1 ? orderedPages[currentIndex + 1] : undefined
  if (!prev && !next) return null

  return { prev, next }
}
