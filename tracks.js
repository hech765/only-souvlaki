export const ALBUM_META = {
  artist: "Slowdive",
  title: "Souvlaki",
  catalog: "CRECD 139",
  label: "Creation Records",
  year: "1993",
  cover: "./assets/cover.jpg",
  credits: [
    "Neil Halstead — vocals, guitar",
    "Rachel Goswell — vocals, guitar",
    "Christian Savill — guitar",
    "Nick Chaplin — bass",
    "Simon Scott — drums",
    "Chris Hufford & Slowdive — production",
    "Ed Buller — mixing at Marcus Studios",
  ],
};

const VISUAL_8 = {
  id: 8,
  kind: "tv_girl",
  aspect: "kiss",
  title: "TV Girl Embrace",
  image: "./assets/visuals/tv_girl.jpg",
};

const VISUAL_15 = {
  id: 15,
  kind: "video",
  aspect: "dwc",
  title: "Eiffel Tower",
  src: "./assets/visuals/EIFFEL-TOWER.webm",
  poster: "./assets/visuals/EIFFEL-TOWER.jpg",
};

const VISUAL_17 = {
  id: 17,
  kind: "video",
  aspect: "dwc",
  title: "Heart",
  src: "./assets/visuals/HEART.webm",
  poster: "./assets/visuals/HEART.jpg",
};

const VISUAL_19 = {
  id: 19,
  kind: "video",
  aspect: "dwc",
  title: "Rose Bouquet",
  src: "./assets/visuals/ROSE-BOUQUET.webm",
  poster: "./assets/visuals/ROSE-BOUQUET.jpg",
};

const VISUAL_26 = {
  id: 26,
  kind: "souvlaki_psychedelic",
  aspect: "square",
  title: "Souvlaki Psychedelic",
  image: "./assets/visuals/souvlaki.jpg",
};

const VISUAL_35 = {
  id: 35,
  kind: "sunset_kinetic_v2",
  aspect: "sunset",
  title: "Sunset Kinetic II",
  image: "./assets/visuals/sunset_beach.jpg",
};

const VISUAL_29 = {
  id: 29,
  kind: "video",
  aspect: "dwc",
  title: "Souvlaki Synchronicity",
  src: "./assets/visuals/SOUVLAKI-SYNC.webm",
  poster: "./assets/visuals/SOUVLAKI-SYNC.jpg",
};

const VISUAL_ALISON_MV = {
  id: 30,
  kind: "video",
  aspect: "wide",
  title: "Alison MV CRT ASCII",
  src: "./assets/visuals/ALISON-MV-ASCII.webm",
  poster: "./assets/visuals/ALISON-MV-ASCII.jpg",
};

const VISUAL_CATCHBREEZE_MV = {
  id: 31,
  kind: "video",
  aspect: "wide",
  title: "Catch the Breeze MV CRT ASCII",
  src: "./assets/visuals/CATCHBREEZE-MV-ASCII.webm",
  poster: "./assets/visuals/CATCHBREEZE-MV-ASCII.jpg",
};

const VISUAL_SUNHITS_94 = {
  id: 32,
  kind: "video",
  aspect: "wide",
  title: "When the Sun Hits 1994 Live ASCII",
  src: "./assets/visuals/SUNHITS-94-ASCII.webm",
  poster: "./assets/visuals/SUNHITS-94-ASCII.jpg",
};

const VISUAL_SPACESTATION_94 = {
  id: 33,
  kind: "video",
  aspect: "wide",
  title: "Souvlaki Space Station 1994 Live ASCII",
  src: "./assets/visuals/SPACESTATION-94-ASCII.webm",
  poster: "./assets/visuals/SPACESTATION-94-ASCII.jpg",
};

const VISUAL_MACHINEGUN_94 = {
  id: 34,
  kind: "video",
  aspect: "wide",
  title: "Machine Gun 1994 Live ASCII",
  src: "./assets/visuals/MACHINEGUN-94-ASCII.webm",
  poster: "./assets/visuals/MACHINEGUN-94-ASCII.jpg",
};

