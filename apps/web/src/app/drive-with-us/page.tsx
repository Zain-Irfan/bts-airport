import { PageBreadcrumbs, PageExtras } from "@/components/cms/PageParts";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import DriveWithUsClient from "./DriveWithUsClient";

export const generateMetadata = () => builtinMetadata("/drive-with-us");

export default async function DriveWithUsPage() {
  const page = await getBuiltinPage("/drive-with-us");
  return (
    <DriveWithUsClient
      h1={page.h1}
      texts={page.texts}
      breadcrumbs={<PageBreadcrumbs page={page} />}
      extras={<PageExtras page={page} />}
    />
  );
}
