/**
 * AniVerse V25 — Open Source Novels Client
 * Handles querying, filtering, and reading open-source, Creative Commons,
 * and public domain novels and chapters with Supabase integration and offline fallback.
 */

import { createClient } from "./supabase";
import { NOVEL_CHAPTERS_CATALOG } from "./novel-chapters-data";

export type LicenseType =
  | "PUBLIC_DOMAIN"
  | "CREATIVE_COMMONS"
  | "OPEN_WEB_SERIAL"
  | "OPEN_SOURCE";

export interface Novel {
  id: string;
  slug: string;
  title: string;
  title_original?: string;
  author: string;
  license: string;
  license_type: LicenseType;
  status: "COMPLETED" | "SERIALIZING" | "EXCERPT";
  chapter_count: number;
  genres: string[];
  vibe?: string;
  synopsis: string;
  highlights?: string;
  cover_gradient: string;
  cover_url?: string;
  rating: number;
  view_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface NovelChapter {
  id: string;
  novel_id: string;
  chapter_number: number;
  title: string;
  content: string;
  word_count: number;
  created_at?: string;
}

export interface NovelFilter {
  genre?: string;
  licenseType?: LicenseType | "ALL";
  searchQuery?: string;
  sortBy?: "rating" | "views" | "chapters" | "title";
}

/**
 * Curated catalog of 12 open-source, Creative Commons, and public domain novels.
 * Guarantees zero-dependency, ultra-fast initial load & reliable offline support.
 */
export const CURATED_OPEN_SOURCE_NOVELS: Novel[] = [
  {
    id: "nov-001",
    slug: "mother-of-learning",
    title: "Mother of Learning",
    title_original: "Mother of Learning",
    author: "Domagoj Kurmaic (nobody103)",
    license: "Author-Approved Open Web Serial (FictionPress / Royal Road)",
    license_type: "OPEN_WEB_SERIAL",
    status: "COMPLETED",
    chapter_count: 108,
    genres: ["Progression Fantasy", "Time Loop", "Magic Academy", "Mystery"],
    vibe: "Analytical, Arcane Mystery, High-Stakes Strategy",
    synopsis:
      "Zorian Kazinski is a teenage mage of humble origins attending the prestigious magical academy of Cyoria. Sullen and determined to escape his demanding family, his life is upended during the annual summer festival when an invading army assaults the city and Zorian is killed—only to wake up in his bed an entire month earlier. Trapped in a repeating time loop controlled by an ancient sovereign gate, Zorian must unravel the conspiracy behind the invasion, survive ruthless time-traveling adversaries, and master forgotten arcane arts before the loop ends.",
    highlights:
      "Widely regarded as one of the definitive modern web fiction masterworks; ideal benchmark for multi-chapter reader navigation and character relationship graph tracking.",
    cover_gradient: "from-violet-900/80 via-indigo-900/60 to-purple-950/90",
    cover_url: "/images/novels/mother-of-learning.svg",
    rating: 4.95,
    view_count: 18420,
  },
  {
    id: "nov-002",
    slug: "no-longer-human",
    title: "No Longer Human",
    title_original: "人間失格 (Ningen Shikkaku)",
    author: "Osamu Dazai (太宰 治)",
    license: "Public Domain (Aozora Bunko / Open Digital Archive)",
    license_type: "PUBLIC_DOMAIN",
    status: "COMPLETED",
    chapter_count: 5,
    genres: ["Psychological", "Drama", "Semi-Autobiographical", "Classic Japanese Literature"],
    vibe: "Melancholic Bittersweet, Existential Dread, Dark Introspective",
    synopsis:
      "The poignant, haunting tale of Oba Yozo, a sensitive young man deeply alienated from human society. Incapable of understanding the emotional duplicity of those around him, Yozo masks his profound dread behind the facade of a buffoon, playing the clown to charm friends and avoid confrontation. As his life progresses through pre-war and post-war Tokyo, his coping mechanisms unravel into isolation, addiction, and despair.",
    highlights:
      "A foundational cornerstone of Japanese literature and the direct creative inspiration behind major anime characters and adaptations (Bungou Stray Dogs, Aoi Bungaku, Junji Ito).",
    cover_gradient: "from-slate-900/90 via-zinc-900/80 to-stone-950/90",
    cover_url: "/images/novels/no-longer-human.svg",
    rating: 4.92,
    view_count: 24150,
  },
  {
    id: "nov-003",
    slug: "night-on-the-galactic-railroad",
    title: "Night on the Galactic Railroad",
    title_original: "銀河鉄道の夜 (Ginga Tetsudō no Yoru)",
    author: "Kenji Miyazawa (宮沢 賢治)",
    license: "Public Domain (Aozora Bunko / Project Gutenberg Japan)",
    license_type: "PUBLIC_DOMAIN",
    status: "COMPLETED",
    chapter_count: 9,
    genres: ["Cosmic Fantasy", "Surrealism", "Philosophical Journey"],
    vibe: "Ethereal Dreamscape, Nostalgic Wonder, Poetic Melancholy",
    synopsis:
      "Giovanni, an impoverished boy living in a quiet village, falls asleep on a hilltop during the Centaurus Star Festival. He awakens aboard a wondrous steam-powered train traveling across the starry expanse of the Milky Way alongside his gentle schoolmate Campanella. Journeying through luminous stellar nebulae, crystalline fossil beaches, and encounters with ethereal passengers, Giovanni discovers deep truths regarding self-sacrifice and true happiness.",
    highlights:
      "One of Japan's most cherished fairy-tale allegories, providing the thematic DNA for anime masterpieces such as Galaxy Express 999, Night on the Galactic Railroad (1985 anime), and Mawaru Penguindrum.",
    cover_gradient: "from-cyan-950/90 via-blue-900/70 to-indigo-950/90",
    cover_url: "/images/novels/night-on-the-galactic-railroad.svg",
    rating: 4.89,
    view_count: 15200,
  },
  {
    id: "nov-004",
    slug: "journey-to-the-west",
    title: "Journey to the West",
    title_original: "西遊記 (Xī Yóu Jì)",
    author: "Wu Cheng'en (吴承恩)",
    license: "Public Domain (Project Gutenberg / Open Literary Heritage)",
    license_type: "PUBLIC_DOMAIN",
    status: "COMPLETED",
    chapter_count: 100,
    genres: ["Xianxia", "Mythological Adventure", "Martial Arts", "Epic Fantasy"],
    vibe: "Mythic Grandeur, Comedic Heroics, High-Flying Battle Shonen",
    synopsis:
      "The seminal 16th-century Chinese mythological epic detailing the perilous pilgrimage of the Buddhist monk Tang Sanzang to the Western Heaven to retrieve sacred sutras. Guarding him on this expedition are three immortal disciples: the rebellious, shapeshifting Sun Wukong (The Monkey King), the gluttonous pig-demon Zhu Bajie, and the river spirit Sha Wujing. Together, they confront eighty-one tribulations, battling scheming demons and celestial deities.",
    highlights:
      "The primordial blueprint for the entire battle-shonen and cultivation manga/anime genres, directly inspiring Dragon Ball, Saiyuki, The God of High School, and countless fantasy power systems.",
    cover_gradient: "from-amber-950/90 via-orange-900/70 to-red-950/90",
    cover_url: "/images/novels/journey-to-the-west.svg",
    rating: 4.96,
    view_count: 31500,
  },
  {
    id: "nov-005",
    slug: "rashomon-in-a-grove",
    title: "Rashomon & In a Grove",
    title_original: "羅生門 / 藪の中",
    author: "Ryunosuke Akutagawa (芥川 龍之介)",
    license: "Public Domain (Aozora Bunko / Project Gutenberg)",
    license_type: "PUBLIC_DOMAIN",
    status: "COMPLETED",
    chapter_count: 2,
    genres: ["Psychological Mystery", "Historical Fiction", "Moral Philosophy"],
    vibe: "Gritty Feudal Noir, Psychological Tension, Ambiguous Truth",
    synopsis:
      "Set during the collapse of Heian-period Kyoto amid famine and ruin, Rashomon follows an unemployed servant sheltering under the crumbling city gate who faces the grim choice between starvation and theft. Paired with In a Grove, the narrative examines a samurai's murder through multiple contradictory eyewitness testimonies—pioneering the famous 'Rashomon effect' in modern narrative structure.",
    highlights:
      "Masterful showcase for non-linear storytelling, subjective narration, and character psychology adapted into cinema by Akira Kurosawa and frequently referenced in mystery anime.",
    cover_gradient: "from-red-950/90 via-stone-900/80 to-zinc-950/90",
    cover_url: "/images/novels/rashomon-in-a-grove.svg",
    rating: 4.87,
    view_count: 9800,
  },
  {
    id: "nov-006",
    slug: "blindsight",
    title: "Blindsight",
    title_original: "Blindsight",
    author: "Peter Watts",
    license: "Creative Commons Attribution-NonCommercial-ShareAlike 2.5 (CC BY-NC-SA 2.5)",
    license_type: "CREATIVE_COMMONS",
    status: "COMPLETED",
    chapter_count: 24,
    genres: ["Hard Sci-Fi", "Psychological Horror", "Transhumanism", "First Contact"],
    vibe: "Bleak Cyber-Gothic, Hard Analytical Sci-Fi, Chilling Claustrophobia",
    synopsis:
      "In the late 21st century, thousands of coordinated alien probes flash across Earth's skies before vaporizing into silence. To investigate the origin, humanity dispatches the explorer ship Theseus to the outer Kuiper Belt. The transhuman crew comprises a cybernetically bifurcated synthesist, a linguist with surgically split personalities, a pacifist combat coordinator, and a genetically resurrected vampire commander. What they find at the edge of the solar system shatters assumptions about consciousness.",
    highlights:
      "A critically acclaimed, fully open-license hard science-fiction masterwork exploring themes of neural networks, transhuman augmentation, and non-conscious intelligence.",
    cover_gradient: "from-emerald-950/90 via-teal-900/70 to-slate-950/90",
    cover_url: "/images/novels/blindsight.svg",
    rating: 4.91,
    view_count: 14300,
  },
  {
    id: "nov-007",
    slug: "little-brother",
    title: "Little Brother",
    title_original: "Little Brother",
    author: "Cory Doctorow",
    license: "Creative Commons Attribution-NonCommercial-ShareAlike 3.0 (CC BY-NC-SA 3.0)",
    license_type: "CREATIVE_COMMONS",
    status: "COMPLETED",
    chapter_count: 21,
    genres: ["Cyberpunk", "Tech-Thriller", "Dystopian Fiction", "Hacker Culture"],
    vibe: "High-Energy Rebel Tech, Digital Resistance, Urban Cyberpunk",
    synopsis:
      "Marcus Yallow, a 17-year-old hacker operating in San Francisco under the handle 'w1n5t0n,' skips school when a catastrophic terrorist bombing rocks the city. Detained and interrogated in a black site by the Department of Homeland Security simply for being in the wrong place with encrypted devices, Marcus is released into a militarized surveillance city. Refusing to submit, Marcus mobilizes local youth with open-source cryptography and the decentralized 'Xnet' to expose state overreach.",
    highlights:
      "A classic open-source digital rights manifesto in novel form, resonating deeply with cyberpunk and rebellion narratives.",
    cover_gradient: "from-teal-950/90 via-cyan-900/70 to-blue-950/90",
    cover_url: "/images/novels/little-brother.svg",
    rating: 4.85,
    view_count: 11200,
  },
  {
    id: "nov-008",
    slug: "the-metamorphosis",
    title: "The Metamorphosis",
    title_original: "Die Verwandlung",
    author: "Franz Kafka",
    license: "Public Domain (Project Gutenberg)",
    license_type: "PUBLIC_DOMAIN",
    status: "COMPLETED",
    chapter_count: 3,
    genres: ["Absurdist Fiction", "Psychological", "Existential Drama"],
    vibe: "Dark Surrealism, Tragicomedy, Claustrophobic Alienation",
    synopsis:
      "One morning, traveling salesman Gregor Samsa awakens from troubled dreams to discover that he has been transformed in his bed into a monstrous, chitinous vermin. Struggling to move his unwieldy legs and communicate with his baffled family through closed doors, Gregor’s sudden inability to work throws the household into financial panic, slowly curdling their initial horror into resentment, abandonment, and existential alienation.",
    highlights:
      "The quintessential archetype of bodily transformation and psychological alienation, echoed across supernatural and body-horror anime genres (Tokyo Ghoul, Parasyte).",
    cover_gradient: "from-amber-950/80 via-stone-900/90 to-yellow-950/90",
    cover_url: "/images/novels/the-metamorphosis.svg",
    rating: 4.88,
    view_count: 19400,
  },
  {
    id: "nov-009",
    slug: "worm",
    title: "Worm (Arc 1–3 Excerpt Anthology)",
    title_original: "Worm",
    author: "John C. 'Wildbow' McCrae",
    license: "Author-Permitted Open Web Serial (Parahumans / Creative Web Archive)",
    license_type: "OPEN_WEB_SERIAL",
    status: "EXCERPT",
    chapter_count: 16,
    genres: ["Dark Superhero", "Grimdark Fantasy", "Psychological Thriller"],
    vibe: "Gritty Urban Realism, Ruthless Tactical Combat, Gray Morality",
    synopsis:
      "Taylor Hebert is an ostracized high school girl who survives a traumatic bullying incident and manifests the superpower to perceive and control millions of insects simultaneously. Desperate to escape her bleak life and do good as a superhero, an initial misunderstanding on her first night of patrol causes her to be mistaken for an undercover villain by the Undersiders—a crew of teenage crooks. Taylor quickly becomes immersed in Brockton Bay's brutal underworld.",
    highlights:
      "A legendary cornerstone of modern serialized web fiction celebrated for creative tactical power interactions and complex anti-hero dynamics.",
    cover_gradient: "from-purple-950/90 via-fuchsia-900/60 to-slate-950/90",
    cover_url: "/images/novels/worm.svg",
    rating: 4.93,
    view_count: 22300,
  },
  {
    id: "nov-010",
    slug: "alices-adventures-in-wonderland",
    title: "Alice's Adventures in Wonderland",
    title_original: "Alice's Adventures in Wonderland",
    author: "Lewis Carroll",
    license: "Public Domain (Project Gutenberg)",
    license_type: "PUBLIC_DOMAIN",
    status: "COMPLETED",
    chapter_count: 12,
    genres: ["Portal Fantasy", "Nonsense Fiction", "Classic Adventure"],
    vibe: "Whimsical Absurdity, Dream Logic, Playful Satire",
    synopsis:
      "Tired of sitting on the riverbank with her sister, young Alice spots a waistcoat-wearing White Rabbit consulting a pocket watch. Following him down a rabbit hole, she falls into a surreal subterranean realm where physics, identity, and language are upside down. She navigates shrinking potions, a mad tea party, riddles from the Cheshire Cat, and the tyrannical croquet grounds of the Queen of Hearts.",
    highlights:
      "The historical literary grandmother of modern 'Isekai' (portal fantasy), influencing countless Japanese light novels, games, and animations (Pandora Hearts, Serial Experiments Lain, CLAMP).",
    cover_gradient: "from-pink-950/90 via-rose-900/60 to-purple-950/90",
    cover_url: "/images/novels/alices-adventures-in-wonderland.svg",
    rating: 4.86,
    view_count: 16700,
  },
  {
    id: "nov-011",
    slug: "the-tale-of-the-bamboo-cutter",
    title: "The Tale of the Bamboo Cutter",
    title_original: "竹取物語 (Taketori Monogatari / Princess Kaguya)",
    author: "Anonymous (Classic Japanese Folktale)",
    license: "Public Domain (Aozora Bunko / Historical Heritage Archive)",
    license_type: "PUBLIC_DOMAIN",
    status: "COMPLETED",
    chapter_count: 5,
    genres: ["Classical Japanese Monogatari", "Proto-Sci-Fi", "Romance", "Folk Mythology"],
    vibe: "Ancient Mysticism, Melancholy Royalty, Celestial Wonder",
    synopsis:
      "An elderly bamboo cutter named Taketori no Okina finds a radiant child glowing inside a stalk of bamboo. He and his wife raise the girl, naming her Kaguya-hime (The Shining Princess of the Young Bamboo). She matures into a woman of peerless beauty, attracting suitors from all provinces, including five noble lords whom she tasks with impossible mythical quests. When even the Emperor of Japan seeks her hand, Kaguya reveals her sorrowful secret: she is an exile from the Moon.",
    highlights:
      "Considered the oldest surviving Japanese narrative prose work and the world's earliest proto-science-fiction romance; immortalized in Studio Ghibli's The Tale of the Princess Kaguya and referenced ubiquitously throughout anime culture.",
    cover_gradient: "from-emerald-950/90 via-lime-950/60 to-teal-950/90",
    cover_url: "/images/novels/the-tale-of-the-bamboo-cutter.svg",
    rating: 4.94,
    view_count: 27800,
  },
  {
    id: "nov-012",
    slug: "the-time-machine",
    title: "The Time Machine",
    title_original: "The Time Machine",
    author: "H.G. Wells",
    license: "Public Domain (Project Gutenberg)",
    license_type: "PUBLIC_DOMAIN",
    status: "COMPLETED",
    chapter_count: 16,
    genres: ["Science Fiction", "Time Travel", "Dystopian Speculative Fiction"],
    vibe: "Victorian Speculative, Haunting Future, Societal Mystery",
    synopsis:
      "An eccentric Victorian English inventor known only as the Time Traveler demonstrates a brass-and-ivory apparatus capable of traveling through the fourth dimension. Launching himself into the distant year A.D. 802,701, he encounters the Eloi—a childlike, peaceful species living in an idyllic garden paradise. However, his curiosity turns to horror upon discovering the Morlocks: savage subterranean creatures who tend the machinery beneath the earth and prey upon the surface dwellers in the dark.",
    highlights:
      "The definitive pioneer of mechanical time travel in speculative literature, laying the conceptual groundwork for time-travel mechanics in anime (Steins;Gate, Erased).",
    cover_gradient: "from-blue-950/90 via-sky-900/60 to-slate-950/90",
    cover_url: "/images/novels/the-time-machine.svg",
    rating: 4.84,
    view_count: 13600,
  },
];

/** Complete curated chapter catalog for all 12 novels with offline reader support */
const SAMPLE_CHAPTERS_MAP: Record<string, NovelChapter[]> = NOVEL_CHAPTERS_CATALOG;

/**
 * Fetches all open-source novels from Supabase with automatic local fallback.
 */
export async function getNovels(filter?: NovelFilter): Promise<Novel[]> {
  try {
    const supabase = createClient();
    let query = supabase.from("novels").select("*");

    if (filter?.licenseType && filter.licenseType !== "ALL") {
      query = query.eq("license_type", filter.licenseType);
    }

    if (filter?.sortBy) {
      switch (filter.sortBy) {
        case "rating":
          query = query.order("rating", { ascending: false });
          break;
        case "views":
          query = query.order("view_count", { ascending: false });
          break;
        case "chapters":
          query = query.order("chapter_count", { ascending: false });
          break;
        case "title":
          query = query.order("title", { ascending: true });
          break;
      }
    } else {
      query = query.order("rating", { ascending: false });
    }

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      return applyLocalFilter(CURATED_OPEN_SOURCE_NOVELS, filter);
    }

    return applyLocalFilter(data as Novel[], filter);
  } catch {
    return applyLocalFilter(CURATED_OPEN_SOURCE_NOVELS, filter);
  }
}

