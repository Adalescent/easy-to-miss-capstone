// Content for the Survey page ("Habit check-in").
//
// Edit the wording here and the page rebuilds from this file.
//
// GOOGLE FORM: to turn on the "Help this capstone" section, paste your links
// below. Leave them as "" to show a "coming soon" note instead.
//   GOOGLE_FORM_URL        The normal share link (forms.gle/... works).
//   GOOGLE_FORM_EMBED_URL  Optional. In Google Forms choose Send, then the
//                          embed tab (<>), and copy the address inside
//                          src="..." (it ends in ?embedded=true).
export const GOOGLE_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScPt2ldlPd7JMraRd7R0RjLoIBtrkZxY1dfW83hdKKNrW_ang/viewform?usp=header";
export const GOOGLE_FORM_EMBED_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScPt2ldlPd7JMraRd7R0RjLoIBtrkZxY1dfW83hdKKNrW_ang/viewform?embedded=true";

// How often a habit has shown up over the last few months.
export const scale = [
  { value: 0, label: "Rarely or never" },
  { value: 1, label: "Sometimes" },
  { value: 2, label: "Often" },
  { value: 3, label: "Almost always" },
];

// Each area groups everyday habits that can stem from several conditions.
// The "id" values in stemsFrom match the entries on the Information page, so
// the results can link straight to them.
export const surveyAreas = [
  {
    id: "focus",
    title: "Starting and finishing things",
    blurb:
      "How attention, follow-through, and keeping track of things show up day to day.",
    questions: [
      {
        id: "focus-1",
        text: "I start things with energy but have a hard time finishing them.",
      },
      {
        id: "focus-2",
        text: "I lose track of time, deadlines, or everyday items like my keys or phone.",
      },
      {
        id: "focus-3",
        text: "My mind drifts during conversations or class, even when I’m trying to listen.",
      },
    ],
    stemsFrom: [
      { id: "adhd", label: "ADHD" },
      { id: "anxiety", label: "Anxiety disorders" },
      { id: "depression", label: "Depression" },
      { id: "dissociation", label: "Dissociative experiences" },
    ],
    everyday:
      "Almost everyone loses focus on a tired or stressful day. What matters is a pattern that has lasted for months and keeps getting in the way.",
  },
  {
    id: "worry",
    title: "Worry and avoidance",
    blurb:
      "How worry can hide as carefulness, busyness, or a simple preference.",
    questions: [
      {
        id: "worry-1",
        text: "I over-prepare or double-check far more than a task really needs.",
      },
      {
        id: "worry-2",
        text: "I avoid certain places, people, or tasks and explain it away with a simple reason.",
      },
      {
        id: "worry-3",
        text: "My body reacts to stress (stomachaches, headaches, tense muscles, trouble sleeping) without a clear physical cause.",
      },
    ],
    stemsFrom: [
      { id: "anxiety", label: "Anxiety disorders" },
      { id: "social-anxiety", label: "Social anxiety" },
      { id: "ocd", label: "OCD" },
      { id: "depression", label: "Depression" },
    ],
    everyday:
      "Being careful is a strength. It is worth a closer look when the worry is hard to switch off or starts shrinking what you do.",
  },
  {
    id: "mood",
    title: "Mood and energy",
    blurb:
      "How low or high energy can look like laziness, irritability, or ambition.",
    questions: [
      {
        id: "mood-1",
        text: "I have lost interest in things I used to enjoy.",
      },
      {
        id: "mood-2",
        text: "I feel tired even after resting, or more irritable and on edge than usual.",
      },
      {
        id: "mood-3",
        text: "I go through stretches of needing very little sleep while feeling unusually energized, and then I crash.",
      },
    ],
    stemsFrom: [
      { id: "depression", label: "Depression" },
      { id: "bipolar", label: "Bipolar disorder" },
      { id: "anxiety", label: "Anxiety disorders" },
    ],
    everyday:
      "Low energy and short tempers happen with poor sleep, stress, and busy seasons. A closer look is worth it when it lasts for weeks and changes how you get through the day.",
    careNote:
      "If you ever feel hopeless or have thoughts of harming yourself, please reach out right now: call or text 988 (U.S.), any time.",
  },
  {
    id: "social",
    title: "Social energy and sensory load",
    blurb:
      "How being around people and taking in the world can cost more energy for some people.",
    questions: [
      {
        id: "social-1",
        text: "Time around other people leaves me drained, and I rehearse what to say beforehand.",
      },
      {
        id: "social-2",
        text: "I copy other people or use scripts to fit in, and it takes real effort.",
      },
      {
        id: "social-3",
        text: "Sounds, lights, textures, or crowds feel overwhelming in ways other people don’t seem to notice.",
      },
    ],
    stemsFrom: [
      { id: "autism", label: "Autism spectrum" },
      { id: "social-anxiety", label: "Social anxiety" },
      { id: "anxiety", label: "Anxiety disorders" },
    ],
    everyday:
      "Plenty of people find big groups tiring. It stands out when it is constant, takes real effort to hide, or comes with strong reactions to sound, light, or touch.",
  },
  {
    id: "loops",
    title: "Loops and routines",
    blurb:
      "How thoughts and routines can turn into loops that are hard to break.",
    questions: [
      {
        id: "loops-1",
        text: "Unwanted thoughts keep returning, and I check, count, repeat, or ask for reassurance to feel okay.",
      },
      {
        id: "loops-2",
        text: "I rely on routines or rituals and get very distressed when they are interrupted.",
      },
    ],
    stemsFrom: [
      { id: "ocd", label: "OCD" },
      { id: "anxiety", label: "Anxiety disorders" },
      { id: "autism", label: "Autism spectrum" },
    ],
    everyday:
      "Everyone has habits and superstitions. A loop is different when it feels hard to stop and eats up time or causes real distress.",
  },
  {
    id: "disconnect",
    title: "Feeling disconnected or different",
    blurb:
      "How a sense of distance from yourself, or a change in how you act, can go unnamed.",
    questions: [
      {
        id: "disconnect-1",
        text: "I zone out so completely that I lose time or can’t remember parts of my day.",
      },
      {
        id: "disconnect-2",
        text: "I feel detached from my body or my surroundings, as if things aren’t quite real.",
      },
      {
        id: "disconnect-3",
        text: "People close to me say I seem different than I used to, and I have been pulling away.",
      },
    ],
    stemsFrom: [
      { id: "dissociation", label: "Dissociative experiences" },
      { id: "depression", label: "Depression" },
      { id: "schizophrenia", label: "Schizophrenia spectrum (early signs)" },
    ],
    everyday:
      "Spacing out in a boring class is normal. Losing time, feeling unreal, or noticeable changes from how you used to be are worth bringing to a professional.",
  },
];
