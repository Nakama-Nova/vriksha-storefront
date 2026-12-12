import { HomeView } from "@/components/HomeView";
import { getTexts } from "@/lib/api";

export const revalidate = 60;

export default async function Home() {
  return <HomeView texts={await getTexts()} />;
}
