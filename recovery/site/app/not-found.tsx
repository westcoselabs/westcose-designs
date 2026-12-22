import Link from "next/link";
export default function Missing(){
  return <section className="rc-wrap rc-simple"><h1 className="rc-label">Page not found</h1><p className="rc-display">Lost at sea.</p><p>This link doesn’t lead to a current page.</p><Link className="rc-btn" href="/portfolio/">Explore the work ↗</Link></section>;
}
