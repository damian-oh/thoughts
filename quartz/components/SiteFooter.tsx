import type { QuartzComponent, QuartzComponentConstructor } from "./types"
import style from "./styles/siteFooter.scss"

export default (() => {
  const SiteFooter: QuartzComponent = ({ displayClass }) => (
    <footer class={`site-footer ${displayClass ?? ""}`}>
      <p class="site-footer-main">
        <span>
          © <span class="site-footer-year">{new Date().getFullYear()}</span> Damian Oh
        </span>
        <span>
          <span aria-hidden="true">· </span>
          <a href="https://damianoh.com">Portfolio</a>
        </span>
        <span>
          <span aria-hidden="true">· </span>
          <a href="https://github.com/damian-oh">GitHub</a>
        </span>
        <span>
          <span aria-hidden="true">· </span>
          <a href="mailto:damian@damianoh.com">Email</a>
        </span>
        <span>
          <span aria-hidden="true">· </span>
          <a href="/index.xml" type="application/rss+xml">
            RSS
          </a>
        </span>
      </p>
      <p class="site-footer-credit">
        Created with <a href="https://quartz.jzhao.xyz/">Quartz</a>
      </p>
    </footer>
  )

  SiteFooter.css = style
  SiteFooter.afterDOMLoaded = `
    document.addEventListener("nav", () => {
      const year = document.querySelector(".site-footer-year")
      if (year) year.textContent = String(new Date().getFullYear())
    })
  `
  return SiteFooter
}) satisfies QuartzComponentConstructor
