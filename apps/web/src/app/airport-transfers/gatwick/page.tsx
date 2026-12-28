import { AirportCityPageTemplate } from "@/components/airports/AirportCityPageTemplate";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import { airportContent } from "../airport-content";

const PATH = "/airport-transfers/gatwick";

export const generateMetadata = () => builtinMetadata(PATH);

export default async function GatwickAirportTransfersPage() {
  return <AirportCityPageTemplate content={airportContent["gatwick"]} page={await getBuiltinPage(PATH)} />;
}
