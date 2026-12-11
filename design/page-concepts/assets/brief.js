/* Start a Project — shared brief logic for both concepts.
   ?service=<inquiry slug> preselects (docs/direction/services.md); "general" stays available for undecided clients.
   Fields come from WC_SVC.F. Nothing is submitted in these prototypes: the confirmation offers the same brief as a
   prefilled email to the studio address shown in the footer (lib/contact.ts uses the same approach). */
(() => {
const SV = WC_SVC, EMAIL = "hello@westcosedesigns.com";
const GENERAL = { k: "general", inq: "general", t: "Not sure yet", short: "Not sure yet", g: "Undecided", one: "Describe the idea and we’ll work out which service fits.", bg: "#2a2823", fg: "#ece8dc" };
const ALL = [...SV.list, GENERAL];
const byInq = Object.fromEntries(ALL.map(s => [s.inq, s]));
const COMMON = [["text", "name", "Your name", "First and last", 1], ["email", "email", "Email", "you@business.com", 1],
  ["text", "biz", "Business or organisation", "Optional"], ["date", "when", "Target date", "If there is one"],
  ["area", "notes", "Anything else", "Deadlines, constraints, questions…"]];
const fromURL = () => { const q = new URLSearchParams(location.search).get("service"); return q && byInq[q] ? q : null; };
const setURL = inq => { const u = new URL(location.href); inq ? u.searchParams.set("service", inq) : u.searchParams.delete("service"); history.replaceState(history.state, "", u); };
const fields = inq => SV.F[inq] || SV.F.general;
const name = inq => { const s = byInq[inq]; return s ? s.t : "—"; };
const thumb = s => s.k === "general" ? null : SV.src(s, "img", s.svg || s.raw ? "" : "-small");
// a value -> display string
const show = (f, v) => { if (v == null || v === "" || (Array.isArray(v) && !v.length)) return "";
  if (f[0] === "file") return v.map(x => x.name || x).join(", ");
  if (f[0] === "date") { const d = new Date(v + "T12:00"); return isNaN(d) ? v : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
  return Array.isArray(v) ? v.join(", ") : String(v).trim(); };
const missing = (inq, vals) => [...fields(inq), ...COMMON].filter(f => f[4] && !show(f, vals[f[1]])).map(f => f[1]);
const badEmail = v => !!v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const text = (inq, vals) => {
  const L = [`Service: ${name(inq)}`, ""];
  fields(inq).forEach(f => { const v = show(f, vals[f[1]]); if (v) L.push(`${f[2]}: ${v}${f[0] === "file" ? " (attached separately)" : ""}`); });
  L.push("");
  COMMON.forEach(f => { const v = show(f, vals[f[1]]); if (v) L.push(`${f[2]}: ${v}`); });
  return L.join("\n");
};
const mailto = (inq, vals) => `mailto:${EMAIL}?subject=${encodeURIComponent("Project brief — " + name(inq))}&body=${encodeURIComponent(text(inq, vals))}`;
// the extra route some services carry (Web → Labs, Game → World, Apparel → Shop)
const side = inq => { const s = byInq[inq]; return s && s.ext ? { url: s.ext, t: s.extT } : null; };
window.WC_BRIEF = { ALL, GENERAL, byInq, COMMON, EMAIL, fromURL, setURL, fields, name, thumb, show, missing, badEmail, text, mailto, side };
})();
