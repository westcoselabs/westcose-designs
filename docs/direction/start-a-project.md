# Start a Project · a few lines are enough

**Page** `/start-a-project/` · **Primary action** **Send project brief**

Anyone who has seen enough to reach out should be able to write and send the first message in one pass. Keep the name and email needed to reply, plus a description that gives Brandon something to respond to. An optional project type, reference or production detail can make the reply more specific.

## What the mockups leave out

| Mockup | Carry forward | Change for the next pass |
| --- | --- | --- |
| [A · The brief sheet](../../design/page-concepts/start-a-project-a.html) | The readable form, service-specific prompts and a compact way to see what the brief contains. | Put the first input beside the introduction and keep the full required path visible. Use the side space for one example or the project that brought the visitor here. |
| [B · Guided conversation](../../design/page-concepts/start-a-project-b.html) | The approachable question wording, preselected service and ability to revisit answers. | Put the conversational prompts in a short form. Let the visitor write, edit and send in one pass. Use the site’s existing submission flow for the actual send. |

## Page sequence

### 1. Put writing the brief in the first viewport

Make the project description the first thing someone can do. Place the form next to a compact studio introduction on desktop. Stack the intro and form directly on a phone. Lead with one short example, with **Email Brandon** nearby as a second way to reach him.

> **Tell me what you need made.** A few lines about the project are enough. I’ll read what you send and reply with the next questions or, when there’s enough detail, a quote.
>
> “We’re opening a coffee shop this spring. We have a name and some sketches, and we’d like a logo we can use on a sign and cups.”

### 2. Keep the brief relevant

| In the form | What the visitor can do |
| --- | --- |
| **What are you making?** | Describe what they need and where it will be used. Include a reference URL here if they have one. A visitor needing several deliverables can name them in the same brief. |
| **Project type** | See the type carried over from Services or a story. Change it in place. Default general arrivals or unknown service values to **Not sure yet**, so someone can send the brief with that option selected. |
| **Your name and email** | Give Brandon the information needed to reply. Use visible labels, normal autofill and useful error messages. |
| **Optional details** | Add a company, target date or timing, budget range or useful production detail. Offer a short hint for the chosen service, such as garment type and quantities for merch or a vendor template for packaging if it is already available. |

If a Work story sent the visitor here, show a small **Reference** row naming the project they saw and allow them to remove it. Resolve the proposed `project` URL value against a visible project record and include the reference in the studio brief once verified. Keep the typed description when the user changes the service. Use project slugs for context and keep personal answers in the form payload. The current service preselection can support the first pass while reference handoff is added. [Work brief](work.md) · [Existing service mapping](../../lib/interior/inquiry.ts)

### 3. Confirm what actually happened

Keep **Send project brief** adjacent to the fields and show a sending state while the existing contact flow runs. On accepted submission, show **Brief received**, the reply email and what Brandon will do next. A mail link should say **Email Brandon** or **Open email draft** according to what it opens. If submission fails, leave the answers in place, show the relevant error beside its field, and let the visitor retry. Keep the privacy link near the send action.

Use the existing project brief form, schema and contact endpoint as the implementation starting point. Both HTML mockups prepare an email draft. Preserve the production form’s verified success and retry states. Use the configured email address as the fallback, including for visitors without JavaScript. The current intro-call path opens a request email, so label it **Request an intro call** until it points to a real booking calendar. Keep the response text tied to the studio’s confirmed expectations. [Form](../../components/forms/project-brief-form.tsx) · [Contact configuration](../../lib/contact.ts)

## Evidence for the next design pass

- A direct arrival can describe the work, enter a name and email, and send with **Not sure yet** selected. Check that empty optional answers stay valid and that examples are usable at phone widths.
- From an apparel service action, show the selected service and a relevant optional prompt. From MNT, verify the Illustration choice and the project reference when that handoff is available. Changing service and correcting validation errors preserve the visitor’s description.
- Verify success only after the contact flow accepts the brief. Check an invalid email and a failed submission with retry, and confirm the email fallback is reachable.
