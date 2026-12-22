import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { TransitionLink as Link } from "@/components/navigation/page-transition";

import { SiteFooterMotion } from "@/components/layout/site-footer-motion";
import {
  emailHref,
  introCallHref,
  studioContact,
} from "@/lib/contact";
import type { NavigationModel } from "@/lib/navigation";
import { routes } from "@/lib/interior/routes";
import { siteConfig } from "@/lib/seo/site";
import { FooterRouteLink } from "@/components/layout/footer-route-link";

const TAPE_WORDS = [
  "Start a project",
  "Logos",
  "Identity systems",
  "Illustration",
  "Apparel graphics",
  "Websites",
  "Merch",
] as const;

const WORDMARK = "WestCose";

export function SiteFooter({ navigation }: { navigation: NavigationModel }) {
  return (
    <footer className="wc-site-footer" data-site-footer data-nav-surface="dark">
      <SiteFooterMotion>
        {/* Signal tape stitched across the seam with the page above. */}
        <FooterRouteLink className="wc-site-footer__tape" href={navigation.projectHref} data-footer-tape>
          <span className="wc-sr-only">Start a project</span>
          <span
            className="wc-site-footer__tape-track"
            aria-hidden="true"
            data-footer-tape-track
          >
            {[0, 1].map((group) => (
              <span key={group} className="wc-site-footer__tape-group">
                {[...TAPE_WORDS, ...TAPE_WORDS].map((word, index) => (
                  <span key={index}>
                    {word}
                    <i>✦</i>
                  </span>
                ))}
              </span>
            ))}
          </span>
        </FooterRouteLink>

        <div className="wc-site-footer__inner">
          <div className="wc-site-footer__top">
            <div className="wc-site-footer__brand" data-footer-reveal>
              <Link className="wc-site-footer__lockup" href="/">
                <span className="wc-site-footer__mark" aria-hidden="true" />
                <span>{siteConfig.name}</span>
              </Link>
              <p className="wc-site-footer__tagline">
                Online graphic design studio serving Bakersfield, California and clients across the US.
              </p>
              <a className="wc-site-footer__email" href={emailHref}>
                <span>{studioContact.email}</span>
                <ArrowUpRight aria-hidden="true" size={26} weight="bold" />
              </a>
              <p className="wc-site-footer__tagline"><a href={"tel:" + studioContact.dial}>Call {studioContact.phone}</a> · <a href={"sms:" + studioContact.dial}>Text Brandon</a></p>
            </div>

            <div className="wc-site-footer__columns">
              <nav className="wc-site-footer__nav" aria-label="Footer" data-footer-reveal>
                <p className="wc-site-footer__nav-label">Explore</p>
                <ul>
                  {navigation.footer.map(item => <li key={item.href}><FooterRouteLink href={item.href}>{item.label}</FooterRouteLink></li>)}
                </ul>
              </nav>

              <nav
                className="wc-site-footer__nav"
                aria-label="WestCose ecosystem"
                data-footer-reveal
              >
                <p className="wc-site-footer__nav-label">Ecosystem</p>
                <ul>
                  {navigation.utilities.filter(item => item.href !== routes.privacy).map((item) => (
                    <li key={item.href}>
                      <FooterRouteLink href={item.href}>
                        <span>{item.label.replace(/^WestCose /, "")}</span>
                        <span className="wc-navigation-indicator" aria-hidden="true">
                          {item.indicator}
                        </span>
                      </FooterRouteLink>
                    </li>
                  ))}
                </ul>
              </nav>

              <nav className="wc-site-footer__nav" aria-label="Start" data-footer-reveal>
                <p className="wc-site-footer__nav-label">Start</p>
                <ul>
                  <li>
                    <FooterRouteLink href={navigation.projectHref}>Start a project</FooterRouteLink>
                  </li>
                  <li>
                    <a href={introCallHref}>Book an intro call</a>
                  </li>
                </ul>
              </nav>
            </div>
          </div>

          <div className="wc-site-footer__base">
            <p>
              © {new Date().getFullYear()} {siteConfig.name}
            </p>
            <p>Bakersfield, California</p>
            {navigation.utilities.filter(item => item.href === routes.privacy).map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
            <a href="#main-content">Back to top ↑</a>
          </div>
        </div>

        <p className="wc-site-footer__wordmark" aria-hidden="true">
          {[...WORDMARK].map((letter, index) => (
            <span key={index} data-footer-letter>
              {letter}
            </span>
          ))}
        </p>
      </SiteFooterMotion>
    </footer>
  );
}