const VISUAL_38 = {
  id: 38,
  kind: "video",
  aspect: "square",
  title: "Fireworks",
  src: "./assets/visuals/LEO-FIREWORKS.webm",
  poster: "./assets/visuals/LEO-FIREWORKS.jpg",
};

const VISUAL_42 = {
  id: 42,
  kind: "video",
  aspect: "wide",
  title: "Snowlight",
  src: "./assets/visuals/LEO-SNOWLIGHT.webm",
  poster: "./assets/visuals/LEO-SNOWLIGHT.jpg",
};

const VISUAL_44 = {
  id: 44,
  kind: "video",
  aspect: "wide",
  title: "Han River",
  src: "./assets/visuals/LEO-HANRIVER.webm",
  poster: "./assets/visuals/LEO-HANRIVER.jpg",
};

// Active 15-visual pool (removed #5, #7, #10; added #38, #42, #44; #35 pinned to When the Sun Hits)
export const VISUAL_POOL = [
  VISUAL_8,
  VISUAL_15,
  VISUAL_17,
  VISUAL_19,
  VISUAL_26,
  VISUAL_29,
  VISUAL_ALISON_MV,
  VISUAL_CATCHBREEZE_MV,
  VISUAL_SUNHITS_94,
  VISUAL_SPACESTATION_94,
  VISUAL_MACHINEGUN_94,
  VISUAL_35,
  VISUAL_38,
  VISUAL_42,
  VISUAL_44,
];

const PINNED_VISUALS = {
  alison: VISUAL_ALISON_MV,
  "when-the-sun-hits": VISUAL_35,
};

