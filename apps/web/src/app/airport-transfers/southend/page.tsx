import { AirportCityPageTemplate } from "@/components/airports/AirportCityPageTemplate";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import { airportContent } from "../airport-content";

const PATH = "/airport-transfers/southend";

export const generateMetadata = () => builtinMetadata(PATH);

export default async function SouthendAirportTransfersPage() {
  return <AirportCityPageTemplate content={airportContent["southend"]} page={await getBuiltinPage(PATH)} />;
}
