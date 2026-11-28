import type { ContentTranslation, ExcursionText } from "./types";

/** Spanish content. Structure (slugs, photos, timings) comes from the English modules. */

const pickup = (port: string) =>
  `Tu guía te recibe en el ${port} en cuanto se autoriza el desembarque de los pasajeros. Los detalles exactos del encuentro dependen de la terminal y del barco, y se confirman por escrito con tu itinerario.`;

const inclusions: ExcursionText["inclusions"] = [
  { item: "Vehículo privado con aire acondicionado y conductor", confirm: true },
  { item: "Guía egiptólogo titulado en inglés, o en español o italiano bajo petición", confirm: true },
  { item: "Entradas a los lugares indicados en el itinerario", confirm: true },
  { item: "Agua embotellada en el vehículo", confirm: true },
];

const exclusions: ExcursionText["exclusions"] = [
  { item: "Propinas para el guía y el conductor" },
  { item: "Compras personales y entradas opcionales a otros lugares" },
  { item: "Seguro de viaje" },
];

const lunch = { item: "Almuerzo", confirm: true };
const insidePyramids = { item: "Entrada al interior de las pirámides (entrada aparte)", confirm: true };

export const es: ContentTranslation = {
  excursions: {
    "luxor-east-and-west-bank-from-safaga": {
      title: "Luxor: lo mejor de la orilla este y oeste",
      destinations: ["Luxor"],
      hook: "Karnak, el Valle de los Reyes y el templo de Hatshepsut en un día con un ritmo bien medido.",
      overview: [
        "Es el clásico día en Luxor desde el mar Rojo. Tras cruzar el desierto desde Safaga, empiezas en la orilla este con Karnak, el inmenso complejo de templos de Amón, antes de cruzar el Nilo hacia la orilla oeste.",
        "Allí bajarás a las tumbas reales del Valle de los Reyes, te detendrás bajo las terrazas del Templo de Hatshepsut y harás una parada en los Colosos de Memnón antes de volver por carretera a tu barco.",
      ],
      highlights: [
        "La Gran Sala Hipóstila del Templo de Karnak",
        "Entrada a una selección de tumbas reales del Valle de los Reyes",
        "El templo en terrazas de Hatshepsut en Deir el-Bahari",
        "Una parada en los Colosos de Memnón",
      ],
      itinerary: [
        { when: "A la llegada", title: "Encuentro con tu guía en el puerto de Safaga", detail: "Sube a tu vehículo privado para cruzar el desierto oriental hasta el valle del Nilo." },
        { when: "Mañana", title: "Templo de Karnak", detail: "Recorre las avenidas procesionales y el bosque de columnas de la Gran Sala Hipóstila con tu egiptólogo." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Una pausa para almorzar en Luxor. La organización y las necesidades alimentarias se confirman con tu presupuesto." },
        { when: "Tarde", title: "Valle de los Reyes", detail: "Visita a una selección de tumbas reales. Las tumbas abiertas varían y tu guía elige las mejores disponibles." },
        { when: "Tarde", title: "Templo de Hatshepsut y Colosos de Memnón", detail: "El templo de la gran faraona de Egipto y después una parada fotográfica en los dos colosos." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Safaga", detail: "La salida de Luxor se calcula según tu hora límite de embarque, con margen para la carretera." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("puerto de Safaga"),
      returnPlanning:
        "La carretera entre Luxor y Safaga lleva unas 3 a 3,5 horas en cada sentido. Fijamos la hora de salida de Luxor según la hora límite de embarque de tu barco y dejamos margen para el tráfico y las paradas. Este itinerario necesita una escala larga.",
      accessibility: [
        "Mucho tiempo en el vehículo, con paradas de descanso en la carretera del desierto.",
        "Las entradas a las tumbas tienen rampas y algunos escalones; los pasillos pueden ser calurosos y estrechos.",
        "El templo de Hatshepsut tiene una rampa larga y un acceso abierto con poca sombra.",
      ],
      faqs: [
        { q: "¿Es realista un día en Luxor desde Safaga?", a: "Puede serlo, con una escala larga. Primero comprobamos tus horas de llegada y de embarque y solo lo recomendamos cuando los tiempos encajan con un margen de seguridad." },
        { q: "¿Podemos visitar la tumba de Tutankamón?", a: "Algunas tumbas, como la de Tutankamón, pueden requerir entradas aparte y su apertura varía. Pregúntanos en tu solicitud y te confirmaremos qué es posible en tu fecha." },
      ],
    },
    "valley-of-the-kings-in-depth-from-safaga": {
      title: "Valle de los Reyes y orilla oeste de Tebas",
      destinations: ["Luxor"],
      hook: "Un día dedicado a la necrópolis real, para quienes prefieren profundidad antes que variedad.",
      overview: [
        "En lugar de repartir el día entre las dos orillas del Nilo, este itinerario se centra en la orilla oeste, donde los faraones del Imperio Nuevo se prepararon para la eternidad.",
        "Con más tiempo en el Valle de los Reyes, tu guía puede explicarte cómo se excavaron y decoraron las tumbas, y continuar después hacia el Templo de Hatshepsut y, si el tiempo lo permite, los relieves de Medinet Habu.",
      ],
      highlights: [
        "Más tiempo dentro del Valle de los Reyes",
        "El Templo de Hatshepsut en Deir el-Bahari",
        "Medinet Habu, si el tiempo en tierra lo permite",
        "La lectura de las pinturas de las tumbas con un egiptólogo",
      ],
      itinerary: [
        { when: "A la llegada", title: "Salida del puerto de Safaga", detail: "Traslado privado a través del desierto oriental hasta la orilla oeste de Luxor." },
        { when: "Media mañana", title: "Valle de los Reyes", detail: "Una visita sin prisas a una selección de tumbas abiertas, elegidas en el día según su interés y la afluencia." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Almuerzo en la orilla oeste, confirmado con tu presupuesto." },
        { when: "Tarde", title: "Templo de Hatshepsut", detail: "El templo funerario en terrazas bajo los acantilados de Deir el-Bahari." },
        { when: "Tarde", title: "Medinet Habu (opcional)", detail: "Solo se incluye si tu horario deja un margen cómodo." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Safaga", detail: "Calculado según tu hora límite de embarque." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("puerto de Safaga"),
      returnPlanning:
        "Las paradas opcionales solo se añaden después de fijar la hora de regreso. Si el día se alarga, se suprimen las visitas opcionales, nunca el margen antes de la hora límite de embarque.",
      accessibility: [
        "El acceso a las tumbas tiene pendientes y escalones, y el fondo del valle está expuesto al sol.",
        "Menos adecuado para quienes no pueden subir varias cuestas cortas.",
      ],
      faqs: [
        { q: "¿Cuántas tumbas veremos?", a: "Depende de qué tumbas estén abiertas y de las normas de venta de entradas en tu fecha. Confirmamos el plan con tu presupuesto." },
      ],
    },
    "karnak-luxor-temple-and-nile-from-safaga": {
      title: "Karnak, Templo de Luxor y faluca por el Nilo",
      destinations: ["Luxor"],
      hook: "Los dos grandes templos de la orilla este de Luxor y una hora tranquila navegando a vela por el Nilo.",
      overview: [
        "Un día en Luxor más pausado que se queda en la orilla este, donde los lugares son más llanos y están más cerca entre sí. Karnak y el Templo de Luxor estuvieron unidos por una avenida de esfinges, y ver ambos cuenta su historia como una sola.",
        "Cuando los horarios lo permiten, el día termina con un breve paseo en faluca antes de volver por carretera a Safaga.",
      ],
      highlights: [
        "El Templo de Karnak y su Gran Sala Hipóstila",
        "El Templo de Luxor y la Avenida de las Esfinges",
        "Un breve paseo en faluca por el Nilo, si hay tiempo",
        "Recorridos más llanos que en la orilla oeste",
      ],
      itinerary: [
        { when: "A la llegada", title: "Salida del puerto de Safaga", detail: "Traslado privado a Luxor." },
        { when: "Mañana", title: "Templo de Karnak", detail: "Visita guiada al complejo de templos de Amón." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Almuerzo en Luxor, confirmado con tu presupuesto." },
        { when: "Tarde", title: "Templo de Luxor", detail: "El templo en el corazón de la ciudad moderna y la restaurada Avenida de las Esfinges." },
        { when: "Última hora de la tarde", title: "Paseo en faluca (opcional)", detail: "Un breve paseo, incluido solo si el margen de regreso lo permite." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Safaga", detail: "Calculado según tu hora límite de embarque." },
      ],
      inclusions: [...inclusions, lunch, { item: "Paseo en faluca", confirm: true }],
      exclusions,
      pickup: pickup("puerto de Safaga"),
      returnPlanning:
        "El paseo en faluca es lo primero que se suprime si el día va con retraso. El trayecto de regreso se calcula en unas 3 a 3,5 horas.",
      accessibility: [
        "Caminos en su mayoría llanos, con algún tramo de pavimento irregular.",
        "Subir a la faluca implica bajar un escalón desde la orilla; pregúntanos por asistencia.",
      ],
      faqs: [
        { q: "¿Es adecuada para un ritmo más tranquilo?", a: "Es el menos exigente de nuestros itinerarios en Luxor, aunque sigue siendo un día largo con mucho tiempo en el vehículo." },
      ],
    },
    "alexandria-city-highlights": {
      title: "Lo mejor de Alejandría",
      destinations: ["Alejandría"],
      hook: "Catacumbas, una columna romana y una fortaleza junto al Mediterráneo, todo cerca de tu barco.",
      overview: [
        "Alejandría recompensa a quien dedica el día a la propia ciudad. Este itinerario va de las catacumbas grecorromanas de Kom el-Shoqafa y la Columna de Pompeyo a la Ciudadela de Qaitbay, junto al puerto.",
        "Por el camino recorres la Corniche y te detienes en la Bibliotheca Alexandrina, la biblioteca moderna construida en recuerdo de la antigua.",
      ],
      highlights: [
        "Las Catacumbas de Kom el-Shoqafa",
        "La Columna de Pompeyo y el recinto del Serapeo",
        "La Ciudadela de Qaitbay en el Puerto Oriental",
        "Un recorrido por la Corniche y una parada en la Bibliotheca Alexandrina",
      ],
      itinerary: [
        { when: "A la llegada", title: "Encuentro con tu guía en el puerto de Alejandría", detail: "Un breve trayecto hasta la ciudad." },
        { when: "Mañana", title: "Catacumbas de Kom el-Shoqafa", detail: "Tumbas subterráneas que mezclan estilos egipcio, griego y romano." },
        { when: "Mañana", title: "Columna de Pompeyo", detail: "Una imponente columna de granito en el emplazamiento del antiguo Serapeo." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Pescado o cocina local cerca del puerto, confirmado con tu presupuesto." },
        { when: "Tarde", title: "Ciudadela de Qaitbay y la Corniche", detail: "La fortaleza del siglo XV y después el paseo marítimo." },
        { when: "Tarde", title: "Bibliotheca Alexandrina", detail: "Una parada en el emblemático edificio de la biblioteca." },
        { when: "Regreso", title: "Regreso al puerto de Alejandría", detail: "Un breve traslado de vuelta a tu barco." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("puerto de Alejandría"),
      returnPlanning:
        "Los lugares de la ciudad están cerca del puerto, así que este itinerario deja un margen cómodo en la mayoría de las escalas y puede acortarse para escalas breves.",
      accessibility: [
        "A las catacumbas se baja por una escalera de caracol.",
        "Los demás lugares están en su mayoría a pie de calle; la ciudadela tiene suelos de piedra irregulares.",
        "Podemos proponer una versión sin las catacumbas para quienes prefieran evitar escaleras.",
      ],
      faqs: [
        { q: "¿Se puede acortar para una escala breve?", a: "Sí. Indícanos tus horas de llegada y de embarque y te propondremos una versión más corta." },
      ],
    },
    "pyramids-and-grand-egyptian-museum-from-alexandria": {
      title: "Pirámides de Guiza y Gran Museo Egipcio",
      destinations: ["Guiza"],
      hook: "La Gran Pirámide, la Esfinge y los tesoros de Tutankamón, desde tu puerto en el Mediterráneo.",
      overview: [
        "Desde Alejandría, la carretera del desierto lleva a Guiza y a la última maravilla del mundo antiguo que sigue en pie. Visitarás la meseta de las Pirámides y la Gran Esfinge con tu egiptólogo.",
        "El Gran Museo Egipcio se alza junto a la meseta, y sus salas, incluida la colección de Tutankamón, completan la historia de los monumentos que acabas de ver.",
      ],
      highlights: [
        "La Gran Pirámide de Keops y la meseta de Guiza",
        "La Gran Esfinge y el Templo del Valle",
        "Las salas del Gran Museo Egipcio",
        "Un mirador panorámico sobre las tres pirámides",
      ],
      itinerary: [
        { when: "A la llegada", title: "Salida del puerto de Alejandría", detail: "Traslado privado por la carretera del desierto hacia Guiza." },
        { when: "Media mañana", title: "Pirámides de Guiza", detail: "Visita guiada a la meseta y al mirador panorámico." },
        { when: "Mediodía", title: "Gran Esfinge y almuerzo", detail: "La Esfinge y el Templo del Valle, y después almuerzo cerca." },
        { when: "Tarde", title: "Gran Museo Egipcio", detail: "Una selección guiada de sus obras maestras, al ritmo de tu hora de regreso." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Alejandría", detail: "Calculado según tu hora límite de embarque." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions: [...exclusions, insidePyramids],
      pickup: pickup("puerto de Alejandría"),
      returnPlanning:
        "El traslado entre Alejandría y Guiza lleva unas 3 horas en cada sentido. El tiempo en el museo se ajusta en el día para proteger el margen de regreso.",
      accessibility: [
        "La meseta de Guiza es arenosa e irregular en algunas zonas; los vehículos llegan a los principales miradores.",
        "El Gran Museo Egipcio es un edificio moderno; pídenos que confirmemos recorridos sin escalones y la disponibilidad de sillas de ruedas.",
      ],
      faqs: [
        { q: "¿Podemos entrar en una pirámide?", a: "La entrada al interior de las pirámides requiere entradas aparte e implica pasadizos empinados y estrechos. Indícalo en tu solicitud y te confirmaremos disponibilidad e idoneidad." },
      ],
    },
    "pyramids-and-historic-cairo-from-alexandria": {
      title: "Pirámides y El Cairo histórico",
      destinations: ["Guiza", "El Cairo"],
      hook: "Los monumentos de Guiza, la silueta de la Ciudadela y las callejuelas de Khan el-Khalili.",
      overview: [
        "Un día completo que une las Pirámides de Guiza con el corazón medieval de El Cairo. Tras la meseta y la Esfinge, cruzas la ciudad hasta la Ciudadela y la Mezquita de Muhammad Ali.",
        "El día termina con un paseo por Khan el-Khalili, el bazar histórico, antes de volver por carretera a Alejandría.",
      ],
      highlights: [
        "Las Pirámides de Guiza y la Gran Esfinge",
        "La Ciudadela y la Mezquita de Muhammad Ali",
        "Un paseo guiado por Khan el-Khalili",
      ],
      itinerary: [
        { when: "A la llegada", title: "Salida del puerto de Alejandría", detail: "Traslado privado hacia Guiza." },
        { when: "Media mañana", title: "Pirámides y Esfinge", detail: "Visita guiada a la meseta de Guiza." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Confirmada con tu presupuesto." },
        { when: "Tarde", title: "Ciudadela de El Cairo", detail: "La Mezquita de Muhammad Ali y las vistas sobre la ciudad." },
        { when: "Tarde", title: "Khan el-Khalili", detail: "Tiempo en el bazar con tu guía." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Alejandría", detail: "Calculado según tu hora límite de embarque." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("puerto de Alejandría"),
      returnPlanning:
        "El tráfico de El Cairo es la principal variable. Si la tarde se alarga, primero se acorta la visita al bazar.",
      accessibility: [
        "El bazar está concurrido y sus callejuelas son irregulares.",
        "La visita a las mezquitas requiere ropa discreta; podemos facilitar pañuelos si lo pides.",
      ],
      faqs: [
        { q: "¿Es demasiado para un solo día?", a: "Es un día largo. En escalas más cortas te recomendaríamos elegir entre Guiza o El Cairo histórico." },
      ],
    },
    "pyramids-and-sphinx-from-port-said": {
      title: "Pirámides y Esfinge: lo esencial",
      destinations: ["Guiza"],
      hook: "La visita esencial a Guiza, centrada y sin prisas, en el día más corto posible hacia la zona de El Cairo.",
      overview: [
        "Para quienes quieren ver las Pirámides sin una agenda apretada. Desde Port Said viajas hacia el sur a lo largo del Canal de Suez y después hacia el oeste hasta la meseta de Guiza.",
        "Tu egiptólogo te acompaña por la Gran Pirámide, el mirador panorámico y la Gran Esfinge, con tiempo para contemplar con calma.",
      ],
      highlights: [
        "La Gran Pirámide de Keops",
        "El mirador panorámico sobre las tres pirámides",
        "La Gran Esfinge y el Templo del Valle",
      ],
      itinerary: [
        { when: "A la llegada", title: "Salida del puerto de Port Said", detail: "Traslado privado hacia El Cairo." },
        { when: "Media mañana", title: "Meseta de Guiza", detail: "Las pirámides y el mirador panorámico." },
        { when: "Mediodía", title: "Gran Esfinge", detail: "La Esfinge y el Templo del Valle." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Confirmada con tu presupuesto." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Port Said", detail: "Calculado según tu hora límite de embarque." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions: [...exclusions, insidePyramids],
      pickup: pickup("puerto de Port Said"),
      returnPlanning:
        "El traslado entre Port Said y Guiza lleva unas 3 horas en cada sentido. Es nuestro itinerario más compacto en la zona de El Cairo.",
      accessibility: [
        "Los vehículos llegan a los principales miradores, lo que limita los recorridos por la arena.",
        "Apto para la mayoría de las personas que pueden caminar distancias cortas por terreno irregular.",
      ],
      faqs: [
        { q: "¿Es la mejor opción para una escala más corta?", a: "Es el itinerario a Guiza más compacto desde Port Said. Aun así, lo comprobamos con tu tiempo real en tierra." },
      ],
    },
    "pyramids-and-grand-egyptian-museum-from-port-said": {
      title: "Pirámides de Guiza y Gran Museo Egipcio",
      destinations: ["Guiza"],
      hook: "Contempla la Gran Pirámide y después conoce a Tutankamón en el museo más nuevo de Egipto.",
      overview: [
        "Este itinerario combina la meseta de Guiza con el Gran Museo Egipcio, situado en el borde de la meseta.",
        "Ver primero los monumentos y después los objetos hallados en ellos da al día un hilo conductor claro. Tu guía selecciona las obras del museo según tus intereses y tu tiempo.",
      ],
      highlights: [
        "Las Pirámides de Guiza y la Gran Esfinge",
        "El Gran Museo Egipcio y las salas de Tutankamón",
        "Un recorrido guiado elegido según tus intereses",
      ],
      itinerary: [
        { when: "A la llegada", title: "Salida del puerto de Port Said", detail: "Traslado privado hacia Guiza." },
        { when: "Media mañana", title: "Pirámides y Esfinge", detail: "Visita guiada a la meseta." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Confirmada con tu presupuesto." },
        { when: "Tarde", title: "Gran Museo Egipcio", detail: "Sus obras maestras, al ritmo de tu hora de regreso." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Port Said", detail: "Calculado según tu hora límite de embarque." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions: [...exclusions, insidePyramids],
      pickup: pickup("puerto de Port Said"),
      returnPlanning: "El tiempo en el museo es flexible y es lo primero que se acorta si el tráfico retrasa el día.",
      accessibility: [
        "El museo es un edificio moderno; pídenos que confirmemos recorridos sin escalones y la disponibilidad de sillas de ruedas.",
        "La meseta es arenosa e irregular en algunas zonas.",
      ],
      faqs: [
        { q: "¿Cuánto tiempo tendremos en el museo?", a: "Normalmente una visita centrada de un par de horas, ajustada en el día para proteger tu hora de regreso." },
      ],
    },
    "cairo-highlights-from-port-said": {
      title: "Lo mejor de El Cairo: Guiza, Ciudadela y bazar",
      destinations: ["Guiza", "El Cairo"],
      hook: "La antigua Guiza y El Cairo islámico en un día, desde la desembocadura del Canal de Suez.",
      overview: [
        "Una amplia introducción a El Cairo para quienes tienen un día largo en puerto. La mañana se dedica a las Pirámides y la Esfinge.",
        "Por la tarde continúas hacia la Ciudadela y la Mezquita de Muhammad Ali, y después te adentras en las callejuelas de Khan el-Khalili.",
      ],
      highlights: [
        "Las Pirámides de Guiza y la Gran Esfinge",
        "La Ciudadela y la Mezquita de Muhammad Ali",
        "El bazar de Khan el-Khalili",
      ],
      itinerary: [
        { when: "A la llegada", title: "Salida del puerto de Port Said", detail: "Traslado privado hacia El Cairo." },
        { when: "Media mañana", title: "Pirámides y Esfinge", detail: "Visita guiada a la meseta de Guiza." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Confirmada con tu presupuesto." },
        { when: "Tarde", title: "Ciudadela de El Cairo", detail: "La Mezquita de Muhammad Ali y las vistas sobre la ciudad." },
        { when: "Tarde", title: "Khan el-Khalili", detail: "Tiempo en el bazar con tu guía." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Port Said", detail: "Calculado según tu hora límite de embarque." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("puerto de Port Said"),
      returnPlanning:
        "Es un día largo. Si el horario es justo, te recomendaremos en su lugar el itinerario Pirámides y Esfinge: lo esencial.",
      accessibility: [
        "Incluye callejuelas concurridas e irregulares en el bazar y algunos escalones en la Ciudadela.",
        "La visita a las mezquitas requiere ropa discreta.",
      ],
      faqs: [
        { q: "¿Podemos saltarnos el bazar?", a: "Sí. Todos los itinerarios son privados, así que las paradas pueden cambiarse cuando hagas tu solicitud." },
      ],
    },
    "pyramids-and-sphinx-from-ain-sokhna": {
      title: "Pirámides y Esfinge: lo esencial",
      destinations: ["Guiza"],
      hook: "La visita esencial a Guiza, centrada y sin prisas, en el día más corto posible hacia la zona de El Cairo.",
      overview: [
        "Para quienes quieren ver las Pirámides sin una agenda apretada. Desde Ain Sokhna la autopista cruza el desierto hacia el oeste hasta El Cairo y sigue hasta la meseta de Guiza.",
        "Tu egiptólogo te acompaña por la Gran Pirámide, el mirador panorámico y la Gran Esfinge, con tiempo para contemplar con calma.",
      ],
      highlights: [
        "La Gran Pirámide de Keops",
        "El mirador panorámico sobre las tres pirámides",
        "La Gran Esfinge y el Templo del Valle",
      ],
      itinerary: [
        { when: "A la llegada", title: "Salida del puerto de Al Ain El Sokhna", detail: "Traslado privado hacia El Cairo." },
        { when: "Media mañana", title: "Meseta de Guiza", detail: "Las pirámides y el mirador panorámico." },
        { when: "Mediodía", title: "Gran Esfinge", detail: "La Esfinge y el Templo del Valle." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Confirmada con tu presupuesto." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Al Ain El Sokhna", detail: "Calculado según tu hora límite de embarque." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions: [...exclusions, insidePyramids],
      pickup: pickup("puerto de Al Ain El Sokhna"),
      returnPlanning:
        "El traslado entre Ain Sokhna y Guiza lleva unas 2,5 a 3 horas en cada sentido. Es nuestro itinerario más compacto en la zona de El Cairo.",
      accessibility: [
        "Los vehículos llegan a los principales miradores, lo que limita los recorridos por la arena.",
        "Apto para la mayoría de las personas que pueden caminar distancias cortas por terreno irregular.",
      ],
      faqs: [
        { q: "¿Es la mejor opción para una escala más corta?", a: "Es el itinerario a Guiza más compacto desde Ain Sokhna. Aun así, lo comprobamos con tu tiempo real en tierra." },
      ],
    },
    "pyramids-and-grand-egyptian-museum-from-ain-sokhna": {
      title: "Pirámides de Guiza y Gran Museo Egipcio",
      destinations: ["Guiza"],
      hook: "Contempla la Gran Pirámide y después conoce a Tutankamón en el museo más nuevo de Egipto.",
      overview: [
        "Este itinerario combina la meseta de Guiza con el Gran Museo Egipcio, situado en el borde de la meseta.",
        "Ver primero los monumentos y después los objetos hallados en ellos da al día un hilo conductor claro. Tu guía selecciona las obras del museo según tus intereses y tu tiempo.",
      ],
      highlights: [
        "Las Pirámides de Guiza y la Gran Esfinge",
        "El Gran Museo Egipcio y las salas de Tutankamón",
        "Un recorrido guiado elegido según tus intereses",
      ],
      itinerary: [
        { when: "A la llegada", title: "Salida del puerto de Al Ain El Sokhna", detail: "Traslado privado hacia Guiza." },
        { when: "Media mañana", title: "Pirámides y Esfinge", detail: "Visita guiada a la meseta." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Confirmada con tu presupuesto." },
        { when: "Tarde", title: "Gran Museo Egipcio", detail: "Sus obras maestras, al ritmo de tu hora de regreso." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Al Ain El Sokhna", detail: "Calculado según tu hora límite de embarque." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions: [...exclusions, insidePyramids],
      pickup: pickup("puerto de Al Ain El Sokhna"),
      returnPlanning: "El tiempo en el museo es flexible y es lo primero que se acorta si el tráfico retrasa el día.",
      accessibility: [
        "El museo es un edificio moderno; pídenos que confirmemos recorridos sin escalones y la disponibilidad de sillas de ruedas.",
        "La meseta es arenosa e irregular en algunas zonas.",
      ],
      faqs: [
        { q: "¿Cuánto tiempo tendremos en el museo?", a: "Normalmente una visita centrada de un par de horas, ajustada en el día para proteger tu hora de regreso." },
      ],
    },
    "cairo-highlights-from-ain-sokhna": {
      title: "Lo mejor de El Cairo: Guiza, Ciudadela y bazar",
      destinations: ["Guiza", "El Cairo"],
      hook: "La antigua Guiza y El Cairo islámico en un día, desde el golfo de Suez.",
      overview: [
        "Una amplia introducción a El Cairo para quienes tienen un día largo en puerto. La mañana se dedica a las Pirámides y la Esfinge.",
        "Por la tarde continúas hacia la Ciudadela y la Mezquita de Muhammad Ali, y después te adentras en las callejuelas de Khan el-Khalili.",
      ],
      highlights: [
        "Las Pirámides de Guiza y la Gran Esfinge",
        "La Ciudadela y la Mezquita de Muhammad Ali",
        "El bazar de Khan el-Khalili",
      ],
      itinerary: [
        { when: "A la llegada", title: "Salida del puerto de Al Ain El Sokhna", detail: "Traslado privado hacia El Cairo." },
        { when: "Media mañana", title: "Pirámides y Esfinge", detail: "Visita guiada a la meseta de Guiza." },
        { when: "Mediodía", title: "Pausa para almorzar", detail: "Confirmada con tu presupuesto." },
        { when: "Tarde", title: "Ciudadela de El Cairo", detail: "La Mezquita de Muhammad Ali y las vistas sobre la ciudad." },
        { when: "Tarde", title: "Khan el-Khalili", detail: "Tiempo en el bazar con tu guía." },
        { when: "Regreso", title: "Regreso por carretera al puerto de Al Ain El Sokhna", detail: "Calculado según tu hora límite de embarque." },
      ],
      inclusions: [...inclusions, lunch],
      exclusions,
      pickup: pickup("puerto de Al Ain El Sokhna"),
      returnPlanning:
        "Es un día largo. Si el horario es justo, te recomendaremos en su lugar el itinerario Pirámides y Esfinge: lo esencial.",
      accessibility: [
        "Incluye callejuelas concurridas e irregulares en el bazar y algunos escalones en la Ciudadela.",
        "La visita a las mezquitas requiere ropa discreta.",
      ],
      faqs: [
        { q: "¿Podemos saltarnos el bazar?", a: "Sí. Todos los itinerarios son privados, así que las paradas pueden cambiarse cuando hagas tu solicitud." },
      ],
    },
  },

  ports: {
    safaga: {
      name: "Safaga",
      portName: "Puerto de Safaga",
      coast: "Costa del mar Rojo",
      focus: "Luxor y el legado del antiguo Egipto",
      intro:
        "La puerta del mar Rojo hacia Luxor. Cruza el desierto oriental hasta los templos de Karnak y las tumbas reales del Valle de los Reyes.",
      headline: "Del mar Rojo a los templos de Tebas",
      story: [
        "Safaga se encuentra en la costa egipcia del mar Rojo y, para los cruceristas, es sobre todo el camino hacia Luxor, la antigua Tebas. La carretera cruza el desierto oriental y llega al valle del Nilo en Qena antes de seguir el río hacia el sur.",
        "Luxor reúne una concentración extraordinaria de monumentos: Karnak y el Templo de Luxor en la orilla este, y el Valle de los Reyes, el Templo de Hatshepsut y los Colosos de Memnón en la orilla oeste. Un día desde Safaga es largo, así que cada itinerario se planifica hacia atrás desde tu hora límite de embarque.",
      ],
      gateways: ["Orilla este de Luxor", "Orilla oeste de Luxor", "Valle de los Reyes"],
      transfer: [
        { label: "Destino principal", value: "Luxor" },
        { label: "Traslado por carretera a Luxor", value: "Unas 3 a 3,5 horas en cada sentido (estimación)" },
        { label: "Ideal para", value: "Días completos en tierra de unas 11 horas o más" },
      ],
      planningNotes: [
        "Las excursiones a Luxor ocupan la mayor parte de una escala habitual. Revisamos tus horas de llegada y de embarque antes de proponerte un itinerario.",
        "En escalas más cortas te diremos con claridad si Luxor no es realista, en lugar de comprimir la visita.",
      ],
    },
    alexandria: {
      name: "Alejandría",
      portName: "Puerto de Alejandría",
      coast: "Costa mediterránea",
      focus: "Visitas por Alejandría y excursiones a El Cairo y Guiza",
      intro:
        "La ciudad mediterránea de Egipto, de Alejandro y Cleopatra. Explora la propia ciudad o viaja al interior hasta las Pirámides de Guiza y El Cairo.",
      headline: "Una ciudad mediterránea, con las Pirámides a tu alcance",
      story: [
        "Alejandría fue fundada por Alejandro Magno y se convirtió en la capital intelectual del Mediterráneo antiguo. Hoy su Corniche rodea el Puerto Oriental, con la Ciudadela de Qaitbay en el lugar del antiguo faro de Alejandría.",
        "Desde el puerto de Alejandría puedes pasar un día sin prisas en la ciudad, entre sus monumentos grecorromanos, sus catacumbas y la moderna Bibliotheca Alexandrina, o viajar por carretera hasta Guiza y El Cairo para ver las Pirámides y los grandes museos de la ciudad.",
      ],
      gateways: ["Alejandría", "Guiza", "El Cairo"],
      transfer: [
        { label: "Destinos principales", value: "Alejandría, Guiza y El Cairo" },
        { label: "Traslado por carretera a Guiza", value: "Unas 3 horas en cada sentido (estimación)" },
        { label: "Visitas por la ciudad", value: "Los lugares de Alejandría están a poca distancia en coche del puerto" },
      ],
      planningNotes: [
        "Las visitas por Alejandría encajan en escalas más cortas y ritmos más tranquilos.",
        "Los días en Guiza y El Cairo son largos. Los comprobamos con tu tiempo en tierra antes de recomendarlos.",
      ],
    },
    "port-said": {
      name: "Port Said",
      portName: "Puerto de Port Said",
      coast: "Entrada del Canal de Suez",
      focus: "Excursiones a El Cairo y Guiza",
      intro:
        "La entrada norte del Canal de Suez y una ruta directa a El Cairo. Ideal para las Pirámides de Guiza, el Gran Museo Egipcio y El Cairo histórico.",
      headline: "Del Canal de Suez a las Pirámides de Guiza",
      story: [
        "Port Said creció con el Canal de Suez en la década de 1860, y su paseo marítimo aún conserva la arquitectura con balcones de aquella época. Para los cruceristas es el punto de partida clásico para un día en El Cairo y Guiza.",
        "La carretera sigue el canal hacia el sur antes de girar al oeste hacia El Cairo. Tu día puede centrarse en las Pirámides y la Esfinge, añadir el Gran Museo Egipcio o incluir la Ciudadela y las callejuelas de Khan el-Khalili.",
      ],
      gateways: ["Guiza", "El Cairo"],
      transfer: [
        { label: "Destinos principales", value: "Guiza y El Cairo" },
        { label: "Traslado por carretera a El Cairo y Guiza", value: "Unas 3 horas en cada sentido (estimación)" },
        { label: "Ideal para", value: "Días completos en tierra de unas 10 horas o más" },
      ],
      planningNotes: [
        "El tráfico de El Cairo varía mucho a lo largo del día, así que planificamos horas de regreso prudentes.",
        "Indícanos tus horas de llegada y de embarque y te sugeriremos el itinerario que encaje con comodidad.",
      ],
    },
    "ain-sokhna": {
      name: "Ain Sokhna",
      portName: "Puerto de Al Ain El Sokhna",
      coast: "Golfo de Suez, mar Rojo",
      focus: "Excursiones a El Cairo y Guiza",
      intro:
        "En el golfo de Suez, y el más cercano a El Cairo de nuestros puertos. Una autopista por el desierto lleva a las Pirámides de Guiza, al Gran Museo Egipcio y al Cairo histórico.",
      headline: "Del golfo de Suez a las Pirámides de Guiza",
      story: [
        "Al Ain El Sokhna está en la orilla occidental del golfo de Suez, en el extremo norte de la costa egipcia del mar Rojo. De los puertos que atendemos, es el más cercano a El Cairo.",
        "Una autopista moderna cruza el desierto hasta la capital. Tu día puede centrarse en las Pirámides y la Esfinge, añadir el Gran Museo Egipcio o incluir la Ciudadela y las callejuelas de Khan el-Khalili.",
      ],
      gateways: ["Guiza", "El Cairo"],
      transfer: [
        { label: "Destinos principales", value: "Guiza y El Cairo" },
        { label: "Traslado por carretera a El Cairo y Guiza", value: "Unas 2,5 a 3 horas en cada sentido (estimación)" },
        { label: "Ideal para", value: "Días completos en tierra de unas 10 horas o más" },
      ],
      planningNotes: [
        "Es un puerto comercial sin nada que visitar a pie, así que organiza tu día en tierra antes de llegar.",
        "El tráfico de El Cairo varía mucho a lo largo del día, por eso planificamos horas de regreso con margen.",
      ],
    },
  },

  home: {
    hero: {
      eyebrow: "Excursiones privadas en tierra en Egipto",
      headline: "Tu barco te trae hasta aquí. Nosotros damos vida a Egipto.",
      text: "Descubre excursiones privadas en tierra diseñadas según tu puerto de escala, tus intereses y tu tiempo en tierra.",
      photo: "gizaSphinx",
    },
    ports: {
      eyebrow: "Explora por puerto",
      title: "Cuatro puertos. Cuatro días en tierra muy distintos.",
      text: "Elige el puerto donde hace escala tu barco. Cada uno abre un capítulo distinto de Egipto.",
    },
    featured: {
      eyebrow: "Excursiones destacadas",
      title: "Itinerarios pensados para un día de crucero",
      text: "Una selección de itinerarios privados desde cada puerto. Cada uno se revisa con el horario de tu barco antes de enviarte el presupuesto.",
    },
    reassurance: {
      eyebrow: "Pensadas para cruceristas",
      title: "Cada itinerario empieza por el horario de tu barco",
      items: [
        {
          title: "Recogida en el puerto, organizada con antelación",
          text: "Confirmamos dónde y cuándo te recibirá tu guía, según tu puerto, terminal y barco, y te enviamos los detalles por escrito antes del crucero.",
        },
        {
          title: "Planificadas hacia atrás desde la hora de embarque",
          text: "Tus horas de llegada y de embarque marcan el día. Planificamos primero el regreso, después encajamos las visitas y te avisamos si una excursión no es realista.",
        },
        {
          title: "Organización privada y accesible",
          text: "Las excursiones se organizan solo para tu grupo. Cuéntanos tus necesidades de movilidad y te asesoraremos sobre el terreno y adaptaremos la ruta cuando sea posible.",
        },
        {
          title: "Peticiones especiales, revisadas personalmente",
          text: "Necesidades alimentarias, una celebración, una tumba o una sala concreta. Revisamos cada petición y confirmamos qué es posible antes de que te comprometas.",
        },
      ],
    },
    howItWorks: {
      eyebrow: "Cómo funciona",
      title: "Tres pasos de la solicitud a la excursión",
      steps: [
        { title: "Indícanos tu puerto y los datos del crucero", text: "Tu puerto, fecha, número de personas y, si los tienes, tus horarios de llegada y de embarque." },
        { title: "Elige una excursión o pide un plan a medida", text: "Elige entre nuestros itinerarios o cuéntanos qué te gustaría ver." },
        { title: "Recibe tu itinerario confirmado y el presupuesto", text: "Te respondemos con el itinerario, la organización y el precio. No se reserva nada hasta que lo aceptes." },
      ],
    },
    editorial: {
      eyebrow: "Luxor desde Safaga",
      title: "Haz inolvidables tus horas en tierra.",
      text: "Algunos días de crucero son para la playa. Otros, para pasear entre las columnas de Karnak a media mañana o al pie de la Gran Pirámide. Te ayudamos a elegir el día que encaja con tu puerto, tu ritmo y las horas que tienes.",
      photo: "luxorBalloons",
      link: { label: "Ver excursiones desde Safaga", href: "/ports/safaga" },
    },
    guests: {
      eyebrow: "De nuestras excursiones",
      title: "Viajeros reales, días reales en tierra",
      photos: ["guestsGizaSphinx", "guestsKarnak", "guestsQaitbay", "guestsGemEntrance", "guestsBibliotheca", "guestsGreatPyramid"],
    },
    faqs: {
      eyebrow: "Preguntas",
      title: "Respuestas prácticas antes de tu solicitud",
    },
    final: {
      title: "¿Adónde te lleva tu crucero?",
      text: "Indícanos tu puerto y fecha. Te responderemos con los itinerarios adecuados y un presupuesto. Una solicitud no es una reserva.",
    },
  },

  faqs: [
    {
      q: "¿Cómo funciona la recogida en el puerto?",
      a: "Tu guía te recibe en el puerto en cuanto el barco autoriza el desembarque de los pasajeros. Como las terminales y los procedimientos de desembarque varían según el puerto y el barco, el punto de encuentro exacto, la hora y cómo reconocer a tu guía se confirman por escrito con tu itinerario.",
    },
    {
      q: "¿Qué pasa si mi barco llega tarde?",
      a: "Los horarios de los barcos pueden cambiar. Al hacer la solicitud te pedimos tus horas previstas de llegada y de embarque para planificar el itinerario en torno a ellas. Cómo se gestiona una llegada tardía o un cambio de horario, incluidos los posibles cambios en el itinerario o en el precio, se indica en las condiciones confirmadas con tu presupuesto.",
    },
    {
      q: "¿Cuánto tiempo en tierra necesito?",
      a: "Depende de la excursión. Las visitas por Alejandría encajan en escalas más cortas, mientras que Luxor desde Safaga o El Cairo y Guiza desde Alejandría o Port Said requieren un día largo. Cada excursión indica una duración estimada que puedes comparar con tus horas de llegada y de embarque. Confirmamos la viabilidad antes de enviarte el presupuesto.",
    },
    {
      q: "¿Las excursiones son privadas?",
      a: "Nuestros itinerarios se plantean como excursiones privadas para tu grupo, con vehículo y guía propios. Las paradas pueden adaptarse a tus intereses al hacer la solicitud.",
    },
    {
      q: "¿Podéis atender a personas con movilidad reducida?",
      a: "Cuéntanos cualquier necesidad de movilidad en tu solicitud. Cada excursión describe los recorridos a pie y el terreno, y te aconsejaremos con sinceridad sobre lo que resulta cómodo, te propondremos alternativas y confirmaremos por escrito cualquier organización, como la disponibilidad de sillas de ruedas.",
    },
    {
      q: "¿Es adecuada una excursión larga para niños?",
      a: "Las familias son bienvenidas. Varios itinerarios incluyen trayectos largos, así que indícanos la edad de los niños y te sugeriremos un ritmo, pausas y lugares adecuados. Las sillas infantiles y las posibles tarifas para niños se confirman con tu presupuesto.",
    },
    {
      q: "¿Cómo funcionan el pago y la cancelación?",
      a: "Las formas de pago, el depósito y la política de cancelación se confirman por escrito con tu presupuesto, antes de que te comprometas a nada. Enviar una solicitud no crea una reserva ni ninguna obligación de pago.",
    },
  ],

  experienceTypes: {
    pyramids: "Pirámides y Guiza",
    "temples-tombs": "Templos y tumbas",
    city: "Visitas por la ciudad",
    museums: "Museos",
    markets: "Mercados y vida local",
    nile: "Nilo y paisajes",
  },
  durationBands: {
    short: "Hasta 7 horas",
    full: "De 7 a 11 horas",
    long: "Más de 11 horas",
  },
  activityLevels: {
    easy: "Ritmo tranquilo",
    moderate: "Caminatas moderadas",
    demanding: "Día largo, terreno irregular",
  },

  photos: {
    gizaSphinx: { alt: "La Gran Esfinge de Guiza con la cálida luz del atardecer y la Gran Pirámide detrás", location: "Pirámides de Guiza, Egipto" },
    gizaCamels: { alt: "Una caravana de camellos cruzando el desierto frente a las tres Pirámides de Guiza", location: "Guiza, Egipto" },
    alexandriaCitadel: { alt: "La Ciudadela de Qaitbay en Alejandría, una fortaleza de piedra con la bandera egipcia", location: "Alejandría, Egipto" },
    alexandriaCitadelSea: { alt: "La Ciudadela de Qaitbay a orillas del Mediterráneo en Alejandría", location: "Alejandría, Egipto" },
    alexandriaHarbour: { alt: "Barcas de pesca en el Puerto Oriental de Alejandría con la silueta de la Corniche, vistas desde la ciudadela", location: "Alejandría, Egipto" },
    alexandriaPillar: { alt: "Una alta columna de granito de época romana contra el cielo azul de Alejandría", location: "Alejandría, Egipto" },
    portSaidMosque: { alt: "Una mezquita blanca con dos minaretes en el paseo marítimo de Port Said", location: "Port Said, Egipto" },
    portSaidWaterfront: { alt: "La bandera egipcia ondeando sobre un muelle concurrido junto a los edificios históricos de estilo europeo de Port Said", location: "Port Said, Egipto" },
    portSaidShip: { alt: "Un gran barco navegando por las aguas frente a Port Said", location: "Port Said, Egipto" },
    safagaBeach: { alt: "Palmeras y sombrillas en una playa de arena del mar Rojo en Safaga", location: "Safaga, Egipto" },
    safagaSunset: { alt: "Atardecer sobre la costa del mar Rojo en Safaga con montañas en el horizonte", location: "Safaga, Egipto" },
    luxorKarnak: { alt: "Enormes columnas de arenisca tallada en el Templo de Karnak, en Luxor, bajo un cielo azul", location: "Templo de Karnak, Luxor, Egipto" },
    luxorHatshepsut: { alt: "El templo funerario en terrazas de Hatshepsut frente a los acantilados de la orilla oeste de Luxor", location: "Templo de Hatshepsut, Luxor, Egipto" },
    luxorHatshepsutAerial: { alt: "Vista aérea del Templo de Hatshepsut bajo los acantilados desérticos de Deir el-Bahari", location: "Luxor, Egipto" },
    luxorTomb: { alt: "Un pasillo de piedra que desciende a una tumba real pintada en el Valle de los Reyes", location: "Valle de los Reyes, Luxor, Egipto" },
    luxorBalloons: { alt: "Globos aerostáticos elevándose al amanecer sobre el Valle de los Reyes, en Luxor", location: "Valle de los Reyes, Luxor, Egipto" },
    luxorFelucca: { alt: "Una faluca tradicional navegando a vela por el Nilo en Luxor, con palmeras y colinas en la otra orilla", location: "Luxor, Egipto" },
    cairoCitadel: { alt: "Las cúpulas y los esbeltos minaretes de la Mezquita de Muhammad Ali en la Ciudadela de El Cairo", location: "El Cairo, Egipto" },
    cairoKhan: { alt: "Un estrecho callejón de faroles y artesanía en el bazar de Khan el-Khalili, en El Cairo", location: "Khan el-Khalili, El Cairo, Egipto" },
    guestsGizaSphinx: { alt: "Viajeros de Narmer Tours frente a la Gran Esfinge, con la Gran Pirámide detrás", location: "Gran Esfinge, Guiza" },
    guestsGreatPyramid: { alt: "Viajeros de Narmer Tours al pie de la Gran Pirámide de Guiza", location: "Gran Pirámide, Guiza" },
    guestsGizaCamels: { alt: "Viajeros de Narmer Tours montando en camello en la meseta de Guiza", location: "Meseta de Guiza" },
    guestsGizaPanorama: { alt: "Viajeros de Narmer Tours en la meseta de Guiza con las pirámides en el horizonte", location: "Meseta de Guiza" },
    guestsGizaPlateau: { alt: "Viajeros de Narmer Tours en la meseta de Guiza con las pirámides detrás", location: "Meseta de Guiza" },
    guestsSphinx: { alt: "Viajeros de Narmer Tours junto a la Gran Esfinge de Guiza", location: "Gran Esfinge, Guiza" },
    guestsGizaLunch: { alt: "Viajeros de Narmer Tours almorzando en una terraza a la sombra con vistas a las pirámides", location: "Almuerzo con vistas a las pirámides, Guiza" },
    guestsGemEntrance: { alt: "Viajeros de Narmer Tours en la entrada del Gran Museo Egipcio", location: "Gran Museo Egipcio, Guiza" },
    guestsGemFacade: { alt: "Viajeros de Narmer Tours frente al Gran Museo Egipcio", location: "Gran Museo Egipcio, Guiza" },
    guestsKarnak: { alt: "Viajeros de Narmer Tours entre las columnas de la Gran Sala Hipóstila de Karnak", location: "Templo de Karnak, Luxor" },
    guestsMedinetHabu: { alt: "Viajeros de Narmer Tours en los patios de Medinet Habu", location: "Medinet Habu, orilla oeste de Luxor" },
    medinetHabuPylon: { alt: "Un cartel de Narmer Tours sostenido frente al primer pilono de Medinet Habu", location: "Medinet Habu, orilla oeste de Luxor" },
    guestsQaitbay: { alt: "Viajeros de Narmer Tours frente a la Ciudadela de Qaitbay", location: "Ciudadela de Qaitbay, Alejandría" },
    guestsQaitbay2: { alt: "Viajeros de Narmer Tours en el acceso a la Ciudadela de Qaitbay", location: "Ciudadela de Qaitbay, Alejandría" },
    guestsRomanTheatre: { alt: "Una viajera de Narmer Tours en el Teatro Romano de Kom el-Dikka", location: "Teatro Romano, Alejandría" },
    guestsBibliotheca: { alt: "Viajeros de Narmer Tours frente a la Bibliotheca Alexandrina", location: "Bibliotheca Alexandrina" },
    guestsCorniche: { alt: "Viajeros de Narmer Tours en la Corniche de Alejandría, con Qaitbay al otro lado del puerto", location: "Corniche, Alejandría" },
  },
};
