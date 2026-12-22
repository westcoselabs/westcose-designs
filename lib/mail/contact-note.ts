import { topicById } from "../contact-topics";
import { studioContact } from "../contact";
import type { ContactNote } from "../validation/contact-note";

const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" };
const html = (value: string) => value.replace(/[&<>'"]/g, (character) => escapes[character]);
const lines = (value: string) => html(value).replace(/\r?\n/g, "<br>");
const replies = { email: "Email", text: "Text message", call: "Phone call" } as const;

/** Short enough to read out over the phone, and printed on the visitor's receipt. */
export const noteReference = (id: string) => id.replaceAll("-", "").slice(0, 8).toUpperCase();

/** The visitor's address is unverified, so only a plain name is ever repeated back to it. */
function greeting(name: string) {
  const first = name.split(/\s+/)[0];
  return /^[\p{L}\p{M}'’-]{2,30}$/u.test(first) ? `Hi ${first},` : "Hi there,";
}

const card = (content: string) =>
  `<!doctype html><html lang="en"><body style="margin:0;padding:28px 12px;background:#14110e"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#f7eedb;border-radius:14px;color:#1a1512;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.55"><tr><td style="padding:26px 28px 8px"><strong style="font-size:21px;letter-spacing:4px;text-transform:uppercase">Post card</strong><br><span style="font-family:Consolas,Menlo,monospace;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#6c6250">WestCose Designs &middot; Bakersfield, California</span></td></tr><tr><td style="padding:14px 28px 28px">${content}</td></tr></table></td></tr></table></body></html>`;

export function studioNotice(note: ContactNote) {
  const topic = topicById(note.topic);
  const reference = noteReference(note.submissionId);
  const rows: [string, string, string?][] = [
    ["Name", note.name],
    ["Email", note.email, `mailto:${note.email}`],
    ...(note.phone ? [["Phone", note.phone, `tel:${note.phone.replace(/[^\d+]/g, "")}`] as [string, string, string]] : []),
    ["Reply by", replies[note.reply]],
    ["About", topic.subject],
    ["Reference", reference],
  ];
  const table = rows
    .map(([label, value, href]) => {
      const cell = href ? `<a href="${html(href)}" style="color:#b23a0a">${html(value)}</a>` : html(value);
      return `<tr><th align="left" style="padding:5px 18px 5px 0;font-size:13px;font-weight:normal;color:#6c6250;white-space:nowrap">${label}</th><td style="padding:5px 0">${cell}</td></tr>`;
    })
    .join("");
  return {
    subject: `${topic.subject}: a card from ${note.name}`,
    text: [note.note, "", ...rows.map(([label, value]) => `${label}: ${value}`)].join("\n"),
    html: card(
      `<p style="margin:0 0 20px;font-size:18px">${lines(note.note)}</p><table role="presentation" cellpadding="0" cellspacing="0" style="border-top:1px solid #d8c9a8;padding-top:12px;width:100%">${table}</table>`,
    ),
  };
}

/** Never repeats the note, so the form cannot be used to send someone else a message. */
export function visitorReceipt(note: ContactNote) {
  const how = { email: "write back to this address", text: "text you", call: "call you" }[note.reply];
  const body = [
    greeting(note.name),
    `Your card made it to the studio. I’ll read it and ${how} within one business day.`,
    `If something can’t wait, call or text ${studioContact.phone}. You can also reply to this email with anything you forgot.`,
  ];
  const reference = `Reference ${noteReference(note.submissionId)}`;
  const footer = "You’re getting this because someone entered this address at westcosedesigns.com. If that wasn’t you, you can ignore it.";
  return {
    subject: "Your card made it to WestCose",
    text: [...body, "Brandon Francis\nWestCose Designs", reference, footer].join("\n\n"),
    html: card(
      `${body.map((line) => `<p style="margin:0 0 14px">${html(line)}</p>`).join("")}<p style="margin:0 0 20px"><strong>Brandon Francis</strong><br>WestCose Designs</p><p style="margin:0;border-top:1px solid #d8c9a8;padding-top:12px;font-size:12px;color:#6c6250">${html(reference)}<br>${html(footer)}</p>`,
    ),
  };
}
