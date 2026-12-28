import { AirportCityPageTemplate } from "@/components/airports/AirportCityPageTemplate";
import { builtinMetadata, getBuiltinPage } from "@/lib/cms/pages";
import { airportContent } from "../airport-content";

const PATH = "/airport-transfers/heathrow";

export const generateMetadata = () => builtinMetadata(PATH);

export default async function HeathrowAirportTransfersPage() {
  return <AirportCityPageTemplate content={airportContent["heathrow"]} page={await getBuiltinPage(PATH)} />;
}
