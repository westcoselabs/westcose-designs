/**
 * What the note is about. Each topic is a stamp on the contact card, and the order
 * matches the pictures in public/experience/contact/stamps.webp.
 */
export const topics = [
  { id: "hello", label: "Say hi", subject: "Just saying hi",
    example: "Hey Brandon, I saw the Dead Coast boards and had a question about…" },
  { id: "identity", label: "Logo & brand", subject: "Logo & brand",
    example: "We’re opening a coffee shop this spring and need a logo for the sign and the cups…" },
  { id: "illustration", label: "Illustration", subject: "Illustration",
    example: "I’d like a character drawn for our team, something we can use on shirts and stickers…" },
  { id: "apparel", label: "Apparel", subject: "Apparel & merch",
    example: "We need a shirt back and a hat for our summer event. About 40 people…" },
  { id: "packaging", label: "Packaging", subject: "Packaging & labels",
    example: "We’re launching three hot sauces and need a label for each. We have the bottle template…" },
  { id: "print", label: "Print", subject: "Cards, flyers & signs",
    example: "We’re running a night market and need a street poster and a smaller flyer…" },
  { id: "web", label: "Web design", subject: "Web design",
    example: "Our bakery needs a new site with the menu and a way to order custom cakes…" },
  { id: "game", label: "Game art", subject: "Game artwork",
    example: "We need storefront signs and stickers for a coastal town in our skateboarding game…" },
] as const;

export type TopicId = (typeof topics)[number]["id"];
export const topicIds = topics.map((topic) => topic.id) as [TopicId, ...TopicId[]];
export const topicById = (id: TopicId) => topics.find((topic) => topic.id === id)!;
