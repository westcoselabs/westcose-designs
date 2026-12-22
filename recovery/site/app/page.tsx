import Link from "next/link";
import { Shapes, PenNib, TShirt, Browser } from "@phosphor-icons/react/dist/ssr";
import { metadataFor } from "@/catalog";
import { Selected, Close } from "@/sections";

export const metadata=metadataFor("/");
export default function Home(){
  return <>
    <section className="rc-hero">
      <picture>
        <source media="(max-width:760px)" srcSet="/experience/hero/molten/coast-phone.webp"/>
        <img src="/experience/hero/molten/coast.webp" width="2950" height="1407" alt="A woman in sunglasses, a breaking wave and the WestCose Motel at sunset." fetchPriority="high" />
      </picture>
      <div className="rc-wrap rc-copy">
        <h1 className="rc-label">Graphic design in Bakersfield, CA</h1>
        <p className="rc-display">We build<br/>Things people<br/><em>Remember.</em></p>
        <p className="rc-lead">Branding, illustration, apparel and web design, crafted in the WestCose style.</p>
        <Link className="rc-btn" href="/portfolio/">View our work <span aria-hidden>↗</span></Link>
      </div>
      <nav className="rc-wrap rc-deck" aria-label="Design services">
        {([
          ["Brand Identity","Logos & visual systems","/logo-design/",Shapes],
          ["Illustration","Custom artwork","/illustration-design/",PenNib],
          ["Apparel & Merch","Graphics for print","/services/#apparel",TShirt],
          ["Web Design","Sites & interfaces","/website-design/",Browser],
        ] as const).map(([title,detail,href,Icon])=><Link key={title} href={href}>
          <Icon aria-hidden size={31}/><span>{title}<small>{detail}</small></span><span className="rc-arrow" aria-hidden>↗</span>
        </Link>)}
      </nav>
    </section>
    <Selected slugs={["greenfield","mnt","westcose-world"]}/>
    <Close/>
  </>;
}
