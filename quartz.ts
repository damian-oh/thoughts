import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import SiteFooter from "./quartz/components/SiteFooter"
import SeriesNavigation from "./quartz/components/SeriesNavigation"
import { EssayRSS } from "./quartz/plugins/emitters/essayRss"
import { PageTypeDispatcher } from "./quartz/plugins/pageTypes/dispatcher"

const config = await loadQuartzConfig()
export default config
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
