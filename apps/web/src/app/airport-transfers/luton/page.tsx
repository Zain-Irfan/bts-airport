import { AirportCityPageTemplate } from "@/components/airports/AirportCityPageTemplate";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import { airportContent } from "../airport-content";

const PATH = "/airport-transfers/luton";

export const generateMetadata = () => builtinMetadata(PATH);

export default async function LutonAirportTransfersPage() {
  return <AirportCityPageTemplate content={airportContent["luton"]} page={await getBuiltinPage(PATH)} />;
}
