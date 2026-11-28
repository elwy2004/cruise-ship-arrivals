import type { Locale } from "@/i18n/config";
import type { Faq } from "./faqs";
import type { PhotoKey } from "./images";

/**
 * Nile cruise page.
 *
 * Like the excursions, the routes below are SAMPLE itineraries describing the
 * classic Luxor–Aswan options. Boats, dates, cabins and prices are confirmed
 * in writing with each quote; nothing here names a vessel or a price.
 */

type NileText = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  text: string;
  introTitle: string;
  intro: string[];
  waysTitle: string;
  ways: { title: string; text: string; points: string[] }[];
  routesTitle: string;
  routesText: string;
  routes: { name: string; length: string; text: string; stops: string[] }[];
  sightsTitle: string;
  sights: { title: string; text: string }[];
  cruiseTitle: string;
  cruiseText: string[];
  sampleNote: string;
  faqTitle: string;
  faqs: Faq[];
  ctaTitle: string;
  ctaText: string;
};

export const nilePhotos: { hero: PhotoKey; intro: PhotoKey; strip: PhotoKey[] } = {
  hero: "luxorFelucca",
  intro: "luxorKarnak",
  strip: ["guestsKarnak", "luxorHatshepsut", "guestsMedinetHabu"],
};

const en: NileText = {
  metaTitle: "Nile Cruises: Luxor to Aswan",
  metaDescription:
    "Private-planned Nile cruises between Luxor and Aswan: classic cruise boats or smaller sailing dahabiyas, 3, 4 and 7-night routes, and how to combine one with your ocean cruise.",
  eyebrow: "Nile cruises",
  title: "Sail the Nile between Luxor and Aswan",
  text: "Before or after your ocean cruise, spend a few days on the river that made Egypt. We help you choose the boat, the route and the dates, and plan the transfers around your ship.",
  introTitle: "Why a Nile cruise",
  intro: [
    "Most of ancient Egypt's great temples stand on the banks of the Nile between Luxor and Aswan. A river cruise lets you see them in order, with your cabin travelling alongside you, and with quiet hours on deck between the visits.",
    "A shore excursion from Safaga gives you a single long day in Luxor. A Nile cruise turns that into several unhurried days: Karnak and the Valley of the Kings, then Edfu, Kom Ombo and Aswan, without packing and unpacking.",
  ],
  waysTitle: "Two ways to sail",
  ways: [
    {
      title: "Classic Nile cruise boat",
      text: "Multi-deck river boats with a restaurant, sun deck and pool. They follow the established Luxor–Aswan schedule and include guided visits along the way.",
      points: ["Usually 3, 4 or 7 nights", "Wide choice of dates", "Good value for the sites included"],
    },
    {
      title: "Dahabiya",
      text: "A traditional sailing boat with a handful of cabins. Dahabiyas moor at quieter spots and islands that the larger boats pass by, at a slower and more personal pace.",
      points: ["Usually 4 to 5 nights", "Small groups, or the whole boat for your party", "Sailing when the wind allows"],
    },
  ],
  routesTitle: "Dahabiya programmes",
  routesText:
    "The four programmes sailed by our dahabiyas between Esna, Luxor and Aswan. Each boat’s page shows which routes it sails.",
  routes: [
    {
      name: "Esna to Aswan",
      length: "5 days, 4 nights",
      text: "The core sailing stretch, without the road days. Four nights on board. From €890 per person sharing a double.",
      stops: ["Esna", "El Kab", "Edfu", "Gebel el-Silsila", "Kom Ombo", "Aswan"],
    },
    {
      name: "Aswan to Esna",
      length: "4 days, 3 nights",
      text: "The same river northbound, running with the current. Three nights on board. From €670 per person sharing a double.",
      stops: ["Aswan", "Kom Ombo", "Gebel el-Silsila", "Edfu", "Esna"],
    },
    {
      name: "Luxor and Aswan",
      length: "7 days, 6 nights",
      text: "The sailing route with both ends of the story: Thebes at the start, Nubia at the end. Price on request.",
      stops: ["Luxor: Karnak and Luxor Temple", "The West Bank, then Esna", "El Kab and Edfu", "Kom Ombo", "Aswan"],
    },
    {
      name: "Private charter",
      length: "Exclusive booking",
      text: "Take a whole dahabiya, for eight to twenty guests, on your own dates and route, at your own pace. Price on request.",
      stops: ["Choose your boat", "Set your own dates", "Shape the route, with extensions to Cairo or Abu Simbel"],
    },
  ],
  sightsTitle: "What you see along the river",
  sights: [
    { title: "Luxor", text: "Karnak, Luxor Temple, the Valley of the Kings and the Temple of Hatshepsut." },
    { title: "Edfu", text: "The Temple of Horus, one of the best preserved temples in Egypt." },
    { title: "Kom Ombo", text: "A double temple on a bend of the river, dedicated to Sobek and Horus." },
    { title: "Aswan", text: "The Temple of Philae, the High Dam, and felucca sails around the islands." },
  ],
  cruiseTitle: "Combining it with your ocean cruise",
  cruiseText: [
    "Many guests add a Nile cruise before boarding or after leaving their ship. Luxor is about 3 to 3.5 hours by road from Safaga, and Cairo is a short flight from Luxor and Aswan.",
    "Tell us your ship, your embarkation or disembarkation port and your dates, and we will suggest a Nile cruise that connects comfortably, with private transfers at each end.",
  ],
  sampleNote: "Boats, cabins, dates, inclusions and prices are confirmed in writing with your quote.",
  faqTitle: "Nile cruise questions",
  faqs: [
    {
      q: "Can I do a Nile cruise during a cruise port call?",
      a: "Not usually. A Nile cruise lasts several nights, so it fits before or after your ocean cruise. During a single port call, a day trip to Luxor from Safaga is the realistic option.",
    },
    {
      q: "Which is better, a cruise boat or a dahabiya?",
      a: "It depends on your pace. Cruise boats offer more facilities and dates; dahabiyas are smaller, quieter and moor in places the large boats cannot. We can describe both for your dates.",
    },
    {
      q: "Are guides included?",
      a: "Guided visits to the main sites are normally part of a Nile cruise programme. Guides in Italian or Spanish can be requested, and what is included is confirmed with your quote.",
    },
  ],
  ctaTitle: "Plan your Nile cruise",
  ctaText: "Tell us your dates and how you would like to travel. We reply with suitable boats and a quote. An enquiry is not a booking.",
};

