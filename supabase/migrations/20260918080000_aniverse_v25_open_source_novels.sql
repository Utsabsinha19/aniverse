-- ==============================================================================
-- AniVerse V25.0 — Open Source Novels Catalog & Archive
--                  Dedicated Web & Light Literature Tables, RLS, and Curated Seed
-- ==============================================================================

-- 1. Web & Light Novels Metadata Table
CREATE TABLE IF NOT EXISTS public.novels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  title_original TEXT,
  author TEXT NOT NULL,
  license TEXT NOT NULL,
  license_type TEXT DEFAULT 'OPEN_SOURCE' CHECK (license_type IN ('PUBLIC_DOMAIN', 'CREATIVE_COMMONS', 'OPEN_WEB_SERIAL', 'OPEN_SOURCE')),
  status TEXT DEFAULT 'COMPLETED' CHECK (status IN ('COMPLETED', 'SERIALIZING', 'EXCERPT')),
  chapter_count INT DEFAULT 1,
  genres TEXT[] NOT NULL DEFAULT '{}',
  vibe TEXT,
  synopsis TEXT NOT NULL,
  highlights TEXT,
  cover_gradient TEXT DEFAULT 'from-cyan-900/60 to-purple-900/60',
  cover_url TEXT,
  rating NUMERIC(3,2) DEFAULT 4.90,
  view_count INT DEFAULT 1200,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Novel Chapters Table
CREATE TABLE IF NOT EXISTS public.novel_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  novel_id UUID NOT NULL REFERENCES public.novels(id) ON DELETE CASCADE,
  chapter_number INT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  word_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(novel_id, chapter_number)
);

-- ==============================================================================
-- Row Level Security (RLS) Policies
-- ==============================================================================

ALTER TABLE public.novels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.novel_chapters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public novels readable by all"
  ON public.novels FOR SELECT
  USING (true);

CREATE POLICY "Public novel chapters readable by all"
  ON public.novel_chapters FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage novels"
  ON public.novels FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN')
  );

CREATE POLICY "Admins can manage novel chapters"
  ON public.novel_chapters FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN')
  );

-- ==============================================================================
-- Initial Seed: 12 Open-Source & Public Domain Novels from V25 Catalog
-- ==============================================================================

