import type { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { resolveRelative } from "../util/path"
import { DEFAULT_SERIES_FOLDERS, resolveSeriesNeighbors } from "./seriesOrder"
import style from "./styles/seriesNavigation.scss"

export interface SeriesNavigationOptions {
  seriesFolders?: readonly string[]
}

export default ((userOpts?: SeriesNavigationOptions) => {
  const seriesFolders = userOpts?.seriesFolders ?? DEFAULT_SERIES_FOLDERS

  const SeriesNavigation: QuartzComponent = ({
    fileData,
    allFiles,
    displayClass,
  }: QuartzComponentProps) => {
    const slug = fileData.slug
    const neighbors = resolveSeriesNeighbors(slug, allFiles, seriesFolders)
    if (!slug || !neighbors) return null

    const { prev, next } = neighbors

    return (
      <nav class={`series-nav ${displayClass ?? ""}`.trim()} aria-label="Series navigation">
        {prev?.slug && (
          <a
            class="series-nav-item series-nav-prev"
            href={resolveRelative(slug, prev.slug)}
            data-no-popover="true"
          >
            <span class="series-nav-label">← Previous</span>
            <span class="series-nav-title">{prev.frontmatter?.title ?? prev.slug}</span>
          </a>
        )}
        {next?.slug && (
          <a
            class="series-nav-item series-nav-next"
            href={resolveRelative(slug, next.slug)}
            data-no-popover="true"
          >
            <span class="series-nav-label">Next →</span>
            <span class="series-nav-title">{next.frontmatter?.title ?? next.slug}</span>
          </a>
        )}
      </nav>
    )
  }

  SeriesNavigation.css = style
  return SeriesNavigation
}) satisfies QuartzComponentConstructor<SeriesNavigationOptions | undefined>
