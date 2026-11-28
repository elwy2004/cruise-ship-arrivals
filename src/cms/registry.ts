import { emptyObject, registerSections, type Field, type Option, type SectionDef } from "./fields";

/**
 * Content types managed in /admin.
 *
 * `collection` types have many entries with URL slugs or an order;
 * `singleton` types have exactly one entry (slug "main").
 */

export type TypeDef = {
  type: string;
  label: string;
  singular: string;
  kind: "collection" | "singleton";
  description: string;
  /** Public path for an entry, without the language prefix. */
  path?: (slug: string) => string;
  /** Slugged collections need a unique URL slug. */
  slugged?: boolean;
  /** Ordered collections are sorted by hand (drag and drop). */
  ordered?: boolean;
  /** Field used as the entry's title in lists. */
  titleField: string;
  fields: Field[];
};

const L = { localized: true } as const;

const experienceOptions: Option[] = [
  { value: "pyramids", label: "Pyramids & Giza" },
  { value: "temples-tombs", label: "Temples & tombs" },
  { value: "city", label: "City sightseeing" },
  { value: "museums", label: "Museums" },
  { value: "markets", label: "Markets & local life" },
  { value: "nile", label: "Nile & landscapes" },
];

const seoGroup: Field = {
  kind: "group",
  name: "seo",
  label: "Search engines & sharing",
  help: "Leave blank to use the title and summary.",
  fields: [
    { kind: "text", name: "metaTitle", label: "Meta title", max: 70, ...L },
    { kind: "text", name: "metaDescription", label: "Meta description", max: 170, multiline: true, ...L },
    { kind: "media", name: "ogImage", label: "Sharing image (Open Graph)" },
    { kind: "boolean", name: "noindex", label: "Hide this page from search engines (noindex)" },
  ],
};

const qaList = (name = "faqs", label = "Questions and answers"): Field => ({
  kind: "list",
  name,
  label,
  itemLabel: "Question",
  fields: [
    { kind: "text", name: "q", label: "Question", required: true, ...L },
    { kind: "text", name: "a", label: "Answer", multiline: true, required: true, ...L },
  ],
});

const inclusionList = (name: string, label: string): Field => ({
  kind: "list",
  name,
  label,
  itemLabel: "Item",
  fields: [
    { kind: "text", name: "item", label: "Item", required: true, ...L },
    { kind: "boolean", name: "confirm", label: "Show “to be confirmed”" },
  ],
});

// ── Page-builder sections ───────────────────────────────────────────────────

