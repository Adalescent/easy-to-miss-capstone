/*
  The Give page (/donate): groups people can give to directly, and the
  "Support Easy to Miss" Stripe donation link.

  Every group below was checked on Dec 20, 2026:
    - it is a registered U.S. 501(c)(3) nonprofit,
    - an independent reviewer rates it well (CharityWatch, the BBB Wise Giving
      Alliance or Charity Navigator), or a state health directory lists it,
    - "give" is the group's own donation page (money goes straight to them;
      Easy to Miss never touches it).
  Re-check once a year: ratings change.
*/

export const GROUPS = [
  {
    id: "free",
    label: "Free help and free check-ins",
    intro: "These groups give their main service away for free, so your gift pays for someone else’s first step.",
  },
  {
    id: "therapy",
    label: "Therapy that costs less",
    intro: "Therapy can cost $80–$200 a session. These groups bring that down, or pay for it.",
  },
  {
    id: "awareness",
    label: "Awareness for young people",
    intro: "Prevention and talking about it early: in schools, colleges and student clubs.",
  },
];

export const ORGS = [
  {
    id: "mha",
    group: "free",
    name: "Mental Health America",
    price: "Free",
    does: "Free, anonymous online check-ins (screenings) for depression, anxiety, ADHD, PTSD, bipolar disorder and more, with next steps after each one. Millions of people take one every year.",
    try: { label: "Take a free screening", href: "https://screening.mhanational.org/screening-tools/" },
    trust: "Rated A (Top-Rated) by CharityWatch in March 2026 and accredited by the BBB Wise Giving Alliance in June 2026.",
    check: "https://www.charitywatch.org/charities/mental-health-america-mha",
    give: "https://mhanational.org/donate/",
    site: "mhanational.org",
  },
  {
    id: "ctl",
    group: "free",
    name: "Crisis Text Line",
    price: "Free",
    does: "Free, confidential support by text, 24/7: text HOME to 741741 to reach a trained volunteer Crisis Counselor. Every volunteer completes 30 hours of training.",
    trust: "Rated 4 stars by Charity Navigator. Registered nonprofit, EIN 46-5039599.",
    check: "https://www.charitynavigator.org/ein/465039599",
    give: "https://www.crisistextline.org/donate/",
    site: "crisistextline.org",
  },
  {
    id: "trevor",
    group: "free",
    name: "The Trevor Project",
    price: "Free",
    does: "Free, confidential crisis support for LGBTQ+ young people, 24/7: call 1-866-488-7386, text START to 678-678, or chat online.",
    trust: "Rated A− (Top-Rated) by CharityWatch in April 2025. Registered nonprofit, EIN 95-4681287.",
    check: "https://www.charitywatch.org/ratings-and-metrics/trevor-project/727",
    give: "https://www.thetrevorproject.org/donate/",
    site: "thetrevorproject.org",
  },
  {
    id: "nami",
    group: "free",
    name: "NAMI (National Alliance on Mental Illness)",
    price: "Free",
    does: "A free HelpLine (call 1-800-950-6264 or text “helpline” to 62640, weekdays 10 a.m.–10 p.m. Eastern) plus free classes and support groups for people and families.",
    trust: "Accredited by the BBB Wise Giving Alliance in July 2026. Registered nonprofit, EIN 43-1201653.",
    check: "https://give.org/charity-reviews/health/nami-in-arlington-va-326",
    give: "https://www.nami.org/get-involved/donate-to-nami/",
    site: "nami.org",
  },
  {
    id: "openpath",
    group: "therapy",
    name: "Open Path Collective",
    price: "$30–$70 a session",
    does: "Therapy for people without good mental health insurance: $40–$70 a session with a licensed therapist, or $30 with a student intern, after a one-time $65 membership. For households earning under $100,000.",
    trust: "A registered 501(c)(3) nonprofit, listed in the Minnesota and Washington state health resource directories.",
    check: "https://openpathcollective.org/why-do-we-charge-membership-fees/",
    give: "https://openpathcollective.org/donate/",
    site: "openpathcollective.org",
  },
  {
    id: "loveland",
    group: "therapy",
    name: "The Loveland Foundation",
    price: "Therapy paid for",
    does: "Its Therapy Fund helps pay for therapy for Black women, girls and nonbinary people across the U.S., and trains more BIPOC therapists.",
    trust: "Registered 501(c)(3) nonprofit, EIN 83-3421375, with a profile on Charity Navigator.",
    check: "https://www.charitynavigator.org/ein/833421375",
    give: "https://thelovelandfoundation.org/ways-to-give/",
    site: "thelovelandfoundation.org",
  },
  {
    id: "jed",
    group: "awareness",
    name: "The Jed Foundation (JED)",
    price: "Free guides",
    does: "Helps high schools and colleges build stronger mental health and suicide-prevention support for teens and young adults, and shares free guides for students and families.",
    trust: "Rated 4 stars by Charity Navigator, BBB accredited, and Platinum for transparency with Candid. EIN 13-4131139.",
    check: "https://www.charitynavigator.org/ein/134131139",
    give: "https://jedfoundation.org/donate/",
    site: "jedfoundation.org",
  },
  {
    id: "activeminds",
    group: "awareness",
    name: "Active Minds",
    price: "Free to join",
    does: "Student-led chapters at more than 600 high schools and colleges that get people talking about mental health and teach friends how to help each other.",
    trust: "Rated 4 stars by Charity Navigator and Platinum for transparency with Candid (2025). EIN 20-0587172.",
    check: "https://www.charitynavigator.org/ein/200587172",
    give: "https://activeminds.org/support/",
    site: "activeminds.org",
  },
];

export const ORG_IDS = new Set(ORGS.map((o) => o.id));
export const ORG_NAMES = Object.fromEntries(ORGS.map((o) => [o.id, o.name]));

/*
  "Support Easy to Miss": a Stripe Payment Link (the giver picks the amount,
  $1 to $500, preset $5). After paying, Stripe sends people to /donate/thanks.

  LIVE since Dec 20, 2026: the live Stripe account "Easy To Miss Capstone"
  (acct_1UocsJGjgyL6ep7y), product prod_VqM510BpOAwEAN. Real money.
  The test copy (Stripe sandbox, no real money) stays for trying things out.
  Set liveLink to null to hide the button again (the page then says
  "opening soon"). The admin page (Donations) reads the payments through
  STRIPE_SECRET_KEY in Vercel.
*/
export const STRIPE = {
  account: "acct_1UocsJGjgyL6ep7y",
  testAccount: "acct_1UobRdGiVkbQtMhg",
  testLink: "https://donate.stripe.com/test_28EaEXbhY7L6cRKbMn6Na00",
  testLinkId: "plink_1UoeGPGiVkbQtMhgD0HymJjL",
  liveLink: "https://donate.stripe.com/00w14n99U5Txemr62EdjO00",
  liveLinkId: "plink_1Uog6mGjgyL6ep7yqtbE8C0a",
  minimum: 1,
  maximum: 500,
};

export const DONATIONS_OPEN = Boolean(STRIPE.liveLink);