const it: NileText = {
  metaTitle: "Crociere sul Nilo: da Luxor ad Assuan",
  metaDescription:
    "Crociere sul Nilo tra Luxor e Assuan organizzate su misura: motonavi classiche o piccole dahabiya a vela, itinerari di 3, 4 e 7 notti e come abbinarle alla tua crociera.",
  eyebrow: "Crociere sul Nilo",
  title: "Naviga sul Nilo tra Luxor e Assuan",
  text: "Prima o dopo la tua crociera in mare, trascorri qualche giorno sul fiume che ha creato l’Egitto. Ti aiutiamo a scegliere imbarcazione, itinerario e date, e organizziamo i trasferimenti in base alla tua nave.",
  introTitle: "Perché una crociera sul Nilo",
  intro: [
    "La maggior parte dei grandi templi dell’antico Egitto sorge sulle rive del Nilo tra Luxor e Assuan. Una crociera fluviale ti permette di visitarli in sequenza, con la tua cabina che viaggia con te e ore tranquille sul ponte tra una visita e l’altra.",
    "Un’escursione da Safaga ti regala una sola lunga giornata a Luxor. Una crociera sul Nilo la trasforma in diversi giorni senza fretta: Karnak e la Valle dei Re, poi Edfu, Kom Ombo e Assuan, senza fare e disfare le valigie.",
  ],
  waysTitle: "Due modi di navigare",
  ways: [
    {
      title: "Motonave classica",
      text: "Navi fluviali su più ponti con ristorante, solarium e piscina. Seguono il programma consolidato Luxor–Assuan e includono visite guidate lungo il percorso.",
      points: ["Di solito 3, 4 o 7 notti", "Ampia scelta di date", "Ottimo rapporto tra prezzo e siti inclusi"],
    },
    {
      title: "Dahabiya",
      text: "Una barca a vela tradizionale con poche cabine. Le dahabiya attraccano in luoghi e isole più tranquilli, ignorati dalle navi più grandi, con un ritmo più lento e personale.",
      points: ["Di solito 4–5 notti", "Piccoli gruppi, o l’intera barca per il tuo gruppo", "Navigazione a vela quando il vento lo consente"],
    },
  ],
  routesTitle: "Programmi in dahabiya",
  routesText:
    "I quattro programmi delle nostre dahabiya tra Esna, Luxor e Assuan. La pagina di ogni barca indica gli itinerari che naviga.",
  routes: [
    {
      name: "Da Esna ad Assuan",
      length: "5 giorni, 4 notti",
      text: "Il tratto essenziale a vela, senza giornate di trasferimento. Quattro notti a bordo. Da €890 a persona in doppia condivisa.",
      stops: ["Esna", "El Kab", "Edfu", "Gebel el-Silsila", "Kom Ombo", "Assuan"],
    },
    {
      name: "Da Assuan a Esna",
      length: "4 giorni, 3 notti",
      text: "Lo stesso fiume verso nord, con la corrente a favore. Tre notti a bordo. Da €670 a persona in doppia condivisa.",
      stops: ["Assuan", "Kom Ombo", "Gebel el-Silsila", "Edfu", "Esna"],
    },
    {
      name: "Luxor e Assuan",
      length: "7 giorni, 6 notti",
      text: "La rotta a vela con entrambi i capi della storia: Tebe all’inizio, la Nubia alla fine. Prezzo su richiesta.",
      stops: ["Luxor: Karnak e Tempio di Luxor", "La riva ovest, poi Esna", "El Kab ed Edfu", "Kom Ombo", "Assuan"],
    },
    {
      name: "Charter privato",
      length: "Prenotazione esclusiva",
      text: "Prenota un’intera dahabiya, da otto a venti ospiti, nelle date e sull’itinerario che scegli, al tuo ritmo. Prezzo su richiesta.",
      stops: ["Scegli la barca", "Fissa le tue date", "Disegna l’itinerario, con estensioni al Cairo o ad Abu Simbel"],
    },
  ],
  sightsTitle: "Cosa vedrai lungo il fiume",
  sights: [
    { title: "Luxor", text: "Karnak, il Tempio di Luxor, la Valle dei Re e il Tempio di Hatshepsut." },
    { title: "Edfu", text: "Il Tempio di Horus, uno dei templi meglio conservati d’Egitto." },
    { title: "Kom Ombo", text: "Un tempio doppio su un’ansa del fiume, dedicato a Sobek e a Horus." },
    { title: "Assuan", text: "Il Tempio di Philae, la Grande Diga e giri in feluca tra le isole." },
  ],
  cruiseTitle: "Come abbinarla alla tua crociera",
  cruiseText: [
    "Molti ospiti aggiungono una crociera sul Nilo prima dell’imbarco o dopo lo sbarco dalla nave. Luxor dista circa 3–3,5 ore di strada da Safaga, e il Cairo è a un breve volo da Luxor e Assuan.",
    "Indicaci nave, porto di imbarco o sbarco e date: ti proporremo una crociera sul Nilo con coincidenze comode e trasferimenti privati a entrambi i capi.",
  ],
  sampleNote: "Imbarcazioni, cabine, date, servizi inclusi e prezzi sono confermati per iscritto con il preventivo.",
  faqTitle: "Domande sulla crociera sul Nilo",
  faqs: [
    {
      q: "Posso fare una crociera sul Nilo durante uno scalo della nave?",
      a: "Di solito no. Una crociera sul Nilo dura diverse notti, quindi si abbina a prima o dopo la tua crociera in mare. Durante un singolo scalo, l’opzione realistica è una giornata a Luxor da Safaga.",
    },
    {
      q: "Meglio una motonave o una dahabiya?",
      a: "Dipende dal ritmo che preferisci. Le motonavi offrono più servizi e più date; le dahabiya sono più piccole, più tranquille e attraccano dove le grandi navi non possono. Possiamo descriverti entrambe per le tue date.",
    },
    {
      q: "Le guide sono incluse?",
      a: "Le visite guidate ai siti principali fanno normalmente parte del programma di una crociera sul Nilo. Su richiesta sono disponibili guide in italiano o in spagnolo; cosa è incluso viene confermato con il preventivo.",
    },
  ],
  ctaTitle: "Pianifica la tua crociera sul Nilo",
  ctaText: "Indicaci le date e come desideri viaggiare. Ti risponderemo con le imbarcazioni adatte e un preventivo. Una richiesta non è una prenotazione.",
};

