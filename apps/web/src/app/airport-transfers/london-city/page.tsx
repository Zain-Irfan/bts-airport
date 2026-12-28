import { AirportCityPageTemplate } from "@/components/airports/AirportCityPageTemplate";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import { airportContent } from "../airport-content";

const PATH = "/airport-transfers/london-city";

export const generateMetadata = () => builtinMetadata(PATH);

export default async function LondonCityAirportTransfersPage() {
  return <AirportCityPageTemplate content={airportContent["london-city"]} page={await getBuiltinPage(PATH)} />;
}
