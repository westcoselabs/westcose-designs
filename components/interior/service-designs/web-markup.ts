import { controlLensMarkup } from "@/components/ui/control-lens";

const media = "/website-design/media";
const arrowUp =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>';
const arrowDown =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7"/></svg>';
const plus =
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>';
const labsLink = `<a class="cta" href="https://westcoselabs.com/projects" target="_blank" rel="noopener" data-wc-control="primary">${controlLensMarkup}Visit WestCose Labs ${arrowUp}</a>`;
const contactLink = `<a class="link" href="https://westcoselabs.com/contact" target="_blank" rel="noopener">Discuss a website ${arrowUp}</a>`;

const sites = [
  {
    id: "riley",
    name: "Simply Decorated",
    title: "Simply Decorated",
    domain: "decoratedbyriley.com",
    category: "Home staging & interiors",
    alt: "Simply Decorated on a desktop screen: staging, interior design and estate sales side by side",
    desktop:
      "Riley does three different jobs, so all three sit side by side on the first screen. Nobody has to dig through a menu for Home Staging.",
    phone:
      "On a phone the same three stack up in the same order, big enough for a thumb. Contact Riley stays right above them.",
    stack: "Next.js",
    status: "Redesign preview",
    href: "https://westcoselabs.com/projects/simply-decorated",
    link: "See it at Labs",
  },
  {
    id: "estate",
    name: "Estate Sales Bakersfield",
    title: "Estate Sales Bakersfield",
    domain: "estatesalesbakersfield.com",
    category: "Local sale directory",
    alt: "Estate Sales Bakersfield on a desktop screen, with a date search under the headline",
    desktop:
      "People want to know what’s on this weekend, so it starts with a date. From there they can flip between a list and a map.",
    stack: "Next.js",
    status: "My project, beta",
    href: "https://westcoselabs.com/projects/estate-sales-bakersfield",
    link: "See it at Labs",
  },
  {
    id: "trends",
    name: "Trends Collision",
    title: "Trends Collision",
    domain: "trendsautocollision.com",
    category: "Auto body shop",
    alt: "Trends Collision Center on a desktop screen, with Start a Repair under the name",
    desktop:
      "After a wreck you just want your car fixed. Start a Repair is on the first screen, and every kind of repair gets its own page.",
    stack: "Next.js & Three.js",
    status: "Live",
    href: "https://westcoselabs.com/projects/trends-collision",
    link: "See it at Labs",
  },
  {
    id: "barber",
    name: "Barber Refinery",
    title: "Barber Refinery",
    domain: "barberrefinery.com",
    category: "Barbershop, two locations",
    alt: "Barber Refinery on a desktop screen, with the membership offer and booking buttons",
    desktop:
      "You either join the unlimited plan or book one cut, so both buttons sit together. Booking goes straight to the shop you picked.",
    stack: "Next.js & Squire",
    status: "Live",
    href: "https://westcoselabs.com/projects/barber-refinery",
    link: "See it at Labs",
  },
  {
    id: "strands",
    name: "Strands Co.",
    title: "Strands Co",
    domain: "strandscompany.com",
    category: "Online clothing store",
    alt: "Strands Co. store on a desktop screen, opening on the Daydream Collection",
    desktop:
      "People come to shop the new stuff, so the store opens on the latest collection and lets the photos sell it. I designed it and set it up on Shopify.",
    stack: "Shopify",
    status: "Live",
    href: "https://westcoselabs.com/projects",
    link: "More at Labs",
  },
];

const projects = [
  {
    group: "Websites",
    name: "Barber Refinery",
    category: "Barbershop",
    href: "https://westcoselabs.com/projects/barber-refinery",
    tile: "tile-barber.webp",
  },
  {
    name: "First Medical Associates",
    category: "Healthcare",
    href: "https://westcoselabs.com/projects/first-medical-associates",
    tile: "tile-fma.webp",
  },
  {
    name: "Simply Decorated",
    category: "Interiors",
    href: "https://westcoselabs.com/projects/simply-decorated",
    tile: "tile-riley.webp",
  },
  {
    name: "Trends Collision",
    category: "Auto body",
    href: "https://westcoselabs.com/projects/trends-collision",
    tile: "tile-trends.webp",
  },
  {
    name: "Estate Sales Bakersfield",
    category: "Local directory",
    href: "https://westcoselabs.com/projects/estate-sales-bakersfield",
    tile: "tile-estate.webp",
  },
  {
    name: "WestCose Labs OS",
    category: "The Labs site itself",
    href: "https://westcoselabs.com/projects/westcose-labs-os",
    tile: "tile-os.webp",
  },
  {
    group: "Software",
    name: "Doopify",
    category: "Online store engine",
    href: "https://westcoselabs.com/projects/doopify",
    tile: "tile-doopify.webp",
  },
  {
    name: "GitPress Forms",
    category: "WordPress form builder",
    href: "https://westcoselabs.com/projects/gitpress-forms",
    tile: "tile-forms.webp",
  },
  {
    name: "GitPress",
    category: "GitHub to WordPress",
    href: "https://westcoselabs.com/projects/gitpress",
  },
  {
    name: "Broseph",
    category: "WordPress bridge",
    href: "https://westcoselabs.com/projects/broseph",
  },
  {
    group: "Games",
    name: "WestCose World",
    category: "3D coastal world",
    href: "https://westcoselabs.com/projects/westcose-world",
    tile: "tile-world.webp",
  },
  {
    name: "Citryn Fight Club",
    category: "Arcade fighter",
    href: "https://westcoselabs.com/projects/citryn-fight-club",
    tile: "tile-fight.webp",
  },
  {
    name: "Shitbird",
    category: "One-button arcade",
    href: "https://westcoselabs.com/games/shitbird",
    tile: "tile-shitbird.webp",
  },
  {
    name: "Low Tide Loot",
    category: "Beach salvage",
    href: "https://westcoselabs.com/games/arcade/low-tide-loot",
    tile: "tile-loot.webp",
  },
];

