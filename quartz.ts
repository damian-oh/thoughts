import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { registerCondition } from "./quartz/plugins/loader/conditions"
import { componentRegistry } from "./quartz/components/registry"
import type { QuartzComponentConstructor } from "./quartz/components/types"
import EssayBacklinks from "./quartz/components/EssayBacklinks"
import SiteFooter from "./quartz/components/SiteFooter"
import SeriesNavigation from "./quartz/components/SeriesNavigation"
import { EssayRSS } from "./quartz/plugins/emitters/essayRss"
import { PageTypeDispatcher } from "./quartz/plugins/pageTypes/dispatcher"

registerCondition("index-only", (props) => props.fileData.slug === "index")

const config = await loadQuartzConfig()
export default config

// Filter only the Backlinks component's input, keeping the complete graph and series order.
const backlinks = componentRegistry.get("backlinks")
if (backlinks) {
  const createBacklinks = backlinks.component as QuartzComponentConstructor
  componentRegistry.register(
    "backlinks",
    (options?: Record<string, unknown>) =>
      EssayBacklinks(componentRegistry.instantiate(createBacklinks, options)),
    backlinks.source,
    backlinks.manifest,
  )
}

const footer = SiteFooter()
const seriesNavigation = SeriesNavigation()
export const layout = await loadQuartzLayout({ defaults: { footer } })
layout.defaults.afterBody = [...(layout.defaults.afterBody ?? []), seriesNavigation]
for (const [pageType, pageLayout] of Object.entries(layout.byPageType)) {
  pageLayout.footer = footer
  if (pageType === "content") {
    pageLayout.afterBody = [...(pageLayout.afterBody ?? []), seriesNavigation]
  }
}

// The config loader creates its dispatcher before these layout overrides are applied.
config.plugins.emitters = config.plugins.emitters.map((emitter) =>
  emitter.name === "PageTypeDispatcher" ? PageTypeDispatcher(layout) : emitter,
)
config.plugins.emitters.push(EssayRSS())
