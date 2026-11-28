import type { ContentTranslation, ExcursionText } from "./types";

/** Italian content. Structure (slugs, photos, timings) comes from the English modules. */

const pickup = (port: string) =>
  `La guida ti incontra a ${port} non appena i passeggeri sono autorizzati a sbarcare. Le modalità esatte dell’incontro dipendono dal terminal e dalla nave e vengono confermate per iscritto con l’itinerario.`;

const inclusions: ExcursionText["inclusions"] = [
  { item: "Veicolo privato con aria condizionata e autista", confirm: true },
  { item: "Guida egittologa autorizzata in inglese, oppure in italiano o spagnolo su richiesta", confirm: true },
  { item: "Biglietti d’ingresso ai siti indicati nell’itinerario", confirm: true },
  { item: "Acqua in bottiglia a bordo del veicolo", confirm: true },
];

const exclusions: ExcursionText["exclusions"] = [
  { item: "Mance per guida e autista" },
  { item: "Acquisti personali e biglietti facoltativi per siti aggiuntivi" },
  { item: "Assicurazione di viaggio" },
];

const lunch = { item: "Pranzo", confirm: true };
const insidePyramids = { item: "Ingresso all’interno delle piramidi (biglietto separato)", confirm: true };

export const it: ContentTranslation = {
  excursions: {
    "luxor-east-and-west-bank-from-safaga": {
      title: "Luxor: il meglio della Riva Est e della Riva Ovest",
      destinations: ["Luxor"],
      hook: "Karnak, la Valle dei Re e il tempio di Hatshepsut in una giornata dal ritmo ben calibrato.",
      overview: [
        "È la classica giornata a Luxor partendo dal Mar Rosso. Dopo la traversata del deserto da Safaga, si inizia dalla Riva Est con Karnak, il vasto complesso templare di Amon, prima di attraversare il Nilo verso la Riva Ovest.",
        "Lì scenderai nelle tombe reali della Valle dei Re, ti fermerai sotto le terrazze del Tempio di Hatshepsut e farai una sosta ai Colossi di Memnone prima del rientro in auto alla nave.",
      ],
      highlights: [
        "La Grande Sala Ipostila del Tempio di Karnak",
        "Ingresso ad alcune tombe reali della Valle dei Re",
        "Il tempio a terrazze di Hatshepsut a Deir el-Bahari",
        "Una sosta ai Colossi di Memnone",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Incontro con la guida al porto di Safaga", detail: "Sali sul tuo veicolo privato per attraversare il Deserto Orientale fino alla Valle del Nilo." },
        { when: "Mattina", title: "Tempio di Karnak", detail: "Percorri i viali processionali e la foresta di colonne della Grande Sala Ipostila con il tuo egittologo." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Una pausa per il pranzo a Luxor. Organizzazione ed esigenze alimentari sono confermate con il preventivo." },
        { when: "Pomeriggio", title: "Valle dei Re", detail: "Visita di una selezione di tombe reali. Le tombe aperte variano e la guida sceglie le migliori disponibili." },
        { when: "Pomeriggio", title: "Tempio di Hatshepsut e Colossi di Memnone", detail: "Il tempio della grande regina-faraone d’Egitto, poi una sosta fotografica ai due colossi." },
        { when: "Rientro", title: "Ritorno in auto al porto di Safaga", detail: "La partenza da Luxor è calcolata sull’orario di rientro a bordo, con un margine per la strada." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("porto di Safaga"),
      returnPlanning:
        "La strada tra Luxor e Safaga richiede circa 3–3,5 ore per tratta. Fissiamo l’orario di partenza da Luxor in base all’orario di rientro a bordo e prevediamo un margine per traffico e soste. Questo itinerario richiede una lunga sosta in porto.",
      accessibility: [
        "Molto tempo in auto, con soste di comfort lungo la strada del deserto.",
        "Gli ingressi delle tombe prevedono rampe e alcuni gradini; i corridoi possono essere caldi e stretti.",
        "Il tempio di Hatshepsut ha una lunga rampa e un accesso aperto con poca ombra.",
      ],
      faqs: [
        { q: "Una giornata a Luxor da Safaga è realistica?", a: "Può esserlo, con una sosta lunga in porto. Prima verifichiamo gli orari di arrivo e di rientro a bordo e la consigliamo solo quando i tempi funzionano con un margine di sicurezza." },
        { q: "Possiamo visitare la tomba di Tutankhamon?", a: "Alcune tombe, tra cui quella di Tutankhamon, possono richiedere biglietti separati e le aperture variano. Chiedicelo nella richiesta e ti confermeremo cosa è possibile nella tua data." },
      ],
    },
    "valley-of-the-kings-in-depth-from-safaga": {
      title: "Valle dei Re e Riva Ovest di Tebe",
      destinations: ["Luxor"],
      hook: "Una giornata dedicata alla necropoli reale, per chi preferisce l’approfondimento alla varietà.",
      overview: [
        "Invece di dividere la giornata tra le due rive del Nilo, questo itinerario si concentra sulla Riva Ovest, dove i faraoni del Nuovo Regno si prepararono per l’eternità.",
        "Con più tempo nella Valle dei Re, la guida può spiegarti come le tombe furono scavate e decorate, per poi proseguire verso il Tempio di Hatshepsut e, se il tempo lo consente, i rilievi di Medinet Habu.",
      ],
      highlights: [
        "Più tempo all’interno della Valle dei Re",
        "Il Tempio di Hatshepsut a Deir el-Bahari",
        "Medinet Habu, se il tempo a terra lo consente",
        "La lettura dei dipinti delle tombe con un egittologo",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Partenza dal porto di Safaga", detail: "Trasferimento privato attraverso il Deserto Orientale fino alla Riva Ovest di Luxor." },
        { when: "Tarda mattinata", title: "Valle dei Re", detail: "Una visita senza fretta a una selezione di tombe aperte, scelte sul momento per interesse e affollamento." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Pranzo sulla Riva Ovest, confermato con il preventivo." },
        { when: "Pomeriggio", title: "Tempio di Hatshepsut", detail: "Il tempio funerario a terrazze ai piedi delle falesie di Deir el-Bahari." },
        { when: "Pomeriggio", title: "Medinet Habu (facoltativo)", detail: "Incluso solo se il programma lascia un margine confortevole." },
        { when: "Rientro", title: "Ritorno in auto al porto di Safaga", detail: "Calcolato sull’orario di rientro a bordo." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("porto di Safaga"),
      returnPlanning:
        "Le soste facoltative si aggiungono solo dopo aver fissato l’orario di rientro. Se la giornata si allunga, si rinuncia alle visite facoltative, non al margine prima del rientro a bordo.",
      accessibility: [
        "L’accesso alle tombe prevede pendenze e gradini, e il fondovalle è esposto al sole.",
        "Meno adatto a chi non riesce ad affrontare diverse brevi salite.",
      ],
      faqs: [
        { q: "Quante tombe vedremo?", a: "Dipende da quali tombe sono aperte e dalle regole sui biglietti nella tua data. Confermiamo il programma con il preventivo." },
      ],
    },
    "karnak-luxor-temple-and-nile-from-safaga": {
      title: "Karnak, Tempio di Luxor e feluca sul Nilo",
      destinations: ["Luxor"],
      hook: "I due grandi templi della Riva Est di Luxor e un’ora tranquilla a vela sul Nilo.",
      overview: [
        "Una giornata a Luxor più rilassata che resta sulla Riva Est, dove i siti sono più pianeggianti e vicini tra loro. Karnak e il Tempio di Luxor erano un tempo collegati da un viale di sfingi, e visitarli entrambi ne racconta la storia come un’unica vicenda.",
        "Quando gli orari lo consentono, la giornata si conclude con una breve navigazione in feluca prima del rientro in auto a Safaga.",
      ],
      highlights: [
        "Il Tempio di Karnak e la sua Grande Sala Ipostila",
        "Il Tempio di Luxor e il Viale delle Sfingi",
        "Una breve navigazione in feluca sul Nilo, se il tempo lo consente",
        "Percorsi più pianeggianti rispetto alla Riva Ovest",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Partenza dal porto di Safaga", detail: "Trasferimento privato a Luxor." },
        { when: "Mattina", title: "Tempio di Karnak", detail: "Visita guidata del complesso templare di Amon." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Pranzo a Luxor, confermato con il preventivo." },
        { when: "Pomeriggio", title: "Tempio di Luxor", detail: "Il tempio nel cuore della città moderna e il restaurato Viale delle Sfingi." },
        { when: "Tardo pomeriggio", title: "Giro in feluca (facoltativo)", detail: "Una breve navigazione, inclusa solo se il margine per il rientro lo consente." },
        { when: "Rientro", title: "Ritorno in auto al porto di Safaga", detail: "Calcolato sull’orario di rientro a bordo." },
      ],
      inclusions: [...inclusions, lunch, { item: "Giro in feluca", confirm: true }],
      exclusions,
      pickup: pickup("porto di Safaga"),
      returnPlanning:
        "Il giro in feluca è la prima cosa a cui si rinuncia se la giornata è in ritardo. Il viaggio di rientro è stimato in circa 3–3,5 ore.",
      accessibility: [
        "Percorsi per lo più pianeggianti, con qualche tratto di pavimentazione irregolare.",
        "Salire sulla feluca richiede un gradino dalla riva; chiedici se serve assistenza.",
      ],
      faqs: [
        { q: "È adatta a un ritmo più lento?", a: "È il meno impegnativo dei nostri itinerari a Luxor, anche se resta una giornata lunga con molto tempo in auto." },
      ],
    },
    "alexandria-city-highlights": {
      title: "Il meglio di Alessandria",
      destinations: ["Alessandria"],
      hook: "Catacombe, una colonna romana e una fortezza sul Mediterraneo, tutto vicino alla tua nave.",
      overview: [
        "Alessandria ripaga chi dedica la giornata alla città stessa. Questo itinerario va dalle Catacombe greco-romane di Kom el-Shoqafa e dalla Colonna di Pompeo fino alla Cittadella di Qaitbay sul porto.",
        "Lungo il percorso si attraversa la Corniche e ci si ferma alla Bibliotheca Alexandrina, la moderna biblioteca costruita in ricordo di quella antica.",
      ],
      highlights: [
        "Le Catacombe di Kom el-Shoqafa",
        "La Colonna di Pompeo e l’area del Serapeo",
        "La Cittadella di Qaitbay sul Porto Orientale",
        "Un tragitto lungo la Corniche e una sosta alla Bibliotheca Alexandrina",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Incontro con la guida al porto di Alessandria", detail: "Un breve tragitto in auto fino in città." },
        { when: "Mattina", title: "Catacombe di Kom el-Shoqafa", detail: "Tombe sotterranee che fondono stili egizio, greco e romano." },
        { when: "Mattina", title: "Colonna di Pompeo", detail: "Un’imponente colonna di granito sul sito dell’antico Serapeo." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Pesce o cucina locale vicino al porto, confermato con il preventivo." },
        { when: "Pomeriggio", title: "Cittadella di Qaitbay e Corniche", detail: "La fortezza del Quattrocento, poi il lungomare." },
        { when: "Pomeriggio", title: "Bibliotheca Alexandrina", detail: "Una sosta presso l’edificio simbolo della biblioteca." },
        { when: "Rientro", title: "Ritorno al porto di Alessandria", detail: "Un breve trasferimento fino alla nave." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("porto di Alessandria"),
      returnPlanning:
        "I siti cittadini sono vicini al porto, quindi questo itinerario lascia un margine confortevole nella maggior parte delle soste e può essere accorciato per scali brevi.",
      accessibility: [
        "Alle catacombe si accede tramite una scala a chiocciola.",
        "Gli altri siti sono per lo più a livello della strada; la cittadella ha pavimenti in pietra irregolari.",
        "Possiamo proporre una versione senza catacombe a chi preferisce evitare le scale.",
      ],
      faqs: [
        { q: "Si può accorciare per uno scalo breve?", a: "Sì. Indicaci gli orari di arrivo e di rientro a bordo e ti proporremo una versione più breve." },
      ],
    },
    "pyramids-and-grand-egyptian-museum-from-alexandria": {
      title: "Piramidi di Giza e Grand Egyptian Museum",
      destinations: ["Giza"],
      hook: "La Grande Piramide, la Sfinge e i tesori di Tutankhamon, dal tuo porto sul Mediterraneo.",
      overview: [
        "Da Alessandria, la strada del deserto porta a Giza e all’ultima meraviglia superstite del mondo antico. Con il tuo egittologo visiterai l’altopiano delle Piramidi e la Grande Sfinge.",
        "Il Grand Egyptian Museum sorge accanto all’altopiano e le sue sale, compresa la collezione di Tutankhamon, completano la storia dei monumenti appena visti.",
      ],
      highlights: [
        "La Grande Piramide di Cheope e l’altopiano di Giza",
        "La Grande Sfinge e il Tempio a Valle",
        "Le sale del Grand Egyptian Museum",
        "Un punto panoramico sulle tre piramidi",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Partenza dal porto di Alessandria", detail: "Trasferimento privato sulla strada del deserto verso Giza." },
        { when: "Tarda mattinata", title: "Piramidi di Giza", detail: "Visita guidata dell’altopiano e del punto panoramico." },
        { when: "Mezzogiorno", title: "Grande Sfinge e pranzo", detail: "La Sfinge e il Tempio a Valle, poi pranzo nei dintorni." },
        { when: "Pomeriggio", title: "Grand Egyptian Museum", detail: "Una selezione guidata dei capolavori, al ritmo del tuo orario di rientro." },
        { when: "Rientro", title: "Ritorno in auto al porto di Alessandria", detail: "Calcolato sull’orario di rientro a bordo." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions: [...exclusions, insidePyramids],
      pickup: pickup("porto di Alessandria"),
      returnPlanning:
        "Il trasferimento tra Alessandria e Giza richiede circa 3 ore per tratta. Il tempo al museo viene adattato sul momento per proteggere il margine di rientro.",
      accessibility: [
        "L’altopiano di Giza è sabbioso e in alcuni punti irregolare; i veicoli raggiungono i principali punti panoramici.",
        "Il Grand Egyptian Museum è un edificio moderno; chiedici di confermare i percorsi senza gradini e la disponibilità di sedie a rotelle.",
      ],
      faqs: [
        { q: "Possiamo entrare in una piramide?", a: "L’ingresso all’interno delle piramidi richiede biglietti separati e prevede passaggi ripidi e stretti. Indicalo nella richiesta e ti confermeremo disponibilità e idoneità." },
      ],
    },
    "pyramids-and-historic-cairo-from-alexandria": {
      title: "Piramidi e Cairo storico",
      destinations: ["Giza", "Il Cairo"],
      hook: "I monumenti di Giza, il profilo della Cittadella e i vicoli di Khan el-Khalili.",
      overview: [
        "Una giornata intera che unisce le Piramidi di Giza al cuore medievale del Cairo. Dopo l’altopiano e la Sfinge, si attraversa la città fino alla Cittadella e alla Moschea di Muhammad Ali.",
        "La giornata termina con una passeggiata a Khan el-Khalili, lo storico bazar, prima del rientro in auto ad Alessandria.",
      ],
      highlights: [
        "Le Piramidi di Giza e la Grande Sfinge",
        "La Cittadella e la Moschea di Muhammad Ali",
        "Una passeggiata guidata a Khan el-Khalili",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Partenza dal porto di Alessandria", detail: "Trasferimento privato verso Giza." },
        { when: "Tarda mattinata", title: "Piramidi e Sfinge", detail: "Visita guidata dell’altopiano di Giza." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Confermata con il preventivo." },
        { when: "Pomeriggio", title: "Cittadella del Cairo", detail: "La Moschea di Muhammad Ali e la vista sulla città." },
        { when: "Pomeriggio", title: "Khan el-Khalili", detail: "Tempo nel bazar con la tua guida." },
        { when: "Rientro", title: "Ritorno in auto al porto di Alessandria", detail: "Calcolato sull’orario di rientro a bordo." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("porto di Alessandria"),
      returnPlanning:
        "Il traffico del Cairo è la principale variabile. Se il pomeriggio si allunga, si accorcia per prima la visita al bazar.",
      accessibility: [
        "Il bazar è affollato, con vicoli irregolari.",
        "Le visite alle moschee richiedono un abbigliamento sobrio; su richiesta possiamo fornire foulard.",
      ],
      faqs: [
        { q: "È troppo per una sola giornata?", a: "È una giornata lunga. Per gli scali più brevi consigliamo di scegliere tra Giza e il Cairo storico." },
      ],
    },
    "pyramids-and-sphinx-from-port-said": {
      title: "Piramidi e Sfinge: l’essenziale",
      destinations: ["Giza"],
      hook: "La visita essenziale di Giza, mirata e senza fretta, nella giornata più breve possibile verso l’area del Cairo.",
      overview: [
        "Per chi desidera le Piramidi senza un programma affollato. Da Port Said si viaggia verso sud lungo il Canale di Suez, poi verso ovest fino all’altopiano di Giza.",
        "Il tuo egittologo ti accompagna intorno alla Grande Piramide, al punto panoramico e alla Grande Sfinge, lasciandoti il tempo di guardare con calma.",
      ],
      highlights: [
        "La Grande Piramide di Cheope",
        "Il punto panoramico sulle tre piramidi",
        "La Grande Sfinge e il Tempio a Valle",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Partenza dal porto di Port Said", detail: "Trasferimento privato verso il Cairo." },
        { when: "Tarda mattinata", title: "Altopiano di Giza", detail: "Le piramidi e il punto panoramico." },
        { when: "Mezzogiorno", title: "Grande Sfinge", detail: "La Sfinge e il Tempio a Valle." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Confermata con il preventivo." },
        { when: "Rientro", title: "Ritorno in auto al porto di Port Said", detail: "Calcolato sull’orario di rientro a bordo." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions: [...exclusions, insidePyramids],
      pickup: pickup("porto di Port Said"),
      returnPlanning:
        "Il trasferimento tra Port Said e Giza richiede circa 3 ore per tratta. È il nostro itinerario più compatto nell’area del Cairo.",
      accessibility: [
        "I veicoli raggiungono i principali punti panoramici, limitando le camminate sulla sabbia.",
        "Adatto alla maggior parte degli ospiti in grado di fare brevi passeggiate su terreno irregolare.",
      ],
      faqs: [
        { q: "È l’opzione migliore per uno scalo più breve?", a: "È l’itinerario di Giza più compatto da Port Said. Lo verifichiamo comunque con il tuo effettivo tempo a terra." },
      ],
    },
    "pyramids-and-grand-egyptian-museum-from-port-said": {
      title: "Piramidi di Giza e Grand Egyptian Museum",
      destinations: ["Giza"],
      hook: "Ammira la Grande Piramide, poi incontra Tutankhamon nel museo più nuovo d’Egitto.",
      overview: [
        "Questo itinerario unisce l’altopiano di Giza al Grand Egyptian Museum, che sorge al margine dell’altopiano.",
        "Vedere prima i monumenti e poi gli oggetti ritrovati al loro interno dà alla giornata un filo conduttore chiaro. La guida sceglie i capolavori del museo in base ai tuoi interessi e al tempo disponibile.",
      ],
      highlights: [
        "Le Piramidi di Giza e la Grande Sfinge",
        "Il Grand Egyptian Museum e le sale di Tutankhamon",
        "Un percorso guidato scelto in base ai tuoi interessi",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Partenza dal porto di Port Said", detail: "Trasferimento privato verso Giza." },
        { when: "Tarda mattinata", title: "Piramidi e Sfinge", detail: "Visita guidata dell’altopiano." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Confermata con il preventivo." },
        { when: "Pomeriggio", title: "Grand Egyptian Museum", detail: "I capolavori, al ritmo del tuo orario di rientro." },
        { when: "Rientro", title: "Ritorno in auto al porto di Port Said", detail: "Calcolato sull’orario di rientro a bordo." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions: [...exclusions, insidePyramids],
      pickup: pickup("porto di Port Said"),
      returnPlanning: "Il tempo al museo è flessibile ed è il primo a essere ridotto se il traffico ritarda la giornata.",
      accessibility: [
        "Il museo è un edificio moderno; chiedici di confermare i percorsi senza gradini e la disponibilità di sedie a rotelle.",
        "L’altopiano è sabbioso e in alcuni punti irregolare.",
      ],
      faqs: [
        { q: "Quanto tempo avremo al museo?", a: "Di solito una visita mirata di un paio d’ore, adattata sul momento per proteggere il tuo orario di rientro." },
      ],
    },
    "cairo-highlights-from-port-said": {
      title: "Il meglio del Cairo: Giza, Cittadella e bazar",
      destinations: ["Giza", "Il Cairo"],
      hook: "L’antica Giza e il Cairo islamico in un giorno, dalla foce del Canale di Suez.",
      overview: [
        "Un’ampia introduzione al Cairo per chi ha una lunga giornata in porto. La mattina è dedicata alle Piramidi e alla Sfinge.",
        "Nel pomeriggio si prosegue verso la Cittadella e la Moschea di Muhammad Ali, per poi addentrarsi nei vicoli di Khan el-Khalili.",
      ],
      highlights: [
        "Le Piramidi di Giza e la Grande Sfinge",
        "La Cittadella e la Moschea di Muhammad Ali",
        "Il bazar di Khan el-Khalili",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Partenza dal porto di Port Said", detail: "Trasferimento privato verso il Cairo." },
        { when: "Tarda mattinata", title: "Piramidi e Sfinge", detail: "Visita guidata dell’altopiano di Giza." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Confermata con il preventivo." },
        { when: "Pomeriggio", title: "Cittadella del Cairo", detail: "La Moschea di Muhammad Ali e la vista sulla città." },
        { when: "Pomeriggio", title: "Khan el-Khalili", detail: "Tempo nel bazar con la tua guida." },
        { when: "Rientro", title: "Ritorno in auto al porto di Port Said", detail: "Calcolato sull’orario di rientro a bordo." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("porto di Port Said"),
      returnPlanning:
        "È una giornata lunga. Se i tempi sono stretti, ti consiglieremo invece l’itinerario Piramidi e Sfinge: l’essenziale.",
      accessibility: [
        "Include i vicoli affollati e irregolari del bazar e alcuni gradini alla Cittadella.",
        "Le visite alle moschee richiedono un abbigliamento sobrio.",
      ],
      faqs: [
        { q: "Possiamo saltare il bazar?", a: "Sì. Ogni itinerario è privato, quindi le soste si possono modificare al momento della richiesta." },
      ],
    },
    "pyramids-and-sphinx-from-ain-sokhna": {
      title: "Piramidi e Sfinge: l’essenziale",
      destinations: ["Giza"],
      hook: "La visita essenziale di Giza, mirata e senza fretta, nella giornata più breve possibile verso l’area del Cairo.",
      overview: [
        "Per chi desidera le Piramidi senza un programma affollato. Da Ain Sokhna l’autostrada attraversa il deserto verso ovest fino al Cairo e prosegue fino all’altopiano di Giza.",
        "Il tuo egittologo ti accompagna intorno alla Grande Piramide, al punto panoramico e alla Grande Sfinge, lasciandoti il tempo di guardare con calma.",
      ],
      highlights: [
        "La Grande Piramide di Cheope",
        "Il punto panoramico sulle tre piramidi",
        "La Grande Sfinge e il Tempio a Valle",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Partenza dal porto di Al Ain El Sokhna", detail: "Trasferimento privato verso il Cairo." },
        { when: "Tarda mattinata", title: "Altopiano di Giza", detail: "Le piramidi e il punto panoramico." },
        { when: "Mezzogiorno", title: "Grande Sfinge", detail: "La Sfinge e il Tempio a Valle." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Confermata con il preventivo." },
        { when: "Rientro", title: "Ritorno in auto al porto di Al Ain El Sokhna", detail: "Calcolato sull’orario di rientro a bordo." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions: [...exclusions, insidePyramids],
      pickup: pickup("porto di Al Ain El Sokhna"),
      returnPlanning:
        "Il trasferimento tra Ain Sokhna e Giza richiede circa 2,5–3 ore per tratta. È il nostro itinerario più compatto nell’area del Cairo.",
      accessibility: [
        "I veicoli raggiungono i principali punti panoramici, limitando le camminate sulla sabbia.",
        "Adatto alla maggior parte degli ospiti in grado di fare brevi passeggiate su terreno irregolare.",
      ],
      faqs: [
        { q: "È l’opzione migliore per uno scalo più breve?", a: "È l’itinerario di Giza più compatto da Ain Sokhna. Lo verifichiamo comunque con il tuo effettivo tempo a terra." },
      ],
    },
    "pyramids-and-grand-egyptian-museum-from-ain-sokhna": {
      title: "Piramidi di Giza e Grand Egyptian Museum",
      destinations: ["Giza"],
      hook: "Ammira la Grande Piramide, poi incontra Tutankhamon nel museo più nuovo d’Egitto.",
      overview: [
        "Questo itinerario unisce l’altopiano di Giza al Grand Egyptian Museum, che sorge al margine dell’altopiano.",
        "Vedere prima i monumenti e poi gli oggetti ritrovati al loro interno dà alla giornata un filo conduttore chiaro. La guida sceglie i capolavori del museo in base ai tuoi interessi e al tempo disponibile.",
      ],
      highlights: [
        "Le Piramidi di Giza e la Grande Sfinge",
        "Il Grand Egyptian Museum e le sale di Tutankhamon",
        "Un percorso guidato scelto in base ai tuoi interessi",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Partenza dal porto di Al Ain El Sokhna", detail: "Trasferimento privato verso Giza." },
        { when: "Tarda mattinata", title: "Piramidi e Sfinge", detail: "Visita guidata dell’altopiano." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Confermata con il preventivo." },
        { when: "Pomeriggio", title: "Grand Egyptian Museum", detail: "I capolavori, al ritmo del tuo orario di rientro." },
        { when: "Rientro", title: "Ritorno in auto al porto di Al Ain El Sokhna", detail: "Calcolato sull’orario di rientro a bordo." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions: [...exclusions, insidePyramids],
      pickup: pickup("porto di Al Ain El Sokhna"),
      returnPlanning: "Il tempo al museo è flessibile ed è il primo a essere ridotto se il traffico ritarda la giornata.",
      accessibility: [
        "Il museo è un edificio moderno; chiedici di confermare i percorsi senza gradini e la disponibilità di sedie a rotelle.",
        "L’altopiano è sabbioso e in alcuni punti irregolare.",
      ],
      faqs: [
        { q: "Quanto tempo avremo al museo?", a: "Di solito una visita mirata di un paio d’ore, adattata sul momento per proteggere il tuo orario di rientro." },
      ],
    },
    "cairo-highlights-from-ain-sokhna": {
      title: "Il meglio del Cairo: Giza, Cittadella e bazar",
      destinations: ["Giza", "Il Cairo"],
      hook: "L’antica Giza e il Cairo islamico in un giorno, dal Golfo di Suez.",
      overview: [
        "Un’ampia introduzione al Cairo per chi ha una lunga giornata in porto. La mattina è dedicata alle Piramidi e alla Sfinge.",
        "Nel pomeriggio si prosegue verso la Cittadella e la Moschea di Muhammad Ali, per poi addentrarsi nei vicoli di Khan el-Khalili.",
      ],
      highlights: [
        "Le Piramidi di Giza e la Grande Sfinge",
        "La Cittadella e la Moschea di Muhammad Ali",
        "Il bazar di Khan el-Khalili",
      ],
      itinerary: [
        { when: "All’arrivo", title: "Partenza dal porto di Al Ain El Sokhna", detail: "Trasferimento privato verso il Cairo." },
        { when: "Tarda mattinata", title: "Piramidi e Sfinge", detail: "Visita guidata dell’altopiano di Giza." },
        { when: "Mezzogiorno", title: "Pausa pranzo", detail: "Confermata con il preventivo." },
        { when: "Pomeriggio", title: "Cittadella del Cairo", detail: "La Moschea di Muhammad Ali e la vista sulla città." },
        { when: "Pomeriggio", title: "Khan el-Khalili", detail: "Tempo nel bazar con la tua guida." },
        { when: "Rientro", title: "Ritorno in auto al porto di Al Ain El Sokhna", detail: "Calcolato sull’orario di rientro a bordo." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("porto di Al Ain El Sokhna"),
      returnPlanning:
        "È una giornata lunga. Se i tempi sono stretti, ti consiglieremo invece l’itinerario Piramidi e Sfinge: l’essenziale.",
      accessibility: [
        "Include i vicoli affollati e irregolari del bazar e alcuni gradini alla Cittadella.",
        "Le visite alle moschee richiedono un abbigliamento sobrio.",
      ],
      faqs: [
        { q: "Possiamo saltare il bazar?", a: "Sì. Ogni itinerario è privato, quindi le soste si possono modificare al momento della richiesta." },
      ],
    },
  },

  ports: {
    safaga: {
      name: "Safaga",
      portName: "Porto di Safaga",
      coast: "Costa del Mar Rosso",
      focus: "Luxor e il patrimonio dell’antico Egitto",
      intro:
        "La porta del Mar Rosso verso Luxor. Attraversa il Deserto Orientale fino ai templi di Karnak e alle tombe reali della Valle dei Re.",
      headline: "Dal Mar Rosso ai templi di Tebe",
      story: [
        "Safaga si trova sulla costa egiziana del Mar Rosso e per i crocieristi è soprattutto la strada per Luxor, l’antica Tebe. Il percorso attraversa il Deserto Orientale e raggiunge la Valle del Nilo a Qena, per poi seguire il fiume verso sud.",
        "Luxor custodisce una straordinaria concentrazione di monumenti: Karnak e il Tempio di Luxor sulla Riva Est, la Valle dei Re, il Tempio di Hatshepsut e i Colossi di Memnone sulla Riva Ovest. Una giornata da Safaga è lunga, perciò ogni itinerario qui è pianificato a ritroso dal tuo orario di rientro a bordo.",
      ],
      gateways: ["Riva Est di Luxor", "Riva Ovest di Luxor", "Valle dei Re"],
      transfer: [
        { label: "Destinazione principale", value: "Luxor" },
        { label: "Trasferimento su strada per Luxor", value: "Circa 3–3,5 ore per tratta (stima)" },
        { label: "Ideale per", value: "Giornate intere a terra di circa 11 ore o più" },
      ],
      planningNotes: [
        "Le escursioni a Luxor occupano gran parte di una normale sosta in porto. Verifichiamo gli orari di arrivo e di rientro a bordo prima di proporti un itinerario.",
        "Per gli scali più brevi ti diremo con franchezza se Luxor non è realistica, invece di comprimere la visita.",
      ],
    },
    alexandria: {
      name: "Alessandria",
      portName: "Porto di Alessandria",
      coast: "Costa mediterranea",
      focus: "Visite di Alessandria ed escursioni al Cairo e a Giza",
      intro:
        "La città mediterranea d’Egitto, di Alessandro e Cleopatra. Esplora la città stessa o spingiti nell’entroterra fino alle Piramidi di Giza e al Cairo.",
      headline: "Una città mediterranea, con le Piramidi a portata di mano",
      story: [
        "Alessandria fu fondata da Alessandro Magno e divenne la capitale intellettuale del Mediterraneo antico. Oggi la sua Corniche abbraccia il Porto Orientale, con la Cittadella di Qaitbay sul luogo dell’antico faro di Faro.",
        "Dal porto di Alessandria puoi trascorrere una giornata senza fretta in città, tra monumenti greco-romani, catacombe e la moderna Bibliotheca Alexandrina, oppure raggiungere su strada Giza e il Cairo per le Piramidi e i grandi musei della città.",
      ],
      gateways: ["Alessandria", "Giza", "Il Cairo"],
      transfer: [
        { label: "Destinazioni principali", value: "Alessandria, Giza e il Cairo" },
        { label: "Trasferimento su strada per Giza", value: "Circa 3 ore per tratta (stima)" },
        { label: "Visite in città", value: "I siti di Alessandria sono a pochi minuti di auto dal porto" },
      ],
      planningNotes: [
        "Le visite di Alessandria sono adatte agli scali più brevi e ai ritmi più lenti.",
        "Le giornate a Giza e al Cairo sono lunghe. Le verifichiamo con il tuo tempo a terra prima di consigliarle.",
      ],
    },
    "port-said": {
      name: "Port Said",
      portName: "Porto di Port Said",
      coast: "Ingresso del Canale di Suez",
      focus: "Escursioni al Cairo e a Giza",
      intro:
        "L’ingresso settentrionale del Canale di Suez e una via diretta per il Cairo. Ideale per le Piramidi di Giza, il Grand Egyptian Museum e il Cairo storico.",
      headline: "Dal Canale di Suez alle Piramidi di Giza",
      story: [
        "Port Said è cresciuta insieme al Canale di Suez negli anni Sessanta dell’Ottocento, e il suo lungomare conserva ancora l’architettura con balconi di quell’epoca. Per i crocieristi è il classico punto di partenza per una giornata al Cairo e a Giza.",
        "La strada segue il canale verso sud prima di piegare a ovest verso il Cairo. La tua giornata può concentrarsi sulle Piramidi e sulla Sfinge, aggiungere il Grand Egyptian Museum, oppure includere la Cittadella e i vicoli di Khan el-Khalili.",
      ],
      gateways: ["Giza", "Il Cairo"],
      transfer: [
        { label: "Destinazioni principali", value: "Giza e il Cairo" },
        { label: "Trasferimento su strada per il Cairo e Giza", value: "Circa 3 ore per tratta (stima)" },
        { label: "Ideale per", value: "Giornate intere a terra di circa 10 ore o più" },
      ],
      planningNotes: [
        "Il traffico del Cairo varia molto nel corso della giornata, quindi pianifichiamo orari di rientro prudenti.",
        "Indicaci gli orari di arrivo e di rientro a bordo e ti suggeriremo l’itinerario che vi rientra comodamente.",
      ],
    },
    "ain-sokhna": {
      name: "Ain Sokhna",
      portName: "Porto di Al Ain El Sokhna",
      coast: "Golfo di Suez, Mar Rosso",
      focus: "Escursioni al Cairo e a Giza",
      intro:
        "Sul Golfo di Suez, ed è il più vicino al Cairo tra i nostri porti. Un’autostrada nel deserto porta alle Piramidi di Giza, al Grand Egyptian Museum e al Cairo storico.",
      headline: "Dal Golfo di Suez alle Piramidi di Giza",
      story: [
        "Al Ain El Sokhna si trova sulla sponda occidentale del Golfo di Suez, all’estremità settentrionale della costa egiziana del Mar Rosso. Tra i porti che serviamo è il più vicino al Cairo.",
        "Un’autostrada moderna attraversa il deserto fino alla capitale. La tua giornata può concentrarsi sulle Piramidi e sulla Sfinge, aggiungere il Grand Egyptian Museum oppure includere la Cittadella e i vicoli di Khan el-Khalili.",
      ],
      gateways: ["Giza", "Il Cairo"],
      transfer: [
        { label: "Destinazioni principali", value: "Giza e il Cairo" },
        { label: "Trasferimento su strada per il Cairo e Giza", value: "Circa 2,5–3 ore per tratta (stima)" },
        { label: "Ideale per", value: "Giornate intere a terra di circa 10 ore o più" },
      ],
      planningNotes: [
        "È un porto commerciale senza nulla da visitare a piedi, quindi organizza la giornata a terra prima dell’arrivo.",
        "Il traffico del Cairo varia molto nel corso della giornata, quindi pianifichiamo orari di rientro prudenti.",
      ],
    },
  },

  home: {
    hero: {
      eyebrow: "Escursioni private a terra in Egitto",
      headline: "La tua nave ti porta qui. Noi ti facciamo vivere l’Egitto.",
      text: "Scopri escursioni private a terra pensate intorno al tuo porto di scalo, ai tuoi interessi e al tuo tempo a terra.",
      photo: "gizaSphinx",
    },
    ports: {
      eyebrow: "Esplora per porto",
      title: "Quattro porti. Quattro giornate a terra molto diverse.",
      text: "Scegli il porto in cui fa scalo la tua nave. Ognuno apre un capitolo diverso dell’Egitto.",
    },
    featured: {
      eyebrow: "Escursioni in evidenza",
      title: "Itinerari pensati per una giornata di crociera",
      text: "Una selezione di itinerari privati da ogni porto. Ognuno viene verificato con l’orario della tua nave prima del preventivo.",
    },
    reassurance: {
      eyebrow: "Pensate per i crocieristi",
      title: "Ogni itinerario parte dall’orario della tua nave",
      items: [
        {
          title: "Incontro al porto, organizzato in anticipo",
          text: "Confermiamo dove e quando la guida ti incontrerà, in base al porto, al terminal e alla nave, e ti inviamo i dettagli per iscritto prima della crociera.",
        },
        {
          title: "Pianificate a ritroso dal rientro a bordo",
          text: "Gli orari di arrivo e di rientro a bordo definiscono la giornata. Pianifichiamo prima il rientro, poi inseriamo le visite, e ti diciamo se un’escursione non è realistica.",
        },
        {
          title: "Soluzioni private e accessibili",
          text: "Le escursioni sono organizzate solo per il tuo gruppo. Parlaci delle esigenze di mobilità: ti consiglieremo sul terreno e adatteremo il percorso dove possibile.",
        },
        {
          title: "Richieste speciali, esaminate personalmente",
          text: "Esigenze alimentari, una ricorrenza, una tomba o una sala in particolare. Ogni richiesta viene esaminata e confermiamo cosa è possibile prima che tu ti impegni.",
        },
      ],
    },
    howItWorks: {
      eyebrow: "Come funziona",
      title: "Tre passaggi dalla richiesta all’escursione",
      steps: [
        { title: "Indicaci porto e dettagli della crociera", text: "Porto, data, numero di persone e, se li hai, gli orari di arrivo e di rientro a bordo." },
        { title: "Scegli un’escursione o chiedi un piano su misura", text: "Scegli tra i nostri itinerari o raccontaci cosa vorresti vedere." },
        { title: "Ricevi itinerario confermato e preventivo", text: "Ti rispondiamo con itinerario, organizzazione e prezzo. Nulla è prenotato finché non accetti." },
      ],
    },
    editorial: {
      eyebrow: "Luxor da Safaga",
      title: "Rendi indimenticabili le tue ore a terra.",
      text: "Alcune giornate di crociera sono fatte per la spiaggia. Altre per camminare tra le colonne di Karnak a metà mattina o ai piedi della Grande Piramide. Ti aiutiamo a scegliere la giornata adatta al tuo porto, al tuo ritmo e alle ore che hai.",
      photo: "luxorBalloons",
      link: { label: "Scopri le escursioni da Safaga", href: "/ports/safaga" },
    },
    guests: {
      eyebrow: "Dalle nostre escursioni",
      title: "Ospiti veri, vere giornate a terra",
      photos: ["guestsGizaSphinx", "guestsKarnak", "guestsQaitbay", "guestsGemEntrance", "guestsBibliotheca", "guestsGreatPyramid"],
    },
    faqs: {
      eyebrow: "Domande",
      title: "Risposte pratiche prima della richiesta",
    },
    final: {
      title: "Dove ti porta la tua crociera?",
      text: "Indicaci porto e data. Ti risponderemo con gli itinerari adatti e un preventivo. Una richiesta non è una prenotazione.",
    },
  },

  faqs: [
    {
      q: "Come funziona l’incontro al porto?",
      a: "La guida ti incontra al porto non appena la nave autorizza lo sbarco dei passeggeri. Poiché terminal e procedure di sbarco variano a seconda del porto e della nave, punto d’incontro esatto, orario e modo per riconoscere la guida vengono confermati per iscritto con l’itinerario.",
    },
    {
      q: "Cosa succede se la mia nave arriva in ritardo?",
      a: "Gli orari delle navi possono cambiare. Al momento della richiesta ti chiediamo gli orari previsti di arrivo e di rientro a bordo, così da pianificare l’itinerario di conseguenza. La gestione di un arrivo in ritardo o di un cambio di programma, comprese eventuali modifiche all’itinerario o al prezzo, è indicata nelle condizioni confermate con il preventivo.",
    },
    {
      q: "Di quanto tempo a terra ho bisogno?",
      a: "Dipende dall’escursione. Le visite di Alessandria si adattano agli scali più brevi, mentre Luxor da Safaga o il Cairo e Giza da Alessandria o Port Said richiedono una giornata lunga. Ogni pagina indica una durata stimata, che puoi confrontare con i tuoi orari di arrivo e di rientro a bordo. Confermiamo la fattibilità prima del preventivo.",
    },
    {
      q: "Le escursioni sono private?",
      a: "I nostri itinerari sono pensati come escursioni private per il tuo gruppo, con veicolo e guida dedicati. Le soste possono essere adattate ai tuoi interessi al momento della richiesta.",
    },
    {
      q: "Potete accogliere persone con mobilità ridotta?",
      a: "Parlaci di eventuali esigenze di mobilità nella richiesta. Ogni pagina descrive camminate e terreno, e ti consiglieremo con franchezza ciò che è confortevole, proporremo alternative e confermeremo per iscritto eventuali soluzioni, come la disponibilità di sedie a rotelle.",
    },
    {
      q: "Un’escursione lunga è adatta ai bambini?",
      a: "Le famiglie sono le benvenute. Diversi itinerari prevedono lunghi tragitti in auto, quindi indicaci l’età dei bambini e ti suggeriremo ritmo, pause e siti adatti. Seggiolini ed eventuali tariffe per bambini sono confermati con il preventivo.",
    },
    {
      q: "Come funzionano pagamento e cancellazione?",
      a: "Metodi di pagamento, eventuale acconto e politica di cancellazione sono confermati per iscritto con il preventivo, prima che tu ti impegni. Inviare una richiesta non crea una prenotazione né alcun obbligo di pagamento.",
    },
  ],

  experienceTypes: {
    pyramids: "Piramidi e Giza",
    "temples-tombs": "Templi e tombe",
    city: "Visite in città",
    museums: "Musei",
    markets: "Mercati e vita locale",
    nile: "Nilo e paesaggi",
  },
  durationBands: {
    short: "Fino a 7 ore",
    full: "Da 7 a 11 ore",
    long: "Più di 11 ore",
  },
  activityLevels: {
    easy: "Ritmo tranquillo",
    moderate: "Camminate moderate",
    demanding: "Giornata lunga, terreno irregolare",
  },

  photos: {
    gizaSphinx: { alt: "La Grande Sfinge di Giza nella calda luce della sera, con la Grande Piramide alle spalle", location: "Piramidi di Giza, Egitto" },
    gizaCamels: { alt: "Una carovana di cammelli che attraversa il deserto davanti alle tre Piramidi di Giza", location: "Giza, Egitto" },
    alexandriaCitadel: { alt: "La Cittadella di Qaitbay ad Alessandria, una fortezza di pietra con la bandiera egiziana", location: "Alessandria, Egitto" },
    alexandriaCitadelSea: { alt: "La Cittadella di Qaitbay sul bordo del Mediterraneo ad Alessandria", location: "Alessandria, Egitto" },
    alexandriaHarbour: { alt: "Barche da pesca nel Porto Orientale di Alessandria con lo skyline della Corniche, viste dalla cittadella", location: "Alessandria, Egitto" },
    alexandriaPillar: { alt: "Un’alta colonna di granito di epoca romana contro il cielo azzurro di Alessandria", location: "Alessandria, Egitto" },
    portSaidMosque: { alt: "Una moschea bianca con due minareti sul lungomare di Port Said", location: "Port Said, Egitto" },
    portSaidWaterfront: { alt: "La bandiera egiziana su un molo affollato accanto agli storici edifici in stile europeo di Port Said", location: "Port Said, Egitto" },
    portSaidShip: { alt: "Una grande nave che naviga nelle acque al largo di Port Said", location: "Port Said, Egitto" },
    safagaBeach: { alt: "Palme e ombrelloni su una spiaggia sabbiosa del Mar Rosso a Safaga", location: "Safaga, Egitto" },
    safagaSunset: { alt: "Tramonto sulla costa del Mar Rosso a Safaga con le montagne all’orizzonte", location: "Safaga, Egitto" },
    luxorKarnak: { alt: "Imponenti colonne di arenaria scolpita al Tempio di Karnak a Luxor sotto il cielo azzurro", location: "Tempio di Karnak, Luxor, Egitto" },
    luxorHatshepsut: { alt: "Il tempio funerario a terrazze di Hatshepsut contro le falesie della Riva Ovest di Luxor", location: "Tempio di Hatshepsut, Luxor, Egitto" },
    luxorHatshepsutAerial: { alt: "Veduta aerea del Tempio di Hatshepsut sotto le falesie desertiche di Deir el-Bahari", location: "Luxor, Egitto" },
    luxorTomb: { alt: "Un corridoio di pietra che scende in una tomba reale dipinta nella Valle dei Re", location: "Valle dei Re, Luxor, Egitto" },
    luxorBalloons: { alt: "Mongolfiere che si alzano all’alba sopra la Valle dei Re a Luxor", location: "Valle dei Re, Luxor, Egitto" },
    luxorFelucca: { alt: "Una feluca tradizionale a vela sul Nilo a Luxor, con palme e colline sulla riva opposta", location: "Luxor, Egitto" },
    cairoCitadel: { alt: "Le cupole e i sottili minareti della Moschea di Muhammad Ali nella Cittadella del Cairo", location: "Il Cairo, Egitto" },
    cairoKhan: { alt: "Uno stretto vicolo di lanterne e artigianato nel bazar di Khan el-Khalili, al Cairo", location: "Khan el-Khalili, il Cairo, Egitto" },
    guestsGizaSphinx: { alt: "Ospiti di Narmer Tours davanti alla Grande Sfinge, con la Grande Piramide alle spalle", location: "Grande Sfinge, Giza" },
    guestsGreatPyramid: { alt: "Ospiti di Narmer Tours ai piedi della Grande Piramide di Giza", location: "Grande Piramide, Giza" },
    guestsGizaCamels: { alt: "Ospiti di Narmer Tours a dorso di cammello sull’altopiano di Giza", location: "Altopiano di Giza" },
    guestsGizaPanorama: { alt: "Ospiti di Narmer Tours sull’altopiano di Giza con le piramidi all’orizzonte", location: "Altopiano di Giza" },
    guestsGizaPlateau: { alt: "Ospiti di Narmer Tours sull’altopiano di Giza con le piramidi alle spalle", location: "Altopiano di Giza" },
    guestsSphinx: { alt: "Ospiti di Narmer Tours accanto alla Grande Sfinge di Giza", location: "Grande Sfinge, Giza" },
    guestsGizaLunch: { alt: "Ospiti di Narmer Tours a pranzo su una terrazza ombreggiata con vista sulle piramidi", location: "Pranzo con vista sulle piramidi, Giza" },
    guestsGemEntrance: { alt: "Ospiti di Narmer Tours all’ingresso del Grand Egyptian Museum", location: "Grand Egyptian Museum, Giza" },
    guestsGemFacade: { alt: "Ospiti di Narmer Tours davanti al Grand Egyptian Museum", location: "Grand Egyptian Museum, Giza" },
    guestsKarnak: { alt: "Ospiti di Narmer Tours tra le colonne della Grande Sala Ipostila di Karnak", location: "Tempio di Karnak, Luxor" },
    guestsMedinetHabu: { alt: "Ospiti di Narmer Tours nei cortili di Medinet Habu", location: "Medinet Habu, Riva Ovest di Luxor" },
    medinetHabuPylon: { alt: "Un cartello di Narmer Tours sollevato davanti al primo pilone di Medinet Habu", location: "Medinet Habu, Riva Ovest di Luxor" },
    guestsQaitbay: { alt: "Ospiti di Narmer Tours davanti alla Cittadella di Qaitbay", location: "Cittadella di Qaitbay, Alessandria" },
    guestsQaitbay2: { alt: "Ospiti di Narmer Tours sul viale d’accesso alla Cittadella di Qaitbay", location: "Cittadella di Qaitbay, Alessandria" },
    guestsRomanTheatre: { alt: "Un’ospite di Narmer Tours al Teatro romano di Kom el-Dikka", location: "Teatro romano, Alessandria" },
    guestsBibliotheca: { alt: "Ospiti di Narmer Tours davanti alla Bibliotheca Alexandrina", location: "Bibliotheca Alexandrina" },
    guestsCorniche: { alt: "Ospiti di Narmer Tours sulla Corniche di Alessandria, con Qaitbay dall’altra parte del porto", location: "Corniche, Alessandria" },
  },
};
