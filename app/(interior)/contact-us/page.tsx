import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import { ContactCard } from "@/components/interior/contact/contact-card";
import { getEditorialContent } from "@/lib/content/editorial";
import { editorialMetadata } from "@/lib/content/editorial-metadata";
import "@/components/interior/service-designs/service-fonts.css";
import "@/components/interior/contact/contact.css";

async function contactDocument() {
  const pages = await getEditorialContent();
  return pages.find((page) => page.type === "page" && page.slug === "contact-us");
}

export async function generateMetadata(): Promise<Metadata> {
  const contact = await contactDocument();
  return contact ? editorialMetadata(contact) : {};
}

export default async function ContactPage() {
  const contact = await contactDocument();
  if (!contact) notFound();
  preload("/experience/contact/letters.webp", { as: "image" });
  return <ContactCard />;
}
