import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { art, metadataFor, pages, Trail } from "@/catalog";
import { Selected, Close, Reach } from "@/sections";
import { emailHref } from "@/lib/contact";

type Props={params:Promise<{page:string}>};
export const dynamicParams=false;
export function generateStaticParams(){
  return Object.keys(pages).filter(p=>p!=="/"&&p!=="/portfolio/").map(p=>({page:p.slice(1,-1)}));
}
export async function generateMetadata({params}:Props){
  const path="/"+(await params).page+"/";
  return pages[path]?metadataFor(path):{};
}

type Service={
  eyebrow:string; headline:string; intro:string; example:string; selection:string[];
  notes:[string,string][]; action:string;
};
const services:Record<string,Service>={
  "logo-design":{
    eyebrow:"Custom logo design in Bakersfield, CA",
    headline:"A good logo survives the close look.",
    intro:"Custom logo design that starts with several distinct directions, narrows with your feedback and finishes as one signature — in color, in one color and in every file you need.",
    example:"greenfield", selection:["greenfield","hillbilly-flannel","eightysixd"],action:"Start a logo project",
    notes:[
      ["Your brief","Tell me what you make, who you serve and where the mark needs to work. A storefront sign, a stitched patch and a social profile each put different demands on the same drawing."],
      ["The design process","We compare directions, refine the lettering and check the mark at small sizes, on a dark ground and in one ink. Greenfield shows how a shared identity can leave room for individual school emblems."],
      ["Final logo files","The handoff includes scalable vector artwork for production and image files ready for the web. If your team needs a palette, type system or usage guide, we can plan those alongside the logo."],
    ],
  },
  "illustration-design":{
    eyebrow:"Custom illustration & apparel graphics · Bakersfield, CA",
    headline:"Your idea, drawn line by line.",
    intro:"Custom illustration for shirts, posters and merch. Bring the idea and the pieces you want in it. We compose it, ink it, color it and size it for print.",
    example:"mnt",selection:["mnt","westcose-illustration","runnin-rowdy"],action:"Start an illustration project",
    notes:[
      ["Sketch and composition","For a streetwear graphic, start with the garment color and print area. I block out the silhouette at actual chest or back size before adding lettering, texture or small details."],
      ["Drawing in Adobe Fresco","Separate sketch, ink and color layers make it easier to adjust the pose or change the ink palette. On a character like Golfing Bear, the stance and expression need to read before the fine linework goes in."],
      ["Preparing for print","Send the printer’s template, maximum ink count and preferred format. We can check line weight, knockouts and garment contrast, then prepare the final art for the agreed printing method."],
    ],
  },
  "website-design":{
    eyebrow:"Bakersfield web design",
    headline:"Websites built around what people come to do.",
    intro:"I figure out what your visitors came for, then put it where they can’t miss it. The full website portfolio lives on my development site, WestCose Labs.",
    example:"simply-decorated",selection:["simply-decorated","westcose-world","lafferty-daniels"],action:"Discuss a website",
    notes:[
      ["Simply Decorated by Riley","For an interior stylist offering staging, interiors and estate sales, the first design decision is where each visitor should go. The photography sets the tone while three clear paths guide the next click."],
      ["Planning your website","Bring your current URL, the questions your customers ask and one task you want them to complete. Together we can map the navigation, mobile layouts and contact flow before development."],
      ["Design and development","WestCose Designs handles the visual identity. I build and maintain websites through WestCose Labs. If you’re replacing an existing site, include the pages and links your customers already use in the brief."],
    ],
  },
};

function Crumbs({path}:{path:string}){
  return <nav className="rc-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>
    {pages[path].service&&<Link href="/services/">Services</Link>}<span aria-current="page">{pages[path].name}</span></nav>;
}
function Detail({service,path}:{service:Service;path:string}){
  const web=path==="/website-design/";
  const img=art(service.example,web);
  return <>
    <div className="rc-wrap rc-simple rc-offer">
      <div><Crumbs path={path}/><h1 className="rc-label">{service.eyebrow}</h1>
        <p className="rc-display">{service.headline}</p>
        <p className="rc-lead">{service.intro}</p>
        <div className="rc-actions">
          {web?<><a className="rc-btn" href="https://westcoselabs.com/projects">Visit WestCose Labs ↗</a><a href="https://westcoselabs.com/contact">{service.action} ↗</a></>
            :<Link className="rc-btn" href="/contact-us/">{service.action} ↗</Link>}
        </div>
      </div>
      <Link className="rc-art" href={"/portfolio/"+service.example+"/"+(web?"#piece-simply-decorated-website":"")}>
        <Image src={img.src} alt={img.alt} width={img.width} height={img.height} loading="eager" fetchPriority="high"/>
        <span>Explore this project ↗</span>
      </Link>
    </div>
    <section className="rc-wrap rc-notes">{service.notes.map(([title,text])=><div key={title}><h2 className="rc-label">{title}</h2><p>{text}</p></div>)}</section>
    <Selected slugs={service.selection}/><Close/>
  </>;
}