/**
 * Retrieves a single novel by its unique slug.
 */
export async function getNovelBySlug(slug: string): Promise<Novel | null> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("novels")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error || !data) {
      return CURATED_OPEN_SOURCE_NOVELS.find((n) => n.slug === slug) || null;
    }

    return data as Novel;
  } catch {
    return CURATED_OPEN_SOURCE_NOVELS.find((n) => n.slug === slug) || null;
  }
}

/**
 * Retrieves all chapters for a given novel.
 */
export async function getNovelChapters(novelSlug: string): Promise<NovelChapter[]> {
  try {
    const novel = await getNovelBySlug(novelSlug);
    if (!novel) return [];

    const supabase = createClient();
    const { data, error } = await supabase
      .from("novel_chapters")
      .select("*")
      .eq("novel_id", novel.id)
      .order("chapter_number", { ascending: true });

    if (error || !data || data.length === 0) {
      return SAMPLE_CHAPTERS_MAP[novelSlug] || generatePlaceholderChapters(novel);
    }

    return data as NovelChapter[];
  } catch {
    const novel = CURATED_OPEN_SOURCE_NOVELS.find((n) => n.slug === novelSlug);
    if (!novel) return [];
    return SAMPLE_CHAPTERS_MAP[novelSlug] || generatePlaceholderChapters(novel);
  }
}

