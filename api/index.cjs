var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/server/vercelApp.ts
var vercelApp_exports = {};
__export(vercelApp_exports, {
  default: () => vercelApp_default
});
module.exports = __toCommonJS(vercelApp_exports);
var import_express2 = __toESM(require("express"), 1);

// src/server/apiRouter.ts
var import_express = __toESM(require("express"), 1);

// src/shared/playerSources.ts
var DEFAULT_PLAYER_PROVIDER = "cinesrc";
var PLAYER_PROVIDERS = [
  {
    id: "cinesrc",
    label: "CineSrc",
    tagline: "Ultra-clean purple UI embed",
    colorParam: "color",
    subtitleLangParam: "lang",
    defaultParams: {
      autoplay: "true",
      autonext: "false",
      continueprompt: "false"
    }
  },
  {
    id: "bingr",
    label: "Bingr Direct",
    tagline: "Native HLS stream player"
  },
  {
    id: "vidfast",
    label: "VidFast",
    tagline: "High-bitrate adaptive mirror",
    subtitleLangParam: "sub",
    defaultParams: { autoPlay: "true", autoNext: "false" },
    allowsAdvertisingNavigation: true
  },
  {
    id: "vidsrc-buzz",
    label: "VidSrc.buzz",
    tagline: "Multi-CDN fallback stream",
    defaultParams: { autoplay: "true" },
    allowsAdvertisingNavigation: true
  },
  {
    id: "vidsrc-wtf",
    label: "VidSrc.wtf",
    tagline: "Secondary archive stream",
    allowsAdvertisingNavigation: true
  }
];
function normalizePlayerMediaType(value) {
  return value === "tv" || value === "show" ? "tv" : "movie";
}
function normalizePlayerProvider(value) {
  const normalized = (value || "").trim().toLowerCase();
  return PLAYER_PROVIDERS.some((p) => p.id === normalized) ? normalized : DEFAULT_PLAYER_PROVIDER;
}
function getPlayerProvider(value) {
  const id = normalizePlayerProvider(value);
  return PLAYER_PROVIDERS.find((p) => p.id === id) || PLAYER_PROVIDERS[0];
}
function buildProviderUrl(input) {
  const mediaType = normalizePlayerMediaType(input.mediaType);
  const provider = getPlayerProvider(input.provider);
  const season = Math.max(1, Math.floor(input.season || 1));
  const episode = Math.max(1, Math.floor(input.episode || 1));
  if (provider.id === "bingr") {
    const params = new URLSearchParams({
      tmdbId: String(input.tmdbId),
      type: mediaType,
      season: String(season),
      episode: String(episode)
    });
    return `/direct-player?${params.toString()}`;
  }
  let baseUrl = "";
  if (provider.id === "vidsrc-buzz") {
    baseUrl = mediaType === "movie" ? `https://vidsrc.buzz/embed/movie/${input.tmdbId}` : `https://vidsrc.buzz/embed/tv/${input.tmdbId}/${season}/${episode}`;
  } else if (provider.id === "vidfast") {
    baseUrl = mediaType === "movie" ? `https://vidfast.vc/movie/${input.tmdbId}` : `https://vidfast.vc/tv/${input.tmdbId}/${season}/${episode}`;
  } else if (provider.id === "vidsrc-wtf") {
    baseUrl = mediaType === "movie" ? `https://vidsrc.wtf/1/movie/${input.tmdbId}` : `https://vidsrc.wtf/1/tv/${input.tmdbId}/${season}/${episode}`;
  } else {
    baseUrl = mediaType === "movie" ? `https://cinesrc.st/embed/movie/${input.tmdbId}` : `https://cinesrc.st/embed/tv/${input.tmdbId}?s=${season}&e=${episode}`;
  }
  const url = new URL(baseUrl);
  Object.entries(provider.defaultParams || {}).forEach(([k, v]) => {
    url.searchParams.set(k, v);
  });
  const accent = (input.accentColor || "e50914").trim().replace(/^#/, "");
  if (accent && provider.colorParam) {
    url.searchParams.set(provider.colorParam, `#${accent}`);
  }
  const sub = (input.subtitleLang || "en").trim();
  if (sub) {
    url.searchParams.set("lang", sub);
    url.searchParams.set("sub", sub);
    if (provider.subtitleLangParam) {
      url.searchParams.set(provider.subtitleLangParam, sub);
    }
  }
  return url.toString();
}

// src/shared/curatedCategories.ts
var TOP_RATED_CATEGORIES = [
  {
    slug: "top-rated-movies",
    title: "Top 10 Movies on Netflix Today",
    subtitle: "Critically acclaimed features ranked across Netflix",
    mediaType: "movie",
    query: {
      sort_by: "vote_average.desc",
      vote_average_gte: "7.0",
      vote_count_gte: "3000"
    }
  },
  {
    slug: "top-rated-series",
    title: "Top 10 TV Shows on Netflix Today",
    subtitle: "Prestige television & binge-worthy originals",
    mediaType: "tv",
    query: {
      sort_by: "vote_average.desc",
      vote_average_gte: "7.0",
      vote_count_gte: "500"
    }
  }
];
var HOME_CURATED_CATEGORIES = [
  {
    slug: "netflix-exclusives",
    title: "Only on Netflix",
    subtitle: "Exclusive Netflix Originals & blockbuster series you will only find here",
    mediaType: "tv",
    platform: "netflix",
    query: { sort_by: "popularity.desc" }
  },
  {
    slug: "popular-movies",
    title: "Trending Now",
    subtitle: "Most watched movies around the world today",
    mediaType: "movie",
    query: { vote_count_gte: "500", sort_by: "popularity.desc" }
  },
  {
    slug: "hindi-blockbusters",
    title: "Hindi Movies & Bollywood",
    subtitle: "Top Hindi blockbusters, action spectacles & classics",
    mediaType: "movie",
    query: { language: "hi", sort_by: "popularity.desc" }
  },
  {
    slug: "popular-series",
    title: "Popular TV Shows",
    subtitle: "Trending global drama, sci-fi & thriller series",
    mediaType: "tv",
    query: { vote_count_gte: "100", sort_by: "popularity.desc" }
  },
  {
    slug: "hindi-series",
    title: "Hindi Series on Netflix",
    subtitle: "Acclaimed Indian crime, comedy & drama series",
    mediaType: "tv",
    query: { language: "hi", sort_by: "popularity.desc" }
  },
  {
    slug: "anime-dominion",
    title: "Anime Collection",
    subtitle: "Action-packed & critically acclaimed anime series",
    mediaType: "tv",
    query: { type: "anime", sort_by: "popularity.desc" }
  },
  {
    slug: "scifi-fantasy-movies",
    title: "Sci-Fi & Fantasy",
    subtitle: "Futuristic worlds, space odysseys & visual marvels",
    mediaType: "movie",
    query: { with_genres: "878,14", sort_by: "popularity.desc" }
  },
  {
    slug: "action-thrillers",
    title: "Action & Adventure",
    subtitle: "High-stakes thrillers and adrenaline cinema",
    mediaType: "movie",
    query: { with_genres: "28,53", sort_by: "popularity.desc" }
  },
  {
    slug: "crime-movies",
    title: "Crime & Mystery",
    subtitle: "Heists, neo-noir detectives & underworld sagas",
    mediaType: "movie",
    query: { with_genres: "80,9648", sort_by: "popularity.desc" }
  },
  {
    slug: "horror-movies",
    title: "Horror Movies",
    subtitle: "Chilling midnight terror & supernatural suspense",
    mediaType: "movie",
    query: { with_genres: "27", sort_by: "popularity.desc" }
  },
  {
    slug: "comedy-movies",
    title: "Comedies",
    subtitle: "Laugh-out-loud favorites & crowd-pleasers",
    mediaType: "movie",
    query: { with_genres: "35", sort_by: "popularity.desc" }
  },
  {
    slug: "korean-cinema",
    title: "Korean Cinema & K-Hits",
    subtitle: "Acclaimed Korean thrillers and dramas",
    mediaType: "movie",
    query: { language: "ko", sort_by: "popularity.desc" }
  },
  {
    slug: "nolan-films",
    title: "Christopher Nolan Films",
    subtitle: "Time-bending architectural epics",
    mediaType: "movie",
    query: { with_people: "525", sort_by: "popularity.desc" }
  },
  {
    slug: "villeneuve-films",
    title: "Denis Villeneuve Films",
    subtitle: "Atmospheric sci-fi and razor-sharp thrillers",
    mediaType: "movie",
    query: { with_people: "27571", sort_by: "popularity.desc" }
  },
  {
    slug: "marvel-mcu",
    title: "Superhero & Multiverse",
    subtitle: "Blockbuster comic universe spectacles",
    mediaType: "movie",
    query: { with_companies: "420", sort_by: "popularity.desc" }
  },
  {
    slug: "a24-films",
    title: "Critically Acclaimed Indies",
    subtitle: "Bold award-winning cinema",
    mediaType: "movie",
    query: { with_companies: "41077", sort_by: "popularity.desc" }
  },
  {
    slug: "limited-series",
    title: "Limited & Mini-Series",
    subtitle: "Self-contained prestige storytelling",
    mediaType: "tv",
    query: { with_type: "2", sort_by: "vote_average.desc" }
  },
  {
    slug: "blockbuster-hits",
    title: "Box-Office Blockbusters",
    subtitle: "Record-shattering global hits",
    mediaType: "movie",
    query: { sort_by: "revenue.desc" }
  }
];
var PRIME_TOP_RATED_CATEGORIES = [
  {
    slug: "prime-top-series",
    title: "Top 10 Series on Prime Video",
    subtitle: "Amazon Originals & top-rated Prime television",
    mediaType: "tv",
    platform: "prime",
    query: { sort_by: "popularity.desc" }
  },
  {
    slug: "top-rated-movies",
    title: "Top 10 Movies Included with Prime",
    subtitle: "Highest IMDb rated feature films on Prime Video",
    mediaType: "movie",
    platform: "prime",
    query: { sort_by: "vote_average.desc", vote_average_gte: "7.0", vote_count_gte: "3000" }
  }
];
var PRIME_CURATED_CATEGORIES = [
  {
    slug: "prime-originals",
    title: "Amazon Originals \u2014 Included with Prime",
    subtitle: "The Boys, Fallout, Reacher, Invincible & Rings of Power",
    mediaType: "tv",
    platform: "prime",
    query: { sort_by: "popularity.desc" }
  },
  {
    slug: "prime-hindi-thrillers",
    title: "Prime Video India Originals",
    subtitle: "Mirzapur, The Family Man, Panchayat, Farzi & Paatal Lok",
    mediaType: "tv",
    platform: "prime",
    query: { language: "hi", sort_by: "popularity.desc" }
  },
  {
    slug: "hindi-blockbusters",
    title: "Bollywood & Indian Cinema on Prime",
    subtitle: "Included with your Prime Video membership",
    mediaType: "movie",
    platform: "prime",
    query: { language: "hi", sort_by: "popularity.desc" }
  },
  {
    slug: "action-thrillers",
    title: "Action & Thrillers Included with Prime",
    subtitle: "Adrenaline spy sagas, crime & survival cinema",
    mediaType: "movie",
    platform: "prime",
    query: { with_genres: "28,53", sort_by: "popularity.desc" }
  },
  {
    slug: "scifi-fantasy-movies",
    title: "Sci-Fi & Fantasy Worlds",
    subtitle: "Grand space epics and futuristic originals",
    mediaType: "movie",
    platform: "prime",
    query: { with_genres: "878,14", sort_by: "popularity.desc" }
  },
  {
    slug: "blockbuster-hits",
    title: "4K UHD Box-Office Hits",
    subtitle: "Critically acclaimed global blockbusters",
    mediaType: "movie",
    platform: "prime",
    query: { sort_by: "revenue.desc" }
  }
];
var CRUNCHYROLL_TOP_RATED_CATEGORIES = [
  {
    slug: "crunchyroll-top-anime",
    title: "Top 10 Anime on Crunchyroll",
    subtitle: "Most popular simulcasts & highest-rated Japanese anime",
    mediaType: "tv",
    platform: "crunchyroll",
    query: { type: "anime", sort_by: "popularity.desc" }
  }
];
var CRUNCHYROLL_CURATED_CATEGORIES = [
  {
    slug: "crunchyroll-shonen",
    title: "Shonen Action & Simulcast Hits",
    subtitle: "Solo Leveling, Demon Slayer, Jujutsu Kaisen, One Piece & Naruto",
    mediaType: "tv",
    platform: "crunchyroll",
    query: { type: "anime", with_genres: "16,10759", sort_by: "popularity.desc" }
  },
  {
    slug: "crunchyroll-dark-fantasy",
    title: "Dark Fantasy & Seinen Essentials",
    subtitle: "Attack on Titan, Chainsaw Man, Death Note & Vinland Saga",
    mediaType: "tv",
    platform: "crunchyroll",
    query: { type: "anime", with_genres: "16,10765", sort_by: "vote_average.desc" }
  },
  {
    slug: "crunchyroll-anime-movies",
    title: "Crunchyroll Anime Movies",
    subtitle: "Your Name, Spirited Away, Jujutsu Kaisen 0, Mugen Train & Suzume",
    mediaType: "movie",
    platform: "crunchyroll",
    query: { type: "anime", sort_by: "popularity.desc" }
  },
  {
    slug: "crunchyroll-classics",
    title: "All-Time Fan Favorites",
    subtitle: "Fullmetal Alchemist, Hunter x Hunter, Spy x Family & Frieren",
    mediaType: "tv",
    platform: "crunchyroll",
    query: { type: "anime", sort_by: "vote_average.desc" }
  }
];
var KIDS_TOP_RATED_CATEGORIES = [
  {
    slug: "top-rated-kids-movies",
    title: "Top 10 Kids Movies Today",
    subtitle: "Beloved animated & family favorites for kids",
    mediaType: "movie",
    kidsOnly: true,
    query: { type: "kids", kids: "1", sort_by: "popularity.desc" }
  },
  {
    slug: "top-rated-kids-series",
    title: "Top 10 Cartoons & Kids TV",
    subtitle: "Most-watched animated adventures for kids",
    mediaType: "tv",
    kidsOnly: true,
    query: { type: "kids", kids: "1", sort_by: "popularity.desc" }
  }
];
var KIDS_CURATED_CATEGORIES = [
  {
    slug: "kids-disney-pixar",
    title: "Animated Family Magic",
    subtitle: "Heartwarming Pixar, Disney & DreamWorks worlds",
    mediaType: "movie",
    kidsOnly: true,
    query: { type: "kids", kids: "1", with_genres: "16,10751", sort_by: "vote_average.desc" }
  },
  {
    slug: "kids-superheroes-adventure",
    title: "Action & Heroes for Kids",
    subtitle: "Fun hero adventures safe for all ages",
    mediaType: "movie",
    kidsOnly: true,
    query: { type: "kids", kids: "1", with_genres: "12,16", sort_by: "popularity.desc" }
  },
  {
    slug: "kids-comedy-animals",
    title: "Laugh-Out-Loud Kids Comedies",
    subtitle: "Silly animals, minions & family fun",
    mediaType: "movie",
    kidsOnly: true,
    query: { type: "kids", kids: "1", with_genres: "35,10751", sort_by: "popularity.desc" }
  },
  {
    slug: "kids-cartoons-series",
    title: "Cartoon Series & Adventures",
    subtitle: "Episodes kids love to watch again and again",
    mediaType: "tv",
    kidsOnly: true,
    query: { type: "kids", kids: "1", with_genres: "16,10762", sort_by: "popularity.desc" }
  }
];
var ALL_CURATED_CATEGORIES = [
  ...TOP_RATED_CATEGORIES,
  ...HOME_CURATED_CATEGORIES,
  ...PRIME_TOP_RATED_CATEGORIES,
  ...PRIME_CURATED_CATEGORIES,
  ...CRUNCHYROLL_TOP_RATED_CATEGORIES,
  ...CRUNCHYROLL_CURATED_CATEGORIES,
  ...KIDS_TOP_RATED_CATEGORIES,
  ...KIDS_CURATED_CATEGORIES
];
function getPlatformCategories(platform, kidsOnly) {
  if (kidsOnly && platform === "netflix") {
    return { top: KIDS_TOP_RATED_CATEGORIES, curated: KIDS_CURATED_CATEGORIES };
  }
  if (platform === "prime") {
    return { top: PRIME_TOP_RATED_CATEGORIES, curated: PRIME_CURATED_CATEGORIES };
  }
  if (platform === "crunchyroll") {
    return { top: CRUNCHYROLL_TOP_RATED_CATEGORIES, curated: CRUNCHYROLL_CURATED_CATEGORIES };
  }
  return { top: TOP_RATED_CATEGORIES, curated: HOME_CURATED_CATEGORIES };
}

// src/shared/platformSeeds.ts
var EXTRA_PLATFORM_SEEDS = [
  {
    "id": 93405,
    "mediaType": "tv",
    "category": "tv",
    "exclusiveOn": "netflix",
    "platforms": [
      "netflix"
    ],
    "imdbId": "tt10919420",
    "title": "Squid Game",
    "logo": "https://image.tmdb.org/t/p/w500/6YFWTX7fiGjWpsnJWLLV4RSbJWd.png",
    "overview": "Hundreds of cash-strapped players accept a strange invitation to compete in children's games. Inside, a tempting prize awaits \u2014 with deadly high stakes.",
    "poster": "https://image.tmdb.org/t/p/w500/1QdXdRYfktUSONkl1oD5gc6Be0s.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/2meX1nMdScFOoV4370rqHWKmXhY.jpg",
    "posterTheme": "noir",
    "score": "7.9",
    "voteCount": 4500,
    "year": "2021",
    "releaseDate": "2021-09-17",
    "runtime": null,
    "seasons": 3,
    "episodes": 22,
    "genreIds": [
      10759,
      9648,
      18
    ],
    "genres": [
      "Action & Adventure",
      "Mystery",
      "Drama"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 71446,
    "mediaType": "tv",
    "category": "tv",
    "exclusiveOn": "netflix",
    "platforms": [
      "netflix"
    ],
    "imdbId": "tt6468322",
    "title": "Money Heist",
    "logo": "https://image.tmdb.org/t/p/w500/rYE1Jv1dzoCyjf0oES7L12gwH3D.png",
    "overview": "To carry out the biggest heist in history, a mysterious man called The Professor recruits a band of eight robbers who have a single characteristic: none of them has anything to lose. Five months of seclusion - memorizing every step, every detail, every probability - culminate in eleven days locked up in the National Coinage and Stamp Factory of Spain, surrounded by police forces and with dozens of hostages in their power, to find out whether their suicide wager will lead to everything or nothing.",
    "poster": "https://image.tmdb.org/t/p/w500/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/xGexTKCJDkl12dTW4YCBDXWb1AD.jpg",
    "posterTheme": "noir",
    "score": "8.2",
    "voteCount": 4500,
    "year": "2017",
    "releaseDate": "2017-05-02",
    "runtime": null,
    "seasons": 5,
    "episodes": 48,
    "genreIds": [
      80,
      18
    ],
    "genres": [
      "Crime",
      "Drama"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 119051,
    "mediaType": "tv",
    "category": "tv",
    "exclusiveOn": "netflix",
    "platforms": [
      "netflix"
    ],
    "imdbId": "tt13443470",
    "title": "Wednesday",
    "logo": "https://image.tmdb.org/t/p/w500/2ns0b8dB0wV6Aebe0wI0LBzkoNN.svg",
    "overview": "Smart, sarcastic and a little dead inside, Wednesday Addams investigates twisted mysteries while making new friends \u2014 and foes \u2014 at Nevermore Academy.",
    "poster": "https://image.tmdb.org/t/p/w500/9PFonBhy4cQy7Jz20NpMygczOkv.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/iHSwvRVsRyxpX7FE7GbviaDvgGZ.jpg",
    "posterTheme": "noir",
    "score": "8.3",
    "voteCount": 4500,
    "year": "2022",
    "releaseDate": "2022-11-23",
    "runtime": null,
    "seasons": 3,
    "episodes": 16,
    "genreIds": [
      10765,
      9648,
      35
    ],
    "genres": [
      "Sci-Fi & Fantasy",
      "Mystery",
      "Comedy"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 70523,
    "mediaType": "tv",
    "category": "tv",
    "exclusiveOn": "netflix",
    "platforms": [
      "netflix"
    ],
    "imdbId": "tt5753856",
    "title": "Dark",
    "logo": "https://image.tmdb.org/t/p/w500/bV2DiPOCGj3VYtxTK3qS2N6PePI.png",
    "overview": "A missing child sets four families on a frantic hunt for answers as they unearth a mind-bending mystery that spans three generations.",
    "poster": "https://image.tmdb.org/t/p/w500/wiiyc3m6HKaQhFBYeuM7ySCNQsG.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/3jDXL4Xvj3AzDOF6UH1xeyHW8MH.jpg",
    "posterTheme": "noir",
    "score": "8.4",
    "voteCount": 4500,
    "year": "2017",
    "releaseDate": "2017-12-01",
    "runtime": null,
    "seasons": 3,
    "episodes": 26,
    "genreIds": [
      80,
      18,
      10765,
      9648
    ],
    "genres": [
      "Crime",
      "Drama",
      "Sci-Fi & Fantasy",
      "Mystery"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 545609,
    "mediaType": "movie",
    "category": "movie",
    "exclusiveOn": "netflix",
    "platforms": [
      "netflix"
    ],
    "imdbId": "tt8936646",
    "title": "Extraction",
    "logo": "https://image.tmdb.org/t/p/w500/8kmF0Eig8czqXY8CHdM5H2rggNR.png",
    "overview": "A hardened gun-for-hire's latest mission becomes a soul-searching race to survive when he's sent into Bangladesh to rescue a drug lord's kidnapped son.",
    "poster": "https://image.tmdb.org/t/p/w500/nygOUcBKPHFTbxsYRFZVePqgPK6.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/2QSZ4CPd8AoljAL76qM30dFft07.jpg",
    "posterTheme": "noir",
    "score": "7.3",
    "voteCount": 4500,
    "year": "2020",
    "releaseDate": "2020-04-23",
    "runtime": 116,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      28,
      53
    ],
    "genres": [
      "Action",
      "Thriller"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  },
  {
    "id": 512195,
    "mediaType": "movie",
    "category": "movie",
    "exclusiveOn": "netflix",
    "platforms": [
      "netflix"
    ],
    "imdbId": "tt7991608",
    "title": "Red Notice",
    "logo": "https://image.tmdb.org/t/p/w500/oMoWfoIYfFDr1RGQflEydfbDX7G.png",
    "overview": "An Interpol-issued Red Notice is a global alert to hunt and capture the world's most wanted. But when a daring heist brings together the FBI's top profiler and two rival criminals, there's no telling what will happen.",
    "poster": "https://image.tmdb.org/t/p/w500/lAXONuqg41NwUMuzMiFvicDET9Y.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/p34WRcgkN2QIHcds5FtFiSpV3PC.jpg",
    "posterTheme": "noir",
    "score": "6.7",
    "voteCount": 4500,
    "year": "2021",
    "releaseDate": "2021-11-04",
    "runtime": 118,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      28,
      35,
      80
    ],
    "genres": [
      "Action",
      "Comedy",
      "Crime"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  },
  {
    "id": 661374,
    "mediaType": "movie",
    "category": "movie",
    "exclusiveOn": "netflix",
    "platforms": [
      "netflix"
    ],
    "imdbId": "tt11564570",
    "title": "Glass Onion: A Knives Out Mystery",
    "logo": "https://image.tmdb.org/t/p/w500/8sAA3GbGFQqaJYyOCiJD9n0fVDI.png",
    "overview": "World-famous detective Benoit Blanc heads to Greece to peel back the layers of a mystery surrounding a tech billionaire and his eclectic crew of friends.",
    "poster": "https://image.tmdb.org/t/p/w500/vDGr1YdrlfbU9wxTOdpf3zChmv9.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/y3uOfZAYwLkbvhunswBCskNMrfI.jpg",
    "posterTheme": "noir",
    "score": "7.0",
    "voteCount": 4500,
    "year": "2022",
    "releaseDate": "2022-11-23",
    "runtime": 140,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      35,
      80,
      9648
    ],
    "genres": [
      "Comedy",
      "Crime",
      "Mystery"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  },
  {
    "id": 725201,
    "mediaType": "movie",
    "category": "movie",
    "exclusiveOn": "netflix",
    "platforms": [
      "netflix"
    ],
    "imdbId": "tt1649418",
    "title": "The Gray Man",
    "logo": "https://image.tmdb.org/t/p/w500/xoVawJ6i0qDQ8xQ21AjGVYsnSbC.png",
    "overview": "When a shadowy CIA agent uncovers damning agency secrets, he's hunted across the globe by a sociopathic rogue operative who's put a bounty on his head.",
    "poster": "https://image.tmdb.org/t/p/w500/8cXbitsS6dWQ5gfMTZdorpAAzEH.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/2u1YBNBlSwvBReyvI7i5z5ykQXP.jpg",
    "posterTheme": "noir",
    "score": "6.9",
    "voteCount": 4500,
    "year": "2022",
    "releaseDate": "2022-07-13",
    "runtime": 128,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      28,
      53
    ],
    "genres": [
      "Action",
      "Thriller"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  },
  {
    "id": 76479,
    "mediaType": "tv",
    "category": "tv",
    "exclusiveOn": "prime",
    "platforms": [
      "prime"
    ],
    "imdbId": "tt1190634",
    "title": "The Boys",
    "logo": "https://image.tmdb.org/t/p/w500/xawDgfkBQaocXR9CljBMjkYpXNK.png",
    "overview": "A group of vigilantes known informally as \u201CThe Boys\u201D set out to take down corrupt superheroes with no more than blue-collar grit and a willingness to fight dirty.",
    "poster": "https://image.tmdb.org/t/p/w500/in1R2dDc421JxsoRWaIIAqVI2KE.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/bq28ajZaoMyzEIm6REelqyqtEDZ.jpg",
    "posterTheme": "obsidian",
    "score": "8.4",
    "voteCount": 4500,
    "year": "2019",
    "releaseDate": "2019-07-25",
    "runtime": null,
    "seasons": 5,
    "episodes": 40,
    "genreIds": [
      10765,
      10759
    ],
    "genres": [
      "Sci-Fi & Fantasy",
      "Action & Adventure"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 106379,
    "mediaType": "tv",
    "category": "tv",
    "exclusiveOn": "prime",
    "platforms": [
      "prime"
    ],
    "imdbId": "tt12637874",
    "title": "Fallout",
    "logo": "https://image.tmdb.org/t/p/w500/kyhbjHomRagzpNEeyKSssbkPWan.png",
    "overview": "The story of haves and have-nots in a world in which there's almost nothing left to have. 200 years after the apocalypse, the gentle denizens of luxury fallout shelters are forced to return to the irradiated hellscape their ancestors left behind \u2014 and are shocked to discover an incredibly complex, gleefully weird, and highly violent universe waiting for them.",
    "poster": "https://image.tmdb.org/t/p/w500/c15BtJxCXMrISLVmysdsnZUPQft.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/coaPCIqQBPUZsOnJcWZxhaORcDT.jpg",
    "posterTheme": "obsidian",
    "score": "8.1",
    "voteCount": 4500,
    "year": "2024",
    "releaseDate": "2024-04-10",
    "runtime": null,
    "seasons": 2,
    "episodes": 16,
    "genreIds": [
      10759,
      10765,
      18
    ],
    "genres": [
      "Action & Adventure",
      "Sci-Fi & Fantasy",
      "Drama"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 108978,
    "mediaType": "tv",
    "category": "tv",
    "exclusiveOn": "prime",
    "platforms": [
      "prime"
    ],
    "imdbId": "tt9288030",
    "title": "Reacher",
    "logo": "https://image.tmdb.org/t/p/w500/2YkCVT6opPxKh2ogEqxVrCiFgsr.png",
    "overview": "Jack Reacher, a veteran military police investigator, has just recently entered civilian life. Reacher is a drifter, carrying no phone and the barest of essentials as he travels the country and explores the nation he once served.",
    "poster": "https://image.tmdb.org/t/p/w500/f1VCQIG2iCyOookdgOzwtUpwWC0.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/pF0qkRsrHkdYadPWY9AMeFZfcwk.jpg",
    "posterTheme": "obsidian",
    "score": "8.1",
    "voteCount": 4500,
    "year": "2022",
    "releaseDate": "2022-02-03",
    "runtime": null,
    "seasons": 4,
    "episodes": 32,
    "genreIds": [
      10759,
      80
    ],
    "genres": [
      "Action & Adventure",
      "Crime"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 95557,
    "mediaType": "tv",
    "category": "tv",
    "exclusiveOn": "prime",
    "platforms": [
      "prime"
    ],
    "imdbId": "tt6741278",
    "title": "INVINCIBLE",
    "logo": "https://image.tmdb.org/t/p/w500/zwJwLPuwx6s0vaVzWEE7EpL1mFd.png",
    "overview": "Mark Grayson is a normal teenager except for the fact that his father is the most powerful superhero on the planet. Shortly after his seventeenth birthday, Mark begins to develop powers of his own and enters into his father's tutelage.",
    "poster": "https://image.tmdb.org/t/p/w500/4tblBrslcKSifMVZ3TmtT2ukMor.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/9qrroces8C6R9aKr08hACNPVXdZ.jpg",
    "posterTheme": "obsidian",
    "score": "8.6",
    "voteCount": 4500,
    "year": "2021",
    "releaseDate": "2021-03-25",
    "runtime": null,
    "seasons": 5,
    "episodes": 40,
    "genreIds": [
      16,
      18,
      10765,
      10759
    ],
    "genres": [
      "Animation",
      "Drama",
      "Sci-Fi & Fantasy",
      "Action & Adventure"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 84773,
    "mediaType": "tv",
    "category": "tv",
    "exclusiveOn": "prime",
    "platforms": [
      "prime"
    ],
    "imdbId": "tt7631058",
    "title": "The Lord of the Rings: The Rings of Power",
    "logo": "https://image.tmdb.org/t/p/w500/fA1eS6rfYjS9W8AZbBVG0fpxXn1.png",
    "overview": "Beginning in a time of relative peace, we follow an ensemble cast of characters as they confront the re-emergence of evil to Middle-earth. From the darkest depths of the Misty Mountains, to the majestic forests of Lindon, to the breathtaking island kingdom of N\xFAmenor, to the furthest reaches of the map, these kingdoms and characters will carve out legacies that live on long after they are gone.",
    "poster": "https://image.tmdb.org/t/p/w500/bMXWXKM9ydUmMTNvDnYo9QtCBRt.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/uVOcz7JBOuZxsx9IYpx6Ah174LX.jpg",
    "posterTheme": "obsidian",
    "score": "7.2",
    "voteCount": 4500,
    "year": "2022",
    "releaseDate": "2022-09-01",
    "runtime": null,
    "seasons": 3,
    "episodes": 24,
    "genreIds": [
      10759,
      10765
    ],
    "genres": [
      "Action & Adventure",
      "Sci-Fi & Fantasy"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 73375,
    "mediaType": "tv",
    "category": "tv",
    "exclusiveOn": "prime",
    "platforms": [
      "prime"
    ],
    "imdbId": "tt5057054",
    "title": "Tom Clancy's Jack Ryan",
    "logo": "https://image.tmdb.org/t/p/w500/dKygKUvReMAwirwY4Yjn9nnoDej.png",
    "overview": "When CIA analyst Jack Ryan stumbles upon a suspicious series of bank transfers his search for answers pulls him from the safety of his desk job and catapults him into a deadly game of cat and mouse throughout Europe and the Middle East, with a rising terrorist figurehead preparing for a massive attack against the US and her allies.",
    "poster": "https://image.tmdb.org/t/p/w500/cO4py3L3q5GNPrA0qr1wVDrosK1.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/2y2TbzeKZHYqTN5gb4nBv9dKk1f.jpg",
    "posterTheme": "obsidian",
    "score": "7.7",
    "voteCount": 4500,
    "year": "2018",
    "releaseDate": "2018-08-30",
    "runtime": null,
    "seasons": 4,
    "episodes": 30,
    "genreIds": [
      10759,
      18
    ],
    "genres": [
      "Action & Adventure",
      "Drama"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 588228,
    "mediaType": "movie",
    "category": "movie",
    "exclusiveOn": "prime",
    "platforms": [
      "prime"
    ],
    "imdbId": "tt9777666",
    "title": "The Tomorrow War",
    "logo": "https://image.tmdb.org/t/p/w500/hby1wdYEbBqRLrccse3IXq0VnFQ.png",
    "overview": "The world is stunned when a group of time travelers arrive from the year 2051 to deliver an urgent message: Thirty years in the future, mankind is losing a global war against a deadly alien species. The only hope for survival is for soldiers and civilians from the present to be transported to the future and join the fight. Among those recruited is high school teacher and family man Dan Forester. Determined to save the world for his young daughter, Dan teams up with a brilliant scientist and his estranged father in a desperate quest to rewrite the fate of the planet.",
    "poster": "https://image.tmdb.org/t/p/w500/34nDCQZwaEvsy4CFO5hkGRFDCVU.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/yizL4cEKsVvl17Wc1mGEIrQtM2F.jpg",
    "posterTheme": "obsidian",
    "score": "7.5",
    "voteCount": 4500,
    "year": "2021",
    "releaseDate": "2021-09-03",
    "runtime": 138,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      28,
      878,
      12
    ],
    "genres": [
      "Action",
      "Science Fiction",
      "Adventure"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  },
  {
    "id": 937278,
    "mediaType": "movie",
    "category": "movie",
    "exclusiveOn": "prime",
    "platforms": [
      "prime"
    ],
    "imdbId": "tt7405458",
    "title": "A Man Called Otto",
    "logo": "https://image.tmdb.org/t/p/w500/7wD947mwPtkyoQ8jFZy1Y88ALid.png",
    "overview": "When a lively young family moves in next door, grumpy widower Otto Anderson meets his match in a quick-witted, pregnant woman named Marisol, leading to an unlikely friendship that turns his world upside down.",
    "poster": "https://image.tmdb.org/t/p/w500/130H1gap9lFfiTF9iDrqNIkFvC9.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/v2LilmCylr3bL9TCZSj6syjowZh.jpg",
    "posterTheme": "obsidian",
    "score": "7.7",
    "voteCount": 4500,
    "year": "2022",
    "releaseDate": "2022-12-28",
    "runtime": 126,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      35,
      18
    ],
    "genres": [
      "Comedy",
      "Drama"
    ],
    "language": "en",
    "country": "US",
    "popularity": 940,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  },
  {
    "id": 85937,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt9335498",
    "title": "Demon Slayer: Kimetsu no Yaiba",
    "logo": "https://image.tmdb.org/t/p/w500/ecghlDeabR3X3Vv8tXIOeXHQvQe.png",
    "overview": "After a demon attack leaves his family slain and his sister cursed, Tanjiro embarks upon a perilous journey to find a cure and avenge those he's lost.",
    "poster": "https://image.tmdb.org/t/p/w500/xUfRZu2mi8jH6SzQEJGP6tjBuYj.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/nTvM4mhqNlHIvUkI1gVnW6XP7GG.jpg",
    "posterTheme": "anime",
    "score": "8.6",
    "voteCount": 4500,
    "year": "2019",
    "releaseDate": "2019-04-06",
    "runtime": null,
    "seasons": 5,
    "episodes": 63,
    "genreIds": [
      16,
      10759,
      10765
    ],
    "genres": [
      "Animation",
      "Action & Adventure",
      "Sci-Fi & Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 95479,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt12343534",
    "title": "JUJUTSU KAISEN",
    "logo": "https://image.tmdb.org/t/p/w500/tEmqJ1k4MdjuaKaetn8wGyZGcyC.png",
    "overview": "Yuji Itadori is a boy with tremendous physical strength, though he lives a completely ordinary high school life. One day, to save a classmate who has been attacked by curses, he eats the finger of Ryomen Sukuna, taking the curse into his own soul. From then on, he shares one body with Ryomen Sukuna. Guided by the most powerful of sorcerers, Satoru Gojo, Itadori is admitted to Tokyo Jujutsu High School, an organization that fights the curses... and thus begins the heroic tale of a boy who became a curse to exorcise a curse, a life from which he could never turn back.",
    "poster": "https://image.tmdb.org/t/p/w500/fHpKWq9ayzSk8nSwqRuaAUemRKh.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/gmECX1DvFgdUPjtio2zaL8BPYPu.jpg",
    "posterTheme": "anime",
    "score": "8.6",
    "voteCount": 4500,
    "year": "2020",
    "releaseDate": "2020-10-03",
    "runtime": 24,
    "seasons": 1,
    "episodes": 59,
    "genreIds": [
      16,
      10765,
      10759
    ],
    "genres": [
      "Animation",
      "Sci-Fi & Fantasy",
      "Action & Adventure"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 37854,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt0388629",
    "title": "One Piece",
    "logo": "https://image.tmdb.org/t/p/w500/9F7daAmibx8ZHTE17CdM5FAwiHE.png",
    "overview": `Years ago, the fearsome Pirate King, Gol D. Roger was executed leaving a huge pile of treasure and the famous "One Piece" behind. Whoever claims the "One Piece" will be named the new King of the Pirates.  Monkey D. Luffy, a boy who consumed a "Devil Fruit," decides to follow in the footsteps of his idol, the pirate Shanks, and find the One Piece. It helps, of course, that his body has the properties of rubber and that he's surrounded by a bevy of skilled fighters and thieves to help him along the way.  Luffy will do anything to get the One Piece and become King of the Pirates!`,
    "poster": "https://image.tmdb.org/t/p/w500/dB4EDhre2dsC2kxYDavyKWqLQwi.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/2rmK7mnchw9Xr3XdiTFSxTTLXqv.jpg",
    "posterTheme": "anime",
    "score": "8.8",
    "voteCount": 4500,
    "year": "1999",
    "releaseDate": "1999-10-20",
    "runtime": 24,
    "seasons": 23,
    "episodes": 1180,
    "genreIds": [
      10759,
      35,
      16
    ],
    "genres": [
      "Action & Adventure",
      "Comedy",
      "Animation"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 114410,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt13616990",
    "title": "Chainsaw Man",
    "logo": "https://image.tmdb.org/t/p/w500/8X3AdUA5q3owusAXOiCOn3FwXUa.png",
    "overview": "Denji has a simple dream\u2014to live a happy and peaceful life, spending time with a girl he likes. This is a far cry from reality, however, as Denji is forced by the yakuza into killing devils in order to pay off his crushing debts. Using his pet devil Pochita as a weapon, he is ready to do anything for a bit of cash.",
    "poster": "https://image.tmdb.org/t/p/w500/npdB6eFzizki0WaZ1OvKcJrWe97.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/fOUKSCbZzaoQKsO39enivHnWDid.jpg",
    "posterTheme": "anime",
    "score": "8.5",
    "voteCount": 4500,
    "year": "2022",
    "releaseDate": "2022-10-12",
    "runtime": 24,
    "seasons": 1,
    "episodes": 12,
    "genreIds": [
      16,
      10759,
      10765
    ],
    "genres": [
      "Animation",
      "Action & Adventure",
      "Sci-Fi & Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 31910,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt0988824",
    "title": "Naruto Shipp\u016Bden",
    "logo": "https://image.tmdb.org/t/p/w500/qopvxH4C4YIoeJWss0EVLv13rgW.png",
    "overview": "After 2 and a half years Naruto finally returns to his village of Konoha, and sets about putting his ambitions to work. It will not be easy though as he has amassed a few more dangerous enemies, in the likes of the shinobi organization; Akatsuki.",
    "poster": "https://image.tmdb.org/t/p/w500/kV27j3Nz4d5z8u6mN3EJw9RiLg2.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/z0YhJvomqedHF85bplUJEotkN5l.jpg",
    "posterTheme": "anime",
    "score": "8.5",
    "voteCount": 4500,
    "year": "2007",
    "releaseDate": "2007-02-15",
    "runtime": 25,
    "seasons": 20,
    "episodes": 500,
    "genreIds": [
      16,
      10759,
      10765
    ],
    "genres": [
      "Animation",
      "Action & Adventure",
      "Sci-Fi & Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 120089,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt13706018",
    "title": "SPY x FAMILY",
    "logo": "https://image.tmdb.org/t/p/w500/rEWhjQE3KVU6neMkCJ45tz6yh59.svg",
    "overview": "A spy, an assassin and a telepath come together to pose as a family, each for their own reasons, while hiding their true identities from each other.",
    "poster": "https://image.tmdb.org/t/p/w500/7NAvPYPAu7MeHwP8E9sn81PqsRh.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/lysUnU6V0VfcthDbviuVlIqgHOR.jpg",
    "posterTheme": "anime",
    "score": "8.5",
    "voteCount": 4500,
    "year": "2022",
    "releaseDate": "2022-04-09",
    "runtime": 24,
    "seasons": 3,
    "episodes": 50,
    "genreIds": [
      16,
      10759,
      35
    ],
    "genres": [
      "Animation",
      "Action & Adventure",
      "Comedy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 13916,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt0877057",
    "title": "Death Note",
    "logo": "https://image.tmdb.org/t/p/w500/mbDyY5qEDKVQNvuHk71OvxH8Cjg.png",
    "overview": "Light Yagami is an ace student with great prospects\u2014and he\u2019s bored out of his mind. But all that changes when he finds the Death Note, a notebook dropped by a rogue Shinigami death god. Any human whose name is written in the notebook dies, and Light has vowed to use the power of the Death Note to rid the world of evil. But will Light succeed in his noble goal, or will the Death Note turn him into the very thing he fights against?",
    "poster": "https://image.tmdb.org/t/p/w500/tCZFfYTIwrR7n94J6G14Y4hAFU6.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/z8IPicmEKXUO4I2UDdMEqw7RqOE.jpg",
    "posterTheme": "anime",
    "score": "8.6",
    "voteCount": 4500,
    "year": "2006",
    "releaseDate": "2006-10-04",
    "runtime": 22,
    "seasons": 1,
    "episodes": 37,
    "genreIds": [
      16,
      9648,
      10765
    ],
    "genres": [
      "Animation",
      "Mystery",
      "Sci-Fi & Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 31911,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt1355642",
    "title": "Fullmetal Alchemist: Brotherhood",
    "logo": "https://image.tmdb.org/t/p/w500/1uxD6336yvySlaNqAuCl5XuGt3U.png",
    "overview": "Disregard for alchemy\u2019s laws ripped half of Edward Elric\u2019s limbs from his body and left his brother Alphonse\u2019s soul clinging to a suit of armor. To restore what was lost, the brothers seek the Philosopher\u2019s Stone. Enemies and allies \u2013 the corrupt military, the Homunculi, and foreign alchemists \u2013 will alter the Elric brothers course, but their purpose will remain unchanged and their bond unbreakable.",
    "poster": "https://image.tmdb.org/t/p/w500/5ZFUEOULaVml7pQuXxhpR2SmVUw.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/2UG177tWHy7xRmMKWJHB7nAUmKd.jpg",
    "posterTheme": "anime",
    "score": "8.7",
    "voteCount": 4500,
    "year": "2009",
    "releaseDate": "2009-04-05",
    "runtime": null,
    "seasons": 1,
    "episodes": 64,
    "genreIds": [
      16,
      10759,
      10765,
      18
    ],
    "genres": [
      "Animation",
      "Action & Adventure",
      "Sci-Fi & Fantasy",
      "Drama"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 88803,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt10233448",
    "title": "Vinland Saga",
    "logo": "https://image.tmdb.org/t/p/w500/3gRatXdgLfzYU9q9WRwuQaIvpGQ.png",
    "overview": "For a thousand years, the Vikings have made quite a name and reputation for themselves as the strongest families with a thirst for violence. Thorfinn, the son of one of the Vikings' greatest warriors, spends his boyhood in a battlefield enhancing his skills in his adventure to redeem his most-desired revenge after his father was murdered.",
    "poster": "https://image.tmdb.org/t/p/w500/vUHlpA5c1NXkds59reY3HMb4Abs.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/sPN7Ylc7swmyukJeQBNcRAl9usS.jpg",
    "posterTheme": "anime",
    "score": "8.5",
    "voteCount": 4500,
    "year": "2019",
    "releaseDate": "2019-07-08",
    "runtime": 25,
    "seasons": 2,
    "episodes": 48,
    "genreIds": [
      16,
      10768,
      10759,
      18
    ],
    "genres": [
      "Animation",
      "War & Politics",
      "Action & Adventure",
      "Drama"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 209867,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt22248376",
    "title": "Frieren: Beyond Journey's End",
    "logo": "https://image.tmdb.org/t/p/w500/yQuc8JcBxRWXfRHrNUSM47gCXOo.png",
    "overview": "After the party of heroes defeated the Demon King, they restored peace to the land and returned to lives of solitude. Generations pass, and the elven mage Frieren comes face to face with humanity's mortality. She takes on a new apprentice and promises to fulfill old friends' dying wishes. Can an elven mind make peace with the nature of life and death? Frieren embarks on her quest to find out.",
    "poster": "https://image.tmdb.org/t/p/w500/dqZENchTd7lp5zht7BdlqM7RBhD.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/rBOnrVlck7BIlGeWVlzYiZeg4l2.jpg",
    "posterTheme": "anime",
    "score": "8.8",
    "voteCount": 4500,
    "year": "2023",
    "releaseDate": "2023-09-29",
    "runtime": 25,
    "seasons": 1,
    "episodes": 38,
    "genreIds": [
      16,
      10759,
      18,
      10765
    ],
    "genres": [
      "Animation",
      "Action & Adventure",
      "Drama",
      "Sci-Fi & Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 207468,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt21975436",
    "title": "Kaiju No. 8",
    "logo": "https://image.tmdb.org/t/p/w500/3LLPafM7SMSaFzxdy3Pdy1kQGe4.svg",
    "overview": "In a world plagued by creatures known as Kaiju, Kafka Hibino aspired to enlist in The Defense Force. He makes a promise to enlist with his childhood friend, Mina Ashiro. Soon, life takes them in separate ways. While employed cleaning up after Kaiju battles, Kafka meets Reno Ichikawa. Reno's determination to join The Defense Force reawakens Kafka's promise to join Mina and protect humanity.",
    "poster": "https://image.tmdb.org/t/p/w500/83yDUQVpdhv8ePy3nbTRzFaKYuQ.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/htGeuCcNhlBe8GTx3izKOsd8frw.jpg",
    "posterTheme": "anime",
    "score": "8.4",
    "voteCount": 4500,
    "year": "2024",
    "releaseDate": "2024-04-13",
    "runtime": 24,
    "seasons": 1,
    "episodes": 23,
    "genreIds": [
      16,
      10759,
      10765
    ],
    "genres": [
      "Animation",
      "Action & Adventure",
      "Sci-Fi & Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 65930,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt5626028",
    "title": "My Hero Academia",
    "logo": "https://image.tmdb.org/t/p/w500/ztteKox6S97uwEuEF2lsaFxaJmg.png",
    "overview": 'Izuku has dreamt of being a hero all his life\u2014a lofty goal for anyone, but especially challenging for a kid with no superpowers. That\u2019s right, in a world where eighty percent of the population has some kind of super-powered "quirk," Izuku was unlucky enough to be born completely normal. But that\u2019s not enough to stop him from enrolling in one of the world\u2019s most prestigious hero academies.',
    "poster": "https://image.tmdb.org/t/p/w500/phuYuzqWW9ru8EA3HVjE9W2Rr3M.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/3ILMlmC30QUnYkY3XEBOyJ82Dqu.jpg",
    "posterTheme": "anime",
    "score": "8.6",
    "voteCount": 4500,
    "year": "2016",
    "releaseDate": "2016-04-03",
    "runtime": 24,
    "seasons": 8,
    "episodes": 170,
    "genreIds": [
      10759,
      16,
      10765
    ],
    "genres": [
      "Action & Adventure",
      "Animation",
      "Sci-Fi & Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 46298,
    "mediaType": "tv",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt2098220",
    "title": "Hunter x Hunter",
    "logo": "https://image.tmdb.org/t/p/w500/jTzF5T8Ob6oZRinUCnhbLqrxFsM.png",
    "overview": "Gon, a young boy who lives on Whale Island, dreams of becoming a Hunter like his father, who left when Gon was still young.",
    "poster": "https://image.tmdb.org/t/p/w500/i2EEr2uBvRlAwJ8d8zTG2Y19mIa.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/bFKKyCI89Xq98Gul8cGox8K3sZa.jpg",
    "posterTheme": "anime",
    "score": "8.7",
    "voteCount": 4500,
    "year": "2011",
    "releaseDate": "2011-10-02",
    "runtime": 24,
    "seasons": 3,
    "episodes": 148,
    "genreIds": [
      16,
      10759,
      10765
    ],
    "genres": [
      "Animation",
      "Action & Adventure",
      "Sci-Fi & Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "TV-14",
    "directors": [],
    "cast": []
  },
  {
    "id": 372058,
    "mediaType": "movie",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt5311514",
    "title": "Your Name.",
    "logo": "https://image.tmdb.org/t/p/w500/zKI7UKmsB5ywy6Rjs3wWvBfhafJ.png",
    "overview": "High schoolers Mitsuha and Taki are complete strangers living separate lives. But one night, they suddenly switch places. Mitsuha wakes up in Taki\u2019s body, and he in hers. This bizarre occurrence continues to happen randomly, and the two must adjust their lives around each other.",
    "poster": "https://image.tmdb.org/t/p/w500/vfJFJPepRKapMd5G2ro7klIRysq.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/mMtUybQ6hL24FXo0F3Z4j2KG7kZ.jpg",
    "posterTheme": "anime",
    "score": "8.5",
    "voteCount": 4500,
    "year": "2016",
    "releaseDate": "2016-07-01",
    "runtime": 106,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      16,
      10749,
      18
    ],
    "genres": [
      "Animation",
      "Romance",
      "Drama"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  },
  {
    "id": 129,
    "mediaType": "movie",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt0245429",
    "title": "Spirited Away",
    "logo": "https://image.tmdb.org/t/p/w500/hkUi1Z15Ymj9GNamWQkzUhehLuy.png",
    "overview": "A young girl, Chihiro, becomes trapped in a strange new world of spirits. When her parents undergo a mysterious transformation, she must call upon the courage she never knew she had to free her family.",
    "poster": "https://image.tmdb.org/t/p/w500/jUo8cNmU400WtZiJss45HNXlQ2e.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/dyJvKsNs2KP8qQnAXbRwDjblViy.jpg",
    "posterTheme": "anime",
    "score": "8.5",
    "voteCount": 4500,
    "year": "2001",
    "releaseDate": "2001-07-20",
    "runtime": 125,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      16,
      10751,
      14,
      12
    ],
    "genres": [
      "Animation",
      "Family",
      "Fantasy",
      "Adventure"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  },
  {
    "id": 810693,
    "mediaType": "movie",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt14331144",
    "title": "Jujutsu Kaisen 0",
    "logo": "https://image.tmdb.org/t/p/w500/4clQNTdrIUFJAFTIpguGwO2ldgi.png",
    "overview": "Yuta Okkotsu is a nervous high school student who is suffering from a serious problem\u2014his childhood friend Rika has turned into a curse and won't leave him alone. Since Rika is no ordinary curse, his plight is noticed by Satoru Gojo, a teacher at Jujutsu High, a school where fledgling exorcists learn how to combat curses. Gojo convinces Yuta to enroll, but can he learn enough in time to confront the curse that haunts him?",
    "poster": "https://image.tmdb.org/t/p/w500/23oJaeBh0FDk2mQ2P240PU9Xxfh.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/rcEDPOOOUTLFxLLQJggfLffbofe.jpg",
    "posterTheme": "anime",
    "score": "8.1",
    "voteCount": 4500,
    "year": "2021",
    "releaseDate": "2021-12-24",
    "runtime": 105,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      16,
      28,
      14
    ],
    "genres": [
      "Animation",
      "Action",
      "Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  },
  {
    "id": 635302,
    "mediaType": "movie",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt11032374",
    "title": "Demon Slayer -Kimetsu no Yaiba- The Movie: Mugen Train",
    "logo": "https://image.tmdb.org/t/p/w500/xhPL1PDIweY7WTHC4fwGYgtGzvU.png",
    "overview": "Tanjiro Kamado, joined with Inosuke Hashibira, a boy raised by boars who wears a boar's head, and Zenitsu Agatsuma, a scared boy who reveals his true power when he sleeps, boards the Infinity Train on a new mission with the Fire Hashira, Kyojuro Rengoku, to defeat a demon who has been tormenting the people and killing the demon slayers who oppose it!",
    "poster": "https://image.tmdb.org/t/p/w500/h8Rb9gBr48ODIwYUttZNYeMWeUU.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/qjGrUmKW78MCFG8PTLDBp67S27p.jpg",
    "posterTheme": "anime",
    "score": "8.2",
    "voteCount": 4500,
    "year": "2020",
    "releaseDate": "2020-10-16",
    "runtime": 117,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      16,
      28,
      14
    ],
    "genres": [
      "Animation",
      "Action",
      "Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  },
  {
    "id": 916224,
    "mediaType": "movie",
    "category": "anime",
    "exclusiveOn": "crunchyroll",
    "platforms": [
      "crunchyroll",
      "netflix"
    ],
    "imdbId": "tt16428256",
    "title": "Suzume",
    "logo": "https://image.tmdb.org/t/p/w500/q543yE9gmhqbMkVUtwE0YzRFMzO.png",
    "overview": "Suzume, 17, lost her mother as a little girl. On her way to school, she meets a mysterious young man. But her curiosity unleashes a calamity that endangers the entire population of Japan, and so Suzume embarks on a journey to set things right.",
    "poster": "https://image.tmdb.org/t/p/w500/yStW1TXF5s7Tbtu9KjIZEaWl6HL.jpg",
    "backdrop": "https://image.tmdb.org/t/p/original/4tdV5AeojEdbvn6VpeQrbuDlmzs.jpg",
    "posterTheme": "anime",
    "score": "7.9",
    "voteCount": 4500,
    "year": "2022",
    "releaseDate": "2022-11-11",
    "runtime": 122,
    "seasons": null,
    "episodes": null,
    "genreIds": [
      16,
      18,
      12,
      14
    ],
    "genres": [
      "Animation",
      "Drama",
      "Adventure",
      "Fantasy"
    ],
    "language": "ja",
    "country": "JP",
    "popularity": 930,
    "contentRating": "PG-13",
    "directors": [],
    "cast": []
  }
];

// src/shared/vaultCatalog.ts
var GENRE_MAP = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10767: "Talk"
};
var VAULT_SEEDS = [
  {
    id: 1003596,
    mediaType: "movie",
    category: "movie",
    platforms: ["netflix", "prime", "allmovies"],
    imdbId: "tt21357150",
    title: "Avengers: Doomsday",
    overview: "Earth\u2019s Mightiest Heroes, the Fantastic Four, and the X-Men confront the multiversal rise of Victor von Doom as Doctor Doom threatens to collapse all realities.",
    poster: "https://image.tmdb.org/t/p/w500/jzPwsojjFStf5lR5Nm07w2hH56G.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/dWqNVcZ0NOK9MCNdI6qHTcuSzZ3.jpg",
    posterTheme: "obsidian",
    score: "8.8",
    voteCount: 4200,
    year: "2026",
    releaseDate: "2026-12-18",
    runtime: 165,
    seasons: null,
    episodes: null,
    genreIds: [28, 12, 878],
    genres: ["Action", "Adventure", "Sci-Fi"],
    language: "en",
    country: "US",
    popularity: 9999,
    revenue: 185e7,
    companyIds: [420],
    directorIds: [19271, 19272],
    contentRating: "PG-13",
    directors: [
      { id: 19271, name: "Anthony Russo" },
      { id: 19272, name: "Joe Russo" }
    ],
    cast: [
      { id: 3223, name: "Robert Downey Jr.", character: "Victor von Doom / Doctor Doom" },
      { id: 1253360, name: "Pedro Pascal", character: "Reed Richards / Mister Fantastic" },
      { id: 74568, name: "Chris Hemsworth", character: "Thor" },
      { id: 556356, name: "Vanessa Kirby", character: "Sue Storm / Invisible Woman" }
    ],
    collection: { id: 86311, name: "The Avengers Collection", partIds: [299534, 299536, 1003596] }
  },
  {
    id: 693134,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt15239678",
    title: "Dune: Part Two",
    logo: "https://image.tmdb.org/t/p/w500/hWLa38bScpzdocm0ZTyywDbwV45.png",
    overview: "Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family.",
    poster: "https://image.tmdb.org/t/p/w500/6izwz7rsy95ARzTR3poZ8H6c5pp.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/eZ239CUp1d6OryZEBPnO2n87gMG.jpg",
    posterTheme: "obsidian",
    score: "8.3",
    voteCount: 5840,
    year: "2024",
    releaseDate: "2024-02-27",
    runtime: 167,
    seasons: null,
    episodes: null,
    genreIds: [878, 12],
    genres: ["Sci-Fi", "Adventure"],
    language: "en",
    country: "US",
    popularity: 985,
    revenue: 714444358,
    companyIds: [174],
    directorIds: [27571, 137427],
    contentRating: "PG-13",
    youtubeTrailerKey: "Way9Dexny3w",
    directors: [{ id: 137427, name: "Denis Villeneuve" }],
    cast: [
      { id: 1190668, name: "Timothee Chalamet", character: "Paul Atreides" },
      { id: 505710, name: "Zendaya", character: "Chani" },
      { id: 933238, name: "Rebecca Ferguson", character: "Lady Jessica" },
      { id: 16483, name: "Javier Bardem", character: "Stilgar" }
    ],
    collection: { id: 726871, name: "Dune Collection", partIds: [438631, 693134] }
  },
  {
    id: 157336,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt0816692",
    title: "Interstellar",
    logo: "https://image.tmdb.org/t/p/w500/4Hu4w5p0mwL2Wvyk3gqu2JRDGHl.png",
    overview: "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer vast cosmic distances.",
    poster: "https://image.tmdb.org/t/p/w500/yQvGrMoipbRoddT0ZR8tPoR7NfX.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/8sNiAPPYU14PUepFNeSNGUTiHW.jpg",
    posterTheme: "cosmic",
    score: "8.4",
    voteCount: 35700,
    year: "2014",
    releaseDate: "2014-11-05",
    runtime: 169,
    seasons: null,
    episodes: null,
    genreIds: [12, 18, 878],
    genres: ["Adventure", "Drama", "Sci-Fi"],
    language: "en",
    country: "US",
    popularity: 920,
    revenue: 701729206,
    companyIds: [174],
    directorIds: [525],
    contentRating: "PG-13",
    youtubeTrailerKey: "zSWdZVtXT7E",
    directors: [{ id: 525, name: "Christopher Nolan" }],
    cast: [
      { id: 10297, name: "Matthew McConaughey", character: "Cooper" },
      { id: 1813, name: "Anne Hathaway", character: "Brand" },
      { id: 83002, name: "Jessica Chastain", character: "Murph" }
    ]
  },
  {
    id: 27205,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt1375666",
    title: "Inception",
    logo: "https://image.tmdb.org/t/p/w500/eS5TjZsO30LTfZISyBbPiXshAKd.png",
    overview: "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets, is offered a chance to regain his old life as payment for a task considered impossible.",
    poster: "https://image.tmdb.org/t/p/w500/xlaY2zyzMfkhk0HSC5VUwzoZPU1.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg",
    posterTheme: "noir",
    score: "8.4",
    voteCount: 36500,
    year: "2010",
    releaseDate: "2010-07-15",
    runtime: 148,
    seasons: null,
    episodes: null,
    genreIds: [28, 878, 12, 53],
    genres: ["Action", "Sci-Fi", "Adventure", "Thriller"],
    language: "en",
    country: "US",
    popularity: 880,
    revenue: 825532764,
    companyIds: [174],
    directorIds: [525],
    contentRating: "PG-13",
    youtubeTrailerKey: "YoHD9XEInc0",
    directors: [{ id: 525, name: "Christopher Nolan" }],
    cast: [
      { id: 6193, name: "Leonardo DiCaprio", character: "Dom Cobb" },
      { id: 24045, name: "Joseph Gordon-Levitt", character: "Arthur" },
      { id: 2524, name: "Tom Hardy", character: "Eames" }
    ]
  },
  {
    id: 155,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt0468569",
    title: "The Dark Knight",
    logo: "https://image.tmdb.org/t/p/w500/nO5Uix3Qr4WjOyU1BMPv0okyNWm.png",
    overview: "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, he sets out to dismantle the remaining criminal organizations.",
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/cfT29Im5VDvjE0RpyKOSdCKZal7.jpg",
    posterTheme: "thriller",
    score: "8.5",
    voteCount: 32800,
    year: "2008",
    releaseDate: "2008-07-16",
    runtime: 152,
    seasons: null,
    episodes: null,
    genreIds: [18, 28, 80, 53],
    genres: ["Drama", "Action", "Crime", "Thriller"],
    language: "en",
    country: "US",
    popularity: 890,
    revenue: 1004558444,
    companyIds: [174],
    directorIds: [525],
    contentRating: "PG-13",
    youtubeTrailerKey: "EXeTwQWrcwY",
    directors: [{ id: 525, name: "Christopher Nolan" }],
    cast: [
      { id: 3894, name: "Christian Bale", character: "Bruce Wayne / Batman" },
      { id: 1810, name: "Heath Ledger", character: "Joker" },
      { id: 64, name: "Gary Oldman", character: "James Gordon" }
    ]
  },
  {
    id: 872585,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt15398776",
    title: "Oppenheimer",
    logo: "https://image.tmdb.org/t/p/w500/b07VisHvZb0WzUpA8VB77wfMXwg.png",
    overview: "The story of J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.",
    poster: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/neeNHeXjMF5fXoCJRsOmkNGC7q.jpg",
    posterTheme: "obsidian",
    score: "8.1",
    voteCount: 9400,
    year: "2023",
    releaseDate: "2023-07-19",
    runtime: 181,
    seasons: null,
    episodes: null,
    genreIds: [18, 36],
    genres: ["Drama", "History"],
    language: "en",
    country: "US",
    popularity: 840,
    revenue: 952e6,
    companyIds: [33],
    directorIds: [525],
    contentRating: "R",
    youtubeTrailerKey: "uYPbbksJxIg",
    directors: [{ id: 525, name: "Christopher Nolan" }],
    cast: [
      { id: 2037, name: "Cillian Murphy", character: "J. Robert Oppenheimer" },
      { id: 5081, name: "Emily Blunt", character: "Kitty Oppenheimer" },
      { id: 3223, name: "Robert Downey Jr.", character: "Lewis Strauss" }
    ]
  },
  {
    id: 496243,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt6751668",
    title: "Parasite",
    logo: "https://image.tmdb.org/t/p/w500/eEGZWCv0OYbMLCaNsDl1cgrvnWR.png",
    overview: "All unemployed, Ki-taek\u2019s family takes peculiar interest in the wealthy and glamorous Parks for their livelihood until they get entangled in an unexpected incident.",
    poster: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg",
    posterTheme: "thriller",
    score: "8.5",
    voteCount: 18300,
    year: "2019",
    releaseDate: "2019-05-30",
    runtime: 133,
    seasons: null,
    episodes: null,
    genreIds: [35, 53, 18],
    genres: ["Comedy", "Thriller", "Drama"],
    language: "ko",
    country: "KR",
    popularity: 750,
    revenue: 257591776,
    companyIds: [41077],
    directorIds: [21684],
    contentRating: "R",
    youtubeTrailerKey: "5xH0HfJHsaY",
    directors: [{ id: 21684, name: "Bong Joon-ho" }],
    cast: [
      { id: 20738, name: "Song Kang-ho", character: "Kim Ki-taek" },
      { id: 1254784, name: "Choi Woo-shik", character: "Kim Ki-woo" }
    ]
  },
  // Hindi Blockbuster Movies
  {
    id: 872906,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt15354916",
    title: "Jawan",
    logo: "https://image.tmdb.org/t/p/w500/yJVRQwbPrpJG0jYjoKHorYnAlrk.png",
    overview: "A high-octane action thriller outlining the emotional journey of a man set to rectify the wrongs in society.",
    poster: "https://image.tmdb.org/t/p/w500/jFt1gS4BGHlK8xt76Y81Alp4dbt.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/5LtSjMNw6j3LkG29Oa4O0iY5U8.jpg",
    posterTheme: "thriller",
    score: "7.0",
    voteCount: 950,
    year: "2023",
    releaseDate: "2023-09-07",
    runtime: 169,
    seasons: null,
    episodes: null,
    genreIds: [28, 53],
    genres: ["Action", "Thriller"],
    language: "hi",
    country: "IN",
    popularity: 930,
    revenue: 14e7,
    directorIds: [1209903],
    contentRating: "UA",
    youtubeTrailerKey: "COv52Qyctws",
    directors: [{ id: 1209903, name: "Atlee" }],
    cast: [
      {
        id: 35742,
        name: "Shah Rukh Khan",
        character: "Vikram Rathore / Azad",
        profile: "https://image.tmdb.org/t/p/w185/tKeQhSyXyzlzxNtxFq24iIvzXrC.jpg"
      },
      {
        id: 91548,
        name: "Nayanthara",
        character: "Narmada",
        profile: "https://image.tmdb.org/t/p/w185/sYUzvjsSsqeOgBblSzda6ZwwbEa.jpg"
      },
      {
        id: 1123766,
        name: "Vijay Sethupathi",
        character: "Kalee Gaikwad",
        profile: "https://image.tmdb.org/t/p/w185/a3HWdfCAbplrvoMNEJCjnkbqqOo.jpg"
      },
      {
        id: 53975,
        name: "Deepika Padukone",
        character: "Aishwarya Rathore",
        profile: "https://image.tmdb.org/t/p/w185/rzvvBQ0r6oiqDdzcsdTRB7jN4Rx.jpg"
      }
    ]
  },
  {
    id: 864692,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt12844910",
    title: "Pathaan",
    logo: "https://image.tmdb.org/t/p/w500/5MOroJhG2jpVhQErpG3O4y6E2zZ.png",
    overview: "An exiled Indian spy races against time to stop a rogue mercenary group from unleashing a deadly biological threat.",
    poster: "https://image.tmdb.org/t/p/w500/arf00BkwvXo0CFKbaD9OpqdE4Nu.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/o0nLkPesXPugGw0rB15hDhZd1DX.jpg",
    posterTheme: "obsidian",
    score: "6.3",
    voteCount: 820,
    year: "2023",
    releaseDate: "2023-01-25",
    runtime: 146,
    seasons: null,
    episodes: null,
    genreIds: [28, 12, 53],
    genres: ["Action", "Adventure", "Thriller"],
    language: "hi",
    country: "IN",
    popularity: 890,
    revenue: 13e7,
    directorIds: [35785],
    contentRating: "UA",
    youtubeTrailerKey: "vqu4z34wENw",
    directors: [{ id: 35785, name: "Siddharth Anand" }],
    cast: [
      {
        id: 35742,
        name: "Shah Rukh Khan",
        character: "Pathaan",
        profile: "https://image.tmdb.org/t/p/w185/tKeQhSyXyzlzxNtxFq24iIvzXrC.jpg"
      },
      {
        id: 53975,
        name: "Deepika Padukone",
        character: "Rubina Mohsin",
        profile: "https://image.tmdb.org/t/p/w185/rzvvBQ0r6oiqDdzcsdTRB7jN4Rx.jpg"
      },
      {
        id: 52971,
        name: "John Abraham",
        character: "Jim",
        profile: "https://image.tmdb.org/t/p/w185/xqOzxrbBkgbzT0pgAR2k03Hvd30.jpg"
      }
    ]
  },
  {
    id: 781732,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt13751694",
    title: "Animal",
    logo: "https://image.tmdb.org/t/p/w500/aM0QC0EmfPD84AtjGIv2UJ9yu6J.png",
    overview: "A son\u2019s obsessive devotion to his emotionally distant father triggers a relentless cycle of vengeance in the criminal underworld.",
    poster: "https://image.tmdb.org/t/p/w500/hr9rjR3J0xBBKmlJ4n3gHId9ccx.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/lprsAHkwMxk2iC6VZxNmV0H7g1t.jpg",
    posterTheme: "noir",
    score: "6.1",
    voteCount: 680,
    year: "2023",
    releaseDate: "2023-12-01",
    runtime: 201,
    seasons: null,
    episodes: null,
    genreIds: [28, 80, 18],
    genres: ["Action", "Crime", "Drama"],
    language: "hi",
    country: "IN",
    popularity: 870,
    revenue: 11e7,
    directorIds: [1879517],
    contentRating: "A",
    youtubeTrailerKey: "8FkLRUJj-o0",
    directors: [{ id: 1879517, name: "Sandeep Reddy Vanga" }],
    cast: [
      {
        id: 85034,
        name: "Ranbir Kapoor",
        character: "Ranvijay Balbir Singh",
        profile: "https://image.tmdb.org/t/p/w185/ymYNHV9luwgyrw17NXHqbOWTQkg.jpg"
      },
      {
        id: 1752056,
        name: "Rashmika Mandanna",
        character: "Geetanjali Singh",
        profile: "https://image.tmdb.org/t/p/w185/lj16BGfdqygHF8PZVt2KO8GUXn1.jpg"
      },
      {
        id: 77235,
        name: "Bobby Deol",
        character: "Abrar Haque",
        profile: "https://image.tmdb.org/t/p/w185/2npVa3PduichY8e7qBiE54m9VVP.jpg"
      }
    ]
  },
  {
    id: 801688,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt12735488",
    title: "Kalki 2898-AD",
    logo: "https://image.tmdb.org/t/p/w500/phv0D4lpztKSUqNByCJkP1HB1IS.png",
    overview: "In a dystopian future ruled by the tyrannical Complex, a bounty hunter and an ancient warrior collide over the fate of humanity.",
    poster: "https://image.tmdb.org/t/p/w500/rstcAnBeCkxNQjNp3YXrF6IP1tW.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/seAIZLEq2Il2psjMUREDbSdRmbu.jpg",
    posterTheme: "cosmic",
    score: "6.4",
    voteCount: 540,
    year: "2024",
    releaseDate: "2024-06-26",
    runtime: 176,
    seasons: null,
    episodes: null,
    genreIds: [18, 28, 14, 878],
    genres: ["Drama", "Action", "Fantasy", "Sci-Fi"],
    language: "hi",
    country: "IN",
    popularity: 910,
    revenue: 135e6,
    directorIds: [1508808],
    contentRating: "UA",
    youtubeTrailerKey: "y1-w1kUGuz8",
    directors: [{ id: 1508808, name: "Nag Ashwin" }],
    cast: [
      {
        id: 35780,
        name: "Amitabh Bachchan",
        character: "Ashwatthama",
        profile: "https://image.tmdb.org/t/p/w185/u69PvpWqGkywSm0YjFiw77j9eqS.jpg"
      },
      {
        id: 237045,
        name: "Prabhas",
        character: "Bhairava / Karna",
        profile: "https://image.tmdb.org/t/p/w185/u6RVP8ukgLaymeoi5VmX0JRAcCn.jpg"
      },
      {
        id: 53975,
        name: "Deepika Padukone",
        character: "Sumathi",
        profile: "https://image.tmdb.org/t/p/w185/rzvvBQ0r6oiqDdzcsdTRB7jN4Rx.jpg"
      }
    ]
  },
  {
    id: 579974,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt8178634",
    title: "RRR",
    logo: "https://image.tmdb.org/t/p/w500/hbHECFGS7IsBCA3DSC1dPgLm2Ig.png",
    overview: "A fearless revolutionary and an officer in the British force forge an unforgettable bond while fighting for destiny and freedom.",
    poster: "https://image.tmdb.org/t/p/w500/wE0I6efAW4cDDmZQWtwZMOW44EJ.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/i0Y0wP8H6SRgjr6QmuwbtQbS24D.jpg",
    posterTheme: "obsidian",
    score: "7.7",
    voteCount: 1650,
    year: "2022",
    releaseDate: "2022-03-24",
    runtime: 187,
    seasons: null,
    episodes: null,
    genreIds: [28, 36, 18],
    genres: ["Action", "History", "Drama"],
    language: "hi",
    country: "IN",
    popularity: 860,
    revenue: 16e7,
    directorIds: [147021],
    contentRating: "UA",
    youtubeTrailerKey: "f_vbAtFSEc0",
    directors: [{ id: 147021, name: "S. S. Rajamouli" }],
    cast: [
      {
        id: 148037,
        name: "N.T. Rama Rao Jr.",
        character: "Komaram Bheem",
        profile: "https://image.tmdb.org/t/p/w185/5ycQgZ3SPUa12bq0yn1jpToBq9X.jpg"
      },
      {
        id: 147023,
        name: "Ram Charan",
        character: "Alluri Sitarama Raju",
        profile: "https://image.tmdb.org/t/p/w185/twGqYUCR0Yh33j3TcgRTZRBRhTd.jpg"
      }
    ]
  },
  {
    id: 20453,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt1187043",
    title: "3 Idiots",
    logo: "https://image.tmdb.org/t/p/w500/v6Hihdrx8TajNEbWSDD8cxi5er1.png",
    overview: "Two friends embark on a quest to find their long-lost college companion who inspired them to think differently and chase excellence.",
    poster: "https://image.tmdb.org/t/p/w500/66A9MqXOyVFCssoloscw79z8Tew.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/u7kuUaySqXBVAtqEl9vkTkAzHV9.jpg",
    posterTheme: "obsidian",
    score: "8.0",
    voteCount: 2500,
    year: "2009",
    releaseDate: "2009-12-23",
    runtime: 171,
    seasons: null,
    episodes: null,
    genreIds: [18, 35],
    genres: ["Drama", "Comedy"],
    language: "hi",
    country: "IN",
    popularity: 840,
    revenue: 9e7,
    directorIds: [85675],
    contentRating: "UA",
    youtubeTrailerKey: "K0eDlFX9GMc",
    directors: [{ id: 85675, name: "Rajkumar Hirani" }],
    cast: [
      {
        id: 52763,
        name: "Aamir Khan",
        character: "Rancho",
        profile: "https://image.tmdb.org/t/p/w185/6uiZSwi2kvd1jZ7X7Xz9W9VGuV4.jpg"
      },
      {
        id: 85519,
        name: "R. Madhavan",
        character: "Farhan Qureshi",
        profile: "https://image.tmdb.org/t/p/w185/gaDrAdXxIrbBRCd9cX8YvJDEuLb.jpg"
      },
      {
        id: 37233,
        name: "Kareena Kapoor Khan",
        character: "Pia",
        profile: "https://image.tmdb.org/t/p/w185/kp9xnwDALUt6nuPBGuJHlvnxGnM.jpg"
      }
    ]
  },
  {
    id: 360814,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt5074352",
    title: "Dangal",
    logo: "https://image.tmdb.org/t/p/w500/w9Bxolh7pQY8SfNPPpuKahQhxkY.png",
    overview: "Former wrestler Mahavir Singh Phogat trains his daughters Geeta and Babita to become India\u2019s first world-class female wrestlers.",
    poster: "https://image.tmdb.org/t/p/w500/cJRPOLEexI7qp2DKtFfCh7YaaUG.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/l0fNAHLOFReQJsxCOmGWvJDnimn.jpg",
    posterTheme: "obsidian",
    score: "7.9",
    voteCount: 1100,
    year: "2016",
    releaseDate: "2016-12-21",
    runtime: 161,
    seasons: null,
    episodes: null,
    genreIds: [18, 10751, 35],
    genres: ["Drama", "Family", "Comedy"],
    language: "hi",
    country: "IN",
    popularity: 820,
    revenue: 3e8,
    directorIds: [1042010],
    contentRating: "U",
    youtubeTrailerKey: "x_7YlGv9u1g",
    directors: [{ id: 1042010, name: "Nitesh Tiwari" }],
    cast: [
      {
        id: 52763,
        name: "Aamir Khan",
        character: "Mahavir Singh Phogat",
        profile: "https://image.tmdb.org/t/p/w185/6uiZSwi2kvd1jZ7X7Xz9W9VGuV4.jpg"
      },
      {
        id: 1046204,
        name: "Fatima Sana Shaikh",
        character: "Geeta Phogat",
        profile: "https://image.tmdb.org/t/p/w185/eVOziSvi6PLL5vkROHO1sbsKUFW.jpg"
      }
    ]
  },
  {
    id: 587412,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt10698680",
    title: "K.G.F: Chapter 2",
    overview: "In the blood-soaked Kolar Gold Fields, Rocky\u2019s name strikes fear into his foes while allies look up to him as a savior.",
    poster: "https://image.tmdb.org/t/p/w500/khNVygolU0TxLIDWff5tQlAhZ23.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/nsV5Mfi9FAV4w8eDsdr7uqVswOk.jpg",
    posterTheme: "noir",
    score: "7.4",
    voteCount: 650,
    year: "2022",
    releaseDate: "2022-04-14",
    runtime: 168,
    seasons: null,
    episodes: null,
    genreIds: [28, 53],
    genres: ["Action", "Thriller"],
    language: "hi",
    country: "IN",
    popularity: 850,
    revenue: 16e7,
    directorIds: [2182258],
    contentRating: "UA",
    youtubeTrailerKey: "JKa05nyUmuQ",
    directors: [{ id: 2182258, name: "Prashanth Neel" }],
    cast: [
      {
        id: 1293681,
        name: "Yash",
        character: "Rocky",
        profile: "https://image.tmdb.org/t/p/w185/es8St0vl9otL1XAAZJKYmNpL3Wy.jpg"
      },
      {
        id: 85881,
        name: "Sanjay Dutt",
        character: "Adheera",
        profile: "https://image.tmdb.org/t/p/w185/70viNBvKHpX1kMZcfIwULqWnfdM.jpg"
      }
    ]
  },
  {
    id: 256040,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt2631186",
    title: "B\u0101hubali: The Beginning",
    logo: "https://image.tmdb.org/t/p/w500/69YQrfMCEHRMFPqvsOo6NnbLAJv.png",
    overview: "A young man raised in a remote village learns of his royal heritage and destiny to liberate the kingdom of Mahishmati.",
    poster: "https://image.tmdb.org/t/p/w500/9BAjt8nSSms62uOVYn1t3C3dVto.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/e9ZEuHGHZ06AToHlfN1L7nejJ7W.jpg",
    posterTheme: "cosmic",
    score: "7.6",
    voteCount: 950,
    year: "2015",
    releaseDate: "2015-07-09",
    runtime: 158,
    seasons: null,
    episodes: null,
    genreIds: [28, 18],
    genres: ["Action", "Drama"],
    language: "hi",
    country: "IN",
    popularity: 800,
    revenue: 1e8,
    directorIds: [147021],
    contentRating: "UA",
    youtubeTrailerKey: "sOEg_YZQsTI",
    directors: [{ id: 147021, name: "S. S. Rajamouli" }],
    cast: [
      {
        id: 237045,
        name: "Prabhas",
        character: "Mahendra / Amarendra B\u0101hubali",
        profile: "https://image.tmdb.org/t/p/w185/u6RVP8ukgLaymeoi5VmX0JRAcCn.jpg"
      },
      {
        id: 215910,
        name: "Rana Daggubati",
        character: "Bhallaladeva",
        profile: "https://image.tmdb.org/t/p/w185/q0Rw0e9RogMD0zJ0Heq0GotDYoy.jpg"
      }
    ]
  },
  {
    id: 1163258,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt23849204",
    title: "12th Fail",
    logo: "https://image.tmdb.org/t/p/w500/nhnKWMtAdD31Wklbq4JR4IDWbHa.png",
    overview: "Based on a true story, Manoj Kumar Sharma restarts his academic journey against overwhelming odds to become an IPS officer.",
    poster: "https://image.tmdb.org/t/p/w500/eebUPRI4Z5e1Z7Hev4JZAwMIFkX.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/6RV2o8PBCEyw9ylOWViV1CtULIF.jpg",
    posterTheme: "obsidian",
    score: "8.0",
    voteCount: 450,
    year: "2023",
    releaseDate: "2023-08-11",
    runtime: 146,
    seasons: null,
    episodes: null,
    genreIds: [18],
    genres: ["Drama"],
    language: "hi",
    country: "IN",
    popularity: 830,
    directorIds: [99710],
    contentRating: "U",
    youtubeTrailerKey: "WeMJo701mvQ",
    directors: [{ id: 99710, name: "Vidhu Vinod Chopra" }],
    cast: [
      {
        id: 1208682,
        name: "Vikrant Massey",
        character: "Manoj Kumar Sharma",
        profile: "https://image.tmdb.org/t/p/w185/zvpP52P7CtVXYONmvWrH1aOcRTx.jpg"
      },
      {
        id: 3112841,
        name: "Medha Shankr",
        character: "Shraddha Joshi",
        profile: "https://image.tmdb.org/t/p/w185/aVemlgs6LIf1GzrpTPjyoV14Y2s.jpg"
      }
    ]
  },
  {
    id: 538858,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt8239946",
    title: "Tumbbad",
    logo: "https://image.tmdb.org/t/p/w500/aFWoPbHwd44IHFUmpEcX8K6JBuF.png",
    overview: "A mythological story about a goddess who created the entire universe, and the cursed treasure guarded by her disowned firstborn.",
    poster: "https://image.tmdb.org/t/p/w500/z1xOCxw780WFJC5uCTMfCkQ4Agi.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/l0YKBu3LaehIFzBNjseLjx7MbaN.jpg",
    posterTheme: "thriller",
    score: "7.6",
    voteCount: 520,
    year: "2018",
    releaseDate: "2018-10-12",
    runtime: 113,
    seasons: null,
    episodes: null,
    genreIds: [14, 27],
    genres: ["Fantasy", "Horror"],
    language: "hi",
    country: "IN",
    popularity: 770,
    directorIds: [2094972],
    contentRating: "A",
    youtubeTrailerKey: "sN75MPxgvX8",
    directors: [{ id: 2094972, name: "Rahi Anil Barve" }],
    cast: [
      {
        id: 1061615,
        name: "Sohum Shah",
        character: "Vinayak Rao",
        profile: "https://image.tmdb.org/t/p/w185/5B7hSdq9hWEICHVxZtiL2ekwpzx.jpg"
      }
    ]
  },
  {
    id: 297222,
    mediaType: "movie",
    category: "movie",
    imdbId: "tt2338151",
    title: "PK",
    logo: "https://image.tmdb.org/t/p/w500/BnDydsaEeMhywD5Snv6jN77ifh.png",
    overview: "A stranded alien on Earth questions human superstitions and blind dogma while searching for the remote control to his spaceship.",
    poster: "https://image.tmdb.org/t/p/w500/z2x2Y4tncefsIU7h82gmUM5vnBJ.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/gxfvtq5eYiClS2X7hxAAPBNrbWA.jpg",
    posterTheme: "obsidian",
    score: "7.7",
    voteCount: 1200,
    year: "2014",
    releaseDate: "2014-12-18",
    runtime: 153,
    seasons: null,
    episodes: null,
    genreIds: [35, 18, 878],
    genres: ["Comedy", "Drama", "Sci-Fi"],
    language: "hi",
    country: "IN",
    popularity: 790,
    revenue: 12e7,
    directorIds: [85675],
    contentRating: "UA",
    youtubeTrailerKey: "SOXWc32k4zA",
    directors: [{ id: 85675, name: "Rajkumar Hirani" }],
    cast: [
      {
        id: 52763,
        name: "Aamir Khan",
        character: "PK",
        profile: "https://image.tmdb.org/t/p/w185/6uiZSwi2kvd1jZ7X7Xz9W9VGuV4.jpg"
      },
      {
        id: 81928,
        name: "Anushka Sharma",
        character: "Jaggu",
        profile: "https://image.tmdb.org/t/p/w185/fPhX9mefBzco5ntQUZNJZG56Gbi.jpg"
      }
    ]
  },
  // Hindi Web Series
  {
    id: 84105,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt6473300",
    title: "Mirzapur",
    overview: "A shocking incident at a wedding procession ignites a series of events entangling the lives of two families in the lawless city of Mirzapur.",
    poster: "https://image.tmdb.org/t/p/w500/p0qM8hhlMF5DuxHBzl2EZR6TehX.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/3dV7pWAdwIPKR2lMIACMfObXdgK.jpg",
    posterTheme: "thriller",
    score: "8.0",
    voteCount: 650,
    year: "2018",
    releaseDate: "2018-11-15",
    runtime: 45,
    seasons: 3,
    episodes: 29,
    genreIds: [80, 10759, 18],
    genres: ["Crime", "Action & Adventure", "Drama"],
    language: "hi",
    country: "IN",
    popularity: 920,
    contentRating: "TV-MA",
    youtubeTrailerKey: "ZNeGF-PvRHY",
    directors: [],
    cast: [
      {
        id: 492791,
        name: "Ali Fazal",
        character: "Guddu Pandit",
        profile: "https://image.tmdb.org/t/p/w185/lLDmx3RDuMXObASvdFXeUh1GOgd.jpg"
      },
      {
        id: 1179460,
        name: "Pankaj Tripathi",
        character: "Kaleen Bhaiya",
        profile: "https://image.tmdb.org/t/p/w185/429hnZC7O6GEDs7DWHdYMI27h8I.jpg"
      }
    ]
  },
  {
    id: 79352,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt6077448",
    title: "Sacred Games",
    logo: "https://image.tmdb.org/t/p/w500/fgXbyvd5HkWINfibPvr5M2Po99s.png",
    overview: "A link in their pasts leads an honest cop to a fugitive gang boss, whose cryptic warning spurs the officer on a quest to save Mumbai.",
    poster: "https://image.tmdb.org/t/p/w500/uEbNtFbK4At9WBDGap23lt1qO9n.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/qtac9X9lSLqZFbxS71347N8MiID.jpg",
    posterTheme: "noir",
    score: "8.1",
    voteCount: 480,
    year: "2018",
    releaseDate: "2018-07-06",
    runtime: 50,
    seasons: 2,
    episodes: 16,
    genreIds: [80, 18, 9648],
    genres: ["Crime", "Drama", "Mystery"],
    language: "hi",
    country: "IN",
    popularity: 880,
    contentRating: "TV-MA",
    youtubeTrailerKey: "AkUgf2jIPyI",
    directors: [],
    cast: [{ id: 1179460, name: "Pankaj Tripathi", character: "Guruji", profile: "https://image.tmdb.org/t/p/w185/429hnZC7O6GEDs7DWHdYMI27h8I.jpg" }]
  },
  {
    id: 93352,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt9544034",
    title: "The Family Man",
    logo: "https://image.tmdb.org/t/p/w500/68lmB8jvkEjLh5EVH053UOD1Mug.png",
    overview: "A middle-class man secretly works as a world-class intelligence agent while trying to protect his family from his dangerous job.",
    poster: "https://image.tmdb.org/t/p/w500/tE1NUJqw9gV6AVjQ1GTK78LbWJ9.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/eEzKigDI64OomZV6VTJvoPGmVu1.jpg",
    posterTheme: "obsidian",
    score: "7.7",
    voteCount: 380,
    year: "2019",
    releaseDate: "2019-09-20",
    runtime: 45,
    seasons: 3,
    episodes: 26,
    genreIds: [18, 10759],
    genres: ["Drama", "Action & Adventure"],
    language: "hi",
    country: "IN",
    popularity: 870,
    contentRating: "TV-MA",
    youtubeTrailerKey: "XatRGut65VI",
    directors: [{ id: 3095689, name: "Suman Kumar" }],
    cast: [
      {
        id: 35782,
        name: "Manoj Bajpayee",
        character: "Srikant Tiwari",
        profile: "https://image.tmdb.org/t/p/w185/hBiAldG2BGMVoZUPbvK3FNDSw22.jpg"
      },
      {
        id: 1107197,
        name: "Priyamani",
        character: "Suchitra Tiwari",
        profile: "https://image.tmdb.org/t/p/w185/grcW2eMm77Q2Kj1xX0HvZlRpGRR.jpg"
      }
    ]
  },
  {
    id: 101352,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt12004706",
    title: "Panchayat",
    overview: "An engineering graduate reluctantly takes a job as secretary of a panchayat office in a remote Uttar Pradesh village.",
    poster: "https://image.tmdb.org/t/p/w500/cPPhduQk1eX0MAE2JDaQRh3UZB5.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/iZ8EtGAqKWZdRJPzWfFseNfVxjh.jpg",
    posterTheme: "obsidian",
    score: "8.2",
    voteCount: 310,
    year: "2020",
    releaseDate: "2020-03-05",
    runtime: 30,
    seasons: 5,
    episodes: 33,
    genreIds: [35, 18],
    genres: ["Comedy", "Drama"],
    language: "hi",
    country: "IN",
    popularity: 860,
    contentRating: "TV-14",
    directors: [{ id: 2306065, name: "Deepak Kumar Mishra" }],
    cast: [
      {
        id: 1485519,
        name: "Jitendra Kumar",
        character: "Abhishek Tripathi",
        profile: "https://image.tmdb.org/t/p/w185/562Mucw9YaDHUlFBqK5aot3H2lJ.jpg"
      },
      {
        id: 52974,
        name: "Raghubir Yadav",
        character: "Brij Bhushan Dubey",
        profile: "https://image.tmdb.org/t/p/w185/khyp4vnuGKVxrtszyB7kSf3vuzw.jpg"
      }
    ]
  },
  {
    id: 111188,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt12392504",
    title: "Scam 1992: The Harshad Mehta Story",
    logo: "https://image.tmdb.org/t/p/w500/bspjlUTYI0Ah8zUa4P2SGy2OlUU.png",
    overview: "Set in 1980s and 90s Bombay, it follows the meteoric rise and catastrophic fall of stockbroker Harshad Mehta.",
    poster: "https://image.tmdb.org/t/p/w500/cBVPwBSVNSVtQocQfyHPFqoIohj.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/tTYP1npvBU90NthceezScfXGiOl.jpg",
    posterTheme: "noir",
    score: "8.7",
    voteCount: 290,
    year: "2020",
    releaseDate: "2020-10-09",
    runtime: 55,
    seasons: 1,
    episodes: 10,
    genreIds: [18, 80],
    genres: ["Drama", "Crime"],
    language: "hi",
    country: "IN",
    popularity: 850,
    isLimitedSeries: true,
    contentRating: "TV-14",
    directors: [],
    cast: []
  },
  {
    id: 132117,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt15477488",
    title: "Farzi",
    logo: "https://image.tmdb.org/t/p/w500/hf290P6cecn58m0Zkjksuj9DgQz.png",
    overview: "A disillusioned small-time artist designs the ultimate counterfeit currency scheme while a fiery task force officer hunts him down.",
    poster: "https://image.tmdb.org/t/p/w500/cTS86RwEBIDgCgUmjWQTSoPsK6p.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/rGkjtv6UdL1ysDmZuBjbNl3PAA1.jpg",
    posterTheme: "thriller",
    score: "7.9",
    voteCount: 240,
    year: "2023",
    releaseDate: "2023-02-10",
    runtime: 55,
    seasons: 1,
    episodes: 8,
    genreIds: [80, 18, 53],
    genres: ["Crime", "Drama", "Thriller"],
    language: "hi",
    country: "IN",
    popularity: 840,
    contentRating: "TV-MA",
    directors: [],
    cast: []
  },
  {
    id: 89113,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt9432978",
    title: "Kota Factory",
    logo: "https://image.tmdb.org/t/p/w500/nadMQ3noYmQBclEsvKqQzaOdpkE.png",
    overview: "Dedicated to Shrimati SL Loneyji, this series follows students in Kota navigating intense pressure to crack India\u2019s toughest engineering exams.",
    poster: "https://image.tmdb.org/t/p/w500/fMBookmwL6HjIgIVTjQ6EMr3pCH.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/mQEmKXSFlzBlSoYgut0VfjxAzoA.jpg",
    posterTheme: "obsidian",
    score: "8.3",
    voteCount: 220,
    year: "2019",
    releaseDate: "2019-04-16",
    runtime: 40,
    seasons: 3,
    episodes: 15,
    genreIds: [18, 35],
    genres: ["Drama", "Comedy"],
    language: "hi",
    country: "IN",
    popularity: 810,
    contentRating: "TV-14",
    directors: [],
    cast: [
      {
        id: 1485519,
        name: "Jitendra Kumar",
        character: "Jeetu Bhaiya",
        profile: "https://image.tmdb.org/t/p/w185/562Mucw9YaDHUlFBqK5aot3H2lJ.jpg"
      }
    ]
  },
  {
    id: 124411,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt14392248",
    title: "Aspirants",
    logo: "https://image.tmdb.org/t/p/w500/qCvH4i34dVpj2c7rvIhEVUILnMo.png",
    overview: "Three friends in Old Rajinder Nagar pursue the UPSC Civil Services dream across ambition, heartbreak, and friendship.",
    poster: "https://image.tmdb.org/t/p/w500/lG8wK40jH4EX6dbVFI1fzw2E96N.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/1g3856hsrYrSp6gWQMUpwqDw8Nb.jpg",
    posterTheme: "obsidian",
    score: "8.4",
    voteCount: 190,
    year: "2021",
    releaseDate: "2021-04-07",
    runtime: 45,
    seasons: 2,
    episodes: 10,
    genreIds: [18],
    genres: ["Drama"],
    language: "hi",
    country: "IN",
    popularity: 790,
    contentRating: "TV-14",
    directors: [],
    cast: []
  },
  {
    id: 103051,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt9680448",
    title: "Paatal Lok",
    logo: "https://image.tmdb.org/t/p/w500/3n1mLL2A46USfLhNO5osThuA1zH.png",
    overview: "A cynical inspector gets the case of his career when four suspects are arrested in an assassination attempt on a famed journalist.",
    poster: "https://image.tmdb.org/t/p/w500/8Hcq3HoJE4shH7BWkp9UNSFCE3O.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/bVKoX1AiN1jjUcvC7BkXypJPF2X.jpg",
    posterTheme: "thriller",
    score: "7.9",
    voteCount: 240,
    year: "2020",
    releaseDate: "2020-05-15",
    runtime: 45,
    seasons: 2,
    episodes: 17,
    genreIds: [80, 18, 9648],
    genres: ["Crime", "Drama", "Mystery"],
    language: "hi",
    country: "IN",
    popularity: 800,
    contentRating: "TV-MA",
    directors: [],
    cast: []
  },
  {
    id: 100911,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt11912196",
    title: "Asur",
    logo: "https://image.tmdb.org/t/p/w500/wMb5COjj74qboUblSuUQ86D8r14.png",
    overview: "Set in Varanasi, a forensic expert returns to the CBI to hunt a calculating serial killer obsessed with ancient mythology.",
    poster: "https://image.tmdb.org/t/p/w500/aw8W6JCrE3zsQexfvsu4cDjb1ub.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/eXUr34XTqYaDwyOerFpL6sUOgDL.jpg",
    posterTheme: "noir",
    score: "8.1",
    voteCount: 210,
    year: "2020",
    releaseDate: "2020-03-02",
    runtime: 45,
    seasons: 2,
    episodes: 16,
    genreIds: [80, 9648, 53],
    genres: ["Crime", "Mystery", "Thriller"],
    language: "hi",
    country: "IN",
    popularity: 815,
    contentRating: "TV-MA",
    directors: [],
    cast: []
  },
  // Global Series & Anime
  {
    id: 94605,
    mediaType: "tv",
    category: "anime",
    imdbId: "tt11126994",
    title: "Arcane",
    logo: "https://image.tmdb.org/t/p/w500/jXLNOzeEA8AoJy92dJTUUZXTMxK.png",
    overview: "Amid the stark discord of twin cities Piltover and Zaun, two sisters fight on rival sides of a war between magic technologies and clashing convictions.",
    poster: "https://image.tmdb.org/t/p/w500/87C0wecB8bHb1PsrKBI4kJiEkgV.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/5cvnxEHT3e39DvT6ARw4GNCFrB0.jpg",
    posterTheme: "anime",
    score: "8.8",
    voteCount: 4700,
    year: "2021",
    releaseDate: "2021-11-06",
    runtime: 41,
    seasons: 2,
    episodes: 18,
    genreIds: [16, 10765, 18, 10759],
    genres: ["Animation", "Sci-Fi & Fantasy", "Drama", "Action & Adventure"],
    language: "en",
    country: "US",
    popularity: 950,
    isLimitedSeries: false,
    contentRating: "TV-14",
    youtubeTrailerKey: "fXmAurh012s",
    directors: [{ id: 3001, name: "Christian Linke & Alex Yee" }],
    cast: [
      { id: 130640, name: "Hailee Steinfeld", character: "Vi (voice)" },
      { id: 1397778, name: "Ella Purnell", character: "Jinx (voice)" }
    ]
  },
  {
    id: 127532,
    mediaType: "tv",
    category: "anime",
    imdbId: "tt21209876",
    title: "Solo Leveling",
    logo: "https://image.tmdb.org/t/p/w500/soogvWTvbW2YVpZwUz0SgPBKiVa.png",
    overview: "In a world where hunters must battle deadly monsters to protect humanity, Sung Jinwoo finds a hidden system allowing him to level up infinitely.",
    poster: "https://image.tmdb.org/t/p/w500/geCRueV3ElhRTr0xtJuEWJt6dJ1.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/xMNH87maNLt9n2bMDYeI6db5VFm.jpg",
    posterTheme: "anime",
    score: "8.5",
    voteCount: 1650,
    year: "2024",
    releaseDate: "2024-01-07",
    runtime: 24,
    seasons: 2,
    episodes: 25,
    genreIds: [16, 10759, 10765],
    genres: ["Animation", "Action & Adventure", "Sci-Fi & Fantasy"],
    language: "ja",
    country: "JP",
    popularity: 940,
    contentRating: "TV-14",
    youtubeTrailerKey: "bssSj4cKsrI",
    directors: [{ id: 2145369, name: "Shunsuke Nakashige" }],
    cast: [{ id: 1492978, name: "Taito Ban", character: "Sung Jinwoo (voice)" }]
  },
  {
    id: 1429,
    mediaType: "tv",
    category: "anime",
    imdbId: "tt2560140",
    title: "Attack on Titan",
    logo: "https://image.tmdb.org/t/p/w500/eHMfVTIwen9anB4HuvQlFRGZFms.png",
    overview: "Many years ago, the last remnants of humanity were forced to retreat behind towering walls to escape gigantic man-eating Titans.",
    poster: "https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/rqbCbjB19amtOtFQbb3K2lgm2zv.jpg",
    posterTheme: "anime",
    score: "8.7",
    voteCount: 6400,
    year: "2013",
    releaseDate: "2013-04-07",
    runtime: 25,
    seasons: 4,
    episodes: 89,
    genreIds: [16, 10765, 10759],
    genres: ["Animation", "Sci-Fi & Fantasy", "Action & Adventure"],
    language: "ja",
    country: "JP",
    popularity: 910,
    contentRating: "TV-MA",
    youtubeTrailerKey: "MGRm4IzK1SQ",
    directors: [{ id: 121940, name: "Tetsuro Araki" }],
    cast: [{ id: 1013495, name: "Yuki Kaji", character: "Eren Yeager (voice)" }]
  },
  {
    id: 1396,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt0903747",
    title: "Breaking Bad",
    logo: "https://image.tmdb.org/t/p/w500/chw44B2VnLha8iiTdyZcIW0ZELC.png",
    overview: "Walter White, a New Mexico chemistry teacher, teams up with former student Jesse Pinkman to build a crystal meth empire.",
    poster: "https://image.tmdb.org/t/p/w500/anFx9aTOOYqgS3v7x3R84Kz67ly.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
    posterTheme: "thriller",
    score: "8.9",
    voteCount: 14700,
    year: "2008",
    releaseDate: "2008-01-20",
    runtime: 47,
    seasons: 5,
    episodes: 62,
    genreIds: [18, 80],
    genres: ["Drama", "Crime"],
    language: "en",
    country: "US",
    popularity: 960,
    contentRating: "TV-MA",
    youtubeTrailerKey: "HhesaQXLuRY",
    directors: [{ id: 66633, name: "Vince Gilligan" }],
    cast: [
      { id: 17419, name: "Bryan Cranston", character: "Walter White" },
      { id: 84497, name: "Aaron Paul", character: "Jesse Pinkman" }
    ]
  },
  {
    id: 100088,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt3581920",
    title: "The Last of Us",
    logo: "https://image.tmdb.org/t/p/w500/msYtgZbEo8tAOJ37T50kgqulpKf.png",
    overview: "Twenty years after modern civilization has been destroyed, Joel is hired to smuggle 14-year-old Ellie out of a quarantine zone.",
    poster: "https://image.tmdb.org/t/p/w500/dmo6TYuuJgaYinXBPjrgG9mB5od.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/lY2DhbA7Hy44fAKddr06UrXWWaQ.jpg",
    posterTheme: "obsidian",
    score: "8.6",
    voteCount: 5400,
    year: "2023",
    releaseDate: "2023-01-15",
    runtime: 59,
    seasons: 2,
    episodes: 16,
    genreIds: [18, 10765],
    genres: ["Drama", "Sci-Fi & Fantasy"],
    language: "en",
    country: "US",
    popularity: 870,
    contentRating: "TV-MA",
    youtubeTrailerKey: "uLtkt8BonwM",
    directors: [{ id: 35796, name: "Craig Mazin" }],
    cast: [
      { id: 1253360, name: "Pedro Pascal", character: "Joel Miller" },
      { id: 1709017, name: "Bella Ramsey", character: "Ellie Williams" }
    ]
  },
  {
    id: 66732,
    mediaType: "tv",
    category: "tv",
    imdbId: "tt4574334",
    title: "Stranger Things",
    logo: "https://image.tmdb.org/t/p/w500/e9qFk5zrKZaB2IbbOI9N0W77vlh.svg",
    overview: "When a young boy vanishes, a small town uncovers a mystery involving secret experiments and terrifying supernatural forces.",
    poster: "https://image.tmdb.org/t/p/w500/uOOtwVbSr4QDjAGIifLDwpb2Pdl.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/9P4IIMYY3HifqeruZq0ZZ9g7YUi.jpg",
    posterTheme: "noir",
    score: "8.6",
    voteCount: 17800,
    year: "2016",
    releaseDate: "2016-07-15",
    runtime: 55,
    seasons: 4,
    episodes: 34,
    genreIds: [18, 10765, 9648],
    genres: ["Drama", "Sci-Fi & Fantasy", "Mystery"],
    language: "en",
    country: "US",
    popularity: 925,
    contentRating: "TV-14",
    youtubeTrailerKey: "b9EkMc79ZSU",
    directors: [{ id: 1179419, name: "The Duffer Brothers" }],
    cast: [
      { id: 1556202, name: "Millie Bobby Brown", character: "Eleven" },
      { id: 1474636, name: "Finn Wolfhard", character: "Mike Wheeler" }
    ]
  },
  // Kids Movies & Cartoons (Strict Kids-Safe Catalog)
  {
    id: 1022789,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt22022452",
    title: "Inside Out 2",
    logo: "https://image.tmdb.org/t/p/w500/h40hblm8J1if7T2CBMjCD85HwuD.png",
    overview: "Teenager Riley\u2019s mind headquarters is undergoing a sudden demolition to make room for something entirely unexpected: new Emotions like Anxiety, Envy, Ennui, and Embarrassment!",
    poster: "https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/p5ozvmdgsmbWe0H8Xk7Rc8SCwAB.jpg",
    posterTheme: "anime",
    score: "7.5",
    voteCount: 5200,
    year: "2024",
    releaseDate: "2024-06-11",
    runtime: 97,
    seasons: null,
    episodes: null,
    genreIds: [16, 12, 35, 10751],
    genres: ["Animation", "Adventure", "Comedy", "Family"],
    language: "en",
    country: "US",
    popularity: 990,
    contentRating: "PG",
    youtubeTrailerKey: "LEjhY15eCx0",
    directors: [{ id: 12891, name: "Kelsey Mann" }],
    cast: [{ id: 1935224, name: "Maya Hawke", character: "Anxiety (voice)" }]
  },
  {
    id: 324857,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U/A 7+",
    imdbId: "tt4633694",
    title: "Spider-Man: Into the Spider-Verse",
    logo: "https://image.tmdb.org/t/p/w500/xrM5rEtoW0Hd0QXmy5b4WBGZuHd.png",
    overview: "Teenager Miles Morales becomes the Spider-Man of his universe and must join with five spider-powered individuals from other dimensions to stop a threat.",
    poster: "https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/1ntePsIqeklfmrQJqZPncCydsqY.jpg",
    posterTheme: "anime",
    score: "8.4",
    voteCount: 15500,
    year: "2018",
    releaseDate: "2018-12-06",
    runtime: 117,
    seasons: null,
    episodes: null,
    genreIds: [16, 28, 12, 10751],
    genres: ["Animation", "Action", "Adventure", "Family"],
    language: "en",
    country: "US",
    popularity: 960,
    contentRating: "PG",
    youtubeTrailerKey: "g4Hbz2jLxvQ",
    directors: [],
    cast: [{ id: 587506, name: "Shameik Moore", character: "Miles Morales (voice)" }]
  },
  {
    id: 1011985,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt21692408",
    title: "Kung Fu Panda 4",
    logo: "https://image.tmdb.org/t/p/w500/QeAYsp12oO1o9vc1CTBDxxKgJk.png",
    overview: "Po is gearing up to become the spiritual leader of his Valley of Peace, but also needs someone to take his place as Dragon Warrior.",
    poster: "https://image.tmdb.org/t/p/w500/kDp1vUBnMpe8ak4rjgl3cLELqjU.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/3ffPx9jqg0yj9y1KWeagT7D20CB.jpg",
    posterTheme: "anime",
    score: "7.0",
    voteCount: 2800,
    year: "2024",
    releaseDate: "2024-03-02",
    runtime: 94,
    seasons: null,
    episodes: null,
    genreIds: [16, 35, 12, 10751],
    genres: ["Animation", "Comedy", "Adventure", "Family"],
    language: "en",
    country: "US",
    popularity: 940,
    contentRating: "PG",
    youtubeTrailerKey: "_inKs4eeHiI",
    directors: [],
    cast: [{ id: 70851, name: "Jack Black", character: "Po (voice)" }]
  },
  {
    id: 502356,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt6718170",
    title: "The Super Mario Bros. Movie",
    logo: "https://image.tmdb.org/t/p/w500/sst2kO7ySyAm3z5haWXUszOVWi2.png",
    overview: "While working underground to fix a water main, Brooklyn plumbers Mario and brother Luigi are transported down a mysterious pipe into a magical new world.",
    poster: "https://image.tmdb.org/t/p/w500/qNBAXBIQlnOThrVvA6mA2B5ggV6.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/9n2tJBplPbgR2ca05hS5CKXwP2c.jpg",
    posterTheme: "anime",
    score: "7.6",
    voteCount: 9100,
    year: "2023",
    releaseDate: "2023-04-05",
    runtime: 93,
    seasons: null,
    episodes: null,
    genreIds: [16, 10751, 35, 12, 14],
    genres: ["Family", "Comedy", "Adventure", "Fantasy", "Animation"],
    language: "en",
    country: "US",
    popularity: 925,
    contentRating: "PG",
    youtubeTrailerKey: "TnGl01FkMMo",
    directors: [],
    cast: [{ id: 73457, name: "Chris Pratt", character: "Mario (voice)" }]
  },
  {
    id: 354912,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt2380307",
    title: "Coco",
    logo: "https://image.tmdb.org/t/p/w500/pLlaM6lXpKbwVCUdsqJ7axwb5UF.png",
    overview: "Despite his family\u2019s baffling generations-old ban on music, Miguel dreams of becoming an accomplished musician like his idol Ernesto de la Cruz.",
    poster: "https://image.tmdb.org/t/p/w500/6Ryitt95xrO8KXuqRGm1fUuNwqF.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/g7CHF8gTLGooTbP4GznIGwaqAGL.jpg",
    posterTheme: "anime",
    score: "8.2",
    voteCount: 19400,
    year: "2017",
    releaseDate: "2017-10-27",
    runtime: 105,
    seasons: null,
    episodes: null,
    genreIds: [10751, 16, 10402, 12],
    genres: ["Family", "Animation", "Music", "Adventure"],
    language: "en",
    country: "US",
    popularity: 910,
    contentRating: "PG",
    youtubeTrailerKey: "Ga6RYejo6Hk",
    directors: [],
    cast: []
  },
  {
    id: 315162,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt3915174",
    title: "Puss in Boots: The Last Wish",
    logo: "https://image.tmdb.org/t/p/w500/j6x6l51OWbqN5Vsc7o6fLoqaHJR.png",
    overview: "Puss in Boots discovers that his passion for adventure has taken its toll: he has burned through eight of his nine lives, and sets out on an epic journey.",
    poster: "https://image.tmdb.org/t/p/w500/kuf6dutpsT0vSVehic3EZIqkOBt.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/jr8tSoJGj33XLgFBy6lmZhpGQNu.jpg",
    posterTheme: "anime",
    score: "8.2",
    voteCount: 7800,
    year: "2022",
    releaseDate: "2022-12-07",
    runtime: 103,
    seasons: null,
    episodes: null,
    genreIds: [16, 12, 14, 35, 10751],
    genres: ["Animation", "Adventure", "Fantasy", "Comedy", "Family"],
    language: "en",
    country: "US",
    popularity: 905,
    contentRating: "PG",
    youtubeTrailerKey: "RqrXhwS33yc",
    directors: [],
    cast: [{ id: 3131, name: "Antonio Banderas", character: "Puss in Boots (voice)" }]
  },
  {
    id: 519182,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt7510222",
    title: "Despicable Me 4",
    logo: "https://image.tmdb.org/t/p/w500/89h1vVNsvFejMxhbrxPO9raMnbl.png",
    overview: "Gru and Lucy and their girls welcome a new member to the Gru family, Gru Jr., who is intent on tormenting his dad while a new nemesis strikes.",
    poster: "https://image.tmdb.org/t/p/w500/wWba3TaojhK7NdycRhoQpsG0FaH.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/twsxsfao6ZOVvT8LfudH603MMi6.jpg",
    posterTheme: "anime",
    score: "6.9",
    voteCount: 2400,
    year: "2024",
    releaseDate: "2024-06-20",
    runtime: 94,
    seasons: null,
    episodes: null,
    genreIds: [16, 35, 10751],
    genres: ["Animation", "Comedy", "Family"],
    language: "en",
    country: "US",
    popularity: 895,
    contentRating: "PG",
    youtubeTrailerKey: "qQlr9-rF32A",
    directors: [],
    cast: [{ id: 4495, name: "Steve Carell", character: "Gru (voice)" }]
  },
  {
    id: 277834,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt3521164",
    title: "Moana",
    logo: "https://image.tmdb.org/t/p/w500/oexzU1HUcq6Bzza4KMeU4MbzGza.png",
    overview: "In Ancient Polynesia, when a terrible curse incurred by Maui reaches an impetuous Chieftain\u2019s daughter\u2019s island, she answers the Ocean\u2019s call.",
    poster: "https://image.tmdb.org/t/p/w500/m5MDZOIFEFlxGiLuAzWzFSsWcye.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/qLVNZFHYUR6Li64He67SWl6BHQe.jpg",
    posterTheme: "anime",
    score: "7.6",
    voteCount: 12600,
    year: "2016",
    releaseDate: "2016-10-13",
    runtime: 107,
    seasons: null,
    episodes: null,
    genreIds: [12, 35, 10751, 16],
    genres: ["Adventure", "Comedy", "Family", "Animation"],
    language: "en",
    country: "US",
    popularity: 885,
    contentRating: "PG",
    youtubeTrailerKey: "LKFuXETZUsI",
    directors: [],
    cast: []
  },
  {
    id: 109445,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt2294629",
    title: "Frozen",
    logo: "https://image.tmdb.org/t/p/w500/r05nI8WQvBbdvuwVXtXuvOi0cJ9.png",
    overview: "Young princess Anna of Arendelle dreams about finding true love while her sister Elsa accidentally sets off an eternal winter.",
    poster: "https://image.tmdb.org/t/p/w500/itAKcobTYGpYT8Phwjd8c9hleTo.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/rj58WQ9ImI0mYDptXdM7euX1Wjt.jpg",
    posterTheme: "anime",
    score: "7.2",
    voteCount: 16400,
    year: "2013",
    releaseDate: "2013-11-20",
    runtime: 102,
    seasons: null,
    episodes: null,
    genreIds: [16, 10751, 12, 14],
    genres: ["Animation", "Family", "Adventure", "Fantasy"],
    language: "en",
    country: "US",
    popularity: 880,
    contentRating: "PG",
    youtubeTrailerKey: "TbQm5doF_Uc",
    directors: [],
    cast: []
  },
  {
    id: 862,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt0114709",
    title: "Toy Story",
    logo: "https://image.tmdb.org/t/p/w500/eX8LcW1zdjxvWNB5ZsZuhPO7NtP.png",
    overview: "Led by Woody, Andy\u2019s toys live happily in his room until Andy\u2019s birthday brings Buzz Lightyear onto the scene.",
    poster: "https://image.tmdb.org/t/p/w500/uXDfjJbdP4ijW5hWSBrPrlKpxab.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/8AqWECiUHnz1Crj69uB9vhiK9Le.jpg",
    posterTheme: "anime",
    score: "8.0",
    voteCount: 18400,
    year: "1995",
    releaseDate: "1995-11-22",
    runtime: 81,
    seasons: null,
    episodes: null,
    genreIds: [10751, 35, 16, 12],
    genres: ["Family", "Comedy", "Animation", "Adventure"],
    language: "en",
    country: "US",
    popularity: 875,
    contentRating: "G",
    youtubeTrailerKey: "v-PjgYDrg70",
    directors: [],
    cast: []
  },
  {
    id: 12,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt0266543",
    title: "Finding Nemo",
    logo: "https://image.tmdb.org/t/p/w500/gRweHvOoM7hKg3q8iExsXzAhsBv.png",
    overview: "Nemo, an adventurous young clownfish, is unexpectedly taken from his Great Barrier Reef home, sparking a massive ocean rescue.",
    poster: "https://image.tmdb.org/t/p/w500/eHuGQ10FUzK1mdOY69wF5pGgEf5.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/eCynaAOgYYiw5yN5lBwz3IxqvaW.jpg",
    posterTheme: "anime",
    score: "7.8",
    voteCount: 19200,
    year: "2003",
    releaseDate: "2003-05-30",
    runtime: 100,
    seasons: null,
    episodes: null,
    genreIds: [16, 10751, 12],
    genres: ["Animation", "Family", "Adventure"],
    language: "en",
    country: "US",
    popularity: 870,
    contentRating: "G",
    youtubeTrailerKey: "wZdpNglLbt8",
    directors: [],
    cast: []
  },
  {
    id: 8587,
    mediaType: "movie",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt0110357",
    title: "The Lion King",
    logo: "https://image.tmdb.org/t/p/w500/4ldICpAouQAhuT4z3A6tXYMR4Kz.png",
    overview: "Young lion prince Simba flees his kingdom after the murder of his father, only to learn the true meaning of responsibility and bravery.",
    poster: "https://image.tmdb.org/t/p/w500/sKCr78MXSLixwmZ8DyJLrpMsd15.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/wXsQvli6tWqja51pYxXNG1LFIGV.jpg",
    posterTheme: "anime",
    score: "8.3",
    voteCount: 18300,
    year: "1994",
    releaseDate: "1994-06-15",
    runtime: 89,
    seasons: null,
    episodes: null,
    genreIds: [16, 10751, 18],
    genres: ["Animation", "Family", "Drama"],
    language: "en",
    country: "US",
    popularity: 865,
    contentRating: "G",
    youtubeTrailerKey: "lFzVJEksoDY",
    directors: [],
    cast: []
  },
  // Kids Cartoons & Animated Series
  {
    id: 246,
    mediaType: "tv",
    category: "kids",
    isKids: true,
    maturityRating: "U/A 7+",
    imdbId: "tt0417299",
    title: "Avatar: The Last Airbender",
    logo: "https://image.tmdb.org/t/p/w500/l0zXgxqmIgaHNp1xFAJ6XzCcdD3.png",
    overview: "In a war-torn world of elemental magic, a young boy reawakens to undertake a dangerous mystic quest to fulfill his destiny as the Avatar.",
    poster: "https://image.tmdb.org/t/p/w500/yaGt4GIutpbXHsv48tWceWg6s56.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/7oBGhqJIghRBvOwo5Qe0yM0cnMc.jpg",
    posterTheme: "anime",
    score: "8.8",
    voteCount: 4100,
    year: "2005",
    releaseDate: "2005-02-21",
    runtime: 24,
    seasons: 3,
    episodes: 61,
    genreIds: [16, 10759, 10765, 10762],
    genres: ["Animation", "Action & Adventure", "Kids"],
    language: "en",
    country: "US",
    popularity: 950,
    contentRating: "TV-Y7",
    directors: [],
    cast: []
  },
  {
    id: 82728,
    mediaType: "tv",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt7678620",
    title: "Bluey",
    logo: "https://image.tmdb.org/t/p/w500/uFYNVaPt6dz1PH6tZ4vfdyOnKS.png",
    overview: "Bluey is an inexhaustible six-year-old Blue Heeler dog who turns everyday family life into extraordinary adventures.",
    poster: "https://image.tmdb.org/t/p/w500/9p4pNoGcuyCfHcGWKNrTopqMWtq.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/tWdNZ3xuFBhJ2ZoQ9vShNGHTb85.jpg",
    posterTheme: "anime",
    score: "8.6",
    voteCount: 650,
    year: "2018",
    releaseDate: "2018-10-01",
    runtime: 7,
    seasons: 4,
    episodes: 153,
    genreIds: [16, 35, 10751, 10762],
    genres: ["Animation", "Comedy", "Family", "Kids"],
    language: "en",
    country: "AU",
    popularity: 935,
    contentRating: "TV-Y",
    directors: [],
    cast: []
  },
  {
    id: 387,
    mediaType: "tv",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt0206512",
    title: "SpongeBob SquarePants",
    logo: "https://image.tmdb.org/t/p/w500/imM7dqtVl070IIKyOqzOHmHFXqq.png",
    overview: "Deep down in Bikini Bottom lives a square yellow sponge named SpongeBob SquarePants, cooking Krabby Patties and going on wild adventures with Patrick.",
    poster: "https://image.tmdb.org/t/p/w500/5h0EU2lqBb03dp5vtRuUHJwqzem.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/f3f5OzzYd8m3zN47DAjKs0sbx00.jpg",
    posterTheme: "anime",
    score: "7.7",
    voteCount: 3e3,
    year: "1999",
    releaseDate: "1999-05-01",
    runtime: 22,
    seasons: 18,
    episodes: 661,
    genreIds: [16, 35, 10751, 10762],
    genres: ["Animation", "Comedy", "Family", "Kids"],
    language: "en",
    country: "US",
    popularity: 920,
    contentRating: "TV-Y7",
    directors: [],
    cast: [
      {
        id: 78798,
        name: "Tom Kenny",
        character: "SpongeBob (voice)",
        profile: "https://image.tmdb.org/t/p/w185/kftXtExrcoTTjyeYmSXJ0Ogr3R7.jpg"
      }
    ]
  },
  {
    id: 60572,
    mediaType: "tv",
    category: "kids",
    isKids: true,
    maturityRating: "U",
    imdbId: "tt0168366",
    title: "Pok\xE9mon",
    logo: "https://image.tmdb.org/t/p/w500/xvERvRImZQOj83WPj1y3nxPxMDv.png",
    overview: "Join Ash accompanied by his partner Pikachu as he travels through many regions, meets new friends, and faces challenges to become a Pok\xE9mon Master.",
    poster: "https://image.tmdb.org/t/p/w500/lP4zwr0F7hWTbAFltfoFTc2AxRG.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/yYpQV25I7XB6S0POJOScPjxYWV5.jpg",
    posterTheme: "anime",
    score: "8.0",
    voteCount: 2100,
    year: "1997",
    releaseDate: "1997-04-01",
    runtime: 24,
    seasons: 25,
    episodes: 1235,
    genreIds: [16, 10759, 10765, 10762],
    genres: ["Animation", "Action & Adventure", "Kids"],
    language: "ja",
    country: "JP",
    popularity: 915,
    contentRating: "TV-Y7",
    directors: [],
    cast: []
  },
  {
    id: 65334,
    mediaType: "tv",
    category: "kids",
    isKids: true,
    maturityRating: "U/A 7+",
    imdbId: "tt2580046",
    title: "Miraculous: Tales of Ladybug & Cat Noir",
    logo: "https://image.tmdb.org/t/p/w500/drjzvXJirGntkYGRefs2pOapFCM.png",
    overview: "Marinette and Adrien, two Parisian teenagers, transform into superheroes Ladybug and Cat Noir to protect Paris from villains.",
    poster: "https://image.tmdb.org/t/p/w500/acrtAy8gmxcsEvrDP09MpMSCeDZ.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/lH22EnM0ofC7GsVGU8dAA2RXV1c.jpg",
    posterTheme: "anime",
    score: "8.1",
    voteCount: 4400,
    year: "2015",
    releaseDate: "2015-10-19",
    runtime: 22,
    seasons: 7,
    episodes: 181,
    genreIds: [10759, 16, 10762],
    genres: ["Action & Adventure", "Animation", "Kids"],
    language: "fr",
    country: "FR",
    popularity: 900,
    contentRating: "TV-Y7",
    directors: [],
    cast: []
  },
  {
    id: 40075,
    mediaType: "tv",
    category: "kids",
    isKids: true,
    maturityRating: "U/A 7+",
    imdbId: "tt1865718",
    title: "Gravity Falls",
    logo: "https://image.tmdb.org/t/p/w500/WuxO4bgZiarsf7v54Yz7AOptXH.png",
    overview: "Twin brother and sister Dipper and Mabel Pines spend the summer helping their great uncle Stan run a tourist trap in mysterious Gravity Falls.",
    poster: "https://image.tmdb.org/t/p/w500/qwi3p6PzKfQZ4YXBzv3CP5pO2dE.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/l0XvAI856XdyDYEfr1njztjH7u0.jpg",
    posterTheme: "anime",
    score: "8.6",
    voteCount: 2900,
    year: "2012",
    releaseDate: "2012-06-15",
    runtime: 23,
    seasons: 2,
    episodes: 40,
    genreIds: [16, 10759, 35, 10751, 10762],
    genres: ["Animation", "Comedy", "Family", "Kids"],
    language: "en",
    country: "US",
    popularity: 890,
    contentRating: "TV-Y7",
    directors: [],
    cast: []
  },
  {
    id: 15260,
    mediaType: "tv",
    category: "kids",
    isKids: true,
    maturityRating: "U/A 7+",
    imdbId: "tt1305826",
    title: "Adventure Time",
    logo: "https://image.tmdb.org/t/p/w500/rIi0lY2UftYuKDJ4OlIefDdijve.png",
    overview: "Young Finn and his shape-shifting dog buddy Jake go on wild surreal adventures across the magical Land of Ooo.",
    poster: "https://image.tmdb.org/t/p/w500/qk3eQ8jW4opJ48gFWYUXWaMT4l.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/d8rse1RgMzXwmZvBpDvcG1VUO2Y.jpg",
    posterTheme: "anime",
    score: "8.5",
    voteCount: 2800,
    year: "2010",
    releaseDate: "2010-04-05",
    runtime: 11,
    seasons: 10,
    episodes: 279,
    genreIds: [16, 35, 10765, 10762],
    genres: ["Animation", "Comedy", "Kids"],
    language: "en",
    country: "US",
    popularity: 880,
    contentRating: "TV-PG",
    directors: [],
    cast: []
  },
  {
    id: 4686,
    mediaType: "tv",
    category: "kids",
    isKids: true,
    maturityRating: "U/A 7+",
    imdbId: "tt0760437",
    title: "Ben 10",
    logo: "https://image.tmdb.org/t/p/w500/rxbiE1hQO87uoR3IS9viS2KivDL.svg",
    overview: "When 10-year-old Ben Tennyson discovers a mysterious watch, he gains the power to transform into ten different alien heroes.",
    poster: "https://image.tmdb.org/t/p/w500/eogRp6oAPK0SEvQmCrQ78LTlSdp.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/v5hLUEpbn3G3oLXLdF7lFikDivb.jpg",
    posterTheme: "anime",
    score: "8.1",
    voteCount: 1650,
    year: "2005",
    releaseDate: "2005-12-27",
    runtime: 22,
    seasons: 4,
    episodes: 52,
    genreIds: [16, 10765, 10759, 35, 10762],
    genres: ["Animation", "Action & Adventure", "Comedy", "Kids"],
    language: "en",
    country: "US",
    popularity: 875,
    contentRating: "TV-Y7",
    directors: [],
    cast: []
  }
];
var BASE_SEEDS_MAP = /* @__PURE__ */ new Map();
for (const seed of VAULT_SEEDS) {
  BASE_SEEDS_MAP.set(`${seed.mediaType}:${seed.id}`, seed);
}
for (const extra of EXTRA_PLATFORM_SEEDS) {
  const k = `${extra.mediaType}:${extra.id}`;
  if (!BASE_SEEDS_MAP.has(k)) {
    BASE_SEEDS_MAP.set(k, extra);
  }
}
var ALL_COMBINED_SEEDS = Array.from(BASE_SEEDS_MAP.values());
function stripToSummary(seed) {
  const {
    imdbId: _i,
    contentRating: _c,
    youtubeTrailerKey: _y,
    directors: _d,
    cast: _ca,
    collection: _co,
    ...summary
  } = seed;
  return summary;
}
function buildDefaultSeasons(seed) {
  if (seed.mediaType !== "tv") return [];
  const totalSeasons = seed.seasons || 1;
  const totalEps = seed.episodes || 10;
  const perSeason = Math.max(4, Math.ceil(totalEps / totalSeasons));
  const result = [];
  for (let s = 1; s <= totalSeasons; s++) {
    const count = s === totalSeasons ? Math.max(1, totalEps - perSeason * (totalSeasons - 1)) : perSeason;
    const episodes = [];
    for (let e = 1; e <= Math.min(count, 24); e++) {
      episodes.push({
        id: seed.id * 1e3 + s * 100 + e,
        seasonNumber: s,
        episodeNumber: e,
        title: `Episode ${e}: ${seed.title} Chapter ${s}.${e}`,
        overview: `${seed.title} \u2014 Season ${s}, Episode ${e}. Streamed in high-definition inside Dexterx Cenima.`,
        still: seed.backdrop,
        airDate: seed.releaseDate,
        runtime: seed.runtime || 45
      });
    }
    result.push({
      seasonNumber: s,
      title: `Season ${s}`,
      overview: `Season ${s} of ${seed.title}.`,
      episodeCount: episodes.length,
      episodes
    });
  }
  return result;
}
function getAllVaultItems() {
  return ALL_COMBINED_SEEDS.map(stripToSummary);
}
var NETFLIX_EXCLUSIVE_IDS = /* @__PURE__ */ new Set([
  66732,
  // Stranger Things
  94605,
  // Arcane
  79352,
  // Sacred Games
  89113,
  // Kota Factory
  93405,
  // Squid Game
  71446,
  // Money Heist
  119051,
  // Wednesday
  70523,
  // Dark
  545609,
  // Extraction
  512195,
  // Red Notice
  661374,
  // Glass Onion
  725201,
  // The Gray Man
  1396
  // Breaking Bad (Netflix US/IN classic)
]);
var PRIME_EXCLUSIVE_IDS = /* @__PURE__ */ new Set([
  84105,
  // Mirzapur
  93352,
  // The Family Man
  101352,
  // Panchayat
  132117,
  // Farzi
  103051,
  // Paatal Lok
  124411,
  // Aspirants
  76479,
  // The Boys
  106379,
  // Fallout
  108978,
  // Reacher
  95557,
  // Invincible
  84773,
  // LOTR: Rings of Power
  73375,
  // Jack Ryan
  588228,
  // The Tomorrow War
  937278
  // A Man Called Otto
]);
var CRUNCHYROLL_ANIME_IDS = /* @__PURE__ */ new Set([
  127532,
  // Solo Leveling
  1429,
  // Attack on Titan
  85937,
  // Demon Slayer
  95479,
  // Jujutsu Kaisen
  37854,
  // One Piece
  114410,
  // Chainsaw Man
  31910,
  // Naruto Shippuden
  120089,
  // Spy x Family
  13916,
  // Death Note
  31911,
  // Fullmetal Alchemist: Brotherhood
  88803,
  // Vinland Saga
  209867,
  // Frieren: Beyond Journey's End
  207468,
  // Kaiju No. 8
  65930,
  // My Hero Academia
  46298,
  // Hunter x Hunter
  372058,
  // Your Name.
  129,
  // Spirited Away
  810693,
  // Jujutsu Kaisen 0
  635302,
  // Demon Slayer: Mugen Train
  916224,
  // Suzume
  60572,
  // Pokemon
  60574
  // JoJo
]);
function isAnimeMedia(item) {
  if (!item) return false;
  if (CRUNCHYROLL_ANIME_IDS.has(item.id)) return true;
  if (item.category === "anime") return true;
  if (item.isKids && item.language !== "ja") return false;
  const hasAnim = (item.genreIds || []).includes(16) || (item.genres || []).some((g) => g.toLowerCase().includes("animation"));
  return Boolean(hasAnim && (item.language === "ja" || item.country === "JP"));
}
var BLOCKED_KIDS_IDS = /* @__PURE__ */ new Set([
  1396,
  94605,
  127532,
  1429,
  95479,
  105248,
  87108,
  100088,
  66732,
  95396,
  126308,
  84105,
  79352,
  93352,
  111188,
  132117,
  103051,
  100911,
  872906,
  864692,
  781732,
  538858,
  155,
  872585,
  496243,
  414906,
  603692,
  530385,
  807,
  550,
  76341,
  278,
  238,
  93405,
  71446,
  119051,
  70523,
  545609,
  512195,
  661374,
  725201,
  76479,
  106379,
  108978,
  95557,
  84773,
  73375,
  588228
]);
var KNOWN_KIDS_IDS = /* @__PURE__ */ new Set([
  1022789,
  324857,
  1011985,
  862,
  12,
  8587,
  354912,
  109445,
  519182,
  277834,
  502356,
  315162,
  569094,
  246,
  387,
  60572,
  65334,
  40075,
  15260,
  82728,
  4686,
  150540,
  14160,
  9806,
  260513,
  10681,
  8587,
  10193,
  301528,
  49444,
  140300,
  38055,
  10191,
  82690,
  269149,
  508442,
  420818
]);
var UNSAFE_KIDS_GENRE_IDS = /* @__PURE__ */ new Set([27, 80, 53, 10752]);
function isKidsSafeMedia(item) {
  if (!item) return false;
  if (item.isKids) return true;
  if (BLOCKED_KIDS_IDS.has(item.id)) return false;
  if (KNOWN_KIDS_IDS.has(item.id)) return true;
  const rating = String(item.maturityRating || "").toUpperCase();
  if (rating.includes("TV-MA") || rating === "R" || rating === "A" || rating.includes("18+")) {
    return false;
  }
  const lowerGenres = (item.genres || []).map((g) => g.toLowerCase());
  if (lowerGenres.some((g) => g.includes("horror") || g.includes("crime") || g.includes("thriller") || g.includes("war"))) {
    return false;
  }
  if ((item.genreIds || []).some((gid) => UNSAFE_KIDS_GENRE_IDS.has(gid))) {
    return false;
  }
  const hasKidsGenre = (item.genreIds || []).some((gid) => gid === 16 || gid === 10751 || gid === 10762) || lowerGenres.some((g) => g.includes("animation") || g.includes("family") || g.includes("kids"));
  return hasKidsGenre;
}
function isAllowedOnPlatform(item, platform = "netflix", kidsOnly = false) {
  if (!item) return false;
  if (kidsOnly && platform === "netflix") {
    return isKidsSafeMedia(item);
  }
  if (platform === "crunchyroll") {
    return isAnimeMedia(item);
  }
  if (platform === "netflix") {
    if (PRIME_EXCLUSIVE_IDS.has(item.id) || item.exclusiveOn === "prime") return false;
    return true;
  }
  if (platform === "prime") {
    if (NETFLIX_EXCLUSIVE_IDS.has(item.id) || item.exclusiveOn === "netflix") return false;
    return true;
  }
  return true;
}
function getHeroVaultItems(kidsOnly = false, platform = "netflix") {
  if (platform === "crunchyroll") {
    return [127532, 1429, 85937, 95479, 209867, 114410].map((id) => ALL_COMBINED_SEEDS.find((s) => s.id === id)).filter((s) => Boolean(s)).map(stripToSummary);
  }
  if (platform === "prime") {
    return [1003596, 76479, 106379, 84105, 93352, 108978, 693134].map((id) => ALL_COMBINED_SEEDS.find((s) => s.id === id)).filter((s) => Boolean(s)).map(stripToSummary);
  }
  if (kidsOnly) {
    return ALL_COMBINED_SEEDS.filter((item) => item.isKids).slice(0, 6).map(stripToSummary);
  }
  return [1003596, 66732, 93405, 872906, 693134, 94605, 157336].map((id) => ALL_COMBINED_SEEDS.find((s) => s.id === id)).filter((s) => Boolean(s)).map(stripToSummary);
}
function getVaultDetail(id, mediaType) {
  const found = ALL_COMBINED_SEEDS.find((item) => item.id === id && (!mediaType || item.mediaType === mediaType)) || ALL_COMBINED_SEEDS.find((item) => item.id === id);
  if (!found) return null;
  const { collection: col, youtubeTrailerKey, ...rest } = found;
  const recommendations = ALL_COMBINED_SEEDS.filter(
    (other) => other.id !== found.id && (found.isKids ? Boolean(other.isKids) : true) && (other.mediaType === found.mediaType || other.genreIds.some((g) => found.genreIds.includes(g)))
  ).slice(0, 12).map(stripToSummary);
  return {
    ...rest,
    recommendations,
    seasonsDetail: buildDefaultSeasons(found),
    trailerEmbedUrl: youtubeTrailerKey ? `https://www.youtube.com/embed/${youtubeTrailerKey}?autoplay=1&rel=0` : void 0,
    collection: col ? {
      id: col.id,
      name: col.name,
      parts: ALL_COMBINED_SEEDS.filter((p) => col.partIds.includes(p.id)).map(stripToSummary)
    } : void 0
  };
}
function queryVaultDiscover(params) {
  const media = params.get("media");
  const categoryType = params.get("type");
  const platformParam = params.get("platform") || "netflix";
  const curatedSlug = params.get("curatedSlug") || "";
  const kidsOnly = params.get("kids") === "1" || categoryType === "kids";
  const withGenres = (params.get("with_genres") || params.get("genres") || "").split(/[,|]/).map((s) => Number(s.trim())).filter((n) => n > 0);
  const withoutGenres = (params.get("without_genres") || "").split(/[,|]/).map((s) => Number(s.trim())).filter((n) => n > 0);
  const yearMin = Number(params.get("yearMin") || (params.get("release_from") || "").slice(0, 4) || 0);
  const yearMax = Number(params.get("yearMax") || (params.get("release_to") || "").slice(0, 4) || 9999);
  const ratingMin = Number(params.get("ratingMin") || params.get("vote_average_gte") || 0);
  const ratingMax = Number(params.get("ratingMax") || 10);
  const minVotes = Number(params.get("minVoteCount") || params.get("vote_count_gte") || 0);
  const runtimeMin = Number(params.get("runtimeMin") || params.get("runtime_gte") || 0);
  const runtimeMax = Number(params.get("runtimeMax") || 999);
  const language = (params.get("language") || "").trim().toLowerCase();
  const country = (params.get("country") || params.get("with_origin_country") || "").trim().toUpperCase();
  const withPeople = Number(params.get("with_people") || 0);
  const withCompanies = Number(params.get("with_companies") || 0);
  const withType = params.get("with_type");
  const sortBy = params.get("sort_by") || "popularity.desc";
  const page = Math.max(1, Number(params.get("page") || 1));
  let items = ALL_COMBINED_SEEDS.filter((item) => {
    if (!isAllowedOnPlatform(item, platformParam, kidsOnly)) return false;
    if (curatedSlug === "netflix-exclusives") {
      return item.id === 1003596 || NETFLIX_EXCLUSIVE_IDS.has(item.id) || item.exclusiveOn === "netflix";
    }
    if (curatedSlug === "prime-originals" || curatedSlug === "prime-top-series") {
      return item.id === 1003596 || (PRIME_EXCLUSIVE_IDS.has(item.id) || item.exclusiveOn === "prime") && (curatedSlug !== "prime-top-series" || item.mediaType === "tv");
    }
    if (curatedSlug === "prime-hindi-thrillers") {
      return item.language === "hi" && item.mediaType === "tv" && !NETFLIX_EXCLUSIVE_IDS.has(item.id);
    }
    if (kidsOnly) {
      if (!isKidsSafeMedia(item)) return false;
      if ((media === "movie" || media === "tv") && item.mediaType !== media) return false;
    } else if (platformParam === "crunchyroll") {
      if (!isAnimeMedia(item)) return false;
      if ((media === "movie" || media === "tv") && categoryType !== "all" && item.mediaType !== media) return false;
    } else if (categoryType === "all") {
    } else if (categoryType === "anime") {
      if (item.category !== "anime" && !item.genreIds.includes(16)) return false;
    } else if (categoryType === "hindi") {
      if (item.language !== "hi" && item.country !== "IN") return false;
      if (media === "tv" && item.mediaType !== "tv") return false;
    } else if (categoryType === "show") {
      if (item.mediaType !== "tv") return false;
    } else if (media === "movie" || media === "tv") {
      if (item.mediaType !== media) return false;
    }
    if (withGenres.length > 0 && !withGenres.some((g) => item.genreIds.includes(g))) {
      return false;
    }
    if (withoutGenres.length > 0 && withoutGenres.some((g) => item.genreIds.includes(g))) {
      return false;
    }
    const yr = Number(item.year);
    if (yr && (yr < yearMin || yr > yearMax)) return false;
    const sc = Number(item.score);
    if (sc && (sc < ratingMin || sc > ratingMax)) return false;
    if (item.voteCount < minVotes) return false;
    if (item.runtime && (item.runtime < runtimeMin || item.runtime > runtimeMax)) return false;
    if (language && language !== "all" && item.language !== language) return false;
    if (country && country !== "ALL" && item.country !== country) return false;
    if (withPeople > 0 && !(item.directorIds || []).includes(withPeople) && !item.cast.some((c) => c.id === withPeople)) {
      return false;
    }
    if (withCompanies > 0 && !(item.companyIds || []).includes(withCompanies)) {
      return false;
    }
    if (withType === "2" && !item.isLimitedSeries) {
      return false;
    }
    return true;
  });
  if (items.length === 0 && !params.get("genres") && !params.get("yearMin") && !params.get("ratingMin")) {
    items = ALL_COMBINED_SEEDS.filter((item) => isAllowedOnPlatform(item, platformParam, kidsOnly));
  }
  items = [...items].sort((a, b) => {
    if (sortBy === "vote_average.desc") return Number(b.score) - Number(a.score);
    if (sortBy === "primary_release_date.desc" || sortBy === "first_air_date.desc" || sortBy === "date") {
      return b.releaseDate.localeCompare(a.releaseDate);
    }
    if (sortBy === "revenue.desc") return (b.revenue || 0) - (a.revenue || 0);
    return b.popularity - a.popularity;
  });
  const pageSize = 24;
  const start = (page - 1) * pageSize;
  const sliced = items.slice(start, start + pageSize).map(stripToSummary);
  return {
    list: sliced,
    page,
    total_pages: Math.max(1, Math.ceil(items.length / pageSize)),
    total_results: items.length
  };
}
function searchVaultCatalog(query, kidsOnly = false, platform = "netflix") {
  const q = query.trim().toLowerCase();
  if (!q) return { results: [], people: [] };
  const pool = ALL_COMBINED_SEEDS.filter((item) => isAllowedOnPlatform(item, platform, kidsOnly));
  const results = pool.filter(
    (item) => item.title.toLowerCase().includes(q) || item.overview.toLowerCase().includes(q) || item.genres.some((g) => g.toLowerCase().includes(q)) || item.directors.some((d) => d.name.toLowerCase().includes(q)) || item.cast.some((c) => c.name.toLowerCase().includes(q)) || item.year.includes(q)
  ).sort((a, b) => {
    const aExact = a.title.toLowerCase().startsWith(q) ? 1 : 0;
    const bExact = b.title.toLowerCase().startsWith(q) ? 1 : 0;
    if (aExact !== bExact) return bExact - aExact;
    return b.popularity - a.popularity;
  }).map(stripToSummary);
  const peopleMap = /* @__PURE__ */ new Map();
  if (!kidsOnly) {
    for (const seed of pool) {
      for (const dir of seed.directors) {
        if (dir.name.toLowerCase().includes(q) && !peopleMap.has(dir.id)) {
          peopleMap.set(dir.id, {
            id: dir.id,
            name: dir.name,
            profile: dir.profile || "",
            popularity: 95,
            department: "Directing",
            knownFor: pool.filter((s) => s.directors.some((d) => d.id === dir.id)).map((s) => s.title)
          });
        }
      }
      for (const actor of seed.cast) {
        if (actor.name.toLowerCase().includes(q) && !peopleMap.has(actor.id)) {
          peopleMap.set(actor.id, {
            id: actor.id,
            name: actor.name,
            profile: actor.profile || "",
            popularity: 88,
            department: "Acting",
            knownFor: pool.filter((s) => s.cast.some((c) => c.id === actor.id)).map((s) => s.title)
          });
        }
      }
    }
  }
  return { results, people: Array.from(peopleMap.values()) };
}
function getVaultPerson(id) {
  const credits = [];
  let name = "";
  let department = "Acting";
  let profile = "";
  for (const seed of ALL_COMBINED_SEEDS) {
    const asDir = seed.directors.find((d) => d.id === id);
    const asCast = seed.cast.find((c) => c.id === id);
    if (asDir || asCast) {
      if (!name) {
        name = asDir ? asDir.name : asCast.name;
        department = asDir ? "Directing" : "Acting";
        profile = (asDir ? asDir.profile : asCast?.profile) || "";
      }
      credits.push(stripToSummary(seed));
    }
  }
  if (!name) return null;
  return {
    id,
    name,
    profile,
    popularity: 92,
    department,
    knownFor: credits.map((c) => c.title),
    biography: `${name} is a celebrated ${department === "Directing" ? "filmmaker and director" : "screen actor"} featured across ${credits.length} acclaimed title${credits.length === 1 ? "" : "s"} in the Dexterx Cenima vault.`,
    credits
  };
}

// src/shared/sportsCatalog.ts
var SPORTS_IMAGES = {
  heroStadium: "/src/assets/images/sports_hero_stadium_1795880541829.jpg",
  footballMatch: "/src/assets/images/sports_football_match_1795880542585.jpg",
  cricketMatch: "/src/assets/images/sports_cricket_match_1795880543281.jpg",
  footballTrophy: "/src/assets/images/sports_football_trophy_1795880543629.jpg",
  cricketClassic: "/src/assets/images/sports_cricket_classic_1795880543947.jpg"
};
var CRICKET_ENGLISH_STREAMS = [
  {
    id: "willow-cricket-en",
    label: "Willow Cricket HD (English)",
    language: "English",
    quality: "1080p",
    url: "https://d36r8jifhgsk5j.cloudfront.net/Willow_TV.m3u8",
    kind: "hls"
  },
  {
    id: "cricket-gold-en",
    label: "Cricket Gold HD (English)",
    language: "English",
    quality: "1080p",
    url: "https://streams2.sofast.tv/ptnr-yupptv/title-cricketgold/v1/master/611d79b11b77e2f571934fd80ca1413453772ac7/b2048bb8-1686-4432-aa50-647245383e0c/manifest.m3u8",
    kind: "hls"
  }
];
var CRICKET_HINDI_STREAMS = [
  {
    id: "star-khel-hi",
    label: "Star Sports Khel (Hindi)",
    language: "Hindi",
    quality: "1080p",
    url: "http://103.175.73.12:8080/live/151/151_0.m3u8",
    kind: "hls"
  },
  {
    id: "sony-ten3-hi",
    label: "Sony Sports Ten 3 (Hindi)",
    language: "Hindi",
    quality: "1080p",
    url: "https://r2.amml.in/sony-ten-3-hd/live.m3u8",
    kind: "hls"
  }
];
var FOOTBALL_ENGLISH_STREAMS = [
  {
    id: "bein-xtra-en",
    label: "beIN Sports XTRA (English)",
    language: "English",
    quality: "1080p",
    url: "https://bein-xtra-bein.amagi.tv/playlist.m3u8",
    kind: "hls"
  },
  {
    id: "cbs-golazo-en",
    label: "CBS Golazo Network (English)",
    language: "English",
    quality: "720p",
    url: "https://dai.google.com/linear/hls/event/7f3Wv6f7QEKfQna22jHqLQ/master.m3u8",
    kind: "hls"
  },
  {
    id: "fifa-plus-en",
    label: "FIFA+ World Live (English)",
    language: "English",
    quality: "1080p",
    url: "https://95cedebd.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/Vml6aW9fRklGQVBsdXNFbmdsaXNoX0hMUw/playlist.m3u8",
    kind: "hls"
  }
];
var FOOTBALL_HINDI_STREAMS = [
  {
    id: "sony-ten3-fb-hi",
    label: "Sony Sports Ten 3 (Hindi)",
    language: "Hindi",
    quality: "1080p",
    url: "https://r2.amml.in/sony-ten-3-hd/live.m3u8",
    kind: "hls"
  },
  {
    id: "star-khel-fb-hi",
    label: "Star Sports Khel (Hindi)",
    language: "Hindi",
    quality: "1080p",
    url: "http://103.175.73.12:8080/live/151/151_0.m3u8",
    kind: "hls"
  }
];
var VERIFIED_LIVE_SPORTS_CHANNELS = [
  {
    id: "live-ch-cricket-dual",
    sport: "cricket",
    isLive: true,
    matchStatus: "live",
    statusDetail: "LIVE \xB7 English & Hindi",
    tournament: "Cricket Live Arena",
    title: "Cricket Live \xB7 English & Hindi",
    team1: "Willow HD (EN)",
    team2: "Star Khel (HI)",
    team1Color: "#F59E0B",
    team2Color: "#10B981",
    venue: "Live Cricket Broadcast",
    banner: SPORTS_IMAGES.cricketMatch,
    languages: ["English", "Hindi"],
    streams: [...CRICKET_ENGLISH_STREAMS, ...CRICKET_HINDI_STREAMS]
  },
  {
    id: "live-ch-football-dual",
    sport: "football",
    isLive: true,
    matchStatus: "live",
    statusDetail: "LIVE \xB7 English & Hindi",
    tournament: "Football Live Arena",
    title: "Football Live \xB7 English & Hindi",
    team1: "beIN XTRA (EN)",
    team2: "Sony Ten 3 (HI)",
    team1Color: "#10B981",
    team2Color: "#2563EB",
    venue: "Live Football Broadcast",
    banner: SPORTS_IMAGES.footballMatch,
    languages: ["English", "Hindi"],
    streams: [...FOOTBALL_ENGLISH_STREAMS, ...FOOTBALL_HINDI_STREAMS]
  },
  {
    id: "live-ch-star-khel-hindi",
    sport: "cricket",
    isLive: true,
    matchStatus: "live",
    statusDetail: "LIVE \xB7 Hindi Commentary",
    tournament: "Star Sports Khel Hindi",
    title: "Star Sports Khel Live (Hindi)",
    team1: "Star Khel",
    team2: "Hindi Live",
    team1Color: "#2563EB",
    team2Color: "#F59E0B",
    venue: "Hindi Cricket Feed",
    banner: SPORTS_IMAGES.cricketClassic,
    languages: ["Hindi"],
    streams: CRICKET_HINDI_STREAMS
  },
  {
    id: "live-ch-sony-ten3-hindi",
    sport: "football",
    isLive: true,
    matchStatus: "live",
    statusDetail: "LIVE \xB7 Hindi Commentary",
    tournament: "Sony Sports Ten 3 Hindi",
    title: "Sony Ten 3 HD Live (Hindi)",
    team1: "Sony Ten 3",
    team2: "Hindi Live",
    team1Color: "#7C3AED",
    team2Color: "#F59E0B",
    venue: "Hindi Football & Sports",
    banner: SPORTS_IMAGES.heroStadium,
    languages: ["Hindi"],
    streams: FOOTBALL_HINDI_STREAMS
  },
  {
    id: "live-ch-willow-english",
    sport: "cricket",
    isLive: true,
    matchStatus: "live",
    statusDetail: "LIVE \xB7 English Commentary",
    tournament: "Willow Cricket International",
    title: "Willow Cricket HD (English)",
    team1: "Willow HD",
    team2: "English Live",
    team1Color: "#10B981",
    team2Color: "#059669",
    venue: "English Cricket Network",
    banner: SPORTS_IMAGES.cricketMatch,
    languages: ["English"],
    streams: CRICKET_ENGLISH_STREAMS
  },
  {
    id: "live-ch-cbs-golazo-english",
    sport: "football",
    isLive: true,
    matchStatus: "live",
    statusDetail: "LIVE \xB7 English Commentary",
    tournament: "CBS Golazo & FIFA+ HD",
    title: "CBS Golazo Football (English)",
    team1: "Golazo HD",
    team2: "English Live",
    team1Color: "#0EA5E9",
    team2Color: "#1E3A8A",
    venue: "English Football Network",
    banner: SPORTS_IMAGES.footballTrophy,
    languages: ["English"],
    streams: FOOTBALL_ENGLISH_STREAMS
  }
];

// src/server/apiRouter.ts
var SPORTS_JSON_FEED_URL = "https://raw.githubusercontent.com/byte-capsule/FanCode-Hls-Fetcher/main/Fancode_hls_m3u8.Json";
var WORLD_CHANNELS_M3U_URL = "https://iptv-org.github.io/iptv/categories/sports.m3u";
var ESPN_SOCCER_HEADER_URL = "https://site.web.api.espn.com/apis/v2/scoreboard/header?sport=soccer";
var ESPN_CRICKET_HEADER_URL = "https://site.web.api.espn.com/apis/v2/scoreboard/header?sport=cricket";
function cleanSportText(input) {
  return String(input || "").replace(/fan\s*code/gi, "Dexterx Sports").replace(/\bfc[-\s]?web\b/gi, "").trim();
}
function classifySportKind(catRaw, tournament, title) {
  const hay = `${catRaw} ${tournament} ${title}`.toLowerCase();
  if (/\b(football|soccer|fifa|uefa|champions league|premier league|la liga|laliga|bundesliga|serie a|ligue 1|afc|isl|europa|copa|euro)\b/.test(
    hay
  ) || hay.includes("ft-flags")) {
    return "football";
  }
  if (/\b(cricket|t20|odi|test|ipl|bbl|psl|cpl|bpl|ranji|sheffield|shield|ashes|icc|bcci|super smash|hundred|blast|trophy|plunket|csa)\b/.test(
    hay
  ) || hay.includes("cr-flags")) {
    return "cricket";
  }
  return "other";
}
function isSafePublicHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase();
    if (!host || host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0" || host === "::1" || host.endsWith(".local") || host.endsWith(".internal") || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) || /^169\.254\./.test(host)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
function encodeSportsAssetUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const safe = isSafePublicHttpUrl(rawUrl.trim());
  if (!safe) return "";
  const token = Buffer.from(safe.href, "utf8").toString("base64url");
  return `/api/sports/asset?t=${encodeURIComponent(token)}`;
}
function normalizeAudioLangLabel(raw) {
  const s = raw.trim().toLowerCase();
  if (!s) return "";
  if (s === "en" || s === "eng" || s.includes("english")) return "English";
  if (s === "hi" || s === "hin" || s.includes("hindi")) return "Hindi";
  if (s === "es" || s === "spa" || s.includes("spanish") || s.includes("espanol") || s.includes("espa\xF1ol")) return "Spanish";
  if (s === "fr" || s === "fra" || s === "fre" || s.includes("french") || s.includes("fran")) return "French";
  if (s === "ar" || s === "ara" || s.includes("arabic")) return "Arabic";
  if (s === "tr" || s === "tur" || s.includes("turkish") || s.includes("t\xFCrk")) return "Turkish";
  if (s === "ta" || s === "tam" || s.includes("tamil")) return "Tamil";
  if (s === "te" || s === "tel" || s.includes("telugu")) return "Telugu";
  if (s === "pt" || s === "por" || s.includes("portug")) return "Portuguese";
  return "";
}
async function probeHlsManifest(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3200);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "*/*"
      }
    });
    if (!res.ok) return { ok: false, languages: [] };
    const text = await res.text();
    if (!text.includes("#EXTM3U")) return { ok: false, languages: [] };
    const detected = /* @__PURE__ */ new Set();
    for (const line of text.split(/\r?\n/)) {
      if (!line.includes("TYPE=AUDIO")) continue;
      const nameMatch = line.match(/NAME="([^"]+)"/i);
      const langMatch = line.match(/LANGUAGE="([^"]+)"/i);
      const parsed = normalizeAudioLangLabel(nameMatch?.[1] || "") || normalizeAudioLangLabel(langMatch?.[1] || "");
      if (parsed) detected.add(parsed);
    }
    return { ok: true, languages: Array.from(detected) };
  } catch {
    return { ok: false, languages: [] };
  } finally {
    clearTimeout(timer);
  }
}
async function probeHlsPlayable(url) {
  const res = await probeHlsManifest(url);
  return res.ok;
}
function teamTokensMatch(a, b) {
  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length >= 3 && !["fc", "sc", "club", "united", "city", "region"].includes(w));
  const ta = clean(a);
  const tb = clean(b);
  return ta.some((w) => tb.includes(w));
}
function parseHexTeamColor(raw) {
  if (typeof raw !== "string") return void 0;
  const cleaned = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(cleaned) && cleaned.toLowerCase() !== "ffffff" && cleaned.toLowerCase() !== "000000") {
    return `#${cleaned}`;
  }
  return void 0;
}
function buildDualLanguageStreams(sport, primaryStreams, liveCricketEn, liveCricketHi, liveFootballEn, liveFootballHi) {
  const enPool = sport === "cricket" ? liveCricketEn : liveFootballEn;
  const hiPool = sport === "cricket" ? liveCricketHi : liveFootballHi;
  const combined = [...primaryStreams, ...enPool.slice(0, 1), ...hiPool.slice(0, 1), ...enPool.slice(1), ...hiPool.slice(1)];
  const seenUrl = /* @__PURE__ */ new Set();
  const deduped = [];
  for (const s of combined) {
    if (!s.url || seenUrl.has(s.url)) continue;
    seenUrl.add(s.url);
    deduped.push(s);
  }
  return deduped;
}
function parseEspnHeaderEvents(payload, sport, upstreamLiveMatches, livePools) {
  const leagues = payload?.sports?.[0]?.leagues || [];
  const results = [];
  const seenIds = /* @__PURE__ */ new Set();
  for (const league of leagues) {
    const tournament = cleanSportText(league?.name || (sport === "football" ? "Football" : "Cricket"));
    const events = Array.isArray(league?.events) ? league.events : [];
    for (const ev of events) {
      const state = String(ev?.fullStatus?.type?.state || ev?.status || "").toLowerCase();
      if (state !== "in" && state !== "pre") continue;
      const evId = `${sport}-${ev.id}`;
      if (seenIds.has(evId)) continue;
      seenIds.add(evId);
      const comps = Array.isArray(ev?.competitors) ? ev.competitors : [];
      const home = comps[0] || {};
      const away = comps[1] || {};
      const team1 = cleanSportText(home.displayName || home.name || ev.shortName || "Home");
      const team2 = cleanSportText(away.displayName || away.name || "Away");
      const matchTitle = team1 && team2 && team2 !== "Away" ? `${team1} vs ${team2}` : cleanSportText(ev.name || tournament);
      const s1 = home.score ? String(home.score).trim() : "";
      const s2 = away.score ? String(away.score).trim() : "";
      const scoreline = state === "in" && (s1 || s2) ? `${home.abbreviation || team1} ${s1 || "0"} \xB7 ${away.abbreviation || team2} ${s2 || "0"}` : void 0;
      const rawDetail = ev?.fullStatus?.type?.shortDetail || ev?.summary || (state === "in" ? "LIVE" : "Upcoming");
      const matchingUpstream = upstreamLiveMatches.find(
        (u) => u.sport === sport && (teamTokensMatch(team1, u.team1) && teamTokensMatch(team2, u.team2) || teamTokensMatch(team1, u.team2) && teamTokensMatch(team2, u.team1))
      );
      const attachedStreams = buildDualLanguageStreams(
        sport,
        matchingUpstream ? matchingUpstream.streams : [],
        livePools.cricketEn,
        livePools.cricketHi,
        livePools.footballEn,
        livePools.footballHi
      );
      const langs = Array.from(
        new Set(
          attachedStreams.map((s) => s.language === "Hindi" ? "Hindi" : "English").filter(Boolean)
        )
      );
      const homeLogoRaw = home.logo || home.logos?.[0]?.href || home.logoDark;
      const awayLogoRaw = away.logo || away.logos?.[0]?.href || away.logoDark;
      results.push({
        id: evId,
        sport,
        isLive: state === "in",
        matchStatus: state === "in" ? "live" : "upcoming",
        kickoffTime: typeof ev.date === "string" ? ev.date : void 0,
        statusDetail: cleanSportText(rawDetail),
        tournament,
        title: matchTitle,
        team1,
        team2,
        team1Badge: encodeSportsAssetUrl(homeLogoRaw) || void 0,
        team2Badge: encodeSportsAssetUrl(awayLogoRaw) || void 0,
        team1Color: parseHexTeamColor(home.color) || parseHexTeamColor(home.alternateColor),
        team2Color: parseHexTeamColor(away.color) || parseHexTeamColor(away.alternateColor),
        team1Score: s1 || void 0,
        team2Score: s2 || void 0,
        banner: sport === "football" ? SPORTS_IMAGES.footballMatch : SPORTS_IMAGES.cricketMatch,
        scoreline,
        venue: cleanSportText(ev.location || "") || void 0,
        languages: langs.length > 0 ? langs : ["English", "Hindi"],
        streams: attachedStreams
      });
    }
  }
  results.sort((a, b) => {
    if (a.matchStatus !== b.matchStatus) return a.matchStatus === "live" ? -1 : 1;
    const aHasLogos = a.team1Badge && a.team2Badge ? 1 : 0;
    const bHasLogos = b.team1Badge && b.team2Badge ? 1 : 0;
    if (aHasLogos !== bHasLogos && a.matchStatus === "live") return bHasLogos - aHasLogos;
    return (a.kickoffTime || "").localeCompare(b.kickoffTime || "");
  });
  return results;
}
function inferCountryFromTvgId(tvgId, rawCountry) {
  if (rawCountry && /^[A-Za-z]{2}$/.test(rawCountry.trim())) {
    return rawCountry.trim().toUpperCase();
  }
  const m = tvgId.match(/\.([A-Za-z]{2})(?:@|$)/);
  if (m) return m[1].toUpperCase();
  return "INTL";
}
function countryToRegion(code) {
  const c = code.toUpperCase();
  if (["US", "CA", "MX"].includes(c)) return "North America";
  if (["UK", "GB", "ES", "FR", "DE", "IT", "PT", "NL", "BE", "TR", "IL", "GR", "PL", "SE", "NO", "RO", "RU", "HR", "AT", "CH"].includes(c)) {
    return "UK & Europe";
  }
  if (["IN", "PK", "AU", "NZ", "BD", "LK", "JP", "KR", "CN", "SG", "TH", "MY", "ID", "VN", "PH", "KH"].includes(c)) {
    return "Asia & Cricket";
  }
  if (["BR", "AR", "CO", "CL", "PE", "VE", "EC", "UY", "PY"].includes(c)) {
    return "Latin America";
  }
  if (["AE", "SA", "QA", "EG", "ZA", "MA", "KE", "NG"].includes(c)) {
    return "Middle East & Africa";
  }
  return "Global";
}
async function fetchWorldChannelsFeed() {
  const cacheKey = "worldchannels:iptv-v1";
  const cached = getCached(cacheKey);
  if (cached) return cached;
  const channels = [];
  const seenUrls = /* @__PURE__ */ new Set();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1e4);
    const res = await fetch(WORLD_CHANNELS_M3U_URL, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 IPTV Proxy" }
    });
    clearTimeout(timer);
    if (res.ok) {
      const content = await res.text();
      const lines = content.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line.startsWith("#EXTINF:")) continue;
        let urlLine = "";
        for (let j = i + 1; j < lines.length; j++) {
          const nextLine = lines[j].trim();
          if (nextLine && !nextLine.startsWith("#")) {
            urlLine = nextLine;
            break;
          }
        }
        if (!urlLine || !isSafePublicHttpUrl(urlLine) || seenUrls.has(urlLine)) continue;
        seenUrls.add(urlLine);
        const attr = (key) => {
          const match = line.match(new RegExp(`${key}="([^"]*)"`, "i"));
          return match ? match[1].trim() : "";
        };
        const tvgId = attr("tvg-id");
        const tvgName = attr("tvg-name");
        const rawLogo = attr("tvg-logo");
        const rawCountry = attr("tvg-country");
        const group = attr("group-title") || "World Sports";
        const commaIdx = line.lastIndexOf(",");
        const displayNameRaw = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : tvgName;
        const name = displayNameRaw || tvgName || `Channel ${channels.length + 1}`;
        const qMatch = name.match(/\((4K|1080p|720p|576p|480p|360p|SD|HD)\)/i);
        const quality = qMatch ? qMatch[1].toUpperCase() : "LIVE";
        const country = inferCountryFromTvgId(tvgId, rawCountry);
        const region = countryToRegion(country);
        channels.push({
          id: tvgId ? `${tvgId}-${channels.length}` : `wc-${channels.length}`,
          name,
          logo: encodeSportsAssetUrl(rawLogo),
          country,
          region,
          quality,
          group,
          url: urlLine
        });
      }
    }
  } catch {
  }
  const payload = {
    channels,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  if (channels.length > 0) {
    setCached(cacheKey, payload, 5 * 60 * 1e3);
  }
  return payload;
}
async function fetchLiveSportsFeed() {
  const cacheKey = "sports:live-upcoming-v6";
  const cached = getCached(cacheKey);
  if (cached) return cached;
  const probePool = async (pool) => {
    const checked = await Promise.all(
      pool.map(async (s) => await probeHlsPlayable(s.url) ? s : null)
    );
    const live = checked.filter((s) => Boolean(s));
    return live.length > 0 ? live : pool;
  };
  const [
    liveCricketEn,
    liveCricketHi,
    liveFootballEn,
    liveFootballHi,
    jsonPayload,
    soccerHeader,
    cricketHeader
  ] = await Promise.all([
    probePool(CRICKET_ENGLISH_STREAMS),
    probePool(CRICKET_HINDI_STREAMS),
    probePool(FOOTBALL_ENGLISH_STREAMS),
    probePool(FOOTBALL_HINDI_STREAMS),
    fetchJsonWithTimeout(SPORTS_JSON_FEED_URL, {}, 7e3),
    fetchJsonWithTimeout(ESPN_SOCCER_HEADER_URL, {}, 7500),
    fetchJsonWithTimeout(ESPN_CRICKET_HEADER_URL, {}, 7500)
  ]);
  const inferEnOrHi = (raw) => {
    const low = raw.toLowerCase();
    return low.includes("hindi") || low.includes("hin") ? "Hindi" : "English";
  };
  const upstreamLiveStreams = [];
  if (jsonPayload && Array.isArray(jsonPayload.matches)) {
    const candidates = jsonPayload.matches.slice(0, 8);
    const probed = await Promise.all(
      candidates.map(async (m, idx) => {
        const streamUrl = String(m.adfree_url || m.stream_link || m.dai_url || "").trim();
        if (!streamUrl) return null;
        const manifest = await probeHlsManifest(streamUrl);
        if (!manifest.ok) return null;
        const tournament = cleanSportText(m.event_name || "Live Tournament");
        const title = cleanSportText(m.match_name || `${m.team_1 || "Team A"} vs ${m.team_2 || "Team B"}`);
        const sportRaw = classifySportKind(
          String(m.event_catagory || m.event_category || ""),
          tournament,
          title
        );
        const sport = sportRaw === "cricket" ? "cricket" : "football";
        const explicitLang = inferEnOrHi(
          `${m.language || ""} ${m.audio_language || ""} ${title} ${tournament}`
        );
        const primaryStream = {
          id: `primary-${explicitLang.toLowerCase()}-${idx}`,
          label: `Live HD (${explicitLang})`,
          language: explicitLang,
          quality: "1080p",
          url: streamUrl,
          kind: "hls"
        };
        const streams = buildDualLanguageStreams(
          sport,
          [primaryStream],
          liveCricketEn,
          liveCricketHi,
          liveFootballEn,
          liveFootballHi
        );
        const langs = Array.from(new Set(streams.map((s) => s.language)));
        return {
          id: `live-up-${m.match_id || idx}`,
          sport,
          isLive: true,
          matchStatus: "live",
          statusDetail: `LIVE \xB7 ${langs.join(" & ")}`,
          tournament,
          title,
          team1: cleanSportText(m.team_1 || title.split(/\s+vs\s+/i)[0] || "Home"),
          team2: cleanSportText(m.team_2 || title.split(/\s+vs\s+/i)[1] || "Away"),
          team1Badge: encodeSportsAssetUrl(m.team_1_flag) || void 0,
          team2Badge: encodeSportsAssetUrl(m.team_2_flag) || void 0,
          banner: encodeSportsAssetUrl(m.banner || m.src) || (sport === "football" ? SPORTS_IMAGES.footballMatch : SPORTS_IMAGES.cricketMatch),
          languages: langs,
          streams
        };
      })
    );
    for (const item of probed) {
      if (item) upstreamLiveStreams.push(item);
    }
  }
  const activeChannels = VERIFIED_LIVE_SPORTS_CHANNELS.map((ch) => {
    const sport = ch.sport === "cricket" ? "cricket" : "football";
    const hasEn = ch.languages?.includes("English");
    const hasHi = ch.languages?.includes("Hindi");
    let streams = [];
    if (hasEn && hasHi) {
      streams = buildDualLanguageStreams(
        sport,
        [],
        liveCricketEn,
        liveCricketHi,
        liveFootballEn,
        liveFootballHi
      );
    } else if (hasHi) {
      streams = sport === "cricket" ? liveCricketHi : liveFootballHi;
    } else {
      streams = sport === "cricket" ? liveCricketEn : liveFootballEn;
    }
    return {
      ...ch,
      languages: Array.from(new Set(streams.map((s) => s.language))),
      streams
    };
  });
  const allLiveChannels = [...upstreamLiveStreams, ...activeChannels];
  const livePools = {
    cricketEn: liveCricketEn,
    cricketHi: liveCricketHi,
    footballEn: liveFootballEn,
    footballHi: liveFootballHi
  };
  const footballFixtures = parseEspnHeaderEvents(
    soccerHeader,
    "football",
    upstreamLiveStreams,
    livePools
  );
  const cricketFixtures = parseEspnHeaderEvents(
    cricketHeader,
    "cricket",
    upstreamLiveStreams,
    livePools
  );
  const football = [
    ...allLiveChannels.filter((c) => c.sport === "football"),
    ...footballFixtures
  ];
  const cricket = [
    ...allLiveChannels.filter((c) => c.sport === "cricket"),
    ...cricketFixtures
  ];
  const payload = {
    football,
    cricket,
    channels: allLiveChannels,
    languages: ["English", "Hindi"],
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  setCached(cacheKey, payload, 90 * 1e3);
  return payload;
}
var TMDB_BASE = "https://api.themoviedb.org/3";
var TMDB_IMG_W500 = "https://image.tmdb.org/t/p/w500";
var TMDB_IMG_ORIGINAL = "https://image.tmdb.org/t/p/original";
var BINGR_API = "https://api.bingr.one/api";
var BINGR_HEADERS = {
  Accept: "application/json",
  "Accept-Language": "en-US,en;q=0.9",
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Origin: "https://bingr.one",
  Referer: "https://bingr.one/"
};
var memoryCache = /* @__PURE__ */ new Map();
function getCached(key) {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value;
}
function setCached(key, value, ttlMs = 15 * 60 * 1e3) {
  if (memoryCache.size > 500) {
    const firstKey = memoryCache.keys().next().value;
    if (firstKey) memoryCache.delete(firstKey);
  }
  memoryCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}
var peopleDirectory = /* @__PURE__ */ new Map([
  [525, { id: 525, name: "Christopher Nolan", department: "Directing" }],
  [137427, { id: 137427, name: "Denis Villeneuve", department: "Directing" }],
  [7467, { id: 7467, name: "David Fincher", department: "Directing" }],
  [488, { id: 488, name: "Steven Spielberg", department: "Directing" }],
  [1032, { id: 1032, name: "Martin Scorsese", department: "Directing" }],
  [138, { id: 138, name: "Quentin Tarantino", department: "Directing" }],
  [147021, { id: 147021, name: "S. S. Rajamouli", department: "Directing" }],
  [85675, { id: 85675, name: "Rajkumar Hirani", department: "Directing" }],
  [35742, { id: 35742, name: "Shah Rukh Khan", department: "Acting" }],
  [42802, { id: 42802, name: "Salman Khan", department: "Acting" }],
  [52763, { id: 52763, name: "Aamir Khan", department: "Acting" }],
  [78749, { id: 78749, name: "Hrithik Roshan", department: "Acting" }],
  [85034, { id: 85034, name: "Ranbir Kapoor", department: "Acting" }],
  [237045, { id: 237045, name: "Prabhas", department: "Acting" }],
  [108215, { id: 108215, name: "Allu Arjun", department: "Acting" }],
  [1179460, { id: 1179460, name: "Pankaj Tripathi", department: "Acting" }],
  [35782, { id: 35782, name: "Manoj Bajpayee", department: "Acting" }],
  [35780, { id: 35780, name: "Amitabh Bachchan", department: "Acting" }],
  [1293681, { id: 1293681, name: "Yash", department: "Acting" }],
  [1208682, { id: 1208682, name: "Vikrant Massey", department: "Acting" }],
  [53975, { id: 53975, name: "Deepika Padukone", department: "Acting" }],
  [1108120, { id: 1108120, name: "Alia Bhatt", department: "Acting" }],
  [6384, { id: 6384, name: "Keanu Reeves", department: "Acting" }],
  [6193, { id: 6193, name: "Leonardo DiCaprio", department: "Acting" }],
  [1190668, { id: 1190668, name: "Timothee Chalamet", department: "Acting" }],
  [505710, { id: 505710, name: "Zendaya", department: "Acting" }],
  [2037, { id: 2037, name: "Cillian Murphy", department: "Acting" }],
  [3223, { id: 3223, name: "Robert Downey Jr.", department: "Acting" }],
  [500, { id: 500, name: "Tom Cruise", department: "Acting" }],
  [1245, { id: 1245, name: "Scarlett Johansson", department: "Acting" }],
  [30614, { id: 30614, name: "Ryan Gosling", department: "Acting" }],
  [1253360, { id: 1253360, name: "Pedro Pascal", department: "Acting" }],
  [3894, { id: 3894, name: "Christian Bale", department: "Acting" }],
  [17419, { id: 17419, name: "Bryan Cranston", department: "Acting" }],
  [224513, { id: 224513, name: "Ana de Armas", department: "Acting" }],
  [11288, { id: 11288, name: "Robert Pattinson", department: "Acting" }],
  [287, { id: 287, name: "Brad Pitt", department: "Acting" }],
  [10297, { id: 10297, name: "Matthew McConaughey", department: "Acting" }],
  [2524, { id: 2524, name: "Tom Hardy", department: "Acting" }]
]);
function getTmdbApiKey() {
  return (process.env.TMDB_API_KEY || "").trim();
}
function toYear(dateStr) {
  const s = String(dateStr || "").slice(0, 4);
  return /^\d{4}$/.test(s) ? s : "N/A";
}
function toScore(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return "7.5";
  return n.toFixed(1);
}
var LIVE_SUMMARY_CACHE = /* @__PURE__ */ new Map();
function rememberLiveSummary(summary) {
  if (LIVE_SUMMARY_CACHE.size >= 4e3) {
    const firstKey = LIVE_SUMMARY_CACHE.keys().next().value;
    if (firstKey) LIVE_SUMMARY_CACHE.delete(firstKey);
  }
  LIVE_SUMMARY_CACHE.set(`${summary.mediaType}:${summary.id}`, summary);
}
function mapTmdbItem(raw, fallbackMediaType) {
  const id = Number(raw.id);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const mediaType = raw.media_type === "tv" || raw.type === "tv" || fallbackMediaType === "tv" ? "tv" : "movie";
  const title = String(raw.title || raw.name || "").trim();
  if (!title) return null;
  const releaseDate = String(raw.release_date || raw.first_air_date || "").trim();
  const genreIds = Array.isArray(raw.genre_ids) ? raw.genre_ids : [];
  const rawGenres = Array.isArray(raw.genres) ? raw.genres.map((g) => typeof g === "string" ? g : String(g?.name || "")).filter(Boolean) : genreIds.map((gid) => GENRE_MAP[gid]).filter(Boolean);
  const mapped = {
    id,
    mediaType,
    category: genreIds.includes(16) ? "anime" : mediaType,
    title,
    logo: typeof raw.logo === "string" ? raw.logo : void 0,
    overview: String(raw.overview || "").trim(),
    poster: raw.poster ? String(raw.poster) : raw.poster_path ? `${TMDB_IMG_W500}${raw.poster_path}` : "",
    backdrop: raw.backdrop_original ? String(raw.backdrop_original) : raw.backdrop ? String(raw.backdrop) : raw.backdrop_path ? `${TMDB_IMG_ORIGINAL}${raw.backdrop_path}` : raw.poster ? String(raw.poster) : raw.poster_path ? `${TMDB_IMG_ORIGINAL}${raw.poster_path}` : "",
    score: toScore(raw.rating ?? raw.vote_average),
    voteCount: Number(raw.vote_count || 100),
    year: raw.year ? toYear(raw.year) : toYear(releaseDate),
    releaseDate,
    runtime: typeof raw.runtime === "number" && raw.runtime > 0 ? raw.runtime : null,
    seasons: Array.isArray(raw.seasons) ? raw.seasons.filter((s) => Number(s.season) > 0).length : raw.number_of_seasons || null,
    episodes: Array.isArray(raw.seasons) ? raw.seasons.filter((s) => Number(s.season) > 0).reduce((acc, s) => acc + Number(s.episodes || 0), 0) : raw.number_of_episodes || null,
    genreIds,
    genres: rawGenres.length > 0 ? rawGenres : [mediaType === "tv" ? "Series" : "Cinema"],
    language: String(raw.original_language || "en"),
    popularity: Number(raw.popularity || raw.rating || 50)
  };
  rememberLiveSummary(mapped);
  return mapped;
}
async function fetchJsonWithTimeout(url, headers = {}, timeoutMs = 7500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json", ...headers }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
async function fetchTmdbJson(endpoint, params) {
  const apiKey = getTmdbApiKey();
  if (!apiKey) return null;
  params.set("api_key", apiKey);
  return fetchJsonWithTimeout(`${TMDB_BASE}${endpoint}?${params.toString()}`);
}
async function fetchBingrJson(endpointPath) {
  const cacheKey = `bingr:${endpointPath}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;
  const data = await fetchJsonWithTimeout(`${BINGR_API}${endpointPath}`, BINGR_HEADERS, 7500);
  if (data) setCached(cacheKey, data);
  return data;
}
async function fetchBingrDetailMapped(mediaType, id) {
  const raw = await fetchBingrJson(`/details/${mediaType}/${id}`);
  if (!raw || !raw.id) return null;
  const base = mapTmdbItem(raw, mediaType);
  if (!base) return null;
  const directorsRaw = Array.isArray(raw.directors) && raw.directors.length > 0 ? raw.directors : raw.director ? [raw.director] : [];
  const directors = directorsRaw.filter((d) => d && d.id && d.name).map((d) => {
    const pid = Number(d.id);
    const photo = typeof d.photo === "string" && d.photo ? d.photo : void 0;
    peopleDirectory.set(pid, { id: pid, name: String(d.name), department: "Directing", profile: photo });
    return { id: pid, name: String(d.name), profile: photo };
  });
  const cast = Array.isArray(raw.cast) ? raw.cast.filter((c) => c && c.id && c.name).slice(0, 16).map((c) => {
    const pid = Number(c.id);
    const photo = typeof c.photo === "string" && c.photo ? c.photo : void 0;
    peopleDirectory.set(pid, { id: pid, name: String(c.name), department: "Acting", profile: photo });
    return {
      id: pid,
      name: String(c.name),
      character: String(c.character || ""),
      profile: photo
    };
  }) : [];
  const recommendations = Array.isArray(raw.similars) ? raw.similars.map((s) => mapTmdbItem(s, s.type === "tv" ? "tv" : mediaType)).filter(Boolean) : [];
  const seasonsDetail = Array.isArray(raw.seasons) ? raw.seasons.filter((s) => Number(s.season) > 0).map((s) => ({
    seasonNumber: Number(s.season),
    title: String(s.name || `Season ${s.season}`),
    overview: "",
    episodeCount: Number(s.episodes || 10),
    episodes: Array.from({ length: Math.min(Number(s.episodes || 10), 24) }, (_, idx) => ({
      id: id * 1e3 + Number(s.season) * 100 + idx + 1,
      seasonNumber: Number(s.season),
      episodeNumber: idx + 1,
      title: `Episode ${idx + 1}`,
      overview: "",
      still: typeof s.poster === "string" ? s.poster : base.backdrop,
      airDate: String(s.air_date || ""),
      runtime: base.runtime
    }))
  })) : [];
  let trailerEmbedUrl;
  if (raw.trailer?.embed) {
    trailerEmbedUrl = `${raw.trailer.embed}${raw.trailer.embed.includes("?") ? "&" : "?"}autoplay=1&rel=0`;
  } else if (raw.trailer?.key) {
    trailerEmbedUrl = `https://www.youtube.com/embed/${raw.trailer.key}?autoplay=1&rel=0`;
  }
  return {
    ...base,
    imdbId: String(raw.imdb_id || ""),
    contentRating: String(raw.certification || (mediaType === "tv" ? "TV-14" : "PG-13")),
    trailerEmbedUrl,
    directors,
    cast,
    recommendations,
    seasonsDetail,
    collection: raw.collection?.id ? {
      id: Number(raw.collection.id),
      name: String(raw.collection.name || "Collection"),
      parts: []
    } : void 0
  };
}
var CURATED_TMDB_IDS = {
  "top-rated-movies": [
    { id: 278, type: "movie" },
    { id: 238, type: "movie" },
    { id: 155, type: "movie" },
    { id: 157336, type: "movie" },
    { id: 496243, type: "movie" },
    { id: 693134, type: "movie" },
    { id: 27205, type: "movie" },
    { id: 122, type: "movie" },
    { id: 550, type: "movie" },
    { id: 807, type: "movie" }
  ],
  "top-rated-series": [
    { id: 1396, type: "tv" },
    { id: 94605, type: "tv" },
    { id: 87108, type: "tv" },
    { id: 1429, type: "tv" },
    { id: 100088, type: "tv" },
    { id: 66732, type: "tv" },
    { id: 95396, type: "tv" },
    { id: 126308, type: "tv" },
    { id: 95479, type: "tv" },
    { id: 105248, type: "tv" }
  ],
  "hindi-blockbusters": [
    { id: 872906, type: "movie" },
    { id: 864692, type: "movie" },
    { id: 781732, type: "movie" },
    { id: 801688, type: "movie" },
    { id: 579974, type: "movie" },
    { id: 20453, type: "movie" },
    { id: 360814, type: "movie" },
    { id: 587412, type: "movie" },
    { id: 256040, type: "movie" },
    { id: 1163258, type: "movie" },
    { id: 538858, type: "movie" },
    { id: 297222, type: "movie" }
  ],
  "hindi-series": [
    { id: 84105, type: "tv" },
    { id: 79352, type: "tv" },
    { id: 93352, type: "tv" },
    { id: 101352, type: "tv" },
    { id: 111188, type: "tv" },
    { id: 132117, type: "tv" },
    { id: 89113, type: "tv" },
    { id: 124411, type: "tv" },
    { id: 103051, type: "tv" },
    { id: 100911, type: "tv" }
  ],
  "anime-dominion": [
    { id: 94605, type: "tv" },
    { id: 127532, type: "tv" },
    { id: 1429, type: "tv" },
    { id: 95479, type: "tv" },
    { id: 105248, type: "tv" },
    { id: 85937, type: "tv" },
    { id: 37854, type: "tv" },
    { id: 31911, type: "tv" },
    { id: 60574, type: "tv" },
    { id: 95557, type: "tv" }
  ],
  "netflix-exclusives": [
    { id: 1003596, type: "movie" },
    { id: 66732, type: "tv" },
    { id: 93405, type: "tv" },
    { id: 71446, type: "tv" },
    { id: 119051, type: "tv" },
    { id: 94605, type: "tv" },
    { id: 70523, type: "tv" },
    { id: 79352, type: "tv" },
    { id: 89113, type: "tv" },
    { id: 545609, type: "movie" },
    { id: 512195, type: "movie" },
    { id: 661374, type: "movie" },
    { id: 725201, type: "movie" }
  ],
  "prime-top-series": [
    { id: 1003596, type: "movie" },
    { id: 76479, type: "tv" },
    { id: 106379, type: "tv" },
    { id: 84105, type: "tv" },
    { id: 93352, type: "tv" },
    { id: 108978, type: "tv" },
    { id: 95557, type: "tv" },
    { id: 101352, type: "tv" },
    { id: 132117, type: "tv" },
    { id: 84773, type: "tv" },
    { id: 73375, type: "tv" }
  ],
  "prime-originals": [
    { id: 1003596, type: "movie" },
    { id: 76479, type: "tv" },
    { id: 106379, type: "tv" },
    { id: 108978, type: "tv" },
    { id: 95557, type: "tv" },
    { id: 84773, type: "tv" },
    { id: 73375, type: "tv" },
    { id: 588228, type: "movie" },
    { id: 937278, type: "movie" }
  ],
  "prime-hindi-thrillers": [
    { id: 84105, type: "tv" },
    { id: 93352, type: "tv" },
    { id: 101352, type: "tv" },
    { id: 132117, type: "tv" },
    { id: 103051, type: "tv" },
    { id: 124411, type: "tv" },
    { id: 111188, type: "tv" },
    { id: 100911, type: "tv" }
  ],
  "crunchyroll-top-anime": [
    { id: 127532, type: "tv" },
    { id: 1429, type: "tv" },
    { id: 85937, type: "tv" },
    { id: 95479, type: "tv" },
    { id: 209867, type: "tv" },
    { id: 37854, type: "tv" },
    { id: 114410, type: "tv" },
    { id: 31911, type: "tv" },
    { id: 120089, type: "tv" },
    { id: 207468, type: "tv" }
  ],
  "crunchyroll-shonen": [
    { id: 127532, type: "tv" },
    { id: 85937, type: "tv" },
    { id: 95479, type: "tv" },
    { id: 37854, type: "tv" },
    { id: 31910, type: "tv" },
    { id: 65930, type: "tv" },
    { id: 46298, type: "tv" },
    { id: 207468, type: "tv" }
  ],
  "crunchyroll-dark-fantasy": [
    { id: 1429, type: "tv" },
    { id: 114410, type: "tv" },
    { id: 13916, type: "tv" },
    { id: 88803, type: "tv" },
    { id: 95479, type: "tv" },
    { id: 127532, type: "tv" }
  ],
  "crunchyroll-anime-movies": [
    { id: 372058, type: "movie" },
    { id: 129, type: "movie" },
    { id: 810693, type: "movie" },
    { id: 635302, type: "movie" },
    { id: 916224, type: "movie" }
  ],
  "crunchyroll-classics": [
    { id: 31911, type: "tv" },
    { id: 209867, type: "tv" },
    { id: 120089, type: "tv" },
    { id: 46298, type: "tv" },
    { id: 13916, type: "tv" },
    { id: 88803, type: "tv" }
  ],
  "nolan-films": [
    { id: 157336, type: "movie" },
    { id: 27205, type: "movie" },
    { id: 155, type: "movie" },
    { id: 872585, type: "movie" },
    { id: 49026, type: "movie" },
    { id: 272, type: "movie" },
    { id: 1124, type: "movie" },
    { id: 77, type: "movie" },
    { id: 374720, type: "movie" },
    { id: 577922, type: "movie" }
  ],
  "villeneuve-films": [
    { id: 693134, type: "movie" },
    { id: 438631, type: "movie" },
    { id: 335984, type: "movie" },
    { id: 329865, type: "movie" },
    { id: 273481, type: "movie" },
    { id: 146233, type: "movie" },
    { id: 46738, type: "movie" }
  ],
  "marvel-mcu": [
    { id: 1003596, type: "movie" },
    { id: 299534, type: "movie" },
    { id: 299536, type: "movie" },
    { id: 634649, type: "movie" },
    { id: 533535, type: "movie" },
    { id: 284053, type: "movie" },
    { id: 24428, type: "movie" },
    { id: 271110, type: "movie" },
    { id: 118340, type: "movie" }
  ],
  "a24-films": [
    { id: 545611, type: "movie" },
    { id: 530385, type: "movie" },
    { id: 530382, type: "movie" },
    { id: 376867, type: "movie" },
    { id: 264660, type: "movie" },
    { id: 503919, type: "movie" },
    { id: 310131, type: "movie" },
    { id: 929590, type: "movie" }
  ],
  "limited-series": [
    { id: 87108, type: "tv" },
    { id: 126308, type: "tv" },
    { id: 105248, type: "tv" },
    { id: 87739, type: "tv" },
    { id: 90462, type: "tv" },
    { id: 119051, type: "tv" },
    { id: 92749, type: "tv" }
  ],
  "blockbuster-hits": [
    { id: 1003596, type: "movie" },
    { id: 299534, type: "movie" },
    { id: 299536, type: "movie" },
    { id: 19995, type: "movie" },
    { id: 76600, type: "movie" },
    { id: 361743, type: "movie" },
    { id: 634649, type: "movie" },
    { id: 603692, type: "movie" },
    { id: 414906, type: "movie" },
    { id: 569094, type: "movie" },
    { id: 76341, type: "movie" }
  ],
  "top-rated-kids-movies": [
    { id: 1022789, type: "movie" },
    { id: 324857, type: "movie" },
    { id: 569094, type: "movie" },
    { id: 354912, type: "movie" },
    { id: 8587, type: "movie" },
    { id: 862, type: "movie" },
    { id: 315162, type: "movie" },
    { id: 1011985, type: "movie" },
    { id: 502356, type: "movie" },
    { id: 12, type: "movie" }
  ],
  "top-rated-kids-series": [
    { id: 246, type: "tv" },
    { id: 82728, type: "tv" },
    { id: 387, type: "tv" },
    { id: 60572, type: "tv" },
    { id: 65334, type: "tv" },
    { id: 40075, type: "tv" },
    { id: 15260, type: "tv" },
    { id: 4686, type: "tv" }
  ],
  "kids-disney-pixar": [
    { id: 1022789, type: "movie" },
    { id: 354912, type: "movie" },
    { id: 109445, type: "movie" },
    { id: 277834, type: "movie" },
    { id: 862, type: "movie" },
    { id: 12, type: "movie" },
    { id: 8587, type: "movie" },
    { id: 150540, type: "movie" }
  ],
  "kids-superheroes-adventure": [
    { id: 324857, type: "movie" },
    { id: 569094, type: "movie" },
    { id: 1011985, type: "movie" },
    { id: 502356, type: "movie" },
    { id: 315162, type: "movie" },
    { id: 9806, type: "movie" }
  ],
  "kids-comedy-animals": [
    { id: 519182, type: "movie" },
    { id: 1011985, type: "movie" },
    { id: 315162, type: "movie" },
    { id: 502356, type: "movie" },
    { id: 12, type: "movie" },
    { id: 862, type: "movie" }
  ],
  "kids-cartoons-series": [
    { id: 82728, type: "tv" },
    { id: 387, type: "tv" },
    { id: 60572, type: "tv" },
    { id: 65334, type: "tv" },
    { id: 40075, type: "tv" },
    { id: 15260, type: "tv" },
    { id: 246, type: "tv" },
    { id: 4686, type: "tv" }
  ]
};
async function hydrateCuratedList(items) {
  const settled = await Promise.allSettled(
    items.map((entry) => fetchBingrDetailMapped(entry.type, entry.id))
  );
  const vaultLookup = new Map(
    getAllVaultItems().map((v) => [`${v.mediaType}:${v.id}`, v])
  );
  const results = [];
  items.forEach((entry, idx) => {
    const r = settled[idx];
    if (r?.status === "fulfilled" && r.value) {
      const {
        imdbId: _i,
        contentRating: _c,
        trailerEmbedUrl: _t,
        directors: _d,
        cast: _ca,
        collection: _co,
        recommendations: _r,
        seasonsDetail: _sd,
        ...summary
      } = r.value;
      results.push(summary);
      return;
    }
    const fallback = vaultLookup.get(`${entry.type}:${entry.id}`);
    if (fallback) {
      results.push(fallback);
    }
  });
  return results;
}
var BINGR_MEDIA_HOSTS = /* @__PURE__ */ new Set([
  "futurefocusedentrepreneurs.site",
  "remoteconsultinggroup.site",
  "digitalassetlaunchpad.site"
]);
function validateBingrMediaUrl(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.port || !BINGR_MEDIA_HOSTS.has(url.hostname)) {
    throw new Error("Unsupported media host");
  }
  url.hash = "";
  return url;
}
function unwrapBingrMediaUrl(value) {
  let url = new URL(value);
  for (let depth = 0; depth < 4 && url.hostname === "wormhole.filmu.in"; depth++) {
    const upstream = url.searchParams.get("url");
    if (!upstream) throw new Error("Missing upstream media URL");
    url = new URL(upstream);
  }
  return validateBingrMediaUrl(url.href);
}
function rewriteBingrPlaylist(body, base) {
  if (!body.trimStart().startsWith("#EXTM3U")) {
    throw new Error("Invalid playlist");
  }
  const rewrite = (uri) => `/api/player/media?url=${encodeURIComponent(validateBingrMediaUrl(new URL(uri, base).href).href)}`;
  return body.split(/\r?\n/).map((line) => {
    if (!line || !line.trim()) return line;
    if (line.startsWith("#")) {
      return line.replace(/URI="([^"]+)"/g, (_, uri) => `URI="${rewrite(uri)}"`);
    }
    return rewrite(line.trim());
  }).join("\n");
}
function normalizePlatformQuery(val) {
  if (val === "prime" || val === "crunchyroll" || val === "netflix" || val === "sports" || val === "worldchannels" || val === "allmovies") {
    return val;
  }
  return "netflix";
}
async function resolveDiscoverPayload(params) {
  const type = params.get("type");
  const platform = normalizePlatformQuery(params.get("platform"));
  const kidsOnly = (params.get("kids") === "1" || type === "kids") && platform === "netflix";
  const language = (params.get("language") || "").trim().toLowerCase();
  const effectiveType = platform === "crunchyroll" ? "anime" : type;
  const media = effectiveType === "tv" || effectiveType === "anime" || effectiveType === "show" || params.get("media") === "tv" ? "tv" : "movie";
  const page = Math.max(1, Number(params.get("page") || 1));
  if (type === "all") {
    const movieParams = new URLSearchParams(params);
    movieParams.set("type", platform === "crunchyroll" ? "anime" : "movie");
    movieParams.set("media", "movie");
    const tvParams = new URLSearchParams(params);
    tvParams.set("type", platform === "crunchyroll" ? "anime" : "tv");
    tvParams.set("media", "tv");
    const [mRes, tRes] = await Promise.all([
      resolveDiscoverPayload(movieParams),
      resolveDiscoverPayload(tvParams)
    ]);
    const combined = [];
    const seen = /* @__PURE__ */ new Set();
    const maxLen = Math.max(mRes.list.length, tRes.list.length);
    for (let i = 0; i < maxLen; i++) {
      for (const candidate of [mRes.list[i], tRes.list[i]]) {
        if (!candidate) continue;
        if (!isAllowedOnPlatform(candidate, platform, kidsOnly)) continue;
        const k = `${candidate.mediaType}:${candidate.id}`;
        if (!seen.has(k)) {
          seen.add(k);
          combined.push(candidate);
        }
      }
    }
    if (page === 1) {
      for (const seed of getAllVaultItems()) {
        if (!isAllowedOnPlatform(seed, platform, kidsOnly)) continue;
        const k = `${seed.mediaType}:${seed.id}`;
        if (!seen.has(k) && combined.length < 48) {
          seen.add(k);
          combined.push(seed);
        }
      }
    }
    return {
      list: combined,
      page,
      total_pages: Math.max(mRes.total_pages, tRes.total_pages, 10),
      total_results: mRes.total_results + tRes.total_results,
      source: mRes.source
    };
  }
  const filterIfKids = (items) => items.filter((item) => isAllowedOnPlatform(item, platform, kidsOnly) && (platform !== "crunchyroll" || isAnimeMedia(item)));
  const apiKey = getTmdbApiKey();
  if (apiKey) {
    const tmdbParams = new URLSearchParams({
      language: "en-US",
      include_adult: "false",
      page: String(page),
      sort_by: params.get("sort_by") || "popularity.desc"
    });
    const withGenres = params.get("with_genres") || params.get("genres") || "";
    if (kidsOnly && !withGenres) {
      tmdbParams.set("with_genres", media === "tv" ? "16,10762" : "16,10751");
      tmdbParams.set("without_genres", "27,80,53,10752");
    } else if (type === "anime" && !withGenres) {
      tmdbParams.set("with_genres", "16");
      tmdbParams.set("with_original_language", "ja");
    } else if (type === "hindi") {
      tmdbParams.set("with_original_language", "hi");
    } else if (withGenres) {
      tmdbParams.set("with_genres", withGenres);
    }
    if (language && language !== "all") {
      tmdbParams.set("with_original_language", language);
    }
    if (params.get("without_genres")) tmdbParams.set("without_genres", params.get("without_genres"));
    if (params.get("yearMin")) {
      tmdbParams.set(
        media === "tv" ? "first_air_date.gte" : "primary_release_date.gte",
        `${params.get("yearMin")}-01-01`
      );
    }
    if (params.get("yearMax")) {
      tmdbParams.set(
        media === "tv" ? "first_air_date.lte" : "primary_release_date.lte",
        `${params.get("yearMax")}-12-31`
      );
    }
    if (params.get("ratingMin") || params.get("vote_average_gte")) {
      tmdbParams.set("vote_average.gte", params.get("ratingMin") || params.get("vote_average_gte"));
    }
    if (params.get("minVoteCount") || params.get("vote_count_gte")) {
      tmdbParams.set("vote_count.gte", params.get("minVoteCount") || params.get("vote_count_gte"));
    }
    if (params.get("with_people")) tmdbParams.set("with_people", params.get("with_people"));
    if (params.get("with_companies")) tmdbParams.set("with_companies", params.get("with_companies"));
    const data = await fetchTmdbJson(`/discover/${media}`, tmdbParams);
    if (data && Array.isArray(data.results)) {
      let list = filterIfKids(data.results.map((item) => mapTmdbItem(item, media)).filter(Boolean));
      const curatedSlugParam2 = params.get("curatedSlug") || "";
      if (!kidsOnly && page === 1 && media === "movie" && platform !== "crunchyroll" && (!language || language === "all" || language === "en") && (!curatedSlugParam2 || curatedSlugParam2 === "popular-movies" || curatedSlugParam2 === "action-thrillers" || curatedSlugParam2 === "scifi-fantasy-movies" || curatedSlugParam2 === "marvel-mcu" || curatedSlugParam2 === "blockbuster-hits")) {
        const doomsday = getAllVaultItems().find((v) => v.id === 1003596);
        if (doomsday && !list.some((item) => item.id === 1003596)) {
          list = [doomsday, ...list];
        }
      }
      return {
        list,
        page: Number(data.page || 1),
        total_pages: Number(data.total_pages || 1),
        total_results: Number(data.total_results || list.length),
        source: "tmdb"
      };
    }
  }
  const withPeople = params.get("with_people");
  const withCompanies = params.get("with_companies");
  const withType = params.get("with_type");
  const sortBy = params.get("sort_by") || "popularity.desc";
  const minVoteCount = Number(params.get("vote_count_gte") || 0);
  const curatedSlugParam = params.get("curatedSlug") || "";
  const hasFilterQuery = Boolean(params.get("genres") || params.get("yearMin") || params.get("ratingMin"));
  let curatedKey = curatedSlugParam && CURATED_TMDB_IDS[curatedSlugParam] ? curatedSlugParam : null;
  if (!curatedKey && page === 1 && !hasFilterQuery) {
    if (kidsOnly && media === "tv" && sortBy === "popularity.desc") curatedKey = "top-rated-kids-series";
    else if (kidsOnly && media === "movie" && sortBy === "popularity.desc") curatedKey = "top-rated-kids-movies";
    else if (kidsOnly && media === "movie") curatedKey = "kids-disney-pixar";
    else if (withPeople === "525") curatedKey = "nolan-films";
    else if (withPeople === "27571") curatedKey = "villeneuve-films";
    else if (withCompanies === "41077") curatedKey = "a24-films";
    else if (withCompanies === "420") curatedKey = "marvel-mcu";
    else if (withType === "2") curatedKey = "limited-series";
    else if (type === "anime") curatedKey = "anime-dominion";
    else if ((type === "hindi" || language === "hi") && media === "movie") curatedKey = "hindi-blockbusters";
    else if (language === "hi" && media === "tv") curatedKey = "hindi-series";
    else if (sortBy === "revenue.desc") curatedKey = "blockbuster-hits";
    else if (sortBy === "vote_average.desc" && minVoteCount >= 500) {
      curatedKey = media === "tv" ? "top-rated-series" : "top-rated-movies";
    }
  }
  if (curatedKey && CURATED_TMDB_IDS[curatedKey]) {
    const curated = filterIfKids(await hydrateCuratedList(CURATED_TMDB_IDS[curatedKey]));
    if (curated.length > 0) {
      return {
        list: curated,
        page: 1,
        total_pages: type === "hindi" || kidsOnly ? 6 : 1,
        total_results: curated.length,
        source: "live-curated"
      };
    }
  }
  const bingrParams = new URLSearchParams({ page: String(page) });
  const rawGenres = (params.get("with_genres") || params.get("genres") || "").replace(/\|/g, ",");
  if (kidsOnly && !rawGenres) {
    bingrParams.set("with_genres", media === "tv" ? "16,10762" : "16,10751");
  } else if (type === "anime" && !rawGenres) {
    bingrParams.set("with_genres", "16");
  } else if (type === "show" && !rawGenres) {
    bingrParams.set("with_genres", "10764,10767");
  } else if (rawGenres) {
    bingrParams.set("with_genres", rawGenres);
  }
  if (type === "hindi" || language === "hi") {
    bingrParams.set("with_original_language", "hi");
  } else if (language && language !== "all") {
    bingrParams.set("with_original_language", language);
  }
  if (sortBy === "primary_release_date.desc" || sortBy === "date") {
    bingrParams.set("sort_by", media === "tv" ? "first_air_date.desc" : "primary_release_date.desc");
  } else if (sortBy === "vote_average.desc") {
    bingrParams.set("sort_by", "vote_average.desc");
  } else {
    bingrParams.set("sort_by", "popularity.desc");
  }
  const useTrending = !kidsOnly && page === 1 && !bingrParams.get("with_genres") && !bingrParams.get("with_original_language") && bingrParams.get("sort_by") === "popularity.desc" && !params.get("yearMin") && !params.get("ratingMin");
  const endpoint = useTrending ? `/trending/${media}` : `/discover/${media}?${bingrParams.toString()}`;
  const liveData = await fetchBingrJson(endpoint);
  if (liveData && Array.isArray(liveData.results)) {
    const yearMin = Number(params.get("yearMin") || 0);
    const ratingMin = Number(params.get("ratingMin") || 0);
    let list = filterIfKids(
      liveData.results.map((item) => mapTmdbItem(item, media)).filter((m) => Boolean(m && m.poster))
    );
    if (yearMin > 0) {
      list = list.filter((m) => {
        const y = Number(m.year);
        return !y || y >= yearMin;
      });
    }
    if (ratingMin > 0) {
      list = list.filter((m) => Number(m.score) >= ratingMin);
    }
    if (sortBy === "vote_average.desc") {
      list.sort((a, b) => Number(b.score) - Number(a.score));
    } else if (sortBy === "primary_release_date.desc") {
      list.sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
    }
    if (kidsOnly && list.length < 8) {
      const vaultKids = queryVaultDiscover(params).list;
      const seen = new Set(list.map((i) => `${i.mediaType}:${i.id}`));
      for (const vk of vaultKids) {
        if (!seen.has(`${vk.mediaType}:${vk.id}`)) {
          list.push(vk);
          seen.add(`${vk.mediaType}:${vk.id}`);
        }
      }
    }
    if (!kidsOnly && page === 1 && media === "movie" && platform !== "crunchyroll" && (!language || language === "all" || language === "en") && (curatedSlugParam === "popular-movies" || curatedSlugParam === "action-thrillers" || curatedSlugParam === "scifi-fantasy-movies" || useTrending)) {
      const doomsday = getAllVaultItems().find((v) => v.id === 1003596);
      if (doomsday && !list.some((item) => item.id === 1003596)) {
        list = [doomsday, ...list];
      }
    }
    if (list.length > 0) {
      return {
        list,
        page: Number(liveData.page || page),
        total_pages: Number(liveData.total_pages || 10),
        total_results: list.length * Number(liveData.total_pages || 1),
        source: "live"
      };
    }
  }
  return { ...queryVaultDiscover(params), source: "vault" };
}
function createApiRouter() {
  const router = import_express.default.Router();
  router.get("/health", (_req, res) => {
    res.json({
      ok: true,
      name: "Dexterx Cenima",
      developer: "Ghost Dexter",
      liveCatalog: true,
      liveTmdb: Boolean(getTmdbApiKey())
    });
  });
  router.get("/tmdb/hero", async (req, res) => {
    const platform = normalizePlatformQuery(String(req.query.platform || "netflix"));
    const kidsOnly = req.query.kids === "1" && platform === "netflix";
    if (platform === "crunchyroll") {
      const animeHero = await hydrateCuratedList(CURATED_TMDB_IDS["crunchyroll-top-anime"].slice(0, 6));
      const safe = animeHero.filter((item) => isAnimeMedia(item));
      return res.json({
        results: safe.length > 0 ? safe : getHeroVaultItems(false, "crunchyroll"),
        source: safe.length > 0 ? "live-crunchyroll" : "vault-crunchyroll"
      });
    }
    if (platform === "prime") {
      const primeHero = await hydrateCuratedList(CURATED_TMDB_IDS["prime-top-series"].slice(0, 6));
      const safe = primeHero.filter((item) => isAllowedOnPlatform(item, "prime", false));
      return res.json({
        results: safe.length > 0 ? safe : getHeroVaultItems(false, "prime"),
        source: safe.length > 0 ? "live-prime" : "vault-prime"
      });
    }
    if (kidsOnly) {
      const kidsSeed = await hydrateCuratedList(CURATED_TMDB_IDS["top-rated-kids-movies"].slice(0, 6));
      const safeKids = kidsSeed.filter((item) => isKidsSafeMedia(item));
      return res.json({
        results: safeKids.length > 0 ? safeKids : getHeroVaultItems(true, "netflix"),
        source: safeKids.length > 0 ? "live-kids" : "vault-kids"
      });
    }
    const nfHero = await hydrateCuratedList(CURATED_TMDB_IDS["netflix-exclusives"].slice(0, 6));
    if (nfHero.length > 0) {
      return res.json({ results: nfHero, source: "live-netflix" });
    }
    return res.json({ results: getHeroVaultItems(false, "netflix"), source: "vault" });
  });
  router.get("/tmdb/home-feed", async (req, res) => {
    const platform = normalizePlatformQuery(String(req.query.platform || "netflix"));
    const kidsOnly = req.query.kids === "1" && platform === "netflix";
    const cacheKey = `home-feed:${platform}:${kidsOnly ? "kids" : "adult"}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json(cached);
    }
    const heroPromise = platform === "crunchyroll" ? hydrateCuratedList(CURATED_TMDB_IDS["crunchyroll-top-anime"].slice(0, 6)).then((list) => {
      const safe = list.filter((i) => isAnimeMedia(i));
      return safe.length > 0 ? safe : getHeroVaultItems(false, "crunchyroll");
    }) : platform === "prime" ? hydrateCuratedList(CURATED_TMDB_IDS["prime-top-series"].slice(0, 6)).then((list) => {
      const safe = list.filter((i) => isAllowedOnPlatform(i, "prime", false));
      return safe.length > 0 ? safe : getHeroVaultItems(false, "prime");
    }) : kidsOnly ? hydrateCuratedList(CURATED_TMDB_IDS["top-rated-kids-movies"].slice(0, 6)).then((list) => {
      const safe = list.filter((i) => isKidsSafeMedia(i));
      return safe.length > 0 ? safe : getHeroVaultItems(true, "netflix");
    }) : hydrateCuratedList(CURATED_TMDB_IDS["netflix-exclusives"].slice(0, 6)).then((list) => {
      const safe = list.filter((i) => isAllowedOnPlatform(i, "netflix", false));
      return safe.length > 0 ? safe : getHeroVaultItems(false, "netflix");
    });
    const { top, curated } = getPlatformCategories(platform, kidsOnly);
    const cats = [...top, ...curated];
    const rails = {};
    const batchSize = 4;
    for (let i = 0; i < cats.length; i += batchSize) {
      const batch = cats.slice(i, i + batchSize);
      const settled = await Promise.allSettled(
        batch.map(async (cat) => {
          const qs = new URLSearchParams({
            media: cat.mediaType,
            curatedSlug: cat.slug,
            platform,
            ...kidsOnly ? { kids: "1" } : {},
            ...cat.query
          });
          const data = await resolveDiscoverPayload(qs);
          return { slug: cat.slug, list: data.list };
        })
      );
      for (const r of settled) {
        if (r.status === "fulfilled") {
          rails[r.value.slug] = r.value.list;
        }
      }
    }
    const hero = await heroPromise;
    const seedMap = /* @__PURE__ */ new Map();
    for (const item of getAllVaultItems()) {
      if (!isAllowedOnPlatform(item, platform, kidsOnly)) continue;
      seedMap.set(`${item.mediaType}:${item.id}`, item);
    }
    for (const list of Object.values(rails)) {
      for (const item of list) {
        if (!isAllowedOnPlatform(item, platform, kidsOnly)) continue;
        seedMap.set(`${item.mediaType}:${item.id}`, item);
      }
    }
    const payload = {
      hero,
      rails,
      allSeed: Array.from(seedMap.values()),
      source: "live-batched"
    };
    setCached(cacheKey, payload, 15 * 60 * 1e3);
    return res.json(payload);
  });
  router.get("/tmdb/discover", async (req, res) => {
    const params = new URLSearchParams();
    Object.entries(req.query).forEach(([k, v]) => {
      if (typeof v === "string" && v.trim()) params.set(k, v.trim());
    });
    const payload = await resolveDiscoverPayload(params);
    return res.json(payload);
  });
  async function getCuratedMoviePool() {
    const poolCacheKey = "allmovies:curated-pool:v2";
    const cachedPool = getCached(poolCacheKey);
    if (cachedPool) return cachedPool;
    const vaultMap = /* @__PURE__ */ new Map();
    for (const item of getAllVaultItems()) {
      if (item.mediaType === "movie") vaultMap.set(item.id, item);
    }
    const missingEntries = [];
    const seenIds = new Set(vaultMap.keys());
    for (const list of Object.values(CURATED_TMDB_IDS)) {
      for (const entry of list) {
        if (entry.type !== "movie" || seenIds.has(entry.id)) continue;
        seenIds.add(entry.id);
        missingEntries.push(entry);
      }
    }
    const hydrated = missingEntries.length > 0 ? await hydrateCuratedList(missingEntries.slice(0, 48)) : [];
    const pool = [...vaultMap.values(), ...hydrated];
    for (const item of pool) {
      rememberLiveSummary(item);
    }
    setCached(poolCacheKey, pool, 30 * 60 * 1e3);
    return pool;
  }
  router.get("/movies/all-az", async (req, res) => {
    const letterRaw = String(req.query.letter || "ALL").trim().toUpperCase();
    const letter = letterRaw === "0-9" || letterRaw === "#" ? "0-9" : /^[A-Z]$/.test(letterRaw) ? letterRaw : "ALL";
    const genreRaw = String(req.query.genre || "").trim().toLowerCase();
    const sortRaw = String(req.query.sort || "popular").trim().toLowerCase();
    const sort = sortRaw === "az" || sortRaw === "za" || sortRaw === "newest" || sortRaw === "rating" ? sortRaw : "popular";
    const q = String(req.query.q || "").trim();
    const page = Math.max(1, Math.min(250, Number(req.query.page || 1)));
    const cacheKey = `allmovies:az:v2:${letter}:${genreRaw}:${sort}:${q.toLowerCase()}:p${page}`;
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json(cached);
    }
    const vaultMovies = await getCuratedMoviePool();
    const mcuIds = new Set(CURATED_TMDB_IDS["marvel-mcu"].map((e) => e.id));
    const seen = /* @__PURE__ */ new Set();
    const collected = [];
    const pushUnique = (item) => {
      if (!item || item.mediaType !== "movie") return;
      if (!item.poster && !item.backdrop) return;
      if (seen.has(item.id)) return;
      seen.add(item.id);
      rememberLiveSummary(item);
      collected.push(item);
    };
    const matchesLetter = (title) => {
      const clean = title.trim().toUpperCase();
      if (!clean) return false;
      if (letter === "ALL") return true;
      if (letter === "0-9") return /^[0-9]/.test(clean);
      return clean.startsWith(letter);
    };
    const matchesGenre = (item) => {
      if (!genreRaw || genreRaw === "all") return true;
      if (genreRaw === "hindi") return item.language === "hi" || item.country === "IN";
      if (genreRaw === "south") {
        return ["ta", "te", "ml", "kn"].includes(item.language);
      }
      if (genreRaw === "korean") return item.language === "ko" || item.country === "KR";
      if (genreRaw === "anime") {
        return item.category === "anime" || item.genreIds.includes(16) && (item.language === "ja" || item.country === "JP");
      }
      if (genreRaw === "marvel") {
        return Boolean(item.companyIds?.includes(420)) || mcuIds.has(item.id) || /\b(avengers|spider-man|iron man|thor|captain america|deadpool|doctor strange|guardians|black panther|ant-man|x-men|venom|wolverine)\b/i.test(
          item.title
        );
      }
      if (genreRaw === "kids") {
        return item.genreIds.includes(10751) || item.genreIds.includes(16);
      }
      if (genreRaw === "latest") {
        return Number(item.year || 0) >= 2024;
      }
      if (genreRaw === "top") return Number(item.score) >= 7.2;
      const gid = Number(genreRaw);
      if (Number.isFinite(gid) && gid > 0) {
        return item.genreIds.includes(gid);
      }
      return true;
    };
    const buildFilteredDiscoverPaths = (pg) => {
      const bingrSort = sort === "newest" ? "primary_release_date.desc" : sort === "rating" ? "vote_average.desc" : sort === "az" ? "original_title.asc" : sort === "za" ? "original_title.desc" : "popularity.desc";
      if (genreRaw === "south") {
        const langs = ["ta", "te", "ml"];
        return langs.map((lng) => ({
          path: `/discover/movie?page=${pg}&sort_by=${bingrSort}&with_original_language=${lng}`,
          forceLang: lng
        }));
      }
      if (genreRaw === "hindi") {
        return [
          {
            path: `/discover/movie?page=${pg}&sort_by=${bingrSort}&with_original_language=hi`,
            forceLang: "hi"
          }
        ];
      }
      if (genreRaw === "korean") {
        return [
          {
            path: `/discover/movie?page=${pg}&sort_by=${bingrSort}&with_original_language=ko`,
            forceLang: "ko"
          }
        ];
      }
      if (genreRaw === "anime") {
        return [
          {
            path: `/discover/movie?page=${pg}&sort_by=${bingrSort}&with_genres=16&with_original_language=ja`,
            forceLang: "ja",
            forceGenre: 16
          }
        ];
      }
      if (genreRaw === "marvel") {
        return [
          {
            path: `/discover/movie?page=${pg}&sort_by=${bingrSort}&with_genres=28,878`,
            forceGenre: 28
          }
        ];
      }
      if (genreRaw === "kids") {
        return [
          {
            path: `/discover/movie?page=${pg}&sort_by=${bingrSort}&with_genres=16,10751`,
            forceGenre: 10751
          }
        ];
      }
      if (genreRaw === "latest") {
        return [
          {
            path: `/discover/movie?page=${pg}&sort_by=primary_release_date.desc`
          }
        ];
      }
      if (genreRaw === "top") {
        return [
          {
            path: `/discover/movie?page=${pg}&sort_by=vote_average.desc&vote_count.gte=800`
          }
        ];
      }
      if (Number(genreRaw) > 0) {
        return [
          {
            path: `/discover/movie?page=${pg}&sort_by=${bingrSort}&with_genres=${genreRaw}`,
            forceGenre: Number(genreRaw)
          }
        ];
      }
      return [{ path: `/discover/movie?page=${pg}&sort_by=${bingrSort}` }];
    };
    if (page === 1) {
      for (const m of vaultMovies) {
        if (q) {
          const ql = q.toLowerCase();
          if (!m.title.toLowerCase().includes(ql) && !m.genres.some((g) => g.toLowerCase().includes(ql)) && !m.year.includes(ql)) {
            continue;
          }
        }
        if (matchesLetter(m.title) && matchesGenre(m)) {
          pushUnique(m);
        }
      }
    }
    const apiKey = getTmdbApiKey();
    if (q) {
      if (apiKey) {
        const tmdbSearch = await fetchTmdbJson(
          "/search/movie",
          new URLSearchParams({ query: q, include_adult: "false", language: "en-US", page: String(page) })
        );
        for (const raw of tmdbSearch?.results || []) {
          const mapped = mapTmdbItem(raw, "movie");
          if (mapped && matchesGenre(mapped)) pushUnique(mapped);
        }
      }
      const bingrSearch = await fetchBingrJson(`/search?q=${encodeURIComponent(q)}&page=${page}`);
      for (const raw of bingrSearch?.results || []) {
        if (raw.type && raw.type !== "movie") continue;
        const mapped = mapTmdbItem(raw, "movie");
        if (mapped && matchesGenre(mapped)) pushUnique(mapped);
      }
    } else if (letter !== "ALL") {
      const lower = letter.toLowerCase();
      const letterSearchPairs = {
        A: ["avengers", "avatar", "alien", "american", "animal"],
        B: ["batman", "black", "blade", "bad", "bahubali"],
        C: ["captain", "crazy", "city", "conjuring", "car"],
        D: ["dark", "deadpool", "dune", "doctor", "dangal"],
        E: ["everything", "edge", "evil", "eternals", "escape"],
        F: ["fast", "fight", "frozen", "furiosa", "fall"],
        G: ["guardians", "godfather", "ghost", "gladiator", "gadar"],
        H: ["harry", "hunger", "house", "heat", "her"],
        I: ["inception", "iron", "interstellar", "inside", "it"],
        J: ["john", "joker", "jurassic", "jumanji", "jawan"],
        K: ["kill", "kung", "kingsman", "kalki", "kgf"],
        L: ["lord", "logan", "lion", "leo", "love"],
        M: ["matrix", "mission", "mad", "man", "moon"],
        N: ["no", "night", "now", "new", "naruto"],
        O: ["oppenheimer", "ocean", "oldboy", "one", "out"],
        P: ["parasite", "pirates", "pulp", "pushpa", "pathaan"],
        Q: ["quiet", "quantum", "queen", "quick", "quest"],
        R: ["resident", "rebel", "red", "rocky", "rrr"],
        S: ["spider", "star", "super", "shutter", "salaar"],
        T: ["titanic", "terminator", "top", "thor", "transformer"],
        U: ["uncharted", "underworld", "up", "unbroken", "usual"],
        V: ["venom", "v", "vikram", "vice", "van"],
        W: ["wick", "wonder", "wolf", "world", "war"],
        X: ["x-men", "x", "xxx", "xanadu"],
        Y: ["your", "yesterday", "yes", "yellow", "young"],
        Z: ["zootopia", "zombieland", "zodiac", "zero", "zorro"]
      };
      const stems = letterSearchPairs[letter] || [`${lower}a`, `${lower}e`, `${lower}i`];
      const searchTokens = letter === "0-9" ? ["1917", "2012", "300", "21", "10"] : page === 1 ? stems : [stems[(page - 1) % stems.length]];
      const taggedFetches = [];
      if (apiKey && letter !== "0-9") {
        const tp = new URLSearchParams({
          query: letter,
          include_adult: "false",
          language: "en-US",
          page: String(page)
        });
        taggedFetches.push({ promise: fetchTmdbJson("/search/movie", tp) });
      }
      for (const tok of searchTokens) {
        taggedFetches.push({
          promise: fetchBingrJson(
            `/search?q=${encodeURIComponent(tok)}&page=${Math.max(1, Math.ceil(page / stems.length))}`
          )
        });
      }
      if (page <= 4) {
        for (const reqSpec of buildFilteredDiscoverPaths(page * 2 - 1)) {
          taggedFetches.push({
            promise: fetchBingrJson(reqSpec.path),
            forceLang: reqSpec.forceLang,
            forceGenre: reqSpec.forceGenre
          });
        }
        for (const reqSpec of buildFilteredDiscoverPaths(page * 2)) {
          taggedFetches.push({
            promise: fetchBingrJson(reqSpec.path),
            forceLang: reqSpec.forceLang,
            forceGenre: reqSpec.forceGenre
          });
        }
      }
      const responses = await Promise.allSettled(taggedFetches.map((f) => f.promise));
      const secondaryMatches = [];
      responses.forEach((r, idx) => {
        if (r.status !== "fulfilled" || !r.value?.results) return;
        const meta = taggedFetches[idx];
        for (const raw of r.value.results) {
          if (raw.media_type && raw.media_type !== "movie") continue;
          if (raw.type && raw.type !== "movie") continue;
          const mapped = mapTmdbItem(raw, "movie");
          if (!mapped) continue;
          if (meta?.forceLang && (!mapped.language || mapped.language === "en")) {
            mapped.language = meta.forceLang;
          }
          if (meta?.forceGenre && !mapped.genreIds.includes(meta.forceGenre)) {
            mapped.genreIds = [...mapped.genreIds, meta.forceGenre];
          }
          if (!matchesGenre(mapped)) continue;
          if (matchesLetter(mapped.title)) {
            pushUnique(mapped);
          } else if (letter !== "0-9" && mapped.title.toUpperCase().split(/\s+/).some((w) => w.startsWith(letter))) {
            secondaryMatches.push(mapped);
          }
        }
      });
      if (collected.length < 16) {
        for (const sec of secondaryMatches) {
          if (collected.length >= 28) break;
          pushUnique(sec);
        }
      }
    } else {
      const pA = page * 2 - 1;
      const pB = page * 2;
      const taggedCalls = [];
      for (const spec of [...buildFilteredDiscoverPaths(pA), ...buildFilteredDiscoverPaths(pB)]) {
        taggedCalls.push({
          promise: fetchBingrJson(spec.path),
          forceLang: spec.forceLang,
          forceGenre: spec.forceGenre
        });
      }
      if (page === 1 && sort === "popular" && (!genreRaw || genreRaw === "all")) {
        taggedCalls.push({ promise: fetchBingrJson("/trending/movie") });
        taggedCalls.push({
          promise: fetchBingrJson("/discover/movie?page=1&sort_by=popularity.desc&with_original_language=hi"),
          forceLang: "hi"
        });
        taggedCalls.push({
          promise: fetchBingrJson("/discover/movie?page=1&sort_by=popularity.desc&with_original_language=ko"),
          forceLang: "ko"
        });
        taggedCalls.push({
          promise: fetchBingrJson("/discover/movie?page=1&sort_by=popularity.desc&with_original_language=ta"),
          forceLang: "ta"
        });
        taggedCalls.push({
          promise: fetchBingrJson("/discover/movie?page=1&sort_by=popularity.desc&with_genres=16&with_original_language=ja"),
          forceLang: "ja",
          forceGenre: 16
        });
      }
      if (apiKey) {
        const bingrSort = sort === "newest" ? "primary_release_date.desc" : sort === "rating" ? "vote_average.desc" : sort === "az" ? "title.asc" : sort === "za" ? "title.desc" : "popularity.desc";
        const tp = new URLSearchParams({
          language: "en-US",
          include_adult: "false",
          page: String(page),
          sort_by: bingrSort
        });
        if (genreRaw === "hindi") tp.set("with_original_language", "hi");
        else if (genreRaw === "korean") tp.set("with_original_language", "ko");
        else if (genreRaw === "south") tp.set("with_original_language", "ta");
        else if (genreRaw === "anime") {
          tp.set("with_genres", "16");
          tp.set("with_original_language", "ja");
        } else if (genreRaw === "kids") tp.set("with_genres", "16,10751");
        else if (Number(genreRaw) > 0) tp.set("with_genres", genreRaw);
        taggedCalls.push({ promise: fetchTmdbJson("/discover/movie", tp) });
      }
      const settled = await Promise.allSettled(taggedCalls.map((c) => c.promise));
      settled.forEach((r, idx) => {
        if (r.status !== "fulfilled" || !r.value?.results) return;
        const meta = taggedCalls[idx];
        for (const raw of r.value.results) {
          if (raw.media_type && raw.media_type !== "movie") continue;
          if (raw.type && raw.type !== "movie") continue;
          const mapped = mapTmdbItem(raw, "movie");
          if (!mapped) continue;
          if (meta?.forceLang && (!mapped.language || mapped.language === "en")) {
            mapped.language = meta.forceLang;
          }
          if (meta?.forceGenre && !mapped.genreIds.includes(meta.forceGenre)) {
            mapped.genreIds = [...mapped.genreIds, meta.forceGenre];
          }
          if (matchesGenre(mapped)) {
            pushUnique(mapped);
          }
        }
      });
    }
    collected.sort((a, b) => {
      if (sort === "az") return a.title.localeCompare(b.title);
      if (sort === "za") return b.title.localeCompare(a.title);
      if (sort === "newest") return Number(b.year || 0) - Number(a.year || 0);
      if (sort === "rating") return Number(b.score || 0) - Number(a.score || 0);
      return (b.popularity || 0) - (a.popularity || 0);
    });
    const payload = {
      results: collected,
      page,
      hasMore: q ? collected.length >= 10 : page < 100 && collected.length > 0,
      totalLoaded: collected.length,
      source: "all-movies-az-unified"
    };
    setCached(cacheKey, payload, 15 * 60 * 1e3);
    return res.json(payload);
  });
  router.get("/tmdb/search", async (req, res) => {
    const q = String(req.query.q || "").trim();
    const platform = normalizePlatformQuery(String(req.query.platform || "netflix"));
    const kidsOnly = req.query.kids === "1" && platform === "netflix";
    if (!q) {
      return res.json({ results: [], people: [], source: "live" });
    }
    const filterPlatform = (items) => items.filter((item) => isAllowedOnPlatform(item, platform, kidsOnly));
    const apiKey = getTmdbApiKey();
    if (apiKey) {
      const [movieData, tvData, peopleData] = await Promise.all([
        fetchTmdbJson("/search/movie", new URLSearchParams({ query: q, include_adult: "false", language: "en-US" })),
        fetchTmdbJson("/search/tv", new URLSearchParams({ query: q, include_adult: "false", language: "en-US" })),
        fetchTmdbJson("/search/person", new URLSearchParams({ query: q, include_adult: "false", language: "en-US" }))
      ]);
      if (movieData || tvData) {
        const movies = (movieData?.results || []).map((m) => mapTmdbItem(m, "movie")).filter(Boolean);
        const tv = (tvData?.results || []).map((t) => mapTmdbItem(t, "tv")).filter(Boolean);
        const results = filterPlatform([...movies, ...tv].sort((a, b) => b.popularity - a.popularity));
        const people = kidsOnly || platform === "crunchyroll" ? [] : (peopleData?.results || []).slice(0, 12).map((p) => ({
          id: Number(p.id),
          name: String(p.name || ""),
          profile: p.profile_path ? `${TMDB_IMG_W500}${p.profile_path}` : "",
          popularity: Number(p.popularity || 0),
          department: String(p.known_for_department || "Acting"),
          knownFor: Array.isArray(p.known_for) ? p.known_for.map((k) => String(k.title || k.name || "")).filter(Boolean) : []
        }));
        return res.json({ results, people, source: "tmdb" });
      }
    }
    const qLower = q.toLowerCase();
    const matchedDirectory = kidsOnly || platform === "crunchyroll" ? [] : Array.from(peopleDirectory.values()).filter((p) => p.name.toLowerCase().includes(qLower)).slice(0, 8);
    const [bingrSearch, hydratedPeople] = await Promise.all([
      fetchBingrJson(`/search?q=${encodeURIComponent(q)}`),
      Promise.all(
        matchedDirectory.map(async (p) => {
          const liveP = await fetchBingrJson(`/person/${p.id}`);
          if (liveP && liveP.id) {
            const credits = [
              ...Array.isArray(liveP.directed) ? liveP.directed : [],
              ...Array.isArray(liveP.filmography) ? liveP.filmography : []
            ];
            return {
              id: Number(liveP.id),
              name: String(liveP.name || p.name),
              profile: typeof liveP.photo === "string" ? liveP.photo : p.profile || "",
              popularity: 95,
              department: String(liveP.known_for_department || p.department),
              knownFor: credits.slice(0, 3).map((c) => String(c.title || c.name || "")).filter(Boolean)
            };
          }
          return {
            id: p.id,
            name: p.name,
            profile: p.profile || "",
            popularity: 80,
            department: p.department,
            knownFor: []
          };
        })
      )
    ]);
    const vaultMatch = searchVaultCatalog(q, kidsOnly, platform);
    if (bingrSearch && Array.isArray(bingrSearch.results)) {
      const liveResults = filterPlatform(
        bingrSearch.results.map((item) => mapTmdbItem(item, item.type === "tv" ? "tv" : "movie")).filter((m) => Boolean(m && m.poster))
      );
      const mergedMap = /* @__PURE__ */ new Map();
      for (const vm of vaultMatch.results) {
        mergedMap.set(`${vm.mediaType}:${vm.id}`, vm);
      }
      for (const lr of liveResults) {
        const key = `${lr.mediaType}:${lr.id}`;
        if (!mergedMap.has(key)) mergedMap.set(key, lr);
      }
      const results = Array.from(mergedMap.values());
      return res.json({
        results: results.length > 0 ? results : vaultMatch.results,
        people: hydratedPeople.length > 0 ? hydratedPeople : vaultMatch.people,
        source: liveResults.length > 0 ? "live" : "vault"
      });
    }
    return res.json({
      results: vaultMatch.results,
      people: hydratedPeople.length > 0 ? hydratedPeople : vaultMatch.people,
      source: "vault"
    });
  });
  router.get("/tmdb/detail", async (req, res) => {
    const id = Number(req.query.tmdbId || req.query.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid tmdbId" });
    }
    const mediaType = req.query.mediaType === "tv" || req.query.type === "tv" ? "tv" : "movie";
    const kidsOnly = req.query.kids === "1";
    const sanitizeDetail = (d) => {
      if (!kidsOnly) return d;
      return {
        ...d,
        recommendations: (d.recommendations || []).filter((r) => isKidsSafeMedia(r))
      };
    };
    const apiKey = getTmdbApiKey();
    if (apiKey) {
      const raw = await fetchTmdbJson(
        `/${mediaType}/${id}`,
        new URLSearchParams({
          language: "en-US",
          append_to_response: "credits,videos,recommendations,external_ids,images"
        })
      );
      if (raw && raw.id) {
        const trailer = (raw.videos?.results || []).find(
          (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser") && v.key
        );
        const enLogo = (raw.images?.logos || []).find((l) => l.iso_639_1 === "en") || raw.images?.logos?.[0];
        const detail = {
          id: Number(raw.id),
          mediaType,
          imdbId: String(raw.external_ids?.imdb_id || raw.imdb_id || ""),
          title: String(raw.title || raw.name || ""),
          logo: enLogo?.file_path ? `${TMDB_IMG_W500}${enLogo.file_path}` : void 0,
          overview: String(raw.overview || ""),
          poster: raw.poster_path ? `${TMDB_IMG_W500}${raw.poster_path}` : "",
          backdrop: raw.backdrop_path ? `${TMDB_IMG_ORIGINAL}${raw.backdrop_path}` : "",
          score: toScore(raw.vote_average),
          voteCount: Number(raw.vote_count || 0),
          year: toYear(raw.release_date || raw.first_air_date),
          releaseDate: String(raw.release_date || raw.first_air_date || ""),
          runtime: Number(raw.runtime || raw.episode_run_time?.[0] || 0) || null,
          seasons: raw.number_of_seasons || null,
          episodes: raw.number_of_episodes || null,
          contentRating: mediaType === "tv" ? "TV-MA" : "PG-13",
          genreIds: (raw.genres || []).map((g) => Number(g.id)),
          genres: (raw.genres || []).map((g) => String(g.name)),
          language: String(raw.original_language || "en"),
          popularity: Number(raw.popularity || 0),
          trailerEmbedUrl: trailer ? `https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0` : void 0,
          directors: (raw.credits?.crew || []).filter((c) => c.job === "Director").slice(0, 3).map((c) => ({
            id: Number(c.id),
            name: String(c.name),
            profile: c.profile_path ? `${TMDB_IMG_W500}${c.profile_path}` : void 0
          })),
          cast: (raw.credits?.cast || []).slice(0, 14).map((c) => ({
            id: Number(c.id),
            name: String(c.name),
            character: String(c.character || ""),
            profile: c.profile_path ? `${TMDB_IMG_W500}${c.profile_path}` : void 0
          })),
          recommendations: (raw.recommendations?.results || []).slice(0, 12).map((r) => mapTmdbItem(r, mediaType)).filter(Boolean)
        };
        return res.json({ detail: sanitizeDetail(detail), source: "tmdb" });
      }
    }
    const liveDetail = await fetchBingrDetailMapped(mediaType, id);
    if (liveDetail) {
      return res.json({ detail: sanitizeDetail(liveDetail), source: "live" });
    }
    const vaultDetail = getVaultDetail(id, mediaType);
    if (vaultDetail) {
      return res.json({ detail: sanitizeDetail(vaultDetail), source: "vault" });
    }
    const cachedSummary = LIVE_SUMMARY_CACHE.get(`${mediaType}:${id}`);
    if (cachedSummary) {
      const fallbackRecs = getAllVaultItems().filter(
        (v) => v.id !== id && v.mediaType === mediaType && v.genreIds.some((gid) => cachedSummary.genreIds.includes(gid))
      ).slice(0, 8);
      const synthesizedDetail = {
        ...cachedSummary,
        imdbId: "",
        contentRating: mediaType === "tv" ? "TV-14" : "PG-13",
        directors: [],
        cast: [],
        recommendations: fallbackRecs
      };
      return res.json({ detail: sanitizeDetail(synthesizedDetail), source: "summary-cache" });
    }
    return res.status(404).json({ error: "Title not found" });
  });
  router.get("/tmdb/person/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid person id" });
    }
    const apiKey = getTmdbApiKey();
    if (apiKey) {
      const raw = await fetchTmdbJson(
        `/person/${id}`,
        new URLSearchParams({ language: "en-US", append_to_response: "combined_credits" })
      );
      if (raw && raw.id) {
        const credits = [...raw.combined_credits?.cast || [], ...raw.combined_credits?.crew || []].map((c) => mapTmdbItem(c, c.media_type === "tv" ? "tv" : "movie")).filter(Boolean);
        const uniqueCredits = Array.from(new Map(credits.map((c) => [`${c.mediaType}-${c.id}`, c])).values()).slice(0, 20);
        const person = {
          id: Number(raw.id),
          name: String(raw.name || ""),
          profile: raw.profile_path ? `${TMDB_IMG_W500}${raw.profile_path}` : "",
          popularity: Number(raw.popularity || 0),
          department: String(raw.known_for_department || "Acting"),
          knownFor: uniqueCredits.slice(0, 4).map((c) => c.title),
          biography: String(raw.biography || ""),
          birthday: String(raw.birthday || ""),
          placeOfBirth: String(raw.place_of_birth || ""),
          credits: uniqueCredits
        };
        return res.json({ person, source: "tmdb" });
      }
    }
    const bingrPerson = await fetchBingrJson(`/person/${id}`);
    if (bingrPerson && bingrPerson.id) {
      const combined = [
        ...Array.isArray(bingrPerson.directed) ? bingrPerson.directed : [],
        ...Array.isArray(bingrPerson.filmography) ? bingrPerson.filmography : []
      ].map((c) => mapTmdbItem(c, c.type === "tv" ? "tv" : "movie")).filter((m) => Boolean(m && m.poster));
      const uniqueCredits = Array.from(
        new Map(combined.map((c) => [`${c.mediaType}-${c.id}`, c])).values()
      ).slice(0, 24);
      const person = {
        id: Number(bingrPerson.id),
        name: String(bingrPerson.name || ""),
        profile: typeof bingrPerson.photo === "string" ? bingrPerson.photo : "",
        popularity: 95,
        department: String(bingrPerson.known_for_department || "Acting"),
        knownFor: uniqueCredits.slice(0, 4).map((c) => c.title),
        biography: String(bingrPerson.biography || ""),
        birthday: String(bingrPerson.birthday || ""),
        placeOfBirth: String(bingrPerson.place_of_birth || ""),
        credits: uniqueCredits
      };
      return res.json({ person, source: "live" });
    }
    const vaultPerson = getVaultPerson(id);
    if (!vaultPerson) {
      return res.status(404).json({ error: "Person not found" });
    }
    return res.json({ person: vaultPerson, source: "vault" });
  });
  router.get("/player/resolve", async (req, res) => {
    const tmdbId = Number(req.query.tmdbId || req.query.id);
    if (!Number.isSafeInteger(tmdbId) || tmdbId <= 0) {
      return res.status(400).json({ error: "Invalid tmdbId" });
    }
    const mediaType = normalizePlayerMediaType(String(req.query.type || req.query.mediaType || "movie"));
    const provider = getPlayerProvider(String(req.query.provider || "cinesrc"));
    const season = Math.max(1, Number(req.query.season || 1));
    const episode = Math.max(1, Number(req.query.episode || 1));
    let seasonDetail = null;
    if (mediaType === "tv") {
      const apiKey = getTmdbApiKey();
      if (apiKey) {
        const rawSeason = await fetchTmdbJson(
          `/tv/${tmdbId}/season/${season}`,
          new URLSearchParams({ language: "en-US" })
        );
        if (rawSeason && Array.isArray(rawSeason.episodes)) {
          seasonDetail = {
            seasonNumber: Number(rawSeason.season_number || season),
            title: String(rawSeason.name || `Season ${season}`),
            overview: String(rawSeason.overview || ""),
            episodeCount: rawSeason.episodes.length,
            episodes: rawSeason.episodes.map((ep) => ({
              id: Number(ep.id || ep.episode_number),
              seasonNumber: Number(ep.season_number || season),
              episodeNumber: Number(ep.episode_number),
              title: String(ep.name || `Episode ${ep.episode_number}`),
              overview: String(ep.overview || ""),
              still: ep.still_path ? `${TMDB_IMG_W500}${ep.still_path}` : void 0,
              airDate: String(ep.air_date || ""),
              runtime: typeof ep.runtime === "number" ? ep.runtime : null
            }))
          };
        }
      }
      if (!seasonDetail) {
        const bingrSeason = await fetchBingrJson(`/episodes/${tmdbId}/${season}`);
        if (bingrSeason && Array.isArray(bingrSeason.episodes) && bingrSeason.episodes.length > 0) {
          seasonDetail = {
            seasonNumber: Number(bingrSeason.season || season),
            title: `Season ${bingrSeason.season || season}`,
            overview: "",
            episodeCount: bingrSeason.episodes.length,
            episodes: bingrSeason.episodes.map((ep) => ({
              id: tmdbId * 1e3 + season * 100 + Number(ep.episode),
              seasonNumber: season,
              episodeNumber: Number(ep.episode),
              title: String(ep.title || `Episode ${ep.episode}`),
              overview: String(ep.overview || ""),
              still: typeof ep.still === "string" && ep.still ? ep.still : void 0,
              airDate: String(ep.air_date || ""),
              runtime: null
            }))
          };
        }
      }
      if (!seasonDetail) {
        const detail = getVaultDetail(tmdbId, "tv");
        seasonDetail = detail?.seasonsDetail?.find((s) => s.seasonNumber === season) || detail?.seasonsDetail?.[0] || {
          seasonNumber: season,
          title: `Season ${season}`,
          overview: "",
          episodeCount: 10,
          episodes: Array.from({ length: 10 }, (_, idx) => ({
            id: tmdbId * 100 + idx + 1,
            seasonNumber: season,
            episodeNumber: idx + 1,
            title: `Episode ${idx + 1}`,
            overview: `Season ${season}, Episode ${idx + 1}`,
            runtime: 45
          }))
        };
      }
    }
    const embedUrl = buildProviderUrl({
      provider: provider.id,
      mediaType,
      tmdbId,
      season,
      episode,
      accentColor: String(req.query.color || "9333ea"),
      subtitleLang: String(req.query.subtitleLang || "en")
    });
    return res.json({
      provider,
      providers: PLAYER_PROVIDERS,
      embedUrl,
      tmdbId,
      mediaType,
      season,
      episode,
      episodeCount: mediaType === "movie" ? 1 : seasonDetail?.episodeCount || 10,
      seasonDetail
    });
  });
  router.get("/player/bingr", async (req, res) => {
    const tmdbId = Number(req.query.tmdbId);
    if (!Number.isSafeInteger(tmdbId) || tmdbId <= 0) {
      return res.status(400).json({ error: "Invalid TMDB ID" });
    }
    const mediaType = normalizePlayerMediaType(String(req.query.type || "movie"));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12e3);
    try {
      const detailsResponse = await fetch(`${BINGR_API}/details/${mediaType}/${tmdbId}`, {
        signal: controller.signal,
        headers: BINGR_HEADERS
      });
      if (!detailsResponse.ok) throw new Error("Metadata unavailable");
      const details = await detailsResponse.json();
      const query = {};
      if (typeof details.title === "string") query.title = details.title.slice(0, 300);
      if (typeof details.year === "string") query.year = details.year.slice(0, 10);
      if (typeof details.imdb_id === "string") query.imdb_id = details.imdb_id.slice(0, 30);
      if (mediaType === "tv") {
        query.season = Math.max(1, Number(req.query.season || 1));
        query.episode = Math.max(1, Number(req.query.episode || 1));
      }
      const streamResponse = await fetch(`${BINGR_API}/stream`, {
        signal: controller.signal,
        method: "POST",
        headers: { ...BINGR_HEADERS, "Content-Type": "application/json" },
        body: JSON.stringify({ srv: "s3", t: mediaType, id: String(tmdbId), query })
      });
      if (!streamResponse.ok) throw new Error("Stream unavailable");
      const payload = await streamResponse.json();
      for (const source of (payload.sources || []).slice(0, 8)) {
        if (typeof source.url !== "string" || !/mpegurl|hls/i.test(source.type || "")) continue;
        try {
          const url = unwrapBingrMediaUrl(source.url);
          return res.json({
            streamUrl: `/api/player/media?url=${encodeURIComponent(url.href)}`,
            title: details.title
          });
        } catch {
        }
      }
      return res.status(502).json({ error: "Direct HLS stream unavailable for this title. Switch to CineSrc or VidFast." });
    } catch {
      return res.status(502).json({ error: "Bingr direct stream is unavailable right now. Please select CineSrc or VidFast." });
    } finally {
      clearTimeout(timer);
    }
  });
  router.get("/player/media", async (req, res) => {
    const rawUrl = String(req.query.url || "");
    let target;
    try {
      target = validateBingrMediaUrl(rawUrl);
    } catch {
      return res.status(400).send("Invalid media URL");
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15e3);
    try {
      const upstream = await fetch(target.href, { signal: controller.signal });
      if (!upstream.ok || !upstream.body) {
        return res.status(upstream.status || 502).send("Media unavailable");
      }
      const contentType = upstream.headers.get("content-type") || "application/octet-stream";
      const isPlaylist = target.pathname.endsWith(".m3u8") || contentType.includes("mpegurl") || contentType.includes("x-mpegURL");
      if (isPlaylist) {
        const text = await upstream.text();
        const rewritten = rewriteBingrPlaylist(text, target);
        res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
        res.setHeader("Cache-Control", "no-store");
        return res.send(rewritten);
      }
      res.setHeader("Content-Type", contentType);
      const buffer = Buffer.from(await upstream.arrayBuffer());
      return res.send(buffer);
    } catch {
      return res.status(502).send("Upstream media relay failed");
    } finally {
      clearTimeout(timer);
    }
  });
  router.get("/sports/feed", async (_req, res) => {
    const feed = await fetchLiveSportsFeed();
    return res.json({
      football: feed.football,
      cricket: feed.cricket,
      channels: feed.channels,
      languages: feed.languages,
      updatedAt: feed.updatedAt,
      counts: {
        live: [...feed.football, ...feed.cricket].filter((m) => m.matchStatus === "live").length,
        upcoming: [...feed.football, ...feed.cricket].filter((m) => m.matchStatus === "upcoming").length,
        football: feed.football.length,
        cricket: feed.cricket.length
      }
    });
  });
  router.get("/world-channels/feed", async (_req, res) => {
    const feed = await fetchWorldChannelsFeed();
    return res.json({
      channels: feed.channels,
      total: feed.channels.length,
      updatedAt: feed.updatedAt
    });
  });
  router.get("/world-channels/check", async (req, res) => {
    const rawUrl = String(req.query.url || "");
    const target = isSafePublicHttpUrl(rawUrl);
    if (!target) return res.status(400).json({ ok: false });
    const ok = await probeHlsPlayable(target.href);
    return res.json({ ok });
  });
  router.get("/sports/asset", async (req, res) => {
    const token = String(req.query.t || "");
    if (!token) return res.status(400).send("Missing asset token");
    let decodedUrl = "";
    try {
      decodedUrl = Buffer.from(token, "base64url").toString("utf8");
    } catch {
      return res.status(400).send("Invalid asset token");
    }
    const target = isSafePublicHttpUrl(decodedUrl);
    if (!target) return res.status(400).send("Unsupported asset URL");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8e3);
    try {
      const upstream = await fetch(target.href, {
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
        }
      });
      if (!upstream.ok) return res.status(404).send("Asset unavailable");
      const ct = upstream.headers.get("content-type") || "image/jpeg";
      if (!ct.toLowerCase().startsWith("image/")) return res.status(400).send("Not an image");
      res.setHeader("Content-Type", ct);
      res.setHeader("Cache-Control", "public, max-age=3600");
      const buf = Buffer.from(await upstream.arrayBuffer());
      return res.send(buf);
    } catch {
      return res.status(404).send("Asset fetch error");
    } finally {
      clearTimeout(timer);
    }
  });
  router.get("/sports/hls-proxy", async (req, res) => {
    const rawUrl = String(req.query.url || "");
    const target = isSafePublicHttpUrl(rawUrl);
    if (!target) return res.status(400).send("Invalid stream URL");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14e3);
    try {
      const upstream = await fetch(target.href, {
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "*/*"
        }
      });
      if (!upstream.ok) {
        return res.status(upstream.status || 502).send("Stream unavailable");
      }
      const contentType = upstream.headers.get("content-type") || "application/octet-stream";
      const finalUrl = new URL(upstream.url || target.href);
      const isPlaylist = finalUrl.pathname.endsWith(".m3u8") || contentType.toLowerCase().includes("mpegurl") || contentType.toLowerCase().includes("vnd.apple");
      if (isPlaylist) {
        const text = await upstream.text();
        if (!text.trimStart().startsWith("#EXTM3U")) {
          return res.status(502).send("Invalid HLS manifest");
        }
        const rewriteUri = (uri) => {
          try {
            const abs = new URL(uri, finalUrl);
            if (!isSafePublicHttpUrl(abs.href)) return uri;
            return `/api/sports/hls-proxy?url=${encodeURIComponent(abs.href)}`;
          } catch {
            return uri;
          }
        };
        const rewritten = text.split(/\r?\n/).map((line) => {
          const trimmed = line.trim();
          if (!trimmed) return line;
          if (trimmed.startsWith("#")) {
            return line.replace(/URI="([^"]+)"/g, (_, u) => `URI="${rewriteUri(u)}"`);
          }
          return rewriteUri(trimmed);
        }).join("\n");
        res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
        res.setHeader("Cache-Control", "no-store");
        return res.send(rewritten);
      }
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "no-store");
      const buf = Buffer.from(await upstream.arrayBuffer());
      return res.send(buf);
    } catch {
      return res.status(502).send("Live stream relay unavailable");
    } finally {
      clearTimeout(timer);
    }
  });
  return router;
}

// src/server/vercelApp.ts
var app = (0, import_express2.default)();
app.use(import_express2.default.json());
app.use("/api", createApiRouter());
app.use("/", createApiRouter());
var vercelApp_default = app;
if(module.exports&&module.exports.default){const d=module.exports.default;module.exports=Object.assign(d,module.exports);}
