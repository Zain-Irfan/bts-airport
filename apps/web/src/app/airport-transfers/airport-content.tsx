import type { AirportCityContent } from "@/components/airports/AirportCityPageTemplate";

/** Default copy for the airport pages. Admins can override it in Admin → Pages. */
export const airportContent = {
  "heathrow": {
    airportName: "Heathrow",
    pillLabel: "Heathrow transfers",
    headline: (
      <>
        Book your Heathrow
        {" "}<br />
        <span className="text-foreground">
          airport transfer
        </span>
      </>
    ),
    subtitle:
      "Reliable pickups, fixed pricing, professional drivers, and 24/7 support across every Heathrow terminal.",
    heroImage: "/images/heathrow-exterior.jpg",
    storyImages: {
      intro: "/images/heathrow-terminal5-couple.jpg",
      reliable: "/images/heathrow-driver-loading.jpg",
      inter: "/images/heathrow-mpv-family.jpg",
      gateway: "/images/british-airways-plane.jpg",
    },
    intro: [
      "With MRM Executive Voyage, experience the convenience of professional airport pickup. Book your Heathrow airport taxi online and share your flight number for real-time tracking. From the moment you land, our driver is ready to assist with luggage and deliver a comfortable journey to your doorstep.",
      "Leave the responsibility of organising your Heathrow transfer to us. Our meticulously maintained fleet and professional drivers handle trips to and from every London airport with confidence.",
      "Complimentary waiting time and 24/7 availability guarantee a seamless travel experience that gets you to your destination on time.",
    ],
    reliable: [
      "MRM Executive Voyage designed its taxi service to transform every journey into an experience of comfort and refinement. Get a bespoke transfer into London with our reliable Heathrow airport taxi.",
      "Our Heathrow transfer is not just point A to point B — it elevates your travel with quiet, opulent service worthy of the executive standard.",
      "Trust MRM Executive Voyage to turn an ordinary airport transfer into an exceptional experience.",
    ],
    interAirport: [
      "We keep your inter-airport travel in total control. Whether it's Gatwick to Heathrow or Heathrow to Stansted, our service is built for speed, precision, and peace of mind.",
      "MRM Executive Voyage drivers know every London airport route by heart and adapt instantly to delays, traffic, and terminal changes.",
      "Book your London-to-London airport transfer today and travel with confidence.",
    ],
    gateway: [
      "A clear pickup plan turns a stressful transfer into a smooth one. Don't get lost across Heathrow's vast terminals — pre-book your taxi for total peace of mind.",
      "Our driver will meet you at arrivals holding a name board. With ample buffer time built in, you'll arrive at your terminal well in advance of your flight.",
    ],
    terminals: [
      "Terminal 2 — The Queen's Terminal",
      "Terminal 3",
      "Terminal 4",
      "Terminal 5",
    ],
    faqs: [
      {
        q: "How early should I book my Heathrow transfer?",
        a: "Bookings can be made anytime, but we recommend at least 6–12 hours in advance for the best vehicle availability.",
      },
      {
        q: "What happens if my flight is delayed?",
        a: "We monitor live flight status and automatically adjust your pickup so your driver is there when you land — no extra charge for delays.",
      },
      {
        q: "Do you provide child seats?",
        a: "Yes. Infant, child, and booster seats are available on request during booking, free of charge.",
      },
      {
        q: "Which Heathrow terminal will my driver use?",
        a: "Share your flight details at booking — we'll route your driver to the correct terminal automatically.",
      },
      {
        q: "Is meet-and-greet available at Heathrow?",
        a: "Yes — opt for meet-and-greet at booking and your driver will wait in arrivals with an MRM Executive Voyage name board.",
      },
    ],
  },
  "gatwick": {
    airportName: "Gatwick",
    pillLabel: "Gatwick transfers",
    headline: (
      <>
        Book your Gatwick
        {" "}<br />
        <span className="text-foreground">
          airport transfer
        </span>
      </>
    ),
    subtitle:
      "Smooth Gatwick airport pickups and drop-offs with fixed fares and trusted local drivers.",
    heroImage: "/images/gatwick-sign.jpg",
    storyImages: {
      intro: "/images/gatwick-service.jpg",
      reliable: "/images/executive-passenger.jpg",
      inter: "/images/heathrow-mpv-family.jpg",
      gateway: "/images/mpv-airport-boarding.jpg",
    },
    intro: [
      "With MRM Executive Voyage, book Gatwick transfers in minutes and travel with complete peace of mind. We coordinate pickups around your flight details and terminal timing.",
      "Whether you are heading into Central London or any nearby city, our professional drivers make your journey comfortable and punctual.",
      "Enjoy fixed pricing and reliable support from booking to drop-off.",
    ],
    reliable: [
      "Our Gatwick airport taxi service focuses on punctual pickups, clean vehicles, and experienced drivers who understand airport travel demands.",
      "From business rides to family travel, we deliver dependable transfers with clear communication and route efficiency.",
      "Book early and enjoy seamless airport-to-door transport with no last-minute stress.",
    ],
    interAirport: [
      "Switching airports in London is easier with our inter-airport transfer service. We help you stay on schedule between flights.",
      "From Gatwick to Heathrow, Luton, Stansted, or London City, our drivers know the fastest and most reliable routes.",
      "Plan ahead and travel between terminals without uncertainty.",
    ],
    gateway: [
      "Travel with confidence to and from Gatwick using our pre-booked transfer service designed for speed, comfort, and reliability.",
      "Our drivers assist with luggage, track flight updates, and ensure timely drop-offs across London and surrounding areas.",
      "Book your Gatwick ride in advance and enjoy a stress-free journey from terminal to destination.",
    ],
    terminals: ["North Terminal", "South Terminal"],
    faqs: [
      {
        q: "How early should I book my Gatwick airport transfer?",
        a: "We recommend booking 6–12 hours in advance to secure your preferred vehicle and schedule.",
      },
      {
        q: "Do you cover both Gatwick terminals?",
        a: "Yes — we provide pickup and drop-off for both North and South terminals.",
      },
      {
        q: "Can I book a Gatwick to Heathrow transfer?",
        a: "Yes — our inter-airport transfer service covers Gatwick to Heathrow and every other London airport.",
      },
    ],
  },
  "luton": {
    airportName: "Luton",
    pillLabel: "Luton transfers",
    headline: (
      <>
        Book your Luton
        {" "}<br />
        <span className="text-foreground">
          airport transfer
        </span>
      </>
    ),
    subtitle:
      "Affordable and reliable Luton airport taxis with transparent fares and professional drivers.",
    heroImage: "/images/airport-fleet-aerial.jpg",
    storyImages: {
      intro: "/images/mpv-airport-boarding.jpg",
      reliable: "/images/luxury-car-interior.jpg",
      inter: "/images/heathrow-mpv-family.jpg",
      gateway: "/images/executive-passenger.jpg",
    },
    intro: [
      "Our Luton transfer service is designed for convenience, punctual arrivals, and comfortable travel across London.",
      "Share your trip details and our professional drivers will manage timing, luggage support, and route planning.",
      "Travel confidently with fixed pricing and reliable 24/7 assistance.",
    ],
    reliable: [
      "We provide trusted Luton airport taxis with courteous drivers and efficient airport pickup management.",
      "From business to family trips, every transfer is handled with professionalism and punctuality.",
      "Reserve early for a smooth, fixed-fare journey to or from Luton.",
    ],
    interAirport: [
      "We provide fast inter-airport transfers from Luton to Heathrow, Gatwick, Stansted, and London City.",
      "Our drivers optimize routes so you can switch airports with less stress and better timing.",
      "Book ahead to travel between airports confidently.",
    ],
    gateway: [
      "Avoid last-minute travel issues with a pre-booked Luton taxi service tailored to your schedule.",
      "Our team coordinates terminal pickups and smooth drop-offs across London and nearby cities.",
      "Experience reliable airport transfers with comfort, timing, and support.",
    ],
    faqs: [
      {
        q: "How early should I book a Luton airport transfer?",
        a: "Book 6–12 hours in advance for better availability and smoother scheduling.",
      },
      {
        q: "Do you provide late-night Luton pickups?",
        a: "Yes — our service runs 24/7, including early-morning and late-night arrivals.",
      },
      {
        q: "Can I book a Luton-to-Heathrow transfer?",
        a: "Yes — we handle inter-airport rides between Luton and all major London airports.",
      },
    ],
  },
  "stansted": {
    airportName: "Stansted",
    pillLabel: "Stansted transfers",
    headline: (
      <>
        Book your Stansted
        {" "}<br />
        <span className="text-foreground">
          airport transfer
        </span>
      </>
    ),
    subtitle:
      "Trusted Stansted airport rides with fixed fares, professional drivers, and 24/7 support.",
    heroImage: "/images/airport-fleet-aerial.jpg",
    storyImages: {
      intro: "/images/mpv-airport-boarding.jpg",
      reliable: "/images/executive-passenger.jpg",
      inter: "/images/heathrow-mpv-family.jpg",
      gateway: "/images/luxury-car-interior.jpg",
    },
    intro: [
      "Our Stansted transfer service makes airport travel easy with punctual pickups, reliable routing, and fixed fares.",
      "Whether you are travelling for work or vacation, our professional drivers ensure smooth door-to-door comfort.",
      "Book your journey in advance and avoid airport transport stress.",
    ],
    reliable: [
      "We provide dependable Stansted taxis with clean vehicles and experienced drivers for hassle-free transfers.",
      "Each journey is planned for punctual arrivals, safe travel, and stress-free terminal access.",
      "Reserve now for an efficient Stansted transfer experience.",
    ],
    interAirport: [
      "Use our inter-airport transfer service to connect Stansted with Heathrow, Gatwick, Luton, or London City.",
      "Our drivers keep your journey efficient with route planning and timing support.",
      "Book early to keep your transfer schedule fully under control.",
    ],
    gateway: [
      "Plan your Stansted ride in advance and travel with confidence from terminal to destination.",
      "Our service includes flight tracking, professional support, and smooth pickups.",
      "Choose MRM Executive Voyage for a reliable and comfortable Stansted airport transfer.",
    ],
    faqs: [
      {
        q: "How early should I book a Stansted airport transfer?",
        a: "Book at least 6–12 hours in advance for better vehicle availability.",
      },
      {
        q: "Do you monitor Stansted flight arrivals?",
        a: "Yes — we monitor flight timing and adjust pickups when schedules change.",
      },
      {
        q: "Can I transfer from Stansted to Heathrow?",
        a: "Yes — we provide direct inter-airport transfers between Stansted and Heathrow.",
      },
    ],
  },
  "london-city": {
    airportName: "London City",
    pillLabel: "London City transfers",
    headline: (
      <>
        Book your London City
        {" "}<br />
        <span className="text-foreground">
          airport transfer
        </span>
      </>
    ),
    subtitle:
      "Fast, premium transfers designed for London City Airport business and executive travel.",
    heroImage: "/images/executive-passenger.jpg",
    storyImages: {
      intro: "/images/hotel-chauffeur.jpg",
      reliable: "/images/luxury-car-interior.jpg",
      inter: "/images/heathrow-mpv-family.jpg",
      gateway: "/images/gatwick-service.jpg",
    },
    intro: [
      "Our London City Airport transfer service is ideal for business schedules, fast arrivals, and efficient city connections.",
      "From terminal pickup to office, hotel, or home drop-off, we deliver a reliable and premium transfer experience.",
      "Travel with fixed pricing and experienced drivers who value punctuality.",
    ],
    reliable: [
      "Our London City taxi service combines speed, comfort, and professionalism for smooth airport travel.",
      "We focus on timely pickups and high-standard vehicle quality for executive and family trips.",
      "Pre-book your ride for a dependable transfer every time.",
    ],
    interAirport: [
      "We offer fast inter-airport transfers from London City to Heathrow, Gatwick, Stansted, and Luton.",
      "Our drivers optimize your route and timing for smooth airport switching.",
      "Book in advance and keep your travel plans fully under control.",
    ],
    gateway: [
      "Navigate London City Airport transfers with confidence through our pre-booked, professional taxi service.",
      "We simplify pickups, luggage support, and timely drop-offs across London locations.",
      "Choose MRM Executive Voyage for a smooth, premium, and dependable transfer experience.",
    ],
    faqs: [
      {
        q: "How early should I book a London City airport transfer?",
        a: "Book 6–12 hours earlier to secure your preferred time and vehicle type.",
      },
      {
        q: "Is London City transfer suitable for business travellers?",
        a: "Yes — this route is ideal for business travel with quick airport-to-city connections.",
      },
      {
        q: "Can I transfer from London City to Heathrow?",
        a: "Yes — we provide direct inter-airport transfers from London City to Heathrow and beyond.",
      },
    ],
  },
  "southend": {
    airportName: "Southend",
    pillLabel: "Southend transfers",
    headline: (
      <>
        Book your Southend
        {" "}<br />
        <span className="text-foreground">
          airport transfer
        </span>
      </>
    ),
    subtitle:
      "Reliable Southend airport transfers with easy pre-booking and clear trip details.",
    heroImage: "/images/mpv-airport-boarding.jpg",
    storyImages: {
      intro: "/images/luxury-car-interior.jpg",
      reliable: "/images/executive-passenger.jpg",
      inter: "/images/heathrow-mpv-family.jpg",
      gateway: "/images/british-airways-plane.jpg",
    },
    intro: [
      "Travel between Southend Airport and London with confidence. Our pre-booked transfer service handles every step — from pickup timing to luggage support.",
      "Whether you're commuting for work or starting a holiday, our drivers ensure a smooth, comfortable ride at a fixed fare.",
      "Pre-book today and enjoy stress-free Southend transfers, day or night.",
    ],
    reliable: [
      "Our Southend transfer service is built on consistent quality — clean vehicles, punctual drivers, and clear communication.",
      "We optimize every route so your journey to or from the airport stays efficient and predictable.",
      "Reserve your ride early for a calm, dependable transfer experience.",
    ],
    interAirport: [
      "Connect Southend with Heathrow, Gatwick, Luton, Stansted, or London City through our inter-airport transfer service.",
      "We track flight schedules and traffic to keep your airport-switching plan on time.",
      "Book ahead to stay fully in control of every transfer leg.",
    ],
    gateway: [
      "MRM Executive Voyage makes Southend transfers simple — one pre-booked ride from terminal to your destination.",
      "Our team coordinates timing and logistics so you can focus on travelling, not on transport.",
      "Choose MRM Executive Voyage for a reliable, comfortable, and well-priced Southend airport transfer.",
    ],
    faqs: [
      {
        q: "How early should I book a Southend airport transfer?",
        a: "Book 6–12 hours in advance to lock in the best vehicle and route.",
      },
      {
        q: "Do you cover Southend-to-Central-London routes?",
        a: "Yes — Southend to any London zone is available at a fixed fare.",
      },
      {
        q: "Is Southend included in your inter-airport service?",
        a: "Yes — we connect Southend with every major London airport.",
      },
    ],
  },
} satisfies Record<string, AirportCityContent>;

export type AirportSlug = keyof typeof airportContent;
