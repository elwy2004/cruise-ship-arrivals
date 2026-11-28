/**
 * The four dahabiyas, as published on the owner's own websites. Editing happens
 * in the admin once imported; this file only seeds the first copy.
 *
 * The Azhar comes only from dahabiyatours.com; the other three only from
 * dahabiyat.com, as the owner decided on 2026-11-01.
 */

type T = { en: string; it: string; es: string };
const t = (en: string, it: string, es: string): T => ({ en, it, es });

const mediaPhoto = (id: string, file: string, source: "fleet" | "azhar", alt: T, caption: T, position?: string) => ({
  id,
  src: `/photos/dahabiyas/${file}`,
  alt,
  caption,
  photographer: source === "fleet" ? "Cleopatra Dahabiyat" : "Azhar Dahabiya",
  sourceUrl: source === "fleet" ? "https://dahabiyat.com/en" : "https://dahabiyatours.com/",
  position,
});

const nile = t("River Nile, Egypt", "Fiume Nilo, Egitto", "Río Nilo, Egipto");

export const dahabiyaPhotos = [
  mediaPhoto("dhbQueenExterior", "queen-exterior.jpg", "fleet", t("Queen Cleopatra dahabiya under sail at sunset", "La dahabiya Queen Cleopatra a vela al tramonto", "La dahabiya Queen Cleopatra navegando a vela al atardecer"), nile, "50% 88%"),
  mediaPhoto("dhbQueenCabin", "queen-cabin.jpg", "fleet", t("A cabin on Queen Cleopatra with a window on the Nile", "Una cabina della Queen Cleopatra con finestra sul Nilo", "Un camarote del Queen Cleopatra con ventana al Nilo"), nile),
  mediaPhoto("dhbQueenSalon", "queen-salon.jpg", "fleet", t("The lounge on board Queen Cleopatra", "Il salotto a bordo della Queen Cleopatra", "El salón a bordo del Queen Cleopatra"), nile),
  mediaPhoto("dhbRoyalExterior", "royal-exterior.jpg", "fleet", t("Royal Cleopatra dahabiya with its two sails raised", "La dahabiya Royal Cleopatra con le due vele spiegate", "La dahabiya Royal Cleopatra con sus dos velas izadas"), nile),
  mediaPhoto("dhbRoyalCabin", "royal-cabin.jpg", "fleet", t("A cabin on Royal Cleopatra", "Una cabina della Royal Cleopatra", "Un camarote del Royal Cleopatra"), nile),
  mediaPhoto("dhbRoyalSalon", "royal-salon.jpg", "fleet", t("The lounge on board Royal Cleopatra", "Il salotto a bordo della Royal Cleopatra", "El salón a bordo del Royal Cleopatra"), nile),
  mediaPhoto("dhbPrincessExterior", "princess-exterior.jpg", "fleet", t("Princess Cleopatra dahabiya on the Nile", "La dahabiya Princess Cleopatra sul Nilo", "La dahabiya Princess Cleopatra en el Nilo"), nile),
  mediaPhoto("dhbPrincessCabin", "princess-cabin.jpg", "fleet", t("A cabin on Princess Cleopatra with windows on two sides", "Una cabina della Princess Cleopatra con finestre su due lati", "Un camarote del Princess Cleopatra con ventanas a dos lados"), nile),
  mediaPhoto("dhbPrincessSalon", "princess-salon.jpg", "fleet", t("The lounge on board Princess Cleopatra", "Il salotto a bordo della Princess Cleopatra", "El salón a bordo del Princess Cleopatra"), nile),
  mediaPhoto("dhbAzharExterior", "azhar-exterior.webp", "azhar", t("Azhar dahabiya lit up at dusk with its sails raised", "La dahabiya Azhar illuminata al crepuscolo con le vele spiegate", "La dahabiya Azhar iluminada al anochecer con las velas izadas"), nile),
  mediaPhoto("dhbAzharTwilight", "azhar-twilight.webp", "azhar", t("Azhar dahabiya lit up at twilight, reflected in the Nile", "La dahabiya Azhar illuminata al crepuscolo, riflessa nel Nilo", "La dahabiya Azhar iluminada al anochecer, reflejada en el Nilo"), nile),
  mediaPhoto("dhbAzharDeck", "azhar-deck.webp", "azhar", t("The deck of Azhar at sunset under its sail", "Il ponte della Azhar al tramonto sotto la vela", "La cubierta del Azhar al atardecer bajo la vela"), nile),
  mediaPhoto("dhbAzharTwin", "azhar-twin.webp", "azhar", t("A twin suite on board Azhar", "Una suite twin a bordo della Azhar", "Una suite twin a bordo del Azhar"), nile),
  mediaPhoto("dhbAzharAerial", "azhar-aerial.webp", "azhar", t("Aerial view of Azhar sailing on the Nile", "Veduta aerea della Azhar in navigazione sul Nilo", "Vista aérea del Azhar navegando por el Nilo"), nile),
  mediaPhoto("dhbAzharSuite", "azhar-suite.webp", "azhar", t("A king suite on board Azhar", "Una suite king a bordo della Azhar", "Una suite king a bordo del Azhar"), nile),
  mediaPhoto("dhbAzharDining", "azhar-dining.webp", "azhar", t("The restaurant on board Azhar", "Il ristorante a bordo della Azhar", "El restaurante a bordo del Azhar"), nile),
];

// ── Shared fleet details (dahabiyat.com) ────────────────────────────────────

