import { z } from "zod";
import { topicIds } from "../contact-topics";

export const REPLY_OPTIONS = ["email", "text", "call"] as const;
export const NOTE_LIMIT = 3_000;

/** The contact card. Name, email and a note are enough; a phone number is only needed to call or text back. */
export const contactNoteSchema = z
  .object({
    submissionId: z.string().uuid("Refresh the page and try again."),
    topic: z.enum(topicIds, { error: "Pick a stamp." }),
    note: z
      .string()
      .trim()
      .min(10, "Write a few words first.")
      .max(NOTE_LIMIT, "Keep the note under 3,000 characters."),
    // Line breaks have no place in a name, and the name is used in mail headers.
    name: z
      .string()
      .trim()
      .min(2, "Add your name.")
      .max(100, "Keep your name under 100 characters.")
      .regex(/^[^\p{Cc}<>]+$/u, "Use letters for your name."),
    email: z
      .string()
      .trim()
      .max(254, "Check the email address.")
      .email("Check the email address."),
    phone: z.string().trim().max(40, "Check the phone number.").optional(),
    reply: z.enum(REPLY_OPTIONS),
    website: z.string().max(200).optional(),
  })
  .strict()
  .superRefine((value, context) => {
    const digits = value.phone?.replace(/\D/g, "").length ?? 0;
    const odd = value.phone && (digits < 7 || digits > 15 || /[^\d\s()+.\-x#]/i.test(value.phone));
    if (odd || (value.reply !== "email" && !value.phone))
      context.addIssue({
        code: "custom",
        path: ["phone"],
        message: odd ? "Check the phone number." : `Add a number to ${value.reply}.`,
      });
  });

export type ContactNote = z.infer<typeof contactNoteSchema>;
export const CONTACT_NOTE_FIELDS = ["note", "name", "email", "phone"] as const satisfies readonly (keyof ContactNote)[];
export type ContactNoteField = (typeof CONTACT_NOTE_FIELDS)[number];
