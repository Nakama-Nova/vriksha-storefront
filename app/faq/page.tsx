import type { Metadata } from "next";
import { FaqView } from "@/components/FaqView";
import { getTexts } from "@/lib/api";

export const metadata: Metadata = { title: "Questions and answers" };
export const revalidate = 60;

export default async function FaqPage() {
  return <FaqView texts={await getTexts()} />;
}