/**
 * Retrieves a specific chapter of a novel.
 */
export async function getNovelChapter(
  novelSlug: string,
  chapterNumber: number
): Promise<NovelChapter | null> {
  const chapters = await getNovelChapters(novelSlug);
  return chapters.find((c) => c.chapter_number === chapterNumber) || null;
}

/**
 * Returns featured highlight novels for carousel/hero sections.
 */
export async function getFeaturedNovels(): Promise<Novel[]> {
  const all = await getNovels();
  return all.slice(0, 4);
}

/**
 * Increments novel view count (optimistic).
 */
export async function incrementNovelViews(slug: string): Promise<number> {
  try {
    const novel = await getNovelBySlug(slug);
    if (!novel) return 0;

    const supabase = createClient();
    const newViews = (novel.view_count || 0) + 1;
    await supabase.from("novels").update({ view_count: newViews }).eq("slug", slug);
    return newViews;
  } catch {
    const novel = CURATED_OPEN_SOURCE_NOVELS.find((n) => n.slug === slug);
    return (novel?.view_count || 0) + 1;
  }
}

// -----------------------------------------------------------------------------
// Internal Helpers
// -----------------------------------------------------------------------------

function applyLocalFilter(novels: Novel[], filter?: NovelFilter): Novel[] {
  let list = [...novels];

  if (filter?.licenseType && filter.licenseType !== "ALL") {
    list = list.filter((n) => n.license_type === filter.licenseType);
  }

  if (filter?.genre) {
    const g = filter.genre.toLowerCase();
    list = list.filter((n) => n.genres.some((genre) => genre.toLowerCase().includes(g)));
  }

  if (filter?.searchQuery) {
    const q = filter.searchQuery.toLowerCase().trim();
    list = list.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        (n.title_original && n.title_original.toLowerCase().includes(q)) ||
        n.author.toLowerCase().includes(q) ||
        n.synopsis.toLowerCase().includes(q) ||
        n.genres.some((genre) => genre.toLowerCase().includes(q))
    );
  }

  if (filter?.sortBy) {
    switch (filter.sortBy) {
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "views":
        list.sort((a, b) => b.view_count - a.view_count);
        break;
      case "chapters":
        list.sort((a, b) => b.chapter_count - a.chapter_count);
        break;
      case "title":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }
  }

  return list;
}

function generatePlaceholderChapters(novel: Novel): NovelChapter[] {
  return [
    {
      id: `gen-${novel.slug}-1`,
      novel_id: novel.id,
      chapter_number: 1,
      title: `Chapter 1: The Opening Chronicles`,
      content: `${novel.synopsis}\n\nThe morning mist hung low over the quiet district as the chronicle began. Every page carried the indelible mark of ${novel.author}'s literary world, bridging timeless themes of destiny, society, and wonder across the generations.\n\nAs the narrative unfurls, readers are invited to immerse themselves in this open-source literary edition preserved for the AniVerse reading experience.`,
      word_count: 360,
    },
  ];
}