const questions = [
  {
    q: "Do you only work with Bakersfield businesses?",
    a: "No. I’m based in Bakersfield, and plenty of this work is local, but Barber Refinery’s shops are in San Diego County and First Medical Associates is in Maryland and Northern Virginia.",
  },
  {
    q: "WordPress, Shopify or custom?",
    a: "Whichever one fits the job and the person who has to run it later. A small service business is often fine on WordPress. A directory with sign-ins and payments usually isn’t.",
  },
  {
    q: "Can you fix the site I already have?",
    a: "Yes. Send me the link and tell me what’s bugging you about it. Sometimes it needs a redesign, and sometimes it needs a better menu.",
  },
  {
    q: "Why is the web work on a different site?",
    a: "WestCose Designs is for logos, illustration, apparel and print. WestCose Labs is for anything that runs in a browser, so the websites, software and games have their own place.",
  },
];

export const webMarkup = `
<section class="show" id="sites" aria-label="Five websites in one browser">
  <div class="pin" data-phase="open">
    <canvas aria-hidden="true"></canvas><div class="shade" aria-hidden="true"></div>
    <div class="opening">
      <h1 tabindex="-1" class="where mono">Bakersfield web design</h1><div class="web-display"><span>Websites</span> <span>built around</span> <span>what <em>people</em></span> <span><em>come to do.</em></span></div>
      <p>I figure out what your visitors came for, then put it where they can’t miss it. <span class="wide">Here are five I’ve built.</span> The full portfolio lives on my other site, WestCose Labs.</p>
      <div class="actions">${labsLink}<a class="link" href="#riley">See five sites ${arrowDown}</a></div>
    </div>

    <nav class="chrome" aria-label="Websites">
      ${sites.map((site) => `<a href="#${site.id}" aria-label="${site.name}" title="${site.name}"><img src="${media}/icon-${site.id}.webp" width="18" height="18" alt=""><span aria-hidden="true">${site.domain}</span></a>`).join("")}
      <output aria-hidden="true">1440 px</output></nav>
    <i class="grip" aria-hidden="true"><b class="hint mono">Drag the edge</b></i>

    <div class="side">
      ${sites
        .map(
          (site) => `
      <article class="site" id="${site.id}">
        <figure class="still pair">
          <img loading="lazy" src="${media}/top-${site.id}.webp" width="1100" height="688" alt="${site.alt}">
          <img loading="lazy" src="${media}/top-${site.id}-phone.webp" width="440" height="952" alt="${site.name} on a phone">
        </figure>
        <span class="where mono">${site.category}</span>
        <h2>${site.title}<i>.</i></h2>
        <div class="says">${
          site.phone
            ? `<p data-at="wide">${site.desktop}</p><p data-at="phone">${site.phone}</p>`
            : `<p>${site.desktop}</p>`
        }</div>
        <p class="facts mono">${site.stack} <span>${site.status}</span></p>
        <a class="go mono" href="${site.href}" target="_blank" rel="noopener" data-wc-control="secondary">${controlLensMarkup}${site.link} ${arrowUp}</a>
      </article>`,
        )
        .join("")}
      <div class="dial"><label class="sr" for="web-screen-width">Screen width</label><input id="web-screen-width" type="range" min="390" max="1440" value="1440" step="1"><div class="mono" aria-hidden="true"><span>Phone</span><span>Tablet</span><span>Desktop</span></div></div>
    </div>

    <div class="finale">
      <span class="where mono">My other site</span>
      <h2>The rest is at <em>WestCose Labs.</em></h2>
      <p>Labs is where I keep everything I build: every website, plus the software and the games. It works like a computer desktop, so don’t be surprised when the look changes.</p>
      <div class="actions">${labsLink}${contactLink}</div>
    </div>
    <span class="tip mono" aria-hidden="true"></span>
  </div>
</section>

<section class="index" id="projects">
  <header><h2>Open any <em>of them.</em></h2><p>Each one has its own page at WestCose Labs, with the story behind it and a link to the real thing when it’s live.</p></header>
  <div class="list"><ol>
    ${projects
      .map(
        (project) => `<li${project.group ? ' class="first"' : ""}>
      ${project.group ? `<h3>${project.group}</h3>` : ""}
      <a href="${project.href}" target="_blank" rel="noopener">
        ${project.tile ? `<img loading="lazy" src="${media}/${project.tile}" width="640" height="400" alt="">` : ""}
        <b>${project.name}</b><span>${project.category}</span>${arrowUp}
      </a>
    </li>`,
      )
      .join("")}
  </ol><figure class="peek" aria-hidden="true"><img src="${media}/tile-barber.webp" alt=""><img src="${media}/tile-barber.webp" alt=""></figure></div>
</section>

<section class="steps" id="how">
  <header><h2>How one page <em>gets built.</em></h2></header>
  <div class="work">
    <div class="build" data-step="0" aria-hidden="true">
      <div class="slab">
        <div class="need"><p>What do people come here to do?</p><b>Stage my house</b><b>Redo a room</b><b>Run an estate sale</b></div>
        <div class="wire"><svg viewBox="0 0 1100 688" aria-hidden="true"><rect x="68" y="22" width="962" height="58" rx="29"/><rect x="96" y="34" width="68" height="34" rx="8"/><path d="M465 51h69M550 51h65M632 51h54M703 51h53M772 51h78"/><rect class="k" x="866" y="32" width="156" height="38" rx="19"/><path d="M396 170h308"/><rect class="h" x="204" y="204" width="694" height="58" rx="6"/><path d="M255 304h590M238 329h624M412 354h276"/><rect class="k" x="497" y="388" width="106" height="39" rx="19.500"/><rect class="k" x="77" y="498" width="303" height="162" rx="16"/><path class="t" d="M99 535h150"/><path d="M99 568h232M99 586h160M99 631h96"/><rect class="k" x="398" y="498" width="303" height="162" rx="16"/><path class="t" d="M420 535h150"/><path d="M420 568h232M420 586h160M420 631h96"/><rect class="k" x="720" y="498" width="303" height="162" rx="16"/><path class="t" d="M742 535h150"/><path d="M742 568h232M742 586h160M742 631h96"/></svg></div>
        <div class="real"><img loading="lazy" src="${media}/top-riley.webp" width="1100" height="688" alt=""></div>
        <div class="edit"><i></i><b class="mono">Save</b></div>
      </div>
      <div class="hand draft"><svg viewBox="0 0 220 476" aria-hidden="true"><rect x="10" y="12" width="200" height="32" rx="16"/><rect class="k" x="84" y="18" width="86" height="20" rx="10"/><path d="M182 24h14M182 32h14M60 78h100M68 88h84"/><rect class="h" x="44" y="106" width="132" height="48" rx="5"/><path d="M36 176h148M28 188h164M34 200h152M42 212h136"/><rect class="k" x="78" y="232" width="64" height="24" rx="12"/><rect class="k" x="14" y="286" width="192" height="84" rx="10"/><path class="t" d="M28 308h76"/><path d="M28 328h150M28 338h112"/><rect class="k" x="14" y="380" width="192" height="84" rx="10"/><path class="t" d="M28 402h82"/><path d="M28 422h146M28 432h100"/></svg></div>
      <img class="hand" loading="lazy" src="${media}/top-riley-phone.webp" width="440" height="952" alt="">
    </div>
    <ol>
      <li class="on"><h3>Pick what matters</h3><p>We agree on what your visitors need to do, and who’ll be updating the site.</p></li>
      <li><h3>Design it</h3><p>I lay out the phone and desktop versions together, so neither one is an afterthought.</p></li>
      <li><h3>Build and test it</h3><p>I build it, then check it on phones, tablets and desktops before it goes live.</p></li>
      <li><h3>Hand it over</h3><p>I show you how to change the words and photos yourself.</p></li>
    </ol>
  </div>
</section>

<section class="ask" id="questions">
  <h2>Good <em>questions.</em></h2>
  <div>${questions
    .map(
      ({ q, a }, index) => `
    <details${index === 0 ? " open" : ""}><summary>${q}${plus}</summary><p>${a}</p></details>`,
    )
    .join("")}
  </div>
</section>

<section class="last">
  <h2>Come have <em>a look.</em></h2>
  <p>Every website, app and game I’ve built is at WestCose Labs. Look around, then tell me what you need.</p>
  <div class="actions">${labsLink}${contactLink}</div>
</section>
`;
