import { serviceContent } from "@/app/services/service-content";
import { ServiceDetailTemplate } from "@/components/services/ServiceDetailTemplate";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";

const PATH = "/taxi-quote";

export const generateMetadata = () => builtinMetadata(PATH);

export default async function TaxiQuotePage() {
  return <ServiceDetailTemplate content={serviceContent["a-to-b-taxi"]} page={await getBuiltinPage(PATH)} />;
}
