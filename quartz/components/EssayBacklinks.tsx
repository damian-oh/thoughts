import type { QuartzPluginData } from "../plugins/vfile"
import type { QuartzComponent } from "./types"

function isPublicEssay(page: QuartzPluginData): boolean {
  const { filePath, slug, frontmatter, unlisted, encrypted } = page
  if (!filePath?.endsWith(".md") || !slug || slug === "index" || slug.endsWith("/index")) {
    return false
  }
  return !unlisted && !encrypted && frontmatter?.draft !== true && frontmatter?.draft !== "true"
}

export default function EssayBacklinks(Backlinks: QuartzComponent): QuartzComponent {
  const Wrapped: QuartzComponent = (props) => {
    if (!isPublicEssay(props.fileData)) return null
    const allFiles = props.allFiles.filter(
      (page) => page.slug !== props.fileData.slug && isPublicEssay(page),
    )
    return <Backlinks {...props} allFiles={allFiles} />
  }

  Wrapped.displayName = Backlinks.displayName
  Wrapped.css = Backlinks.css
  Wrapped.beforeDOMLoaded = Backlinks.beforeDOMLoaded
  Wrapped.afterDOMLoaded = Backlinks.afterDOMLoaded
  return Wrapped
}
