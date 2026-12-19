// Extra content for the mini-games on the Play page (app/play).
//
// The wording of every sign and every "often mistaken for" line comes straight
// from app/data/disorders.js, so editing the Information page also updates the
// games. This file only holds the small extras the games need.

// ---- Sign Sorter ---------------------------------------------------------
// For each line, the ids of conditions that would make a *confusing* wrong
// answer (because the sign genuinely overlaps with them in real life). The game
// never offers these as choices for that line. Lists are in the same order as
// the "signs" arrays in disorders.js; "mistaken" is the "often mistaken for" line.
export const sorterNot = {
  anxiety: {
    signs: [["ocd", "social-anxiety"], ["social-anxiety", "ocd", "autism"], ["depression", "bipolar"], ["depression", "adhd", "bipolar"]],
    mistaken: ["ocd", "social-anxiety"],
  },
  "social-anxiety": {
    signs: [["autism", "depression", "schizophrenia", "anxiety"], ["autism", "anxiety", "ocd"], ["anxiety"], ["autism", "anxiety"]],
    mistaken: ["autism", "schizophrenia"],
  },
  depression: {
    signs: [["schizophrenia", "bipolar"], ["autism", "bipolar", "anxiety"], ["anxiety", "bipolar", "adhd"], ["anxiety"]],
    mistaken: ["adhd", "schizophrenia"],
  },
  bipolar: {
    signs: [["adhd", "anxiety"], ["adhd"], ["anxiety", "adhd", "ocd"], ["depression"]],
    mistaken: ["depression", "adhd"],
  },
  adhd: {
    signs: [["depression", "bipolar"], ["dissociation", "depression"], ["dissociation"], ["depression"]],
    mistaken: ["depression"],
  },
  autism: {
    signs: [["social-anxiety"], ["ocd", "adhd"], ["anxiety", "social-anxiety"], ["depression", "social-anxiety", "anxiety"]],
    mistaken: ["social-anxiety"],
  },
  ocd: {
    signs: [["anxiety", "autism"], ["anxiety", "social-anxiety"], ["anxiety", "social-anxiety"], ["anxiety"]],
    mistaken: ["anxiety", "autism"],
  },
  dissociation: {
    signs: [["adhd", "depression"], ["depression", "schizophrenia"], ["schizophrenia", "depression"], ["adhd"], ["depression", "bipolar", "anxiety", "adhd"]],
    mistaken: ["adhd"],
  },
  schizophrenia: {
    signs: [["depression", "social-anxiety", "autism"], ["adhd", "depression", "anxiety"], ["dissociation", "ocd", "bipolar"], ["depression", "bipolar", "dissociation", "autism"]],
    mistaken: ["depression", "bipolar", "anxiety"],
  },
};

// ---- Memory Match --------------------------------------------------------
// One short, plain label per condition, paraphrasing one of its signs.
export const matchLabels = {
  anxiety: "Seen as “high-strung”",
  "social-anxiety": "Called “shy,” but it feels like dread",
  depression: "Tiredness that rest doesn’t fix",
  bipolar: "Little sleep, lots of energy",
  adhd: "Starts projects, struggles to finish",
  autism: "Deep, focused interests",
  ocd: "Silent mental rituals",
  dissociation: "Feeling detached from your body",
  schizophrenia: "Slowly pulling away from usual life",
};
