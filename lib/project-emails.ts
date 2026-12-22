import type { ProjectInquiry } from "./validation/project-inquiry";

function escapeHtml(text: string) {
  return text.replace(
    /[&<>'"]/g,
    (ch) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;",
      })[ch] ?? ch,
  );
}

const show = (text: string) => escapeHtml(text).replace(/\r\n?|\n/g, "<br>");
const mono =
  "font:700 11px/16px 'Courier New',monospace;letter-spacing:1.6px;text-transform:uppercase";
const wrap = "overflow-wrap:anywhere;word-break:break-word";
const body = "font:16px/25px Arial,Helvetica,sans-serif;color:#231e1a;" + wrap;
const paper = "#fff9ed";
const ink = "#151311";
const orange = "#ff6425";
const label = (title: string) =>
  `<div style="${mono};color:#76563d;margin:0 0 7px">${title}</div>`;

// Keep the wordmark and layout legible with external images disabled in Gmail.
function stationery(
  inquiry: ProjectInquiry,
  preview: string,
  eyebrow: string,
  heading: string,
  content: string,
) {
  const ref = inquiry.submissionId.slice(0, 8).toUpperCase();
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(eyebrow)} | WestCose Designs</title>
<style>@media only screen and (max-width:480px){.wc-pad{padding-left:20px!important;padding-right:20px!important}.wc-title{font-size:34px!important;line-height:36px!important}.wc-outer{padding:12px 6px!important}}</style>
</head><body style="margin:0;background-color:#ece7dd">
<div style="display:none;overflow:hidden;max-height:0;opacity:0;mso-hide:all">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#ece7dd"><tr><td align="center" class="wc-outer" style="padding:28px 12px">
<!--[if mso]><table role="presentation" width="600"><tr><td><![endif]-->
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="${paper}" style="max-width:600px;table-layout:fixed;border-radius:16px">
<tr><td class="wc-pad" bgcolor="${ink}" style="border-radius:16px 16px 0 0;padding:24px 34px 0">
<table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr>
<td style="font:900 24px/24px Arial,Helvetica,sans-serif;color:${paper};letter-spacing:-1.3px">WestCose<span style="color:${orange}">.</span><br><span style="${mono};color:${paper};letter-spacing:4px">Designs</span></td>
<td align="right" style="${mono};color:#eedec8;letter-spacing:0.8px">WC&ndash;${escapeHtml(ref)}</td>
</tr></table></td></tr>
<tr><td class="wc-pad" bgcolor="${ink}" style="padding:30px 34px 27px;border-bottom:5px solid ${orange}">
<div style="${mono};color:#ff9d64;margin-bottom:9px">${escapeHtml(eyebrow)}</div>
<h1 class="wc-title" style="margin:0;font:900 44px/46px 'Arial Black',Arial,sans-serif;letter-spacing:-1.8px;text-transform:uppercase;color:${paper};${wrap}">${escapeHtml(heading)}<span style="color:${orange}">.</span></h1></td></tr>
<tr><td class="wc-pad" style="padding:28px 34px 30px;${body}" align="left">${content}</td></tr>
<tr><td class="wc-pad" bgcolor="#f2e9d7" style="padding:18px 34px;border-radius:0 0 16px 16px;border-top:1px dashed #bdac94;word-break:break-all">
<div style="${mono};color:#44382e">WestCose Designs &nbsp;/&nbsp; Bakersfield, CA</div>
<div style="font:12px/18px 'Courier New',monospace;color:#6e5a47;margin-top:4px">Reference &nbsp;${escapeHtml(inquiry.submissionId)}</div></td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
}

export function buildInternalHtml(inquiry: ProjectInquiry) {
  const {
    projectType,
    name,
    company,
    email,
    projectSummary,
    budget,
    timeline,
    production,
  } = inquiry;
  const details = [
    ["Budget", budget],
    ["Timeline", timeline],
    ["Production", production],
  ]
    .map(
      ([key, value]) => `<tr>
<th scope="row" align="left" valign="top" style="width:34%;padding:13px 8px 13px 0;border-top:1px solid #dfd4c2;${mono};letter-spacing:0.4px;color:#68513c">${key}</th>
<td valign="top" style="padding:10px 0;border-top:1px solid #dfd4c2;${body}">${show(value || "Not provided")}</td></tr>`,
    )
    .join("");
  const address = "mailto:" + encodeURIComponent(email).replace("%40", "@");
  const reply =
    address +
    "?subject=" +
    encodeURIComponent("Your WestCose project — " + projectType);
  return stationery(
    inquiry,
    [name, company, budget, timeline].filter(Boolean).join(" · "),
    "New project brief",
    projectType === "Not Sure Yet" ? "Project inquiry" : projectType,
    `${label("Client")}
<div style="font:700 23px/29px Arial,sans-serif;letter-spacing:-.5px;color:${ink};${wrap}">${show(name)}</div>
${company ? `<div style="${body}">${show(company)}</div>` : ""}
<a href="${escapeHtml(address)}" style="font:16px/25px Arial,sans-serif;color:#9d370e;text-decoration:underline;word-break:break-all">${escapeHtml(email)}</a>
<div style="margin-top:25px">${label("Project summary")}</div>
<div style="margin-bottom:24px;${body}">${show(projectSummary)}</div>
<table width="100%" cellspacing="0" cellpadding="0" style="table-layout:fixed;border-collapse:collapse;border-bottom:1px solid #dfd4c2">${details}</table>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:25px"><tr><td bgcolor="${orange}" style="border-radius:26px;mso-padding-alt:14px 23px">
<a href="${escapeHtml(reply)}" style="display:inline-block;padding:14px 23px;color:${ink};text-decoration:none;font:700 16px/20px Arial,sans-serif;border-radius:26px">Reply to client &nbsp;&#8599;</a>
</td></tr></table>
<div style="margin-top:12px;font:13px/19px Arial,sans-serif;color:#695946">You can also reply directly to this email.</div>`,
  );
}

export function confirmationLine(inquiry: ProjectInquiry) {
  return inquiry.projectType === "Not Sure Yet"
    ? "We received your project brief."
    : `We received your ${inquiry.projectType.toLowerCase()} project brief.`;
}

export function buildConfirmationHtml(inquiry: ProjectInquiry) {
  return stationery(
    inquiry,
    confirmationLine(inquiry),
    "Start a project",
    "Brief received",
    `<p style="margin:0 0 16px">Hi ${show(inquiry.name)},</p>
<p style="margin:0 0 16px">${escapeHtml(confirmationLine(inquiry))} We’ll review the details and follow up with any questions.</p>
<p style="margin:0 0 20px">If you’d like to add a reference or update your timeline, reply to this email.</p>
<strong>Brandon Francis</strong><br>WestCose Designs`,
  );
}