const menu=[
  ["brand-identity","Brand Identity","Choose typography, colors and graphic elements that connect your packaging, signage and digital presence.","/portfolio/greenfield/"],
  ["logo-design","Logo Design","Create a mark that works at the size of a cap patch and across a storefront.","/logo-design/"],
  ["illustration","Illustration","Build a character, poster or illustrated collection from sketch to production file.","/illustration-design/"],
  ["apparel","Apparel & Merch","Plan placement, scale and ink colors for a tee, embroidered cap or coordinated range.","/portfolio/lafferty-daniels/"],
  ["web","Web Design","Take a customer from the first screen to an inquiry on mobile and desktop. Development is available through Labs.","/website-design/"],
  ["packaging","Packaging & Labels","Keep the range recognizable while giving each product its own color, artwork and information hierarchy.","/portfolio/conspiracy-cards/"],
  ["print","Print Design","Organize the message, type and production details for cards, flyers, signs and graphics.","/portfolio/simply-decorated/#piece-tehachapi-flyer"],
  ["game-art","Game Artwork","Give a playable world its own signage, typography, clothing and environmental graphics.","/portfolio/westcose-world/"],
];
function Offers(){
  return <>
    <div className="rc-wrap rc-simple">
      <Crumbs path="/services/"/>
      <h1 className="rc-label">Graphic design services in Bakersfield, CA</h1>
      <p className="rc-display">What do you need made?</p>
      <p className="rc-lead">Start with the piece you need first. For a new business, that might be a logo. For an established brand, it might be one illustration that carries across a shirt, a poster and a website.</p>
      <div className="rc-offers">{menu.map(([id,name,detail,href])=><article id={id} key={id}>
        <h2 className="rc-label">{name}</h2><p>{detail}</p>
        <Link href={href}>{href.startsWith("/portfolio/")?"See an example":"Explore "+name} ↗</Link>
      </article>)}</div>
      <section className="rc-intro">
        <h2 className="rc-label">Preparing a graphic design brief</h2>
        <p className="rc-medium">Bring what you have.</p>
        <p className="rc-lead">Send your existing artwork, references, audience, budget and deadline. Describe where people will see the design. We’ll agree on deliverables and feedback rounds, review concepts together online and prepare the finished files for your printer or website.</p>
      </section>
    </div><Close/>
  </>;
}

function Info({page}:{page:string}){
  switch(page){
    case "contact-us":return <>
      <h1 className="rc-label">Contact WestCose Designs · Bakersfield, CA</h1>
      <p className="rc-display">Tell me what you have in mind.</p>
      <p className="rc-lead">I’m Brandon Francis. I work entirely online with clients in Bakersfield and across the US. A few words about the project, timing and budget are enough to get started.</p>
      <Reach/>
      <div className="rc-intro"><h2 className="rc-label">Website inquiries</h2>
        <p>For website design and development, <a href="https://westcoselabs.com/contact">contact me at WestCose Labs ↗</a>.</p></div>
    </>;
    case "shop":return <>
      <h1 className="rc-label">WestCose shop & apparel orders</h1><p className="rc-display">From the shop.</p>
      <p className="rc-lead">The WestCose store on this site has closed. Past collections are no longer for sale. For help with an earlier order, send the order number and a short description of your question.</p>
      <div className="rc-actions"><Link className="rc-btn" href="/return-policy/">Past order support ↗</Link><Link href="/illustration-design/">Commission apparel artwork ↗</Link></div>
      <div className="rc-pair">{["02","05"].map((n,i)=><Image key={n} width="1080" height="1080" src={"/wp-content/uploads/2024/09/Summer-2024-web-"+n+".webp"} alt={i?"WestCose summer apparel graphic, 2024":"Sunshine Shadows T-shirt back graphic, 2024"}/>)}</div>
    </>;
    case "return-policy":return <>
      <h1 className="rc-label">WestCose past orders & returns</h1><p className="rc-display">Help with an earlier order.</p>
      <p className="rc-lead">Email your order reference and a description of the issue. I’ll check your order and the terms that applied to the purchase. Please leave out payment card details.</p>
      <Reach/>
    </>;
    case "privacy-policy":return <>
      <h1 className="rc-label">WestCose Designs website privacy</h1><p className="rc-display">Your information.</p>
      <div className="rc-offers">
        <article><h2 className="rc-label">Email, calls and texts</h2><p>Contact links open your email, phone or messaging app. I use the information you choose to send to answer your questions, discuss work and support previous orders.</p></article>
        <article><h2 className="rc-label">Saved projects</h2><p>When you bookmark work, this website saves project identifiers in your browser. Unsave them in the portfolio or clear site data to remove them from that browser.</p></article>
        <article><h2 className="rc-label">Website delivery</h2><p>Vercel hosts these pages and processes technical request information such as the IP address, browser and requested path to deliver and protect the site. This release has no advertising pixels or Google Analytics tags.</p></article>
        <article><h2 className="rc-label">Other websites and questions</h2><p>Links to WestCose Labs and other sites open separate services with their own data practices. To ask about your information, <a href={emailHref}>email Brandon</a>.</p></article>
      </div>
    </>;
    default:return notFound();
  }
}
export default async function Single({params}:Props){
  const {page}=await params;
  const path="/"+page+"/";
  if(!Object.hasOwn(pages,path))notFound();
  return <><Trail path={path}/>{services[page]?<Detail service={services[page]} path={path}/>:page==="services"?<Offers/>:
    <div className="rc-wrap rc-simple"><Crumbs path={path}/><Info page={page}/></div>}</>;
}
