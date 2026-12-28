import { serviceContent } from "@/app/services/service-content";
import { ServiceDetailTemplate } from "@/components/services/ServiceDetailTemplate";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";

const PATH = "/services/business-taxi-services";

export const generateMetadata = () => builtinMetadata(PATH);

export default async function BusinessTaxiServicesPage() {
  return <ServiceDetailTemplate content={serviceContent["business-taxi-services"]} page={await getBuiltinPage(PATH)} />;
}
