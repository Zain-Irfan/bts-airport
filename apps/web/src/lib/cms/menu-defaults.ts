import type { FooterMenu, HeaderMenu, MenuLink, OpeningHours } from "@/lib/cms/types";
import { airportTransferLinks, serviceLinks } from "@/lib/site-nav-data";

const link = (label: string, url: string): MenuLink => ({ id: `${label}-${url}`, label, url, newTab: false });

export const DEFAULT_HEADER: HeaderMenu = {
  items: [
    { ...link("Home", "/"), children: [] },
    { ...link("Airport Transfers", "/airport-transfers"), children: airportTransferLinks.map((l) => link(l.label, l.href)) },
    { ...link("Services", "/services"), children: serviceLinks.map((l) => link(l.label, l.href)) },
    { ...link("About Us", "/about-us"), children: [] },
    { ...link("Help and support", "/help-and-support"), children: [] },
  ],
  button: { label: "Book now", url: "/#quote", newTab: false },
};

export const DEFAULT_FOOTER: FooterMenu = {
  blurb:
    "Pre-booked airport transfers and private hire across London, with fixed fares and professional, licensed drivers.",
  columns: [
    {
      id: "airports",
      title: "Airport transfers",
      links: [
        link("Heathrow Airport", "/airport-transfers/heathrow"),
        link("Gatwick Airport", "/airport-transfers/gatwick"),
        link("London City Airport", "/airport-transfers/london-city"),
        link("Luton Airport", "/airport-transfers/luton"),
        link("Stansted Airport", "/airport-transfers/stansted"),
        link("Southend Airport", "/airport-transfers/southend"),
      ],
    },
    {
      id: "plan",
      title: "Plan your journey",
      links: [
        link("London Hotel Transfer", "/london-hotel-transfers"),
        link("London Station Taxi", "/london-station-taxi"),
        link("London Taxi", "/london-taxi"),
        link("Taxi Booking App", "/taxi-booking-app"),
        link("Fare Calculator", "/taxi-fare-calculator"),
      ],
    },
    {
      id: "company",
      title: "Company",
      links: [
        link("About Us", "/about-us"),
        link("Services", "/services"),
        link("Help & Support", "/help-and-support"),
        link("Drive With Us", "/drive-with-us"),
      ],
    },
  ],
  bottomLinks: [link("Terms & Conditions", "/terms-and-conditions"), link("Privacy Policy", "/privacy-policy")],
};

export const DEFAULT_HOURS: OpeningHours = {
  always: true,
  days: Array.from({ length: 7 }, () => ({ closed: false, open: "09:00", close: "18:00" })),
};
