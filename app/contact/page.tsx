import type { Metadata } from "next";
import { ContactView } from "@/components/ContactView";
import { getTexts } from "@/lib/api";

export const metadata: Metadata = { title: "Contact" };
export const revalidate = 60;

export default async function ContactPage() {
  return <ContactView texts={await getTexts()} />;
}