const esnaToAswan = t("Esna to Aswan", "Da Esna ad Assuan", "De Esna a Asuán");
const aswanToEsna = t("Aswan to Esna", "Da Assuan a Esna", "De Asuán a Esna");
const luxorAswan = t("Luxor and Aswan", "Luxor e Assuan", "Luxor y Asuán");
const charter = t("Private charter", "Charter privato", "Chárter privado");
const onRequest = t("On request", "Su richiesta", "A consultar");
const nights4 = t("5 days, 4 nights", "5 giorni, 4 notti", "5 días, 4 noches");
const nights3 = t("4 days, 3 nights", "4 giorni, 3 notti", "4 días, 3 noches");
const nights6 = t("7 days, 6 nights", "7 giorni, 6 notti", "7 días, 6 noches");
const wholeBoat = t("Exclusive booking", "Prenotazione esclusiva", "Reserva exclusiva");

const fleetSouth = {
  name: esnaToAswan,
  length: nights4,
  price: t("From €890 per person sharing a double. Single supplement €680.", "Da €890 a persona in doppia condivisa. Supplemento singola €680.", "Desde €890 por persona en doble compartida. Suplemento individual €680."),
};
const fleetNorth = {
  name: aswanToEsna,
  length: nights3,
  price: t("From €670 per person sharing a double. Single supplement €510.", "Da €670 a persona in doppia condivisa. Supplemento singola €510.", "Desde €670 por persona en doble compartida. Suplemento individual €510."),
};
const fleetLong = { name: luxorAswan, length: nights6, price: onRequest };
const privateCharter = { name: charter, length: wholeBoat, price: onRequest };

const fleetRatesNote = t(
  "Scheduled departures need a minimum of 2 cabins. Rates and dates are confirmed in writing with your quote.",
  "Le partenze programmate richiedono un minimo di 2 cabine. Tariffe e date sono confermate per iscritto con il preventivo.",
  "Las salidas programadas requieren un mínimo de 2 camarotes. Las tarifas y fechas se confirman por escrito con tu presupuesto.",
);

const fleetDays = [
  { title: t("Day 1: Esna", "Giorno 1: Esna", "Día 1: Esna"), text: t("Board in the afternoon, sail out past the lock and moor on an island for the first night.", "Imbarco nel pomeriggio, uscita oltre la chiusa e primo ormeggio su un’isola.", "Embarque por la tarde, salida pasada la esclusa y primer amarre en una isla.") },
  { title: t("Day 2: El Kab and Edfu", "Giorno 2: El Kab ed Edfu", "Día 2: El Kab y Edfu"), text: t("The painted rock tombs at El Kab in the morning; the Temple of Horus at Edfu before dusk.", "Le tombe dipinte di El Kab la mattina; il tempio di Horus a Edfu prima del tramonto.", "Las tumbas pintadas de El Kab por la mañana; el templo de Horus en Edfu antes del anochecer.") },
  { title: t("Day 3: Gebel el-Silsila", "Giorno 3: Gebel el-Silsila", "Día 3: Gebel el-Silsila"), text: t("The sandstone quarries that built half of ancient Egypt, then a long afternoon under sail.", "Le cave di arenaria che costruirono metà dell’Egitto antico, poi un lungo pomeriggio a vela.", "Las canteras de arenisca que levantaron medio Egipto antiguo y una larga tarde a vela.") },
  { title: t("Day 4: Kom Ombo", "Giorno 4: Kom Ombo", "Día 4: Kom Ombo"), text: t("The double temple to Sobek and Haroeris at first light, and the camel market at Daraw.", "Il tempio doppio di Sobek e Haroeris alle prime luci, e il mercato dei cammelli di Daraw.", "El templo doble de Sobek y Haroeris al amanecer, y el mercado de camellos de Daraw.") },
  { title: t("Day 5: Aswan", "Giorno 5: Assuan", "Día 5: Asuán"), text: t("Disembark after breakfast. Philae and the granite quarries can be added before you leave.", "Sbarco dopo colazione. Philae e le cave di granito si possono aggiungere prima di partire.", "Desembarque tras el desayuno. Se pueden añadir Filé y las canteras de granito antes de partir.") },
];

const fleetIncluded = [
  t("Full board on board: all meals, tea and coffee", "Pensione completa a bordo: tutti i pasti, tè e caffè", "Pensión completa a bordo: todas las comidas, té y café"),
  t("Air-conditioned cabin with private bathroom", "Cabina con aria condizionata e bagno privato", "Camarote con aire acondicionado y baño privado"),
  t("Egyptologist guide for all listed visits", "Guida egittologa per tutte le visite indicate", "Guía egiptólogo para todas las visitas indicadas"),
  t("Transfers between airport, hotel and boat", "Trasferimenti tra aeroporto, hotel e barca", "Traslados entre aeropuerto, hotel y barco"),
  t("Wi-Fi on board (fair use)", "Wi-Fi a bordo (uso corretto)", "Wi-Fi a bordo (uso razonable)"),
  t("Filtered drinking water throughout", "Acqua filtrata per tutto il viaggio", "Agua filtrada durante todo el viaje"),
  t("All sailing and mooring fees", "Tutte le tasse di navigazione e ormeggio", "Todas las tasas de navegación y amarre"),
];
const fleetExcluded = [
  t("International and domestic flights", "Voli internazionali e interni", "Vuelos internacionales y nacionales"),
  t("Egyptian entry visa", "Visto d’ingresso in Egitto", "Visado de entrada a Egipto"),
  t("Temple and monument entry tickets", "Biglietti d’ingresso a templi e monumenti", "Entradas a templos y monumentos"),
  t("Soft drinks, beer, wine and spirits", "Bibite, birra, vino e superalcolici", "Refrescos, cerveza, vino y licores"),
  t("Gratuities for crew and guide", "Mance per equipaggio e guida", "Propinas para la tripulación y el guía"),
  t("Optional excursions (Abu Simbel, hot-air balloon)", "Escursioni facoltative (Abu Simbel, mongolfiera)", "Excursiones opcionales (Abu Simbel, globo aerostático)"),
];