function shuffleArray(items) {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function assignRandomPoolVisuals(tracks) {
  const pinnedIds = new Set(Object.values(PINNED_VISUALS).map((v) => v.id));
  const rotatingPool = VISUAL_POOL.filter((v) => !pinnedIds.has(v.id));
  let bag = [];
  let prevId = null;

  for (const track of tracks) {
    if (PINNED_VISUALS[track.id]) {
      track.visual = PINNED_VISUALS[track.id];
      prevId = track.visual.id;
      continue;
    }

    if (bag.length === 0) {
      bag = shuffleArray(rotatingPool);
      if (bag.length > 1 && bag[0].id === prevId) {
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
    }

    const picked = bag.shift();
    track.visual = picked;
    prevId = picked.id;
  }
}

export const TRACKS = [
  {
    id: "alison",
    disc: 1,
    trackNumber: 1,
    title: "Alison",
    file: "01 - Alison.mp3",
    srt: "01 - Alison.srt",
    lrcName: "Alison",
    lrcDuration: 233,
    duration: "3:53",
    note: "Opener; shimmering chorus guitars and Rachel Goswell's backing harmonies.",
    visual: { id: 8, kind: "tv_girl", aspect: "kiss", title: "TV Girl Embrace", image: "./assets/visuals/tv_girl.jpg" },
  },
  {
    id: "machine-gun",
    disc: 1,
    trackNumber: 2,
    title: "Machine Gun",
    file: "02 - Machine Gun.mp3",
    srt: "02 - Machine Gun.srt",
    lrcName: "Machine Gun",
    lrcDuration: 269,
    duration: "4:29",
    note: "Submerged dream-pop drift layered with reverse-reverb swells.",
    visual: { id: 5, kind: "shader5", aspect: "wide", songIdx: 1, title: "Psychedelic ASCII (When the Sun Hits)" },
  },
  {
    id: "40-days",
    disc: 1,
    trackNumber: 3,
    title: "40 Days",
    file: "03 - 40 Days.mp3",
    srt: "03 - 40 Days.srt",
    lrcName: "40 Days",
    lrcDuration: 196,
    duration: "3:16",
    note: "Driven fuzz haze and soaring melancholic vocal melody.",
    visual: { id: 19, kind: "video", aspect: "dwc", title: "Rose Bouquet", src: "./assets/visuals/ROSE-BOUQUET.webm", poster: "./assets/visuals/ROSE-BOUQUET.jpg" },
  },
  {
    id: "sing",
    disc: 1,
    trackNumber: 4,
    title: "Sing",
    file: "04 - Sing.mp3",
    srt: "04 - Sing.srt",
    lrcName: "Sing",
    lrcDuration: 292,
    duration: "4:52",
    note: "Co-written and recorded with Brian Eno; hypnotic ambient-pop pulse.",
    visual: { id: 5, kind: "shader5", aspect: "wide", songIdx: 2, title: "Psychedelic ASCII (Souvlaki Space Station)" },
  },
  {
    id: "here-she-comes",
    disc: 1,
    trackNumber: 5,
    title: "Here She Comes",
    file: "05 - Here She Comes.mp3",
    srt: "05 - Here She Comes.srt",
    lrcName: "Here She Comes",
    lrcDuration: 140,
    duration: "2:20",
    note: "Intimate, hushed ballad featuring Brian Eno on keyboards.",
    visual: VISUAL_29,
  },
  {
    id: "souvlaki-space-station",
    disc: 1,
    trackNumber: 6,
    title: "Souvlaki Space Station",
    file: "06 - Souvlaki Space Station.mp3",
    srt: "06 - Souvlaki Space Station.srt",
    lrcName: "Souvlaki Space Station",
    lrcDuration: 359,
    duration: "5:59",
    note: "Dub-inflected bass and cavernous Roland Space Echo guitars.",
    visual: { id: 10, kind: "video", aspect: "dwc", title: "Betta Fish", src: "./assets/visuals/BETTA-FISH.webm", poster: "./assets/visuals/BETTA-FISH.jpg" },
  },
  {
    id: "when-the-sun-hits",
    disc: 1,
    trackNumber: 7,
    title: "When the Sun Hits",
    file: "07 - When the Sun Hits.mp3",
    srt: "07 - When the Sun Hits.srt",
    lrcName: "When the Sun Hits",
    lrcDuration: 288,
    duration: "4:48",
    note: "The album's luminous, wall-of-sound shoegaze centerpiece.",
    visual: VISUAL_35,
  },
  {
    id: "altogether",
    disc: 1,
    trackNumber: 8,
    title: "Altogether",
    file: "08 - Altogether.mp3",
    srt: "08 - Altogether.srt",
    lrcName: "Altogether",
    lrcDuration: 223,
    duration: "3:43",
    note: "Sombre acoustic strum suspended inside a mist of delay.",
    visual: { id: 15, kind: "video", aspect: "dwc", title: "Eiffel Tower", src: "./assets/visuals/EIFFEL-TOWER.webm", poster: "./assets/visuals/EIFFEL-TOWER.jpg" },
  },
  {
    id: "melon-yellow",
    disc: 1,
    trackNumber: 9,
    title: "Melon Yellow",
    file: "09 - Melon Yellow.mp3",
    srt: "09 - Melon Yellow.srt",
    lrcName: "Melon Yellow",
    lrcDuration: 234,
    duration: "3:54",
    note: "Cascading tremolo swells and weightless vocal wash.",
    visual: { id: 7, kind: "liebespaar", aspect: "kiss", title: "Liebespaar — The Kiss" },
  },
  {
    id: "dagger",
    disc: 1,
    trackNumber: 10,
    title: "Dagger",
    file: "10 - Dagger.mp3",
    srt: "10 - Dagger.srt",
    lrcName: "Dagger",
    lrcDuration: 215,
    duration: "3:35",
    note: "Stripped-back acoustic closer written by Neil Halstead.",
    visual: { id: 17, kind: "video", aspect: "dwc", title: "Heart", src: "./assets/visuals/HEART.webm", poster: "./assets/visuals/HEART.jpg" },
  },
  {
    id: "some-velvet-morning",
    disc: 2,
    trackNumber: 1,
    title: "Some Velvet Morning",
    file: "11 - Some Velvet Morning.mp3",
    srt: "11 - Some Velvet Morning.srt",
    lrcName: "Some Velvet Morning",
    lrcDuration: 203,
    duration: "3:23",
    note: "Hypnotic cover of Lee Hazlewood & Nancy Sinatra's 1967 duet.",
    visual: VISUAL_ALISON_MV,
  },
  {
    id: "so-tired",
    disc: 2,
    trackNumber: 2,
    title: "So Tired",
    badge: "Single Version",
    file: "12 - So Tired (Single Version).mp3",
    srt: "12 - So Tired.srt",
    lrcName: "So Tired",
    lrcDuration: 244,
    duration: "4:04",
    note: "Originally released on the Outside Your Room EP (1993).",
    visual: VISUAL_CATCHBREEZE_MV,
  },
  {
    id: "moussaka-chaos",
    disc: 2,
    trackNumber: 3,
    title: "Moussaka Chaos",
    badge: "Single Version",
    file: "13 - Moussaka Chaos (Single Version).mp3",
    duration: "6:25",
    note: "Sprawling instrumental jam from the Outside Your Room EP.",
    visual: VISUAL_SPACESTATION_94,
  },
  {
    id: "in-mind",
    disc: 2,
    trackNumber: 4,
    title: "In Mind",
    badge: "5 EP",
    file: "14 - In Mind (Single Version).mp3",
    srt: "14 - In Mind.srt",
    lrcName: "In Mind",
    lrcDuration: 226,
    duration: "3:46",
    note: "Lead cut from Slowdive's ambient-techno-leaning 5 EP (1993).",
    visual: VISUAL_29,
  },
  {
    id: "good-day-sunshine",
    disc: 2,
    trackNumber: 5,
    title: "Good Day Sunshine",
    badge: "5 EP",
    file: "15 - Good Day Sunshine (Single Version).mp3",
    duration: "5:09",
    note: "Sun-bleached instrumental drift from the 5 EP.",
    visual: VISUAL_SUNHITS_94,
  },
  {
    id: "missing-you",
    disc: 2,
    trackNumber: 6,
    title: "Missing You",
    badge: "5 EP",
    file: "16 - Missing You (Single Version).mp3",
    duration: "4:16",
    note: "Minimalist, spacious ballad from the 5 EP sessions.",
    visual: VISUAL_MACHINEGUN_94,
  },
  {
    id: "country-rain",
    disc: 2,
    trackNumber: 7,
    title: "Country Rain",
    badge: "5 EP",
    file: "17 - Country Rain (Single Version).mp3",
    srt: "17 - Country Rain.srt",
    lrcName: "Country Rain",
    lrcDuration: 215,
    duration: "3:35",
    note: "Sparse acoustic reflection closing the 5 EP.",
    visual: VISUAL_CATCHBREEZE_MV,
  },
  {
    id: "in-mind-bandulu",
    disc: 2,
    trackNumber: 8,
    title: "In Mind — Bandulu Remix (Out Mind)",
    badge: "5 EP Remix",
    file: "18 - In Mind (Bandulu Remix (Out Mind)).mp3",
    duration: "8:07",
    note: "Deep ambient-dub reworking by London trio Bandulu.",
    visual: VISUAL_SPACESTATION_94,
  },
  {
    id: "in-mind-reload",
    disc: 2,
    trackNumber: 9,
    title: "In Mind — Reload Remix (The 147 Take)",
    badge: "5 EP Remix",
    file: "19 - In Mind (Reload Remix (The 147 Take)).mp3",
    duration: "10:27",
    note: "Expansive ambient-techno reconstruction by Global Communication's Reload.",
    visual: VISUAL_26,
  },
];

assignRandomPoolVisuals(TRACKS);

// Paste your Cloudflare R2 public URL below (no trailing slash), e.g. "https://pub-xxxxxxxxxxxxxxxx.r2.dev"
// Localhost / 127.0.0.1 automatically continues reading from ./assets so offline testing keeps working.
export const REMOTE_ASSET_BASE = "https://hmi9pddybu0urcfz.public.blob.vercel-storage.com";

function resolveAssetBase() {
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const isLocal = host === "localhost" || host === "127.0.0.1";
  if (!REMOTE_ASSET_BASE || isLocal) return "./assets";
  return REMOTE_ASSET_BASE.replace(/\/+$/, "");
}

export function getAudioSrc(track) {
  return `${resolveAssetBase()}/audio/${encodeURIComponent(track.file)}`;
}

export function getLyricsSrc(track) {
  return track && track.srt ? `${resolveAssetBase()}/lyrics/${encodeURIComponent(track.srt)}` : null;
}
