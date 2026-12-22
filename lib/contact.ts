/**
 * Studio contact points for the closing call to action and the footer.
 * There is no form: every way in opens a real conversation with the studio.
 */
export const studioContact = {
  email: "westcose.co@gmail.com",
  phone: "(612) 741-7277",
  dial: "+16127417277",
  // Set to a Cal.com / Calendly URL once booking is live. Until then the
  // intro-call request is a prefilled email.
  bookingUrl: null as string | null,
  availability: "Now booking",
  season: "Winter ’27",
} as const;

function mailto(subject: string, body?: string) {
  const params = [`subject=${encodeURIComponent(subject)}`];
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${studioContact.email}?${params.join("&")}`;
}

export const emailHref = `mailto:${studioContact.email}`;

/** A brief by email: the prompts a form would have asked, without the form. */
export const startProjectHref = mailto(
  "New project — WestCose Designs",
  [
    "Hi WestCose,",
    "",
    "What we’re building:",
    "",
    "What needs to change:",
    "",
    "Timeline:",
    "",
    "Budget range:",
    "",
    "Links / references:",
    "",
  ].join("\n"),
);

export const introCallHref =
  studioContact.bookingUrl ??
  mailto(
    "Intro call — WestCose Designs",
    [
      "Hi WestCose,",
      "",
      "I’d like to book a 20-minute intro call.",
      "",
      "Times that work for me:",
      "",
      "What it’s about:",
      "",
    ].join("\n"),
  );
