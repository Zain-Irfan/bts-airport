import { PageExtras } from "@/components/cms/PageParts";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import { getHomeFleet } from "@/lib/home-fleet";
import HomePageClient from "./HomePageClient";

export const generateMetadata = () => builtinMetadata("/");

export default async function HomePage() {
  // Cached with the page; admin edits to vehicle types or page content refresh it (see refreshPublicPages).
  const [fleet, page] = await Promise.all([getHomeFleet(), getBuiltinPage("/")]);
  return (
    <HomePageClient
      fleet={fleet}
      texts={page.texts}
      customH1={page.customH1}
      faqs={page.faqs}
      extras={<PageExtras page={page} />}
    />
  );
}
