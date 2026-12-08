// Educational, paraphrased summaries drawn from the sources listed on the
// Sources page (primarily the Noba Project psychology modules, WHO, NIMH,
// and NAMI). General information only — not diagnostic criteria.

export const disorders = [
  {
    id: "anxiety",
    name: "Anxiety Disorders",
    tag: "Very common",
    overview:
      "Anxiety disorders involve worry or fear that is persistent, hard to switch off, and out of proportion to the situation. Because worry can look like carefulness, they are often mistaken for a personality trait rather than a condition that responds to support.",
    signs: [
      "Over-preparing or double-checking far beyond what a task needs",
      "Avoiding situations, then explaining it as a simple “preference”",
      "Physical complaints — stomachaches, headaches, muscle tension, trouble sleeping",
      "Restlessness or irritability that others read as being “high-strung”",
    ],
    mistaken:
      "Often waved off as being a perfectionist, a worrier, or “just stressed,” which can delay getting help that works.",
    source: { label: "Noba Project — Anxiety & Related Disorders; WHO", href: "https://nobaproject.com/modules/anxiety-and-related-disorders" },
  },
  {
    id: "social-anxiety",
    name: "Social Anxiety",
    tag: "Under-recognized",
    overview:
      "Social anxiety is an intense fear of being judged or embarrassed in social or performance situations. The avoidance it creates is quiet, so it is easy to read as someone simply being reserved.",
    signs: [
      "Turning down invitations or staying on the edge of groups",
      "Rehearsing conversations or messages before sending them",
      "Blushing, sweating, or a racing heart in ordinary social moments",
      "Being described as “shy” when the experience is closer to dread",
    ],
    mistaken:
      "Frequently mistaken for aloofness, coldness, or rudeness, when the person is actually overwhelmed.",
    source: { label: "Noba Project — Social Anxiety", href: "https://nobaproject.com/modules/anxiety-and-related-disorders" },
  },
  {
    id: "depression",
    name: "Depression & Mood",
    tag: "Very common",
    overview:
      "Depression is more than sadness. It can flatten interest, energy, sleep, appetite, and focus for weeks at a time. In many people — especially teens — it shows up as irritability or numbness rather than tears.",
    signs: [
      "Losing interest in things once enjoyed, reframed as being “too busy”",
      "Constant tiredness that rest doesn’t fix",
      "Irritability or a short fuse, particularly in younger people",
      "Aches, pains, or stomach issues with no clear physical cause",
    ],
    mistaken:
      "Often read as laziness, a bad attitude, or a phase, which adds shame to an already heavy load.",
    source: { label: "Noba Project — Mood Disorders; WHO", href: "https://nobaproject.com/modules/mood-disorders" },
  },
  {
    id: "bipolar",
    name: "Bipolar Disorder",
    tag: "Easily missed",
    overview:
      "Bipolar disorder involves shifts between low (depressive) periods and elevated (hypomanic or manic) periods. The “up” phases can feel productive and go unnoticed, so only the low phases get attention.",
    signs: [
      "Stretches of needing little sleep while feeling energized and fast",
      "Bursts of big plans, spending, or risk-taking between low periods",
      "Rapid speech and racing thoughts that others call “being on a roll”",
      "A pattern of highs and lows over time, not just one bad week",
    ],
    mistaken:
      "The high periods are often praised as ambition or dismissed as moodiness, so the pattern is missed for years.",
    source: { label: "Noba Project — Mood Disorders", href: "https://nobaproject.com/modules/mood-disorders" },
  },
  {
    id: "adhd",
    name: "ADHD",
    tag: "Often overlooked",
    overview:
      "ADHD affects attention, impulse control, and activity level. The mainly-inattentive form has no obvious hyperactivity, so it is regularly missed — especially in girls and adults who have learned to cover for it.",
    signs: [
      "Starting projects with energy but struggling to finish them",
      "Losing track of time, deadlines, and everyday items",
      "Daydreaming or “zoning out” during conversations and class",
      "Careless mistakes that look like not caring, but aren’t",
    ],
    mistaken:
      "Commonly labeled as lazy, careless, or “not trying hard enough,” which misses a very treatable condition.",
    source: { label: "Noba Project — ADHD; Child Mind Institute", href: "https://nobaproject.com/modules/adhd-and-behavior-disorders" },
  },
  {
    id: "autism",
    name: "Autism Spectrum",
    tag: "Often masked",
    overview:
      "Autism is a spectrum of differences in social communication and sensory processing. Many autistic people “mask” — copying social scripts to blend in — which hides how much effort daily interaction takes.",
    signs: [
      "Relying on rehearsed phrases or scripts to get through socializing",
      "Deep, focused interests that bring real comfort and expertise",
      "Strong reactions to sound, light, texture, or crowds",
      "Exhaustion or shutdown after long periods of socializing",
    ],
    mistaken:
      "Often read as shyness, quirkiness, or rudeness, so support and understanding arrive late — or never.",
    source: { label: "Noba Project — Autism Spectrum Disorder", href: "https://nobaproject.com/modules/autism-spectrum-disorder" },
  },
  {
    id: "ocd",
    name: "OCD",
    tag: "Misunderstood",
    overview:
      "Obsessive-compulsive disorder pairs unwanted intrusive thoughts (obsessions) with repeated behaviors or mental acts (compulsions) done to ease the distress. It is not about being tidy — it is a loop that is hard to break.",
    signs: [
      "Silent mental rituals — counting, repeating phrases, reviewing",
      "Seeking reassurance over and over about the same worry",
      "Avoiding people, places, or objects that trigger the thoughts",
      "Checking things well past the point of certainty",
    ],
    mistaken:
      "Trivialized by the phrase “so OCD” about neatness, which erases how distressing the real condition is.",
    source: { label: "Noba Project — Anxiety & Related Disorders", href: "https://nobaproject.com/modules/anxiety-and-related-disorders" },
  },
  {
    id: "dissociation",
    name: "Dissociative Experiences",
    tag: "Rarely named",
    overview:
      "Dissociation is a disconnection in memory, identity, or the sense of reality, often tied to stress or trauma. Milder forms are common and quietly disruptive, and are seldom recognized for what they are.",
    signs: [
      "“Spacing out” so completely that time or events go missing",
      "Feeling detached from your own body or emotions",
      "A sense that surroundings are dreamlike or unreal",
      "Gaps in memory for ordinary daily events",
    ],
    mistaken:
      "Usually chalked up to daydreaming, forgetfulness, or being “scattered.”",
    source: { label: "Noba Project — Dissociative Disorders", href: "https://nobaproject.com/browse-content" },
  },
  {
    id: "schizophrenia",
    name: "Schizophrenia Spectrum",
    tag: "Subtle early signs",
    overview:
      "Conditions on the schizophrenia spectrum affect thinking, perception, and emotion. The earliest phase can be quiet — a slow change in functioning long before anything obvious — which is exactly when support helps most.",
    signs: [
      "Gradual social withdrawal and pulling away from usual activities",
      "New difficulty with focus, motivation, or daily functioning",
      "Unusual beliefs or perceptions that are hard to talk about",
      "A noticeable shift from how someone used to be",
    ],
    mistaken:
      "Early changes are often blamed on stress or a personality shift, so recognition comes later than it should.",
    source: { label: "Noba Project — Schizophrenia Spectrum Disorders", href: "https://nobaproject.com/modules/schizophrenia-spectrum-disorders" },
  },
];
