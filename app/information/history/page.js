import Link from "next/link";
import GuideNav from "../../components/GuideNav";

export const metadata = {
  title: "History",
  description:
    "A short history of how people have understood and treated mental illness, from ancient times to today.",
};

const NOBA = "https://nobaproject.com/modules/history-of-mental-illness";

const ERAS = [
  {
    id: "ancient",
    label: "The ancient world",
    title: "Spirits, gods and body fluids",
    events: [
      ["About 6500 BC", "Holes in the skull", "Prehistoric skulls show trephination: a hole drilled in the skull, possibly to treat head injuries or to let out evil spirits."],
      ["About 2700 BC", "Yin and yang", "Early Chinese medicine explained illness as an imbalance between yin and yang."],
      ["About 1900 BC", "The “wandering uterus”", "Egyptian and Mesopotamian writings blamed women’s mental distress on a uterus that moved around the body. The Greeks later called this hysteria."],
      ["About 400 BC", "Hippocrates and the four humors", "The Greek physician Hippocrates said illness came from an imbalance of four body fluids, and sorted mental illness into types such as mania and melancholia. Families cared for ill relatives at home."],
      ["AD 130–201", "Galen", "The Roman physician Galen kept the humors idea but also said stress could cause mental illness. That point was mostly ignored for centuries."],
    ],
  },
  {
    id: "middle-ages",
    label: "The Middle Ages",
    title: "Back to the supernatural",
    events: [
      ["1000s–1400s", "Prayer and confession", "With plagues and famines, people turned back to supernatural explanations. Treatments included prayer, touching holy relics and confession."],
      ["1486", "A witch-hunting manual", "Two monks published the Malleus Maleficarum, a guide to finding witches. Many people persecuted as witches, especially women, were likely mentally ill."],
      ["1500s", "Doctors who spoke up", "Johann Weyer and Reginald Scot argued that accused “witches” were ill, not evil. Their books were banned. More than 100,000 people accused of witchcraft were executed."],
    ],
  },
  {
    id: "asylums",
    label: "Asylums and reform",
    title: "Locked away, then set free",
    events: [
      ["1500s–1700s", "Asylums", "Places like Bethlehem Hospital in London (“Bedlam”) locked up mentally ill people with the poor and homeless. Patients were often chained, and visitors paid to look at them."],
      ["1785", "Chains come off in Florence", "Vincenzo Chiarughi removed the chains from patients at St. Boniface Hospital in Italy."],
      ["1793", "Moral treatment", "In Paris, Philippe Pinel and Jean-Baptiste Pussin, a former patient, unchained patients and gave them better rooms and meaningful activity."],
      ["1796", "The York Retreat", "William Tuke, a Quaker, opened a retreat in England where patients were treated with dignity and work was part of healing."],
      ["1840–1880", "Dorothea Dix", "The American reformer helped set up more than 30 institutions in the U.S. and Canada. Over time they became overcrowded and care slipped."],
      ["1908", "A patient’s own story", "Clifford Beers, a former patient, wrote A Mind That Found Itself and started the mental hygiene movement."],
    ],
  },
  {
    id: "modern",
    label: "The modern era",
    title: "Mind, body and a shared rulebook",
    events: [
      ["Late 1700s–1800s", "From magnets to hypnosis", "Franz Mesmer blamed a magnetic “fluid” in the body. James Braid turned this into hypnosis, a treatment aimed at the mind."],
      ["Late 1800s–1900s", "Talking cures", "Josef Breuer and Sigmund Freud argued that many symptoms came from the mind, not the body, which led to psychoanalysis."],
      ["1883", "Sorting by symptoms", "Emil Kraepelin published a system that grouped disorders by their patterns of symptoms."],
      ["1952", "The first DSM", "The American Psychiatric Association published the first Diagnostic and Statistical Manual of Mental Disorders. The current edition, DSM-5, came out in 2013."],
      ["1950s–1970s", "Medicine and hard treatments", "Psychiatric medicines became the main body-based treatment. State hospitals also used restraints, shock therapy and lobotomies into the 1970s."],
      ["Today", "The whole picture", "Most experts use a biopsychosocial view: genes and biology, thoughts and stress, and family, culture and community all play a part."],
    ],
  },
];

export default function HistoryPage() {
  return (
    <>
      <section className="pageblock">
        <div className="wrap">
          <p className="eyebrow">History</p>
          <h1>How we got here: a short history of mental illness</h1>
          <p className="lede">
            For about 9,000 years, people have tried to explain mental illness. The
            answers have swung back and forth: is it the body or the mind, a punishment
            or an illness, something to hide away or something to treat? Many signs
            that are easy to miss today were once read as spirits, sin, witchcraft or
            weak character, and some of that stigma is still around.
          </p>
          <GuideNav current="/information/history" />
        </div>
      </section>

      {ERAS.map((era) => (
        <section className="section" key={era.id} aria-labelledby={`era-${era.id}`}>
          <div className="wrap">
            <p className="section-label">{era.label}</p>
            <h2 id={`era-${era.id}`}>{era.title}</h2>
            <ol className="timeline">
              {era.events.map(([when, title, text]) => (
                <li key={when + title}>
                  <p className="when">{when}</p>
                  <div className="what">
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ))}

      <section className="section">
        <div className="wrap">
          <div className="prose">
          <p className="section-label">Still debated</p>
          <h2>What experts still argue about</h2>
          <ul>
            <li>
              <strong>The DSM.</strong> Critics point out that it is built mostly on
              Western research, sorts people into yes-or-no categories instead of
              degrees, and lists about three times as many disorders as the 1952
              edition, which raises worries about over-labeling.
            </li>
            <li>
              <strong>Which therapy works best.</strong> There are more than 400 kinds of
              psychotherapy. Studies suggest that what they share, like a strong,
              trusting relationship with the therapist, matters more than the
              technique. See <Link href="/information/kinds-of-help">Kinds of help</Link>.
            </li>
          </ul>
          <div className="callout note">
            <h3>What history says about missed signs</h3>
            <p>
              Ideas about mental illness have moved in cycles rather than in a straight
              line. Each time, the way people explained the signs decided whether
              someone got cruelty or care. Naming the signs clearly, the goal of this
              site, is part of making sure the answer is care.
            </p>
          </div>
          <p className="src-note">
            Source:{" "}
            <a href={NOBA} target="_blank" rel="noopener noreferrer">
              Farreras, I. G. — History of Mental Illness, Noba Project
            </a>
          </p>
          </div>
        </div>
      </section>
    </>
  );
}
