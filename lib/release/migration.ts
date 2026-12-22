import migration from "@/seo/migration-map.json";

export function migrationEntry(pathname: string) {
  const path = pathname === "/" ? "/" : pathname.replace(/\/$/, "");
  return migration.entries.find(
    (row) =>
      (row.old_url === "/" ? "/" : row.old_url.replace(/\/$/, "")) === path,
  );
}
export function canonicalPath(pathname: string) {
  if (
    pathname === "/" ||
    pathname.endsWith("/") ||
    pathname.startsWith("/_next/") ||
    /\.[^/]+$/.test(pathname)
  )
    return pathname;
  return `${pathname}/`;
}
function escape(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );
}
export function legacyResponse(
  title: string,
  description: string,
  status: number,
  path: string,
) {
  const canonical =
    status === 200
      ? `<link rel="canonical" href="https://westcosedesigns.com${escape(canonicalPath(path))}">`
      : "";
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} | WestCose Designs</title><meta name="robots" content="noindex,follow">${canonical}<style>body{margin:0;background:#ece8dc;color:#0c0c0b;font:18px/1.65 system-ui,sans-serif}main{max-width:760px;margin:12vh auto;padding:32px}h1{font-size:clamp(2.5rem,7vw,4.5rem);line-height:1.05;letter-spacing:-.04em}a{color:inherit;text-underline-offset:5px}nav{display:flex;flex-wrap:wrap;gap:28px;border-top:1px solid #888;padding-top:28px;margin-top:48px}a:focus-visible{outline:3px solid #167b7e;outline-offset:6px}.label{font:13px monospace;text-transform:uppercase;letter-spacing:.12em}</style></head><body><main><p class="label">WestCose / ${status === 200 ? "Past orders" : "Store update"}</p><h1>${escape(title)}</h1><p>${escape(description)}</p><p><a href="mailto:westcose.co@gmail.com">westcose.co@gmail.com</a> · <a href="tel:+16127417277">Call (612) 741-7277</a> · <a href="sms:+16127417277">Text</a></p><nav aria-label="Continue exploring"><a href="/shop/">Shop information</a><a href="/portfolio/">View the work</a><a href="/contact-us/">Contact the studio</a></nav></main></body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, follow",
      },
    },
  );
}