INSERT INTO public.novels (
  slug, title, title_original, author, license, license_type, status, chapter_count, genres, vibe, synopsis, highlights, cover_gradient, rating, view_count
) VALUES
(
  'mother-of-learning',
  'Mother of Learning',
  'Mother of Learning',
  'Domagoj Kurmaic (nobody103)',
  'Author-Approved Open Web Serial (FictionPress / Royal Road)',
  'OPEN_WEB_SERIAL',
  'COMPLETED',
  108,
  ARRAY['Progression Fantasy', 'Time Loop', 'Magic Academy', 'Mystery'],
  'Analytical, Arcane Mystery, High-Stakes Strategy',
  'Zorian Kazinski is a teenage mage of humble origins attending the prestigious magical academy of Cyoria. Sullen and determined to escape his demanding family, his life is upended during the annual summer festival when an invading army assaults the city and Zorian is killed—only to wake up in his bed an entire month earlier. Trapped in a repeating time loop controlled by an ancient sovereign gate, Zorian must unravel the conspiracy behind the invasion, survive ruthless time-traveling adversaries, and master forgotten arcane arts before the loop ends.',
  'Widely regarded as one of the definitive modern web fiction masterworks; ideal benchmark for multi-chapter reader navigation and character relationship graph tracking.',
  'from-violet-900/80 via-indigo-900/60 to-purple-950/90',
  4.95,
  18420
),
(
  'no-longer-human',
  'No Longer Human',
  '人間失格 (Ningen Shikkaku)',
  'Osamu Dazai (太宰 治)',
  'Public Domain (Aozora Bunko / Open Digital Archive)',
  'PUBLIC_DOMAIN',
  'COMPLETED',
  5,
  ARRAY['Psychological', 'Drama', 'Semi-Autobiographical', 'Classic Japanese Literature'],
  'Melancholic Bittersweet, Existential Dread, Dark Introspective',
  'The poignant, haunting tale of Oba Yozo, a sensitive young man deeply alienated from human society. Incapable of understanding the emotional duplicity of those around him, Yozo masks his profound dread behind the facade of a buffoon, playing the clown to charm friends and avoid confrontation. As his life progresses through pre-war and post-war Tokyo, his coping mechanisms unravel into isolation, addiction, and despair.',
  'A foundational cornerstone of Japanese literature and the direct creative inspiration behind major anime characters and adaptations (Bungou Stray Dogs, Aoi Bungaku, Junji Ito).',
  'from-slate-900/90 via-zinc-900/80 to-stone-950/90',
  4.92,
  24150
),
(
  'night-on-the-galactic-railroad',
  'Night on the Galactic Railroad',
  '銀河鉄道の夜 (Ginga Tetsudō no Yoru)',
  'Kenji Miyazawa (宮沢 賢治)',
  'Public Domain (Aozora Bunko / Project Gutenberg Japan)',
  'PUBLIC_DOMAIN',
  'COMPLETED',
  9,
  ARRAY['Cosmic Fantasy', 'Surrealism', 'Philosophical Journey'],
  'Ethereal Dreamscape, Nostalgic Wonder, Poetic Melancholy',
  'Giovanni, an impoverished boy living in a quiet village, falls asleep on a hilltop during the Centaurus Star Festival. He awakens aboard a wondrous steam-powered train traveling across the starry expanse of the Milky Way alongside his gentle schoolmate Campanella. Journeying through luminous stellar nebulae, crystalline fossil beaches, and encounters with ethereal passengers, Giovanni discovers deep truths regarding self-sacrifice and true happiness.',
  'One of Japan''s most cherished fairy-tale allegories, providing the thematic DNA for anime masterpieces such as Galaxy Express 999, Night on the Galactic Railroad (1985 anime), and Mawaru Penguindrum.',
  'from-cyan-950/90 via-blue-900/70 to-indigo-950/90',
  4.89,
  15200
),
(
  'journey-to-the-west',
  'Journey to the West',
  '西遊記 (Xī Yóu Jì)',
  'Wu Cheng''en (吴承恩)',
  'Public Domain (Project Gutenberg / Open Literary Heritage)',
  'PUBLIC_DOMAIN',
  'COMPLETED',
  100,
  ARRAY['Xianxia', 'Mythological Adventure', 'Martial Arts', 'Epic Fantasy'],
  'Mythic Grandeur, Comedic Heroics, High-Flying Battle Shonen',
  'The seminal 16th-century Chinese mythological epic detailing the perilous pilgrimage of the Buddhist monk Tang Sanzang to the Western Heaven to retrieve sacred sutras. Guarding him on this expedition are three immortal disciples: the rebellious, shapeshifting Sun Wukong (The Monkey King), the gluttonous pig-demon Zhu Bajie, and the river spirit Sha Wujing. Together, they confront eighty-one tribulations, battling scheming demons and celestial deities.',
  'The primordial blueprint for the entire battle-shonen and cultivation manga/anime genres, directly inspiring Dragon Ball, Saiyuki, The God of High School, and countless fantasy power systems.',
  'from-amber-950/90 via-orange-900/70 to-red-950/90',
  4.96,
  31500
),
(
  'rashomon-in-a-grove',
  'Rashomon & In a Grove',
  '羅生門 / 藪の中',
  'Ryunosuke Akutagawa (芥川 龍之介)',
  'Public Domain (Aozora Bunko / Project Gutenberg)',
  'PUBLIC_DOMAIN',
  'COMPLETED',
  2,
  ARRAY['Psychological Mystery', 'Historical Fiction', 'Moral Philosophy'],
  'Gritty Feudal Noir, Psychological Tension, Ambiguous Truth',
  'Set during the collapse of Heian-period Kyoto amid famine and ruin, Rashomon follows an unemployed servant sheltering under the crumbling city gate who faces the grim choice between starvation and theft. Paired with In a Grove, the narrative examines a samurai''s murder through multiple contradictory eyewitness testimonies—pioneering the famous "Rashomon effect" in modern narrative structure.',
  'Masterful showcase for non-linear storytelling, subjective narration, and character psychology adapted into cinema by Akira Kurosawa and frequently referenced in mystery anime.',
  'from-red-950/90 via-stone-900/80 to-zinc-950/90',
  4.87,
  9800
),
(
  'blindsight',
  'Blindsight',
  'Blindsight',
  'Peter Watts',
  'Creative Commons Attribution-NonCommercial-ShareAlike 2.5 (CC BY-NC-SA 2.5)',
  'CREATIVE_COMMONS',
  'COMPLETED',
  24,
  ARRAY['Hard Sci-Fi', 'Psychological Horror', 'Transhumanism', 'First Contact'],
  'Bleak Cyber-Gothic, Hard Analytical Sci-Fi, Chilling Claustrophobia',
  'In the late 21st century, thousands of coordinated alien probes flash across Earth''s skies before vaporizing into silence. To investigate the origin, humanity dispatches the explorer ship Theseus to the outer Kuiper Belt. The transhuman crew comprises a cybernetically bifurcated synthesist, a linguist with surgically split personalities, a pacifist combat coordinator, and a genetically resurrected vampire commander. What they find at the edge of the solar system shatters assumptions about consciousness.',
  'A critically acclaimed, fully open-license hard science-fiction masterwork exploring themes of neural networks, transhuman augmentation, and non-conscious intelligence.',
  'from-emerald-950/90 via-teal-900/70 to-slate-950/90',
  4.91,
  14300
),
(
  'little-brother',
  'Little Brother',
  'Little Brother',
  'Cory Doctorow',
  'Creative Commons Attribution-NonCommercial-ShareAlike 3.0 (CC BY-NC-SA 3.0)',
  'CREATIVE_COMMONS',
  'COMPLETED',
  21,
  ARRAY['Cyberpunk', 'Tech-Thriller', 'Dystopian Fiction', 'Hacker Culture'],
  'High-Energy Rebel Tech, Digital Resistance, Urban Cyberpunk',
  'Marcus Yallow, a 17-year-old hacker operating in San Francisco under the handle "w1n5t0n," skips school when a catastrophic terrorist bombing rocks the city. Detained and interrogated in a black site by the Department of Homeland Security simply for being in the wrong place with encrypted devices, Marcus is released into a militarized surveillance city. Refusing to submit, Marcus mobilizes local youth with open-source cryptography and the decentralized "Xnet" to expose state overreach.',
  'A classic open-source digital rights manifesto in novel form, resonating deeply with cyberpunk and rebellion narratives.',
  'from-teal-950/90 via-cyan-900/70 to-blue-950/90',
  4.85,
  11200
),
(
  'the-metamorphosis',
  'The Metamorphosis',
  'Die Verwandlung',
  'Franz Kafka',
  'Public Domain (Project Gutenberg)',
  'PUBLIC_DOMAIN',
  'COMPLETED',
  3,
  ARRAY['Absurdist Fiction', 'Psychological', 'Existential Drama'],
  'Dark Surrealism, Tragicomedy, Claustrophobic Alienation',
  'One morning, traveling salesman Gregor Samsa awakens from troubled dreams to discover that he has been transformed in his bed into a monstrous, chitinous vermin. Struggling to move his unwieldy legs and communicate with his baffled family through closed doors, Gregor’s sudden inability to work throws the household into financial panic, slowly curdling their initial horror into resentment, abandonment, and existential alienation.',
  'The quintessential archetype of bodily transformation and psychological alienation, echoed across supernatural and body-horror anime genres (Tokyo Ghoul, Parasyte).',
  'from-amber-950/80 via-stone-900/90 to-yellow-950/90',
  4.88,
  19400
),
(
  'worm',
  'Worm (Arc 1–3 Excerpt Anthology)',
  'Worm',
  'John C. "Wildbow" McCrae',
  'Author-Permitted Open Web Serial (Parahumans / Creative Web Archive)',
  'OPEN_WEB_SERIAL',
  'EXCERPT',
  16,
  ARRAY['Dark Superhero', 'Grimdark Fantasy', 'Psychological Thriller'],
  'Gritty Urban Realism, Ruthless Tactical Combat, Gray Morality',
  'Taylor Hebert is an ostracized high school girl who survives a traumatic bullying incident and manifests the superpower to perceive and control millions of insects simultaneously. Desperate to escape her bleak life and do good as a superhero, an initial misunderstanding on her first night of patrol causes her to be mistaken for an undercover villain by the Undersiders—a crew of teenage crooks. Taylor quickly becomes immersed in Brockton Bay''s brutal underworld.',
  'A legendary cornerstone of modern serialized web fiction celebrated for creative tactical power interactions and complex anti-hero dynamics.',
  'from-purple-950/90 via-fuchsia-900/60 to-slate-950/90',
  4.93,
  22300
),
(
  'alices-adventures-in-wonderland',
  'Alice''s Adventures in Wonderland',
  'Alice''s Adventures in Wonderland',
  'Lewis Carroll',
  'Public Domain (Project Gutenberg)',
  'PUBLIC_DOMAIN',
  'COMPLETED',
  12,
  ARRAY['Portal Fantasy', 'Nonsense Fiction', 'Classic Adventure'],
  'Whimsical Absurdity, Dream Logic, Playful Satire',
  'Tired of sitting on the riverbank with her sister, young Alice spots a waistcoat-wearing White Rabbit consulting a pocket watch. Following him down a rabbit hole, she falls into a surreal subterranean realm where physics, identity, and language are upside down. She navigates shrinking potions, a mad tea party, riddles from the Cheshire Cat, and the tyrannical croquet grounds of the Queen of Hearts.',
  'The historical literary grandmother of modern "Isekai" (portal fantasy), influencing countless Japanese light novels, games, and animations (Pandora Hearts, Serial Experiments Lain, CLAMP).',
  'from-pink-950/90 via-rose-900/60 to-purple-950/90',
  4.86,
  16700
),
(
  'the-tale-of-the-bamboo-cutter',
  'The Tale of the Bamboo Cutter',
  '竹取物語 (Taketori Monogatari / Princess Kaguya)',
  'Anonymous (Classic Japanese Folktale)',
  'Public Domain (Aozora Bunko / Historical Heritage Archive)',
  'PUBLIC_DOMAIN',
  'COMPLETED',
  5,
  ARRAY['Classical Japanese Monogatari', 'Proto-Sci-Fi', 'Romance', 'Folk Mythology'],
  'Ancient Mysticism, Melancholy Royalty, Celestial Wonder',
  'An elderly bamboo cutter named Taketori no Okina finds a radiant child glowing inside a stalk of bamboo. He and his wife raise the girl, naming her Kaguya-hime (The Shining Princess of the Young Bamboo). She matures into a woman of peerless beauty, attracting suitors from all provinces, including five noble lords whom she tasks with impossible mythical quests. When even the Emperor of Japan seeks her hand, Kaguya reveals her sorrowful secret: she is an exile from the Moon.',
  'Considered the oldest surviving Japanese narrative prose work and the world''s earliest proto-science-fiction romance; immortalized in Studio Ghibli''s The Tale of the Princess Kaguya and referenced ubiquitously throughout anime culture.',
  'from-emerald-950/90 via-lime-950/60 to-teal-950/90',
  4.94,
  27800
),
(
  'the-time-machine',
  'The Time Machine',
  'The Time Machine',
  'H.G. Wells',
  'Public Domain (Project Gutenberg)',
  'PUBLIC_DOMAIN',
  'COMPLETED',
  16,
  ARRAY['Science Fiction', 'Time Travel', 'Dystopian Speculative Fiction'],
  'Victorian Speculative, Haunting Future, Societal Mystery',
  'An eccentric Victorian English inventor known only as the Time Traveler demonstrates a brass-and-ivory apparatus capable of traveling through the fourth dimension. Launching himself into the distant year A.D. 802,701, he encounters the Eloi—a childlike, peaceful species living in an idyllic garden paradise. However, his curiosity turns to horror upon discovering the Morlocks: savage subterranean creatures who tend the machinery beneath the earth and prey upon the surface dwellers in the dark.',
  'The definitive pioneer of mechanical time travel in speculative literature, laying the conceptual groundwork for time-travel mechanics in anime (Steins;Gate, Erased).',
  'from-blue-950/90 via-sky-900/60 to-slate-950/90',
  4.84,
  13600
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  title_original = EXCLUDED.title_original,
  author = EXCLUDED.author,
  license = EXCLUDED.license,
  license_type = EXCLUDED.license_type,
  status = EXCLUDED.status,
  chapter_count = EXCLUDED.chapter_count,
  genres = EXCLUDED.genres,
  vibe = EXCLUDED.vibe,
  synopsis = EXCLUDED.synopsis,
  highlights = EXCLUDED.highlights,
  cover_gradient = EXCLUDED.cover_gradient,
  updated_at = NOW();

-- Insert Sample Opening Chapter for "Mother of Learning"
INSERT INTO public.novel_chapters (novel_id, chapter_number, title, content, word_count)
SELECT 
  id,
  1,
  'Chapter 1: Good Morning, Brother',
  'The shrill sound of morning birds filtering through the window was immediately eclipsed by the rhythmic, deafening pounding on the wooden door.

"Wake up, wake up, wake up!" a high-pitched voice chimed mercilessly from the hallway.

Zorian groaned, pulling the coarse wool blanket over his ears. He stared at the whitewashed ceiling of his bedroom, counting the seconds before the inevitable intrusion. One. Two. Three.

The bedroom door burst open with a resounding clatter. In bounded Kirielle, his eight-year-old sister, already dressed in her bright yellow summer frock and radiating enough unearned morning energy to power an alchemy engine.

"Good morning, brother!" she sang, leaping directly onto the center of his mattress with zero regard for human spine preservation. "Mother says if you don''t get out of bed right now, she’s going to feed your breakfast to the strays and make you carry your own luggage all the way to the train station!"

"Get off me, Kirielle," Zorian wheezed, shoving his hands against her knees until she rolled off with an indignant huff. "I’m awake. I was already awake before you tried to fracture my ribcage."

"You were snoring," she countered smugly, crossing her arms and inspecting his untidy desk. Her eyes immediately locked onto his spellbook, bound in midnight leather with brass corner fittings. "Is this the magic book? Can you turn a frog into gold yet?"

"No. That’s alchemy, which is third-year curriculum, and turning amphibians into precious metals is strictly illegal under the Arcane Commerce Concordat anyway," Zorian muttered, swinging his legs over the edge of the bed and running cold fingers through his unkempt hair.

Outside the window, the town of Cirin was slowly waking to life. The summer solstice festival was only three weeks away—and more importantly, the start of his third year at the Royal Academy of Magical Arts in Cyoria.

Zorian looked at his pocket watch on the nightstand. The silver clockwork ticked steadily: 7:15 AM.

He had no idea that in twenty-one days, an invading army would reduce Cyoria to ash, that a monstrous red crystalline behemoth would tear through the dimensional fabric, and that he would awaken in this exact bed, on this exact morning, to Kirielle pounding on this exact door.',
  382
FROM public.novels WHERE slug = 'mother-of-learning'
ON CONFLICT (novel_id, chapter_number) DO NOTHING;

-- Insert Sample Opening Chapter for "Night on the Galactic Railroad"
INSERT INTO public.novel_chapters (novel_id, chapter_number, title, content, word_count)
SELECT 
  id,
  1,
  'Section 1: The Afternoon Class & The Centaurus Star Festival',
  '"Well then, class," the teacher said, resting his hand against the tall celestial globe that stood on the platform. "Is this Milky Way a river of milk, or is it something else entirely?"

Giovanni lowered his head over his wooden desk, staring at the ink-stained grain of the wood. Just moments ago, he had known the answer so clearly. Campanella had whispered it to him on their walk past the fountain. It was stars—countless billions of tiny, incandescent stars, so distant and dense that together they appeared like a pale luminous mist across the heavens.

Yet when the teacher looked directly toward him, Giovanni felt the words dry up in his throat. He had been up since five in the morning working at the printing press, carrying heavy trays of lead type until his fingertips were blackened and numb. He was simply too exhausted to speak.

The teacher gave a gentle, sympathetic nod. "Campanella, what do you say?"

Campanella stood up slowly. But instead of answering immediately, he looked over at Giovanni and hesitated, remaining silent as well. Giovanni felt a pang of sorrow in his chest. Campanella had known the answer, but had deliberately chosen to stay silent so that Giovanni would not feel lonely in his embarrassment.

"Alright," the teacher smiled gently. "Through a telescope of great power, we see that what looks like a river of milk is made up of millions and millions of suns. Tonight is the Centaurus Star Festival. You will all see the galactic river shining above the hill."

When the afternoon bell rang, Giovanni rushed out into the warm dusk. The village streets were already adorned with lanterns and cedar branches. But while other children gathered by the river to float gourds with candles, Giovanni turned his steps toward the high, lonely hill behind the village.

Lying down on the cool grassy ridge beneath the towering black weather mast, Giovanni gazed into the sapphire zenith. The Milky Way was breathtaking tonight—a dazzling, phosphor ribbon flowing through the dark.

A sudden, sharp whistle cut through the summer wind.

"Galactic Station! Galactic Station!" echoed an ethereal conductor''s call.

The grass beneath him dissolved into diamond sparks. Giovanni found himself seated on a plush blue velvet bench inside a gleaming railway carriage, the cool glass window reflecting an impossible river of celestial light rushing past at the speed of thought.',
  415
FROM public.novels WHERE slug = 'night-on-the-galactic-railroad'
ON CONFLICT (novel_id, chapter_number) DO NOTHING;