const guests = t("Guests", "Ospiti", "Huéspedes");
const suites = t("Suites", "Suite", "Suites");
const cabins = t("Cabins", "Cabine", "Camarotes");
const crew = t("Crew", "Equipaggio", "Tripulación");
const length = t("Length", "Lunghezza", "Eslora");
const built = t("Launched", "Varata", "Botado");
const solar = t("Solar power", "Energia solare", "Energía solar");
const plain = (v: string) => t(v, v, v);
const fact = (label: T, value: T) => ({ label, value });

const windows = t("Panoramic river windows", "Vetrate panoramiche sul fiume", "Ventanales panorámicos al río");
const bath = t("Private bathroom with bathtub", "Bagno privato con vasca", "Baño privado con bañera");
const sundeck = t("Full-length sundeck", "Solarium per tutta la lunghezza", "Cubierta solar completa");
const solarWater = t("Solar power and filtered water", "Energia solare e acqua filtrata", "Energía solar y agua filtrada");
const wifi = t("Wi-Fi throughout", "Wi-Fi in tutta la barca", "Wi-Fi en todo el barco");
const terrace = t("Suite with private terrace", "Suite con terrazza privata", "Suite con terraza privada");

/** Text lists are stored per language ({ en: [...], it: [...], es: [...] }), not per item. */
const texts = (items: T[]) => ({ en: items.map((i) => i.en), it: items.map((i) => i.it), es: items.map((i) => i.es) });

type Step = { title: T; text: T };
const step = (title: T, text: T): Step => ({ title, text });
const departure = (dates: T, nights: string) => ({ dates, length: t(`${nights} nights`, `${nights} notti`, `${nights} noches`) });

const azharSouthDays: Step[] = [
  step(t("Day 1: Esna and embarkation", "Giorno 1: Esna e imbarco", "Día 1: Esna y embarque"), t("Board the Azhar at Esna, settle into your cabin and sail to a first mooring beneath the palms as dinner is served on deck.", "Sali a bordo della Azhar a Esna, sistemati in cabina e naviga fino a un primo ormeggio sotto le palme mentre la cena viene servita in coperta.", "Sube a bordo del Azhar en Esna, instálate en tu camarote y navega hasta un primer amarre bajo las palmeras mientras se sirve la cena en cubierta.")),
  step(t("Day 2: El Kab and Edfu", "Giorno 2: El Kab ed Edfu", "Día 2: El Kab y Edfu"), t("Visit the rock tombs of El Kab, then the magnificent, near-perfect Temple of Horus at Edfu, reached by horse-drawn carriage.", "Visita le tombe rupestri di El Kab e poi il magnifico e quasi perfetto Tempio di Horus a Edfu, raggiunto in carrozza.", "Visita las tumbas rupestres de El Kab y luego el magnífico y casi perfecto Templo de Horus en Edfu, al que se llega en coche de caballos.")),
  step(t("Day 3: Gebel el-Silsila", "Giorno 3: Gebel el-Silsila", "Día 3: Gebel el-Silsila"), t("Explore the sandstone quarries and shrine of Gebel el-Silsila, a site closed to the large ships, then swim from the boat at sunset.", "Esplora le cave di arenaria e il santuario di Gebel el-Silsila, un sito precluso alle grandi navi, e fai il bagno dalla barca al tramonto.", "Explora las canteras de arenisca y el santuario de Gebel el-Silsila, un lugar vedado a los grandes barcos, y báñate desde el barco al atardecer.")),
  step(t("Day 4: Kom Ombo and Daraw", "Giorno 4: Kom Ombo e Daraw", "Día 4: Kom Ombo y Daraw"), t("The twin temple of Kom Ombo at dusk and the camel market at Daraw, before a final night at anchor under the stars.", "Il tempio doppio di Kom Ombo all’imbrunire e il mercato dei cammelli di Daraw, prima di un’ultima notte all’ancora sotto le stelle.", "El templo doble de Kom Ombo al anochecer y el mercado de camellos de Daraw, antes de una última noche fondeados bajo las estrellas.")),
  step(t("Day 5: Aswan", "Giorno 5: Assuan", "Día 5: Asuán"), t("Sail into Aswan past Kitchener's Island and disembark after breakfast, with the Nubian city spread before you.", "Naviga fino ad Assuan passando l’isola di Kitchener e sbarca dopo la colazione, con la città nubiana distesa davanti a te.", "Navega hasta Asuán pasando por la isla de Kitchener y desembarca tras el desayuno, con la ciudad nubia ante ti.")),
];

const quote = (text: string, author: string, detail: string) => ({ quote: text, author, detail });

