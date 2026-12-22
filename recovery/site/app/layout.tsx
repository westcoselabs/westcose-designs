import Image from "next/image";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import Link from "next/link";
import { StructuredData } from "@/components/interior/structured-data";
import { organizationData } from "@/lib/seo/structured-data";
import { studioContact, emailHref } from "@/lib/contact";
import { siteConfig } from "@/lib/seo/site";
import "./globals.css";

const display=localFont({src:"./fonts/oswald-latin.woff2",variable:"--font-westcose-display",weight:"600 700",display:"swap"});
const body=localFont({src:"./fonts/manrope-latin.woff2",variable:"--font-westcose-body",weight:"400 700",display:"swap"});
export const metadata={metadataBase:new URL(siteConfig.url),icons:{icon:"/brand/westcose-monogram.svg"}};

export default function Layout({children}:{children:ReactNode}) {
  return <html lang="en" className={display.variable+" "+body.variable}><body>
    <StructuredData data={organizationData}/>
    <a className="rc-skip" href="#main">Skip to content</a>
    <header className="rc-head"><div className="rc-head-inner">
      <Link href="/" className="rc-logo" aria-label="WestCose Designs home">
        <Image src="/brand/westcose-monogram-reversed.svg" width="40" height="42" alt="" loading="eager"/>
        <span>WestCose <b>Designs</b></span>
      </Link>
      <nav aria-label="Main">
        <Link href="/portfolio/">Work</Link>
        <Link href="/services/">Services</Link>
        <Link className="rc-talk" href="/contact-us/">Contact <span>↗</span></Link>
      </nav>
    </div></header>
    <main className="wc-interior" id="main">{children}</main>
    <footer className="rc-footer"><div className="rc-wrap">
      <div className="rc-signoff">
        <div><p className="rc-label">WestCose Designs</p><p>Brandon Francis · Bakersfield, CA</p>
          <p>Working online across the United States.</p></div>
        <div><a href={emailHref}>{studioContact.email}</a>
          <p><a href={"tel:"+studioContact.dial}>{studioContact.phone}</a> · <a href={"sms:"+studioContact.dial}>Text Brandon</a></p></div>
      </div>
      <nav aria-label="Footer">
        <Link href="/logo-design/">Logo Design</Link>
        <Link href="/illustration-design/">Illustration</Link>
        <Link href="/website-design/">Web Design</Link>
        <Link href="/contact-us/">Contact</Link>
        <Link href="/shop/">Shop & orders</Link>
        <Link href="/privacy-policy/">Privacy</Link>
      </nav>
    </div></footer>
  </body></html>;
}
