import { AirportCityPageTemplate } from "@/components/airports/AirportCityPageTemplate";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import { airportContent } from "../airport-content";

const PATH = "/airport-transfers/stansted";

export const generateMetadata = () => builtinMetadata(PATH);

export default async function StanstedAirportTransfersPage() {
  return <AirportCityPageTemplate content={airportContent["stansted"]} page={await getBuiltinPage(PATH)} />;
}