export const sectionDefs: SectionDef[] = [
  {
    type: "hero",
    label: "Hero / page header",
    description: "Large heading with optional photo background and buttons.",
    fields: [
      { kind: "select", name: "style", label: "Style", required: true, options: [{ value: "plain", label: "Plain heading" }, { value: "photo", label: "Full-width photo" }] },
      { kind: "text", name: "eyebrow", label: "Eyebrow", ...L },
      { kind: "text", name: "title", label: "Title", required: true, ...L },
      { kind: "text", name: "text", label: "Introduction", multiline: true, ...L },
      { kind: "media", name: "image", label: "Background photo (photo style)" },
      { kind: "text", name: "primaryLabel", label: "Button label", ...L },
      { kind: "link", name: "primaryHref", label: "Button link" },
      { kind: "text", name: "secondaryLabel", label: "Second button label", ...L },
      { kind: "link", name: "secondaryHref", label: "Second button link" },
    ],
  },
  {
    type: "text",
    label: "Text",
    description: "Heading and formatted text.",
    fields: [
      { kind: "select", name: "style", label: "Style", required: true, options: [{ value: "plain", label: "Plain" }, { value: "boxed", label: "Boxed note" }] },
      { kind: "text", name: "eyebrow", label: "Eyebrow", ...L },
      { kind: "text", name: "title", label: "Title", ...L },
      { kind: "richtext", name: "body", label: "Text", ...L },
    ],
  },
  {
    type: "imageText",
    label: "Image and text",
    description: "A photo beside a heading, text and an optional button.",
    fields: [
      { kind: "select", name: "imagePosition", label: "Photo position", required: true, options: [{ value: "left", label: "Left" }, { value: "right", label: "Right" }] },
      { kind: "text", name: "eyebrow", label: "Eyebrow", ...L },
      { kind: "text", name: "title", label: "Title", ...L },
      { kind: "richtext", name: "body", label: "Text", ...L },
      { kind: "media", name: "image", label: "Photo", required: true },
      { kind: "text", name: "buttonLabel", label: "Button label", ...L },
      { kind: "link", name: "buttonHref", label: "Button link" },
    ],
  },
  {
    type: "image",
    label: "Image",
    description: "A single photo, full width or within the page.",
    fields: [
      { kind: "media", name: "image", label: "Photo", required: true },
      { kind: "select", name: "size", label: "Size", required: true, options: [{ value: "full", label: "Full width" }, { value: "contained", label: "Within the page" }] },
      { kind: "boolean", name: "showCaption", label: "Show the photo's caption" },
    ],
  },
  {
    type: "gallery",
    label: "Gallery",
    description: "A grid of captioned photos.",
    fields: [
      { kind: "text", name: "title", label: "Title", ...L },
      { kind: "mediaList", name: "images", label: "Photos" },
    ],
  },
  {
    type: "features",
    label: "Feature list",
    description: "Numbered or plain points, each with a title and text.",
    fields: [
      { kind: "text", name: "eyebrow", label: "Eyebrow", ...L },
      { kind: "text", name: "title", label: "Title", ...L },
      { kind: "boolean", name: "numbered", label: "Number the points" },
      { kind: "list", name: "items", label: "Points", itemLabel: "Point", fields: [
        { kind: "text", name: "title", label: "Title", required: true, ...L },
        { kind: "text", name: "text", label: "Text", multiline: true, ...L },
      ] },
    ],
  },
  {
    type: "cards",
    label: "Cards",
    description: "Photo cards linking to excursions or any page.",
    fields: [
      { kind: "text", name: "eyebrow", label: "Eyebrow", ...L },
      { kind: "text", name: "title", label: "Title", ...L },
      { kind: "text", name: "text", label: "Introduction", multiline: true, ...L },
      { kind: "referenceList", name: "excursions", label: "Excursions to show", refType: "excursion" },
      { kind: "list", name: "items", label: "Custom cards", itemLabel: "Card", fields: [
        { kind: "text", name: "title", label: "Title", required: true, ...L },
        { kind: "text", name: "text", label: "Text", multiline: true, ...L },
        { kind: "media", name: "image", label: "Photo" },
        { kind: "link", name: "href", label: "Link" },
      ] },
    ],
  },
  {
    type: "faq",
    label: "FAQ",
    description: "Questions and answers. Uses the general FAQs unless you add your own.",
    fields: [
      { kind: "text", name: "eyebrow", label: "Eyebrow", ...L },
      { kind: "text", name: "title", label: "Title", ...L },
      qaList("items", "Custom questions (leave empty to show the general FAQs)"),
    ],
  },
  {
    type: "testimonials",
    label: "Testimonials",
    description: "Shows published testimonials. Hidden while there are none.",
    fields: [
      { kind: "text", name: "eyebrow", label: "Eyebrow", ...L },
      { kind: "text", name: "title", label: "Title", ...L },
    ],
  },
  {
    type: "video",
    label: "Video",
    description: "An embedded YouTube or Vimeo video (privacy-enhanced).",
    fields: [
      { kind: "text", name: "title", label: "Title", ...L },
      { kind: "link", name: "url", label: "YouTube or Vimeo address", required: true, placeholder: "https://www.youtube.com/watch?v=…" },
      { kind: "text", name: "caption", label: "Caption", ...L },
    ],
  },
  {
    type: "contactDetails",
    label: "Contact details",
    description: "Email, phone and WhatsApp from Site settings, with a fallback message.",
    fields: [
      { kind: "text", name: "title", label: "Title", ...L },
      { kind: "text", name: "fallback", label: "Text when no contact details are set", multiline: true, ...L },
      { kind: "text", name: "note", label: "Small print", multiline: true, ...L },
    ],
  },
  {
    type: "cta",
    label: "Call to action",
    description: "A banner with a heading, text and a button.",
    fields: [
      { kind: "select", name: "tone", label: "Colour", required: true, options: [{ value: "dark", label: "Navy" }, { value: "light", label: "Light" }] },
      { kind: "text", name: "title", label: "Title", required: true, ...L },
      { kind: "text", name: "text", label: "Text", multiline: true, ...L },
      { kind: "text", name: "buttonLabel", label: "Button label", ...L },
      { kind: "link", name: "buttonHref", label: "Button link" },
    ],
  },
];
registerSections(sectionDefs);

