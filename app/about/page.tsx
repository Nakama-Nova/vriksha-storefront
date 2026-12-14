import type { Metadata } from "next";
import { AboutView } from "@/components/AboutView";
import { getTexts } from "@/lib/api";

const TITLE = "Vriksha Studios | Three Generations of Wood Craft Since 1978";
const DESCRIPTION =
  "Discover the Moorpa family's woodworking legacy since 1978. Three generations of traditional temple replicas, fine wood carvings, furniture and handcrafted creations.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "Traditional wood carving",
    "wooden temple replicas",
    "handcrafted wooden furniture",
    "Indian wood artisans",
    "custom wood carvings",
  ],
  alternates: { canonical: "/about" },
};

export const revalidate = 60;

export default async function AboutPage() {
  return <AboutView texts={await getTexts()} />;
}
