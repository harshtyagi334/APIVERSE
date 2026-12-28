import type { API } from "@/types";

type Listing = {
  id: string;
  name: string;
  provider: string;
  category: string;
  description: string;
  baseUrl: string;
  path: string;
  docsUrl: string;
  tags: string[];
};

const listings: Listing[] = [
  {
    id: "open-meteo", name: "Open-Meteo", provider: "Open-Meteo",
    category: "Weather",
    description: "Weather forecasts by coordinates. Free for non-commercial use without a key. Commercial use requires a paid plan.",
    baseUrl: "https://api.open-meteo.com",
    path: "/v1/forecast?latitude=52.52&longitude=13.41&current=temperature_2m",
    docsUrl: "https://open-meteo.com/en/docs",
    tags: ["weather", "forecast"]
  },
  {
    id: "frankfurter", name: "Frankfurter", provider: "Frankfurter",
    category: "Finance",
    description: "Free exchange-rate reference data without an API key. Rates are published by official sources and are not live trading quotes.",
    baseUrl: "https://api.frankfurter.dev",
    path: "/v2/rates?base=EUR&quotes=USD",
    docsUrl: "https://frankfurter.dev/",
    tags: ["currency", "exchange rates"]
  },
  {
    id: "open-library", name: "Open Library", provider: "Internet Archive",
    category: "Books",
    description: "Free public book and author discovery for low-volume use. Follow the provider's usage guidelines; it is unsuitable for bulk or high-traffic backend use.",
    baseUrl: "https://openlibrary.org",
    path: "/search.json?q=the+hobbit&limit=2",
    docsUrl: "https://openlibrary.org/developers/api",
    tags: ["books", "search", "authors"]
  },
  {
    id: "pokeapi", name: "PokéAPI", provider: "PokéAPI",
    category: "Games",
    description: "Free, read-only Pokémon reference data without a key. Useful for learning and game projects. Follow the fair-use policy and cache responses.",
    baseUrl: "https://pokeapi.co",
    path: "/api/v2/pokemon/ditto",
    docsUrl: "https://pokeapi.co/docs/v2",
    tags: ["games", "pokemon"]
  },
  {
    id: "world-bank", name: "World Bank Indicators", provider: "World Bank",
    category: "Economics",
    description: "Public economic and development indicators for market research. No API key required; data availability varies by country and year.",
    baseUrl: "https://api.worldbank.org",
    path: "/v2/country/USA/indicator/NY.GDP.MKTP.CD?format=json&per_page=3",
    docsUrl: "https://datahelpdesk.worldbank.org/knowledgebase/articles/889392",
    tags: ["economics", "GDP", "market research"]
  },
  {
    id: "crossref", name: "Crossref", provider: "Crossref",
    category: "Research",
    description: "Search scholarly publication metadata and DOI records. Public access needs no registration and has rate limits.",
    baseUrl: "https://api.crossref.org", path: "/works?rows=3",
    docsUrl: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/",
    tags: ["research", "metadata", "publications"]
  },
  {
    id: "github-repos", name: "GitHub Repository API", provider: "GitHub",
    category: "Developer tools",
    description: "Read public repository metadata for developer tools and project discovery. Unauthenticated requests have a primary limit of 60 per hour per IP.",
    baseUrl: "https://api.github.com", path: "/repos/microsoft/TypeScript",
    docsUrl: "https://docs.github.com/en/rest/repos/repos#get-a-repository",
    tags: ["repositories", "developer tools", "open source"]
  },
  {
    id: "open-food-facts", name: "Open Food Facts", provider: "Open Food Facts",
    category: "Commerce",
    description: "Look up food products by barcode, including brands and nutrition data. Public reads are free with rate limits and open-data licensing conditions.",
    baseUrl: "https://world.openfoodfacts.org",
    path: "/api/v3/product/3017620422003?fields=product_name,brands,nutriments",
    docsUrl: "https://openfoodfacts.github.io/documentation/docs/Product-Opener/v3/products/get-api-v3-product-code/",
    tags: ["products", "barcode", "nutrition", "commerce"]
  },
  {
    id: "zipcodes", name: "Zippopotam.us", provider: "Zippopotam.us",
    category: "Location",
    description: "Look up cities and coordinates from postal codes for address forms. Free public data distributed under the Open Database License.",
    baseUrl: "https://api.zippopotam.us", path: "/us/90210",
    docsUrl: "https://api.zippopotam.us/",
    tags: ["postal codes", "address", "location"]
  },
  {
    id: "open-meteo-geocoding", name: "Open-Meteo Geocoding", provider: "Open-Meteo",
    category: "Location",
    description: "Search city names and postal codes for coordinates. Free for non-commercial use within provider limits. Commercial use requires a paid plan.",
    baseUrl: "https://geocoding-api.open-meteo.com", path: "/v1/search?name=Berlin&count=3&language=en",
    docsUrl: "https://open-meteo.com/en/docs/geocoding-api",
    tags: ["geocoding", "cities", "coordinates"]
  },
  {
    id: "europe-pmc", name: "Europe PMC", provider: "Europe PMC",
    category: "Research",
    description: "Search biomedical literature, abstracts, and open access records. Public REST access requires no API key.",
    baseUrl: "https://www.ebi.ac.uk",
    path: "/europepmc/webservices/rest/search?query=malaria&format=json&pageSize=2",
    docsUrl: "https://europepmc.org/RestfulWebService",
    tags: ["research", "biomedical", "literature"]
  },
  {
    id: "pubmed", name: "PubMed E-utilities", provider: "National Library of Medicine",
    category: "Research",
    description: "Search the PubMed biomedical literature index. Public requests need no key at low volume and are subject to NCBI usage limits.",
    baseUrl: "https://eutils.ncbi.nlm.nih.gov",
    path: "/entrez/eutils/esearch.fcgi?db=pubmed&term=climate&retmode=json&retmax=2",
    docsUrl: "https://www.ncbi.nlm.nih.gov/books/NBK25501/",
    tags: ["research", "biomedical", "pubmed"]
  },
  {
    id: "nager-date", name: "Nager.Date Holidays", provider: "Nager.Date",
    category: "Business calendar",
    description: "Public holiday dates for business calendars and scheduling. Free public API with no key required.",
    baseUrl: "https://date.nager.at",
    path: "/api/v3/PublicHolidays/2026/US",
    docsUrl: "https://date.nager.at/Api",
    tags: ["calendar", "holidays", "scheduling"]
  },
  {
    id: "wikipedia", name: "Wikipedia REST", provider: "Wikimedia Foundation",
    category: "Knowledge",
    description: "Retrieve concise public encyclopedia summaries for search and knowledge features. Respect Wikimedia attribution and reuse terms.",
    baseUrl: "https://en.wikipedia.org",
    path: "/api/rest_v1/page/summary/Startup_company",
    docsUrl: "https://en.wikipedia.org/api/rest_v1/",
    tags: ["knowledge", "encyclopedia", "search"]
  },
  {
    id: "national-weather-service", name: "National Weather Service", provider: "NOAA",
    category: "Weather",
    description: "US weather alerts, forecasts, and observation data. Public API access is free and intended for US locations.",
    baseUrl: "https://api.weather.gov",
    path: "/points/38.8977,-77.0365",
    docsUrl: "https://www.weather.gov/documentation/services-web-api",
    tags: ["weather", "forecast", "alerts", "United States"]
  },
  {
    id: "open-brewery-db", name: "Open Brewery DB", provider: "Open Brewery DB",
    category: "Business data",
    description: "Search a public directory of breweries by location for demos and local discovery. Free and keyless, with community-maintained coverage.",
    baseUrl: "https://api.openbrewerydb.org",
    path: "/v1/breweries?by_city=san_diego&per_page=2",
    docsUrl: "https://www.openbrewerydb.org/documentation",
    tags: ["business directory", "location", "hospitality"]
  },
  {
    id: "open-meteo-air-quality", name: "Open-Meteo Air Quality", provider: "Open-Meteo",
    category: "Environment",
    description: "Current air-quality measurements and forecasts by coordinates. Free for non-commercial use; commercial use requires a paid plan.",
    baseUrl: "https://air-quality-api.open-meteo.com",
    path: "/v1/air-quality?latitude=52.52&longitude=13.41&current=us_aqi",
    docsUrl: "https://open-meteo.com/en/docs/air-quality-api",
    tags: ["air quality", "environment", "forecast"]
  },
  {
    id: "exchange-rates", name: "ExchangeRate-API Open Access", provider: "ExchangeRate-API",
    category: "Finance",
    description: "Keyless currency reference rates for prototypes and small applications. Check the provider's refresh schedule and usage policy before relying on it commercially.",
    baseUrl: "https://open.er-api.com", path: "/v6/latest/USD",
    docsUrl: "https://www.exchangerate-api.com/docs/free",
    tags: ["currency", "exchange rates", "finance"]
  },
  {
    id: "open-library-books", name: "Open Library Books API", provider: "Internet Archive",
    category: "Books",
    description: "Look up a book edition by ISBN and retrieve public bibliographic metadata. Free for low-volume, human-centered lookup with Open Library usage guidelines.",
    baseUrl: "https://openlibrary.org", path: "/isbn/9780140328721.json",
    docsUrl: "https://openlibrary.org/dev/docs/api/books",
    tags: ["books", "ISBN", "metadata"]
  },
  {
    id: "dnd-5e", name: "D&D 5e API", provider: "D&D 5e API",
    category: "Games",
    description: "Browse structured Dungeons & Dragons 5th Edition reference data. Public read requests need no API key.",
    baseUrl: "https://www.dnd5eapi.co", path: "/api/2014/monsters?limit=2",
    docsUrl: "https://www.dnd5eapi.co/docs/",
    tags: ["games", "reference data", "D&D"]
  },
  {
    id: "npm-registry", name: "npm Registry", provider: "npm",
    category: "Developer tools",
    description: "Read public package metadata and versions from the npm registry. Public metadata can be fetched without a token and is subject to service limits.",
    baseUrl: "https://registry.npmjs.org", path: "/react",
    docsUrl: "https://github.com/npm/registry/blob/main/docs/REGISTRY-API.md",
    tags: ["packages", "JavaScript", "developer tools"]
  },
  {
    id: "huggingface-hub", name: "Hugging Face Hub", provider: "Hugging Face",
    category: "AI & Machine Learning",
    description: "Browse public model metadata from the Hugging Face Hub. This sample lists metadata only and does not run model inference.",
    baseUrl: "https://huggingface.co", path: "/api/models?limit=2",
    docsUrl: "https://huggingface.co/docs/hub/en/api",
    tags: ["AI", "models", "machine learning"]
  },
  {
    id: "open-prices", name: "Open Prices", provider: "Open Food Facts",
    category: "Commerce",
    description: "Explore a public, community-collected food price dataset. Read access is free; observe rate limits and the dataset's reuse terms.",
    baseUrl: "https://prices.openfoodfacts.org", path: "/api/v1/prices?size=2",
    docsUrl: "https://prices.openfoodfacts.org/api/docs",
    tags: ["prices", "commerce", "open data"]
  },
  {
    id: "usgs-earthquakes", name: "USGS Earthquake Catalog", provider: "USGS",
    category: "Environment",
    description: "Query recent earthquake event data in GeoJSON. Public catalog access is free and useful for maps, alerts, and risk analysis.",
    baseUrl: "https://earthquake.usgs.gov",
    path: "/fdsnws/event/1/query?format=geojson&limit=2&orderby=time",
    docsUrl: "https://earthquake.usgs.gov/fdsnws/event/1/",
    tags: ["earthquakes", "geology", "risk data"]
  },
  {
    id: "hacker-news", name: "Hacker News API", provider: "Y Combinator",
    category: "Startup news",
    description: "Read current public Hacker News story IDs and story details for startup and developer community discovery. Public read access is keyless.",
    baseUrl: "https://hacker-news.firebaseio.com", path: "/v0/topstories.json",
    docsUrl: "https://github.com/HackerNews/API",
    tags: ["startups", "news", "community"]
  },
  {
    id: "nager-long-weekends", name: "Nager.Date Long Weekends", provider: "Nager.Date",
    category: "Business calendar",
    description: "Get long-weekend dates for planning calendars and staffing. Free public API without a key.",
    baseUrl: "https://date.nager.at", path: "/api/v3/LongWeekend/2026/US",
    docsUrl: "https://date.nager.at/Api",
    tags: ["calendar", "holidays", "planning"]
  },
  {
    id: "world-bank-countries", name: "World Bank Country Profiles", provider: "World Bank",
    category: "Economics",
    description: "Retrieve country metadata for market research and regional planning. Public access requires no API key.",
    baseUrl: "https://api.worldbank.org", path: "/v2/country/USA?format=json",
    docsUrl: "https://datahelpdesk.worldbank.org/knowledgebase/articles/898581",
    tags: ["economics", "countries", "market research"]
  }
];

export const FREE_APIS: API[] = listings.map(item => ({
  id: item.id, name: item.name, provider: item.provider, category: item.category,
  description: item.description, baseUrl: item.baseUrl, docsUrl: item.docsUrl,
  tags: item.tags, icon: "", pricing: "Free", isPremium: false, isTrending: false,
  rating: 0, reviewsCount: 0, usageCount: 0, latency: 0, uptime: 0,
  createdAt: "2026-12-26",
  endpoints: [{
    id: item.id + "-example", method: "GET", path: item.path,
    description: "Example public request", parameters: [], responses: []
  }]
}));