export function sectionDef(type: string) {
  return sectionDefs.find((d) => d.type === type);
}

export function emptySection(type: string) {
  const def = sectionDef(type)!;
  return { id: Math.random().toString(36).slice(2, 10), type, hidden: false, data: emptyObject(def.fields) };
}

// ── Content types ───────────────────────────────────────────────────────────

const pageCopy = (name: string, label: string, multiline = false): Field => ({ kind: "text", name, label, multiline, ...L });

export const types: TypeDef[] = [
  {
    type: "page",
    label: "Pages",
    singular: "Page",
    kind: "collection",
    description: "Pages built from sections, such as About, Contact and Privacy.",
    path: (slug) => `/${slug}`,
    slugged: true,
    titleField: "title",
    fields: [
      { kind: "text", name: "title", label: "Page title", required: true, ...L },
      { kind: "boolean", name: "showBreadcrumb", label: "Show breadcrumb" },
      { kind: "sections", name: "sections", label: "Sections" },
      seoGroup,
    ],
  },
  {
    type: "excursion",
    label: "Excursions",
    singular: "Excursion",
    kind: "collection",
    description: "Shore excursions shown in listings, port pages and the enquiry form.",
    path: (slug) => `/shore-excursions/${slug}`,
    slugged: true,
    titleField: "title",
    fields: [
      { kind: "text", name: "title", label: "Title", required: true, ...L },
      { kind: "text", name: "hook", label: "Summary (one sentence)", multiline: true, max: 300, required: true, ...L },
      { kind: "reference", name: "port", label: "Departs from port", refType: "port", required: true },
      { kind: "select", name: "inventoryStatus", label: "Itinerary status", required: true, options: [{ value: "sample", label: "Sample (shows a “Sample itinerary” label)" }, { value: "confirmed", label: "Confirmed" }] },
      { kind: "boolean", name: "featured", label: "Feature on the homepage" },
      { kind: "multiselect", name: "types", label: "Experience types", options: experienceOptions },
      { kind: "stringList", name: "destinations", label: "Destinations", ...L },
      { kind: "group", name: "duration", label: "Duration", fields: [
        { kind: "number", name: "minHours", label: "Minimum hours (48 = 2 days)", min: 1, max: 72, step: 0.5, required: true },
        { kind: "number", name: "maxHours", label: "Maximum hours", min: 1, max: 72, step: 0.5, required: true },
        { kind: "select", name: "status", label: "Timings", required: true, options: [{ value: "estimate", label: "Estimate (“About …”)" }, { value: "confirmed", label: "Confirmed" }] },
      ] },
      { kind: "number", name: "requiredTimeAshoreHours", label: "Time ashore needed, incl. return margin (hours)", min: 1, max: 72, step: 0.5, required: true },
      { kind: "select", name: "activity", label: "Activity level", required: true, options: [{ value: "easy", label: "Easy pace" }, { value: "moderate", label: "Moderate walking" }, { value: "demanding", label: "Long day, uneven ground" }] },
      { kind: "stringList", name: "overview", label: "Overview paragraphs", ...L },
      { kind: "stringList", name: "highlights", label: "Highlights", ...L },
      { kind: "list", name: "itinerary", label: "Itinerary", itemLabel: "Stop", fields: [
        { kind: "text", name: "when", label: "When", ...L },
        { kind: "text", name: "title", label: "Title", required: true, ...L },
        { kind: "text", name: "detail", label: "Detail", multiline: true, ...L },
      ] },
      inclusionList("inclusions", "Included"),
      inclusionList("exclusions", "Not included"),
      { kind: "text", name: "pickup", label: "Pickup", multiline: true, ...L },
      { kind: "text", name: "returnPlanning", label: "Return planning", multiline: true, ...L },
      { kind: "stringList", name: "accessibility", label: "Mobility and accessibility notes", ...L },
      qaList(),
      { kind: "media", name: "heroPhoto", label: "Main photo", required: true },
      { kind: "mediaList", name: "gallery", label: "Gallery (best with 3 photos)" },
      { kind: "mediaList", name: "guestPhotos", label: "Guest photos" },
      { kind: "group", name: "price", label: "Price", help: "Leave off to show “Request a quote”.", fields: [
        { kind: "boolean", name: "enabled", label: "Show a “from” price" },
        { kind: "number", name: "from", label: "From", min: 0 },
        { kind: "select", name: "currency", label: "Currency", required: true, options: [{ value: "USD", label: "USD" }, { value: "EUR", label: "EUR" }, { value: "GBP", label: "GBP" }] },
        { kind: "text", name: "basis", label: "Price basis (e.g. per person)", ...L },
      ] },
      seoGroup,
    ],
  },
  {
    type: "port",
    label: "Ports",
    singular: "Port",
    kind: "collection",
    description: "Arrival ports with their own pages.",
    path: (slug) => `/ports/${slug}`,
    slugged: true,
    ordered: true,
    titleField: "portName",
    fields: [
      { kind: "text", name: "name", label: "Short name (e.g. Safaga)", required: true, ...L },
      { kind: "text", name: "portName", label: "Port name (e.g. Safaga Port)", required: true, ...L },
      { kind: "text", name: "coast", label: "Coast", ...L },
      { kind: "text", name: "focus", label: "Focus", ...L },
      { kind: "text", name: "intro", label: "Card introduction", multiline: true, ...L },
      { kind: "text", name: "headline", label: "Page headline", ...L },
      { kind: "stringList", name: "story", label: "Introduction paragraphs", ...L },
      { kind: "stringList", name: "gateways", label: "Gateways", ...L },
      { kind: "list", name: "transfer", label: "Key facts", itemLabel: "Fact", fields: [
        { kind: "text", name: "label", label: "Label", required: true, ...L },
        { kind: "text", name: "value", label: "Value", required: true, ...L },
      ] },
      { kind: "stringList", name: "planningNotes", label: "Planning notes", ...L },
      { kind: "media", name: "heroPhoto", label: "Header photo", required: true },
      { kind: "media", name: "cardPhoto", label: "Card photo", required: true },
      { kind: "mediaList", name: "detailPhotos", label: "Detail photos (best with 3)" },
      { kind: "mediaList", name: "guestPhotos", label: "Guest photos" },
      seoGroup,
    ],
  },
  {
    type: "tour",
    label: "Egypt tours",
    singular: "Egypt tour",
    kind: "collection",
    description: "Multi-day tours in Egypt for before or after a cruise, each with its own page.",
    path: (slug) => `/egypt-tours/${slug}`,
    slugged: true,
    ordered: true,
    titleField: "title",
    fields: [
      { kind: "text", name: "title", label: "Title", required: true, ...L },
      { kind: "text", name: "duration", label: "Duration (e.g. 8 days, 7 nights)", required: true, ...L },
      { kind: "text", name: "summary", label: "Summary", multiline: true, required: true, max: 300, ...L },
      { kind: "list", name: "days", label: "Day by day", itemLabel: "Day", fields: [
        { kind: "text", name: "title", label: "Title", required: true, ...L },
        { kind: "text", name: "text", label: "Text", multiline: true, ...L },
        { kind: "text", name: "meals", label: "Meals", ...L },
        { kind: "stringList", name: "optional", label: "Optional extras", ...L },
      ] },
      { kind: "stringList", name: "included", label: "Included", ...L },
      { kind: "stringList", name: "cancellation", label: "Cancellation policy", ...L },
      { kind: "stringList", name: "children", label: "Children policy", ...L },
      { kind: "group", name: "price", label: "Price", help: "Leave off to show “Price on request”.", fields: [
        { kind: "boolean", name: "enabled", label: "Show a “from” price" },
        { kind: "number", name: "from", label: "From", min: 0 },
        { kind: "select", name: "currency", label: "Currency", required: true, options: [{ value: "USD", label: "USD" }, { value: "EUR", label: "EUR" }, { value: "GBP", label: "GBP" }] },
        { kind: "text", name: "basis", label: "Price basis (e.g. per person)", ...L },
      ] },
      { kind: "media", name: "heroPhoto", label: "Main photo", required: true },
      { kind: "mediaList", name: "gallery", label: "More photos" },
      seoGroup,
    ],
  },
  {
    type: "dahabiya",
    label: "Dahabiyas",
    singular: "Dahabiya",
    kind: "collection",
    description: "The sailing boats shown on the Nile cruises page, each with its own page.",
    path: (slug) => `/nile-cruises/${slug}`,
    slugged: true,
    ordered: true,
    titleField: "name",
    fields: [
      { kind: "text", name: "name", label: "Boat name", required: true },
      { kind: "text", name: "tagline", label: "Short label (e.g. The classic)", ...L },
      { kind: "text", name: "summary", label: "Summary", multiline: true, required: true, ...L },
      { kind: "stringList", name: "story", label: "About paragraphs", ...L },
      { kind: "list", name: "facts", label: "Key facts", itemLabel: "Fact", fields: [
        { kind: "text", name: "label", label: "Label", required: true, ...L },
        { kind: "text", name: "value", label: "Value", required: true, ...L },
      ] },
      { kind: "stringList", name: "features", label: "On board", ...L },
      { kind: "list", name: "routes", label: "Routes and rates", itemLabel: "Route", fields: [
        { kind: "text", name: "name", label: "Route", required: true, ...L },
        { kind: "text", name: "length", label: "Length", ...L },
        { kind: "text", name: "price", label: "Rate", ...L },
        { kind: "text", name: "intro", label: "Introduction", multiline: true, ...L },
        { kind: "list", name: "days", label: "Programme", itemLabel: "Step", fields: [
          { kind: "text", name: "title", label: "Title", required: true, ...L },
          { kind: "text", name: "text", label: "Text", multiline: true, ...L },
        ] },
      ] },
      { kind: "list", name: "departures", label: "Fixed departure dates (remove them once they pass)", itemLabel: "Departure", fields: [
        { kind: "text", name: "dates", label: "Dates", required: true, ...L },
        { kind: "text", name: "length", label: "Length", ...L },
      ] },
      { kind: "text", name: "ratesNote", label: "Note under the rates", multiline: true, ...L },
      { kind: "list", name: "days", label: "Day by day", itemLabel: "Day", fields: [
        { kind: "text", name: "title", label: "Title", required: true, ...L },
        { kind: "text", name: "text", label: "Text", multiline: true, ...L },
      ] },
      { kind: "stringList", name: "included", label: "Included", ...L },
      { kind: "stringList", name: "excluded", label: "Not included", ...L },
      { kind: "media", name: "heroPhoto", label: "Main photo", required: true },
      { kind: "mediaList", name: "gallery", label: "More photos" },
      { kind: "list", name: "reviews", label: "Guest reviews", itemLabel: "Review", fields: [
        { kind: "text", name: "quote", label: "Quote", multiline: true, required: true },
        { kind: "text", name: "author", label: "Name", required: true },
        { kind: "text", name: "detail", label: "Where and when" },
      ] },
      seoGroup,
    ],
  },
  {
    type: "post",
    label: "Blog posts",
    singular: "Blog post",
    kind: "collection",
    description: "Travel guides in the blog.",
    path: (slug) => `/blog/${slug}`,
    slugged: true,
    titleField: "title",
    fields: [
      { kind: "text", name: "title", label: "Title", required: true, ...L },
      { kind: "text", name: "description", label: "Summary (meta description)", multiline: true, max: 200, required: true, ...L },
      { kind: "text", name: "date", label: "Publication date (YYYY-MM-DD)", required: true, max: 10 },
      { kind: "media", name: "heroPhoto", label: "Main photo", required: true },
      { kind: "richtext", name: "body", label: "Article", ...L },
      { kind: "referenceList", name: "related", label: "Related excursions", refType: "excursion" },
      seoGroup,
    ],
  },
  {
    type: "faq",
    label: "FAQs",
    singular: "FAQ",
    kind: "collection",
    description: "General questions on the homepage and contact page.",
    ordered: true,
    titleField: "q",
    fields: [
      { kind: "text", name: "q", label: "Question", required: true, ...L },
      { kind: "text", name: "a", label: "Answer", multiline: true, required: true, ...L },
    ],
  },
  {
    type: "testimonial",
    label: "Testimonials",
    singular: "Testimonial",
    kind: "collection",
    description: "Guest quotes. Only add real reviews you have permission to publish.",
    ordered: true,
    titleField: "name",
    fields: [
      { kind: "text", name: "quote", label: "Quote", multiline: true, required: true, ...L },
      { kind: "text", name: "name", label: "Guest name (e.g. Maria)", required: true },
      { kind: "text", name: "origin", label: "Where from (e.g. Milan, Italy)", ...L },
      { kind: "reference", name: "excursion", label: "Excursion taken", refType: "excursion" },
      { kind: "number", name: "rating", label: "Rating (1–5)", min: 1, max: 5 },
      { kind: "media", name: "photo", label: "Photo" },
    ],
  },
  {
    type: "home",
    label: "Homepage",
    singular: "Homepage",
    kind: "singleton",
    description: "Hero, promo tiles, sections and copy on the homepage.",
    path: () => "/",
    titleField: "",
    fields: [
      { kind: "group", name: "hero", label: "Hero", fields: [
        pageCopy("eyebrow", "Eyebrow"), pageCopy("headline", "Headline"), pageCopy("text", "Introduction", true),
        { kind: "media", name: "photo", label: "Background photo", required: true },
      ] },
      pageCopy("searchTitle", "Search bar title"),
      { kind: "list", name: "promo", label: "Promo tiles", itemLabel: "Tile", max: 6, fields: [
        { kind: "text", name: "title", label: "Title", required: true, ...L },
        { kind: "text", name: "text", label: "Text", ...L },
        { kind: "link", name: "href", label: "Link", required: true },
        { kind: "media", name: "photo", label: "Thumbnail" },
      ] },
      { kind: "group", name: "ports", label: "Ports section", fields: [pageCopy("eyebrow", "Eyebrow"), pageCopy("title", "Title"), pageCopy("text", "Text", true)] },
      { kind: "group", name: "featured", label: "Excursion carousel", fields: [pageCopy("eyebrow", "Eyebrow"), pageCopy("title", "Title"), pageCopy("text", "Text", true)] },
      { kind: "group", name: "reassurance", label: "Planning reassurance", fields: [
        pageCopy("eyebrow", "Eyebrow"), pageCopy("title", "Title"),
        { kind: "media", name: "photo", label: "Photo" },
        { kind: "list", name: "items", label: "Points", itemLabel: "Point", fields: [
          { kind: "text", name: "title", label: "Title", required: true, ...L },
          { kind: "text", name: "text", label: "Text", multiline: true, ...L },
        ] },
      ] },
      { kind: "group", name: "howItWorks", label: "How it works", fields: [
        pageCopy("eyebrow", "Eyebrow"), pageCopy("title", "Title"),
        { kind: "list", name: "steps", label: "Steps", itemLabel: "Step", fields: [
          { kind: "text", name: "title", label: "Title", required: true, ...L },
          { kind: "text", name: "text", label: "Text", multiline: true, ...L },
        ] },
      ] },
      { kind: "group", name: "destinations", label: "Destination slider", fields: [
        pageCopy("eyebrow", "Eyebrow"),
        { kind: "list", name: "slides", label: "Slides", itemLabel: "Slide", max: 8, fields: [
          { kind: "text", name: "name", label: "Name", required: true, ...L },
          { kind: "text", name: "text", label: "Text", ...L },
          { kind: "link", name: "href", label: "Link", required: true },
          { kind: "media", name: "photo", label: "Photo", required: true },
        ] },
      ] },
      { kind: "group", name: "editorial", label: "Feature panel", fields: [
        pageCopy("eyebrow", "Eyebrow"), pageCopy("title", "Title"), pageCopy("text", "Text", true),
        { kind: "media", name: "photo", label: "Photo", required: true },
        pageCopy("linkLabel", "Link label"),
        { kind: "link", name: "linkHref", label: "Link" },
      ] },
      { kind: "group", name: "guests", label: "Guest photos", fields: [
        pageCopy("eyebrow", "Eyebrow"), pageCopy("title", "Title"),
        { kind: "mediaList", name: "photos", label: "Photos (best with 3 or 6)" },
      ] },
      { kind: "group", name: "testimonials", label: "Testimonials section (shown when testimonials are published)", fields: [pageCopy("eyebrow", "Eyebrow"), pageCopy("title", "Title")] },
      { kind: "group", name: "faqs", label: "FAQ section", fields: [pageCopy("eyebrow", "Eyebrow"), pageCopy("title", "Title")] },
      { kind: "group", name: "final", label: "Closing enquiry section", fields: [
        pageCopy("title", "Title"), pageCopy("text", "Text", true),
        { kind: "media", name: "photo", label: "Background photo" },
      ] },
      seoGroup,
    ],
  },
  {
    type: "nile",
    label: "Nile cruises page",
    singular: "Nile cruises page",
    kind: "singleton",
    description: "Content of the Nile cruises page.",
    path: () => "/nile-cruises",
    titleField: "",
    fields: [
      pageCopy("eyebrow", "Eyebrow"), pageCopy("title", "Title"), pageCopy("text", "Introduction", true),
      { kind: "media", name: "heroPhoto", label: "Header photo", required: true },
      pageCopy("introTitle", "“Why” heading"),
      { kind: "stringList", name: "intro", label: "“Why” paragraphs", ...L },
      { kind: "media", name: "introPhoto", label: "“Why” photo" },
      pageCopy("waysTitle", "Boat types heading"),
      { kind: "list", name: "ways", label: "Boat types", itemLabel: "Boat type", fields: [
        { kind: "text", name: "title", label: "Title", required: true, ...L },
        { kind: "text", name: "text", label: "Text", multiline: true, ...L },
        { kind: "stringList", name: "points", label: "Points", ...L },
      ] },
      pageCopy("routesTitle", "Routes heading"), pageCopy("routesText", "Routes introduction", true),
      { kind: "list", name: "routes", label: "Routes", itemLabel: "Route", fields: [
        { kind: "text", name: "name", label: "Name", required: true, ...L },
        { kind: "text", name: "length", label: "Length", ...L },
        { kind: "text", name: "text", label: "Text", multiline: true, ...L },
        { kind: "stringList", name: "stops", label: "Stops", ...L },
      ] },
      pageCopy("sampleNote", "Sample note", true),
      pageCopy("sightsTitle", "Sights heading"),
      { kind: "list", name: "sights", label: "Sights", itemLabel: "Sight", fields: [
        { kind: "text", name: "title", label: "Title", required: true, ...L },
        { kind: "text", name: "text", label: "Text", multiline: true, ...L },
      ] },
      pageCopy("cruiseTitle", "Combining heading"),
      { kind: "stringList", name: "cruiseText", label: "Combining paragraphs", ...L },
      { kind: "mediaList", name: "stripPhotos", label: "Photos beside the combining text" },
      pageCopy("faqTitle", "FAQ heading"),
      qaList(),
      pageCopy("ctaTitle", "Closing heading"), pageCopy("ctaText", "Closing text", true),
      seoGroup,
    ],
  },
  {
    type: "navigation",
    label: "Navigation",
    singular: "Navigation",
    kind: "singleton",
    description: "Header menu (with dropdowns) and footer links.",
    titleField: "",
    fields: [
      { kind: "list", name: "header", label: "Header menu", itemLabel: "Menu item", max: 9, fields: [
        { kind: "text", name: "label", label: "Label", required: true, ...L },
        { kind: "link", name: "href", label: "Link", required: true },
        { kind: "list", name: "children", label: "Dropdown items", itemLabel: "Dropdown item", max: 10, fields: [
          { kind: "text", name: "label", label: "Label", required: true, ...L },
          { kind: "link", name: "href", label: "Link", required: true },
        ] },
      ] },
      { kind: "list", name: "footer", label: "Footer “Explore” links", itemLabel: "Link", max: 12, fields: [
        { kind: "text", name: "label", label: "Label", required: true, ...L },
        { kind: "link", name: "href", label: "Link", required: true },
      ] },
      { kind: "list", name: "legal", label: "Footer small links", itemLabel: "Link", max: 6, fields: [
        { kind: "text", name: "label", label: "Label", required: true, ...L },
        { kind: "link", name: "href", label: "Link", required: true },
      ] },
      { kind: "boolean", name: "showPorts", label: "List the ports in the footer" },
    ],
  },
  {
    type: "settings",
    label: "Site settings",
    singular: "Site settings",
    kind: "singleton",
    description: "Name, logos, contact details, social links, announcement bar, colours and indexing.",
    titleField: "",
    fields: [
      { kind: "text", name: "siteName", label: "Site name", required: true },
      { kind: "text", name: "tagline", label: "Tagline", ...L },
      { kind: "text", name: "description", label: "Default meta description", multiline: true, max: 200, ...L },
      { kind: "text", name: "footerBlurb", label: "Footer text", multiline: true, ...L },
      { kind: "text", name: "legal", label: "Footer legal line", ...L },
      { kind: "media", name: "logo", label: "Logo (on light backgrounds)", required: true },
      { kind: "media", name: "logoLight", label: "Logo (on dark backgrounds)", required: true },
      { kind: "media", name: "favicon", label: "Favicon (SVG or PNG)" },
      { kind: "media", name: "ogImage", label: "Default sharing image" },
      { kind: "group", name: "contact", label: "Contact details", help: "Leave blank to hide. The WhatsApp button appears only when a number is set.", fields: [
        { kind: "text", name: "email", label: "Email", max: 200 },
        { kind: "text", name: "phone", label: "Phone", max: 40 },
        { kind: "text", name: "whatsapp", label: "WhatsApp number, international format (e.g. 201001234567)", max: 20 },
      ] },
      { kind: "list", name: "socials", label: "Social links", itemLabel: "Social link", max: 8, fields: [
        { kind: "select", name: "platform", label: "Platform", required: true, options: ["Instagram", "Facebook", "TikTok", "YouTube", "X", "LinkedIn", "Tripadvisor"].map((p) => ({ value: p.toLowerCase(), label: p })) },
        { kind: "link", name: "url", label: "Address", required: true },
      ] },
      { kind: "group", name: "announcement", label: "Announcement bar", fields: [
        { kind: "boolean", name: "enabled", label: "Show the announcement bar" },
        { kind: "text", name: "text", label: "Text", ...L },
        { kind: "link", name: "href", label: "Link (optional)" },
      ] },
      { kind: "group", name: "theme", label: "Colours", fields: [
        { kind: "color", name: "signal", label: "Button colour" },
        { kind: "color", name: "navy", label: "Navy (header, dark sections)" },
      ] },
      { kind: "boolean", name: "allowIndexing", label: "Allow search engines to index the site (also needs NEXT_PUBLIC_SITE_ENV=production)" },
    ],
  },
];

export function typeDef(type: string): TypeDef {
  const def = types.find((t) => t.type === type);
  if (!def) throw new Error(`Unknown content type "${type}"`);
  return def;
}

export function isType(type: string): boolean {
  return types.some((t) => t.type === type);
}

/** URL segments that pages may not use, because the site already serves them. */
export const reservedSlugs = [
  "admin", "api", "en", "it", "es", "shore-excursions", "ports", "blog", "nile-cruises", "egypt-tours", "enquire", "photo-credits",
  "sitemap.xml", "robots.txt", "_next", "photos", "logo.png", "icon.svg", "uploads",
];

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;