export const dahabiyas = [
  {
    slug: "queen-cleopatra",
    name: "Queen Cleopatra",
    tagline: t("The intimate one", "L’intima", "La íntima"),
    summary: t(
      "Three cabins and a single terrace suite, small enough that a family or a group of friends can take the whole boat without it feeling empty.",
      "Tre cabine e un’unica suite con terrazza, abbastanza piccola perché una famiglia o un gruppo di amici prenda tutta la barca senza che sembri vuota.",
      "Tres camarotes y una única suite con terraza, lo bastante pequeña para que una familia o un grupo de amigos ocupe el barco entero sin que parezca vacío.",
    ),
    story: {
      en: ["Every room on Queen Cleopatra looks out on the water through full-width windows. With eight guests at most, nobody queues for anything, and you often have the river to yourselves."],
      it: ["Ogni camera della Queen Cleopatra guarda l’acqua da vetrate a tutta larghezza. Con al massimo otto ospiti nessuno fa la fila, e spesso il fiume è tutto per voi."],
      es: ["Todas las habitaciones del Queen Cleopatra dan al agua por ventanales de pared a pared. Con ocho huéspedes como máximo nadie hace cola, y a menudo tendréis el río para vosotros."],
    },
    facts: [fact(guests, t("Up to 8", "Fino a 8", "Hasta 8")), fact(suites, plain("1")), fact(cabins, plain("3"))],
    features: texts([terrace, windows, bath, sundeck, solarWater]),
    departures: [],
    routes: [fleetSouth, fleetNorth, privateCharter],
    ratesNote: fleetRatesNote,
    days: fleetDays,
    included: texts(fleetIncluded),
    excluded: texts(fleetExcluded),
    heroPhoto: "dhbQueenExterior",
    gallery: ["dhbQueenSalon", "dhbQueenCabin"],
    reviews: [
      quote("Highlight of our stay in Egypt. We ended up being the only tourists on the boat, so it felt magical — so much better than a normal cruise. The chef cooked great food and the whole crew was friendly and attentive.", "Thomas L", "London, United Kingdom · Oct 2023"),
      quote("Sailing down the Nile was one of my favourite experiences. A smaller ship with only a few cabins, so a more intimate setting — you get to know the crew and have input on the itinerary. The food tasted like home cooking, different every day.", "Patrick P", "Family of four · May 2024"),
      quote("Truly something special. The crew were incredibly kind and attentive, the food superb and fresh, the sightseeing fascinating. The musicians brought an evening to life with traditional music. We never wanted it to end.", "Gemma F", "Travelled with friends · Apr 2025"),
    ],
  },
  {
    slug: "royal-cleopatra",
    name: "Royal Cleopatra",
    tagline: t("The classic", "La classica", "La clásica"),
    summary: t(
      "Thirty-eight metres, eight cabins and ten crew, with seventy per cent of her power drawn from the roof. Launched in 2016.",
      "Trentotto metri, otto cabine, dieci membri di equipaggio e il settanta per cento dell’energia presa dal tetto. Varata nel 2016.",
      "Treinta y ocho metros, ocho camarotes, diez tripulantes y el setenta por ciento de su energía tomada del tejado. Botada en 2016.",
    ),
    story: {
      en: ["Royal Cleopatra is still the boat most guests picture when they imagine a dahabiya: two traditional sails, a full-length sundeck and sixteen guests at most."],
      it: ["La Royal Cleopatra è ancora la barca che quasi tutti immaginano sentendo «dahabiya»: due vele tradizionali, un solarium per tutta la lunghezza e al massimo sedici ospiti."],
      es: ["El Royal Cleopatra sigue siendo el barco que la mayoría imagina al oír «dahabiya»: dos velas tradicionales, una cubierta solar completa y dieciséis huéspedes como máximo."],
    },
    facts: [fact(guests, t("Up to 16", "Fino a 16", "Hasta 16")), fact(cabins, plain("8")), fact(crew, plain("10")), fact(length, plain("38 m")), fact(built, plain("2016")), fact(solar, plain("70%"))],
    features: texts([t("Two traditional sails", "Due vele tradizionali", "Dos velas tradicionales"), windows, bath, sundeck, solarWater, wifi]),
    departures: [],
    routes: [fleetSouth, fleetNorth, fleetLong, privateCharter],
    ratesNote: fleetRatesNote,
    days: fleetDays,
    included: texts(fleetIncluded),
    excluded: texts(fleetExcluded),
    heroPhoto: "dhbRoyalExterior",
    gallery: ["dhbRoyalSalon", "dhbRoyalCabin"],
    reviews: [],
  },
  {
    slug: "princess-cleopatra",
    name: "Princess Cleopatra",
    tagline: t("The largest", "La più grande", "La mayor"),
    summary: t(
      "Eight twin cabins and two king suites with private terraces: twenty guests at full occupancy, and the most generous cabins in the fleet at five metres by three.",
      "Otto cabine doppie e due suite king con terrazza privata: venti ospiti a pieno carico e le cabine più generose della flotta, cinque metri per tre.",
      "Ocho camarotes dobles y dos suites king con terraza privada: veinte huéspedes a plena ocupación y los camarotes más amplios de la flota, de cinco metros por tres.",
    ),
    story: {
      en: ["Princess Cleopatra is the largest boat in the fleet and still carries only twenty guests, a good size for a larger family or a group taking the whole boat."],
      it: ["La Princess Cleopatra è la barca più grande della flotta e porta comunque solo venti ospiti, una misura adatta a una famiglia numerosa o a un gruppo che prende tutta la barca."],
      es: ["El Princess Cleopatra es el barco más grande de la flota y aun así lleva solo veinte huéspedes, un buen tamaño para una familia numerosa o un grupo que ocupe el barco entero."],
    },
    facts: [fact(guests, t("Up to 20", "Fino a 20", "Hasta 20")), fact(suites, plain("2")), fact(cabins, plain("8"))],
    features: texts([t("King-bed suites", "Suite con letto king", "Suites con cama king"), terrace, windows, bath, sundeck, wifi]),
    departures: [],
    routes: [fleetSouth, fleetNorth, fleetLong, privateCharter],
    ratesNote: fleetRatesNote,
    days: fleetDays,
    included: texts(fleetIncluded),
    excluded: texts(fleetExcluded),
    heroPhoto: "dhbPrincessExterior",
    gallery: ["dhbPrincessSalon", "dhbPrincessCabin"],
    reviews: [],
  },
  {
    slug: "azhar",
    name: "Azhar",
    tagline: t("Luxury Nile sailing", "Navigazione di lusso sul Nilo", "Navegación de lujo por el Nilo"),
    summary: t(
      "A handcrafted lateen-sail dahabiya for just sixteen guests: unhurried, intimate, and moored each night where the great cruisers never go.",
      "Una dahabiya a vela latina costruita a mano per soli sedici ospiti: lenta, intima e ormeggiata ogni notte dove le grandi navi da crociera non arrivano mai.",
      "Una dahabiya de vela latina hecha a mano para solo dieciséis huéspedes: pausada, íntima y amarrada cada noche donde los grandes cruceros nunca llegan.",
    ),
    story: {
      en: [
        "Built in the traditional manner from warm hardwoods and dressed with mashrabiya screens, the Azhar pairs the romance of a bygone age with the comfort of a private yacht.",
        "Her shallow draft lets her moor on deserted islands and reach temples the big ships sail straight past. When the wind is fair the engines fall silent and she moves on canvas alone.",
        "The eight suites are named Papyrus, Lotus, Camelia, Lily, Rose, Jasmin, Violet and Dalia, each with its own en-suite bath and a wide window onto the river. King, twin and step-free accessible configurations are available.",
      ],
      it: [
        "Costruita alla maniera tradizionale con legni caldi e ornata di grate mashrabiya, la Azhar unisce il romanticismo di un’epoca passata al comfort di uno yacht privato.",
        "Il pescaggio ridotto le consente di ormeggiare su isole deserte e di raggiungere templi davanti ai quali le grandi navi passano oltre. Quando il vento è favorevole i motori tacciono e procede alla sola vela.",
        "Le otto suite si chiamano Papyrus, Lotus, Camelia, Lily, Rose, Jasmin, Violet e Dalia, ognuna con bagno privato e un’ampia finestra sul fiume. Sono disponibili configurazioni king, twin e accessibili senza gradini.",
      ],
      es: [
        "Construido a la manera tradicional con maderas nobles y vestido con celosías de mashrabiya, el Azhar une el romanticismo de otra época con el confort de un yate privado.",
        "Su escaso calado le permite amarrar en islas desiertas y alcanzar templos ante los que los grandes barcos pasan de largo. Cuando el viento es favorable, los motores callan y navega solo a vela.",
        "Las ocho suites se llaman Papyrus, Lotus, Camelia, Lily, Rose, Jasmin, Violet y Dalia, cada una con baño privado y una amplia ventana al río. Hay configuraciones king, twin y accesibles sin escalones.",
        "The heart of the Azhar is her sun deck: an elegant restaurant and main bar, a shaded pergola and terrace, a jacuzzi, and a salt and massage room, open on every side to the passing banks.",
        "Our chef cooks three meals a day from produce bought fresh at the riverside markets: mezze and grilled Nile perch, slow-cooked tagines, fragrant rice, and fruit picked that morning. On a private charter, the menu is entirely your own.",
        "A crew of fourteen look after just sixteen guests: a captain who reads the wind and the current, the chef, an English-speaking Egyptologist who travels only with your party, and the waiters, deckhands and housekeeping.",
        "Il cuore dell'Azhar è il suo ponte solarium: un elegante ristorante e bar principale, una pergola e terrazza ombreggiata, una jacuzzi e una sala del sale e massaggi, aperto su ogni lato alle rive che scorrono.",
        "Il nostro chef prepara tre pasti al giorno con prodotti freschi acquistati ai mercati lungo il fiume: mezze e persico del Nilo alla griglia, tajine a cottura lenta, riso profumato e frutta colta quella mattina. In un noleggio privato, il menu è interamente tuo.",
        "Un equipaggio di quattordici persone si prende cura di soli sedici ospiti: un capitano che legge il vento e la corrente, lo chef, una guida egittologa di lingua inglese che viaggia solo con il tuo gruppo, camerieri, marinai e addetti alle pulizie.",
        "El corazón del Azhar es su cubierta solárium: un elegante restaurante y bar principal, una pérgola y terraza a la sombra, un jacuzzi y una sala de sal y masajes, abierta por completo a las orillas que pasan.",
        "Nuestro chef prepara tres comidas al día con productos frescos comprados en los mercados de la ribera: mezze y perca del Nilo a la parrilla, tajines cocinados a fuego lento, arroz aromático y fruta recogida esa misma mañana. En un alquiler privado, el menú es enteramente tuyo.",
        "Una tripulación de catorce personas cuida de solo dieciséis huéspedes: un capitán que lee el viento y la corriente, el chef, un guía egiptólogo de habla inglesa que viaja solo con tu grupo, camareros, marineros y personal de limpieza.",
      ],
    },
    facts: [
      fact(guests, plain("16")),
      fact(suites, plain("8")),
      fact(crew, plain("14")),
      fact(length, plain("55 m")),
      fact(t("Decks", "Ponti", "Cubiertas"), plain("3")),
      fact(t("Lateen sails", "Vele latine", "Velas latinas"), plain("2")),
    ],
    features: texts([
      t("Sun deck with jacuzzi and sun loungers", "Ponte solarium con jacuzzi e lettini", "Cubierta solárium con jacuzzi y tumbonas"),
      t("Salt and massage room", "Sala del sale e massaggi", "Sala de sal y masajes"),
      t("Restaurant and main bar", "Ristorante e bar principale", "Restaurante y bar principal"),
      t("Reading salon", "Salotto di lettura", "Salón de lectura"),
      t("Nespresso and minibar in every suite", "Nespresso e minibar in ogni suite", "Nespresso y minibar en cada suite"),
      t("Step-free accessible suite with roll-in shower", "Suite accessibile senza gradini con doccia a filo pavimento", "Suite accesible sin escalones con ducha a ras de suelo"),
    ]),
    routes: [
      {
        name: esnaToAswan,
        length: nights4,
        price: t("$4,400 per double cabin. $3,200 per single cabin.", "$4,400 per cabina doppia. $3,200 per cabina singola.", "$4,400 por cabina doble. $3,200 por cabina individual."),
        intro: t("The classic upstream passage, sailing with the prevailing wind past temples the great cruisers never reach, mooring on quiet islands each night.", "La classica traversata controcorrente, navigando con il vento dominante davanti a templi che le grandi crociere non raggiungono mai, ormeggiando ogni notte su isole tranquille.", "El clásico trayecto río arriba, navegando con el viento dominante ante templos que los grandes cruceros nunca alcanzan, amarrando cada noche en islas tranquilas."),
        days: azharSouthDays,
      },
      {
        name: aswanToEsna,
        length: nights3,
        price: t("$3,300 per double cabin. $2,400 per single cabin.", "$3,300 per cabina doppia. $2,400 per cabina singola.", "$3,300 por cabina doble. $2,400 por cabina individual."),
        intro: t("The gentle downstream return, carried by the current through the same timeless landscape at an even slower pace.", "Il dolce ritorno seguendo la corrente, portati dal fiume attraverso lo stesso paesaggio senza tempo a un ritmo ancora più lento.", "El suave regreso río abajo, llevado por la corriente a través del mismo paisaje intemporal a un ritmo aún más pausado."),
        days: [
          step(t("Day 1: Aswan", "Giorno 1: Assuan", "Día 1: Asuán"), t("Embark at Aswan, visit the Temple of Kom Ombo in the golden light, and moor on a Nile island for the first night.", "Imbarco ad Assuan, visita del Tempio di Kom Ombo nella luce dorata e ormeggio su un’isola del Nilo per la prima notte.", "Embarca en Asuán, visita el Templo de Kom Ombo con la luz dorada y amarra en una isla del Nilo para la primera noche.")),
          step(t("Day 2: Gebel el-Silsila", "Giorno 2: Gebel el-Silsila", "Día 2: Gebel el-Silsila"), t("Morning at the quarries of Gebel el-Silsila, then a long, unhurried sail with lunch served as the banks slip by.", "Mattinata alle cave di Gebel el-Silsila, poi una lunga e placida navigazione con il pranzo servito mentre le rive scorrono.", "Mañana en las canteras de Gebel el-Silsila y luego una larga y pausada navegación con el almuerzo servido mientras se deslizan las orillas.")),
          step(t("Day 3: Edfu and El Kab", "Giorno 3: Edfu ed El Kab", "Día 3: Edfu y El Kab"), t("The Temple of Horus at Edfu and the tombs of El Kab, followed by a farewell dinner beneath the lateen sails.", "Il Tempio di Horus a Edfu e le tombe di El Kab, seguiti da una cena d’addio sotto le vele latine.", "El Templo de Horus en Edfu y las tumbas de El Kab, seguidos de una cena de despedida bajo las velas latinas.")),
          step(t("Day 4: Esna", "Giorno 4: Esna", "Día 4: Esna"), t("A last sail into Esna and disembarkation after breakfast, onward to Luxor.", "Un’ultima navigazione fino a Esna e lo sbarco dopo la colazione, verso Luxor.", "Una última navegación hasta Esna y desembarque tras el desayuno, rumbo a Luxor.")),
        ],
      },
      {
        name: t("The Grand Nile Journey", "Il Grande Viaggio sul Nilo", "El Gran Viaje por el Nilo"),
        length: nights6,
        // dahabiyatours.com shows $899/$700 for 6 nights, which looks like a typo; on request until the owner confirms.
        price: onRequest,
        intro: t("The complete passage, from the painted ceilings of Dendera, across the Theban necropolis, down to the temples of Aswan and Abu Simbel.", "Il percorso completo, dai soffitti dipinti di Dendera, attraverso la necropoli tebana, fino ai templi di Assuan e Abu Simbel.", "El recorrido completo, desde los techos pintados de Dendera, a través de la necrópolis tebana, hasta los templos de Asuán y Abu Simbel."),
        days: [
          step(t("Day 1: Luxor and embarkation", "Giorno 1: Luxor e imbarco", "Día 1: Luxor y embarque"), t("Board the Azhar at Luxor, settle into your suite and sail beneath the palms as dinner is served on deck.", "Sali a bordo dell’Azhar a Luxor, sistemati nella tua suite e naviga sotto le palme mentre la cena viene servita in coperta.", "Sube a bordo del Azhar en Luxor, acomódate en tu suite y navega bajo las palmeras mientras se sirve la cena en cubierta.")),
          step(t("Day 2: Dendera", "Giorno 2: Dendera", "Día 2: Dendera"), t("Sail to the beautifully preserved Temple of Hathor at Dendera, famed for its painted ceilings and carved zodiac, before mooring for the night.", "Naviga fino al ben conservato Tempio di Hathor a Dendera, celebre per i soffitti dipinti e lo zodiaco scolpito, prima di ormeggiare per la notte.", "Navega hasta el bien conservado Templo de Hathor en Dendera, célebre por sus techos pintados y su zodíaco tallado, antes de fondear para pasar la noche.")),
          step(t("Day 3: The Theban West Bank, sail to Esna", "Giorno 3: La riva ovest tebana, verso Esna", "Día 3: La orilla oeste tebana, rumbo a Esna"), t("Cross to the West Bank for the Valley of the Kings and the temple of Hatshepsut, then sail south toward Esna.", "Attraversa verso la riva ovest per la Valle dei Re e il tempio di Hatshepsut, poi naviga verso sud in direzione di Esna.", "Cruza a la orilla oeste para visitar el Valle de los Reyes y el templo de Hatshepsut, y luego navega hacia el sur rumbo a Esna.")),
          step(t("Day 4: Esna and Edfu", "Giorno 4: Esna ed Edfu", "Día 4: Esna y Edfu"), t("Through the Esna lock to the magnificent, near-perfect Temple of Horus at Edfu, reached by horse-drawn carriage.", "Attraverso la chiusa di Esna fino al magnifico e quasi perfetto Tempio di Horus a Edfu, raggiunto in carrozza.", "A través de la esclusa de Esna hasta el magnífico y casi perfecto Templo de Horus en Edfu, al que se llega en coche de caballos.")),
          step(t("Day 5: Gebel el-Silsila", "Giorno 5: Gebel el-Silsila", "Día 5: Gebel el-Silsila"), t("Explore the sandstone quarries and shrine of Gebel el-Silsila, a site closed to the large ships, then swim from the boat at sunset.", "Esplora le cave di arenaria e il santuario di Gebel el-Silsila, un sito chiuso alle grandi navi, poi fai il bagno dalla barca al tramonto.", "Explora las canteras de arenisca y el santuario de Gebel el-Silsila, un lugar cerrado a los grandes barcos, y báñate desde el barco al atardecer.")),
          step(t("Day 6: Balooli Island", "Giorno 6: Isola di Balooli", "Día 6: Isla Balooli"), t("A day of unhurried sailing and quiet islands, mooring at Balooli Island for a barbecue on the sand under the stars.", "Una giornata di navigazione tranquilla e isole silenziose, con ormeggio all’isola di Balooli per un barbecue sulla sabbia sotto le stelle.", "Un día de navegación tranquila e islas apacibles, fondeando en la isla Balooli para una barbacoa en la arena bajo las estrellas.")),
          step(t("Day 7: Abu Simbel, Philae and a felucca at sunset", "Giorno 7: Abu Simbel, File e una feluca al tramonto", "Día 7: Abu Simbel, File y una faluca al atardecer"), t("Reach Aswan for the island Temple of Philae and the colossi of Abu Simbel, ending with a felucca sail as the sun sets.", "Raggiungi Assuan per il Tempio di File e i colossi di Abu Simbel, concludendo con una navigazione in feluca al tramonto.", "Llega a Asuán para el Templo de File y los colosos de Abu Simbel, culminando con un paseo en faluca mientras se pone el sol.")),
        ],
      },
      {
        name: t("Aswan to Luxor, fixed dates", "Da Assuan a Luxor, date fisse", "De Asuán a Luxor, fechas fijas"),
        length: t("5 or 7 nights", "5 o 7 notti", "5 o 7 noches"),
        price: t("$525 per person, per night", "525 USD a persona, a notte", "525 USD por persona y noche"),
      },
      {
        name: t("Private charter", "Noleggio privato", "Alquiler privado"),
        length: t("By arrangement", "Su richiesta", "A convenir"),
        price: onRequest,
        intro: t("Take the entire Azhar for your family or friends, with the itinerary, table and pace shaped entirely around you.", "Prendi l’Azhar per intero per la tua famiglia o i tuoi amici, con itinerario, tavola e ritmo modellati interamente su di te.", "Toma el Azhar al completo para tu familia o tus amigos, con el itinerario, la mesa y el ritmo diseñados enteramente a tu medida."),
        days: [
          step(t("Design the voyage", "Disegna la traversata", "Diseña la travesía"), t("Choose your embarkation, duration and the sites that matter most to you. Our team builds the programme around your party.", "Scegli il punto d’imbarco, la durata e i luoghi che più ti stanno a cuore. Il nostro team costruisce il programma attorno al tuo gruppo.", "Elige tu punto de embarque, la duración y los lugares que más te importan. Nuestro equipo construye el programa en torno a tu grupo.")),
          step(t("A private crew", "Un equipaggio privato", "Una tripulación privada"), t("A dedicated crew of fourteen, a chef cooking to your table, and a guide who travels only with you.", "Un equipaggio dedicato di quattordici persone, uno chef che cucina secondo i tuoi gusti e una guida che viaggia solo con te.", "Una tripulación dedicada de catorce personas, un chef que cocina a tu gusto y un guía que viaja solo contigo.")),
          step(t("Your Nile, your pace", "Il tuo Nilo, il tuo ritmo", "Tu Nilo, tu ritmo"), t("Linger at a temple, moor early to swim, dine ashore under the stars. The rhythm of the days is entirely your own.", "Indugia in un tempio, ormeggia presto per un bagno, cena a terra sotto le stelle. La cadenza delle giornate è interamente tua.", "Demórate en un templo, amarra temprano para bañarte, cena en tierra bajo las estrellas. El compás de los días es enteramente tuyo.")),
        ],
      },
    ],
    departures: [
      departure(t("14–19 Nov 2026", "14–19 nov 2026", "14–19 nov 2026"), "5"),
      departure(t("14–21 Nov 2026", "14–21 nov 2026", "14–21 nov 2026"), "7"),
      departure(t("28 Nov – 3 Dec 2026", "28 nov – 3 dic 2026", "28 nov – 3 dic 2026"), "5"),
      departure(t("28 Nov – 5 Dec 2026", "28 nov – 5 dic 2026", "28 nov – 5 dic 2026"), "7"),
      departure(t("12–17 Dec 2026", "12–17 dic 2026", "12–17 dic 2026"), "5"),
      departure(t("12–19 Dec 2026", "12–19 dic 2026", "12–19 dic 2026"), "7"),
      departure(t("22–27 Jan 2027", "22–27 gen 2027", "22–27 ene 2027"), "5"),
      departure(t("22–29 Jan 2027", "22–29 gen 2027", "22–29 ene 2027"), "7"),
      departure(t("5–10 Feb 2027", "5–10 feb 2027", "5–10 feb 2027"), "5"),
      departure(t("5–12 Feb 2027", "5–12 feb 2027", "5–12 feb 2027"), "7"),
      departure(t("5–10 Mar 2027", "5–10 mar 2027", "5–10 mar 2027"), "5"),
      departure(t("5–12 Mar 2027", "5–12 mar 2027", "5–12 mar 2027"), "7"),
      departure(t("28 May – 2 Jun 2027", "28 mag – 2 giu 2027", "28 may – 2 jun 2027"), "5"),
      departure(t("28 May – 4 Jun 2027", "28 mag – 4 giu 2027", "28 may – 4 jun 2027"), "7"),
    ],
    ratesNote: t(
      "Rates and dates are confirmed in writing with your quote.",
      "Tariffe e date sono confermate per iscritto con il preventivo.",
      "Las tarifas y fechas se confirman por escrito con tu presupuesto.",
    ),
    days: [],
    included: texts([
      t("All accommodation on board the Azhar", "Tutto l’alloggio a bordo della Azhar", "Todo el alojamiento a bordo del Azhar"),
      t("Full board: three meals daily, plus tea, coffee and drinking water", "Pensione completa: tre pasti al giorno, oltre a tè, caffè e acqua", "Pensión completa: tres comidas diarias, más té, café y agua"),
      t("English-speaking Egyptologist guide", "Guida egittologa di lingua inglese", "Guía egiptólogo de habla inglesa"),
      t("All temple entrance fees and sightseeing on the route", "Tutti gli ingressi ai templi e le visite lungo il percorso", "Todas las entradas a templos y visitas de la ruta"),
      t("Sailing, mooring and onboard activities", "Navigazione, ormeggi e attività a bordo", "Navegación, amarres y actividades a bordo"),
      t("Daily housekeeping and a crew of fourteen", "Pulizia giornaliera e un equipaggio di quattordici", "Limpieza diaria y una tripulación de catorce"),
    ]),
    excluded: texts([
      t("International and domestic flights", "Voli internazionali e nazionali", "Vuelos internacionales y nacionales"),
      t("Egypt entry visa", "Visto d’ingresso in Egitto", "Visado de entrada a Egipto"),
      t("Airport and Nile transfers (arranged on request)", "Transfer dall’aeroporto e al Nilo (su richiesta)", "Traslados de aeropuerto y al Nilo (según solicitud)"),
      t("Drinks beyond tea, coffee and water", "Bevande oltre a tè, caffè e acqua", "Bebidas más allá de té, café y agua"),
      t("Personal expenses, optional excursions and gratuities", "Spese personali, escursioni facoltative e mance", "Gastos personales, excursiones opcionales y propinas"),
      t("Travel insurance", "Assicurazione di viaggio", "Seguro de viaje"),
    ]),
    heroPhoto: "dhbAzharExterior",
    gallery: ["dhbAzharAerial", "dhbAzharSuite", "dhbAzharDining", "dhbAzharDeck", "dhbAzharTwin", "dhbAzharTwilight"],
    reviews: [
      quote("We were lucky to be on the maiden cruise of the Azhar. The suites were large and well equipped, each with its own water-level balcony. Luxury cruising with a totally flexible, helpful staff — a trip to remember at a standard to dream of.", "roger m", "Sydney, Australia · May 2025"),
      quote("Nine adults and three children — we chartered the boat for four unforgettable nights, filled with peace and togetherness. Practising yoga on the deck, surrounded by nature and the gentle movement of the water, brought a deep sense of calm.", "GTS Group", "Cairo, Egypt · Mar 2025"),
      quote("An excellent way to tour the Nile. Accommodation, food, staff, guide and itinerary were all first class, with plenty of space on board and time to relax. I'd recommend it to anyone seeking a special experience in Egypt.", "karina", "Kangaroo Valley, Australia · May 2025"),
    ],
  },
];