const es: NileText = {
  metaTitle: "Cruceros por el Nilo: de Luxor a Asuán",
  metaDescription:
    "Cruceros por el Nilo entre Luxor y Asuán planificados a medida: barcos clásicos o pequeñas dahabiyas de vela, rutas de 3, 4 y 7 noches y cómo combinarlos con tu crucero.",
  eyebrow: "Cruceros por el Nilo",
  title: "Navega por el Nilo entre Luxor y Asuán",
  text: "Antes o después de tu crucero por mar, pasa unos días en el río que creó Egipto. Te ayudamos a elegir el barco, la ruta y las fechas, y organizamos los traslados según tu barco.",
  introTitle: "Por qué un crucero por el Nilo",
  intro: [
    "La mayoría de los grandes templos del antiguo Egipto se alzan a orillas del Nilo entre Luxor y Asuán. Un crucero fluvial te permite verlos en orden, con tu camarote viajando contigo y horas tranquilas en cubierta entre visita y visita.",
    "Una excursión desde Safaga te da un único día largo en Luxor. Un crucero por el Nilo lo convierte en varios días sin prisas: Karnak y el Valle de los Reyes, después Edfu, Kom Ombo y Asuán, sin hacer y deshacer maletas.",
  ],
  waysTitle: "Dos formas de navegar",
  ways: [
    {
      title: "Barco de crucero clásico",
      text: "Barcos fluviales de varias cubiertas con restaurante, solárium y piscina. Siguen el programa habitual Luxor–Asuán e incluyen visitas guiadas por el camino.",
      points: ["Normalmente 3, 4 o 7 noches", "Amplia elección de fechas", "Buena relación entre precio y lugares incluidos"],
    },
    {
      title: "Dahabiya",
      text: "Un barco de vela tradicional con pocos camarotes. Las dahabiyas amarran en lugares e islas más tranquilos por los que pasan de largo los barcos grandes, a un ritmo más pausado y personal.",
      points: ["Normalmente 4 a 5 noches", "Grupos pequeños, o el barco entero para tu grupo", "Navegación a vela cuando el viento lo permite"],
    },
  ],
  routesTitle: "Programas en dahabiya",
  routesText:
    "Los cuatro programas de nuestras dahabiyas entre Esna, Luxor y Asuán. La página de cada barco indica las rutas que navega.",
  routes: [
    {
      name: "De Esna a Asuán",
      length: "5 días, 4 noches",
      text: "El tramo esencial de navegación, sin días de carretera. Cuatro noches a bordo. Desde €890 por persona en doble compartida.",
      stops: ["Esna", "El Kab", "Edfu", "Gebel el-Silsila", "Kom Ombo", "Asuán"],
    },
    {
      name: "De Asuán a Esna",
      length: "4 días, 3 noches",
      text: "El mismo río hacia el norte, a favor de corriente. Tres noches a bordo. Desde €670 por persona en doble compartida.",
      stops: ["Asuán", "Kom Ombo", "Gebel el-Silsila", "Edfu", "Esna"],
    },
    {
      name: "Luxor y Asuán",
      length: "7 días, 6 noches",
      text: "La ruta a vela con los dos extremos de la historia: Tebas al principio, Nubia al final. Precio a consultar.",
      stops: ["Luxor: Karnak y Templo de Luxor", "La orilla oeste, después Esna", "El Kab y Edfu", "Kom Ombo", "Asuán"],
    },
    {
      name: "Chárter privado",
      length: "Reserva exclusiva",
      text: "Reserva una dahabiya entera, de ocho a veinte huéspedes, en tus fechas y con tu ruta, a tu propio ritmo. Precio a consultar.",
      stops: ["Elige tu barco", "Fija tus fechas", "Diseña la ruta, con extensiones a El Cairo o Abu Simbel"],
    },
  ],
  sightsTitle: "Lo que verás a lo largo del río",
  sights: [
    { title: "Luxor", text: "Karnak, el Templo de Luxor, el Valle de los Reyes y el Templo de Hatshepsut." },
    { title: "Edfu", text: "El Templo de Horus, uno de los templos mejor conservados de Egipto." },
    { title: "Kom Ombo", text: "Un templo doble en un meandro del río, dedicado a Sobek y a Horus." },
    { title: "Asuán", text: "El Templo de Philae, la Presa Alta y paseos en faluca entre las islas." },
  ],
  cruiseTitle: "Cómo combinarlo con tu crucero",
  cruiseText: [
    "Muchos viajeros añaden un crucero por el Nilo antes de embarcar o después de dejar su barco. Luxor está a unas 3 a 3,5 horas por carretera de Safaga, y El Cairo está a un vuelo corto de Luxor y Asuán.",
    "Indícanos tu barco, tu puerto de embarque o desembarque y tus fechas, y te propondremos un crucero por el Nilo que conecte con comodidad, con traslados privados en ambos extremos.",
  ],
  sampleNote: "Los barcos, camarotes, fechas, servicios incluidos y precios se confirman por escrito con tu presupuesto.",
  faqTitle: "Preguntas sobre el crucero por el Nilo",
  faqs: [
    {
      q: "¿Puedo hacer un crucero por el Nilo durante una escala?",
      a: "Normalmente no. Un crucero por el Nilo dura varias noches, así que encaja antes o después de tu crucero por mar. Durante una sola escala, la opción realista es una excursión de un día a Luxor desde Safaga.",
    },
    {
      q: "¿Qué es mejor, un barco de crucero o una dahabiya?",
      a: "Depende de tu ritmo. Los barcos de crucero ofrecen más servicios y fechas; las dahabiyas son más pequeñas, más tranquilas y amarran donde los barcos grandes no pueden. Podemos describirte ambas opciones para tus fechas.",
    },
    {
      q: "¿Los guías están incluidos?",
      a: "Las visitas guiadas a los lugares principales suelen formar parte del programa de un crucero por el Nilo. Puedes solicitar guías en español o en italiano; lo que se incluye se confirma con tu presupuesto.",
    },
  ],
  ctaTitle: "Planifica tu crucero por el Nilo",
  ctaText: "Indícanos tus fechas y cómo te gustaría viajar. Te responderemos con los barcos adecuados y un presupuesto. Una solicitud no es una reserva.",
};

const nile: Record<Locale, NileText> = { en, it, es };

export function getNile(locale: Locale): NileText {
  return nile[locale];
}
