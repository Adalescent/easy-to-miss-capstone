"use client";

import { useEffect, useRef, useState } from "react";

// Shrinks a screenshot to at most 1200 px wide and saves it as a JPEG, so it stays small.
function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpeg|webp|gif|heic|heif)$/.test(file.type)) { reject(new Error("Please choose a picture (PNG or JPG).")); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1200 / img.width, 2000 / img.height);
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      let q = 0.82;
      let out = c.toDataURL("image/jpeg", q);
      while (out.length > 1_400_000 && q > 0.4) { q -= 0.12; out = c.toDataURL("image/jpeg", q); }
      resolve(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That picture couldn't be opened. Try a PNG or JPG screenshot.")); };
    img.src = url;
  });
}

export default function AppealClient() {
  const [state, setState] = useState(null);
  const [said, setSaid] = useState("");
  const [meaning, setMeaning] = useState("");
  const [why, setWhy] = useState("");
  const [image, setImage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const doneRef = useRef(null);

  useEffect(() => {
    fetch("/api/experiences", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setState(d))
      .catch(() => setState({ error: true }));
  }, []);

  async function pick(e) {
    setError("");
    const f = e.target.files?.[0];
    if (!f) { setImage(""); return; }
    try { setImage(await shrinkImage(f)); } catch (err) { setError(err.message); e.target.value = ""; }
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!meaning.trim() || !why.trim()) { setError("Please fill in what it meant and why your access should come back."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/experiences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ op: "appeal", said, meaning, why, image }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "That didn't send. Please try again.");
      setSent(true);
      requestAnimationFrame(() => doneRef.current?.focus());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!state) return <p className="exp-loading" role="status">Loading…</p>;
  if (state.error || state.configured === false) return <p>This page isn&rsquo;t open yet. <a href="/experiences">Back to Experiences</a></p>;
  const me = state.me;
  const blocked = me?.block?.blocked;
  if (sent || me?.appeal?.status === "open") {
    return (
      <div className="exp-note exp-appeal" role="status" tabIndex={-1} ref={doneRef}>
        <p><strong>Your appeal is with the site owner.</strong> They&rsquo;ll read it and decide whether to give your access back. Check the Experiences page later to see if you can post again.</p>
        <p><a href="/experiences">Back to Experiences</a></p>
      </div>
    );
  }
  if (!blocked) {
    return (
      <div className="exp-note exp-appeal">
        <p>You&rsquo;re not blocked on this device, so there&rsquo;s nothing to appeal.</p>
        <p><a href="/experiences">Back to Experiences</a></p>
      </div>
    );
  }
  return (
    <form className="exp-appeal card" onSubmit={submit} noValidate>
      <p className="exp-sub">
        You&rsquo;re posting as <strong>{me.username}</strong>.{" "}
        {me.block.permanent ? "You're blocked from posting, replying and reacting." : "You're on a break from posting, replying and reacting for now."}
        {me.appeal?.status === "denied" ? " Your last appeal wasn't accepted; you can send a new one." : ""}
      </p>
      <div className="exp-field">
        <label className="exp-label" htmlFor="ap-said">What did you say or post?</label>
        <textarea id="ap-said" value={said} onChange={(e) => setSaid(e.target.value)} maxLength={1500} />
      </div>
      <div className="exp-field">
        <label className="exp-label" htmlFor="ap-meaning">What did you mean by it? (required)</label>
        <textarea id="ap-meaning" value={meaning} onChange={(e) => setMeaning(e.target.value)} maxLength={1500} required />
      </div>
      <div className="exp-field">
        <label className="exp-label" htmlFor="ap-why">Why should you be able to post, reply and react again? (required)</label>
        <textarea id="ap-why" value={why} onChange={(e) => setWhy(e.target.value)} maxLength={1500} required />
      </div>
      <div className="exp-field">
        <label className="exp-label" htmlFor="ap-shot">Screenshot of what you said (optional)</label>
        <input id="ap-shot" type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} aria-describedby="ap-shot-hint" />
        <p id="ap-shot-hint" className="exp-hint">Don&rsquo;t include anyone&rsquo;s private information. The site owner already sees what the rule check caught.</p>
        {image ? <img src={image} alt="Your screenshot" className="exp-appeal-preview" /> : null}
      </div>
      {error ? <p className="exp-error" role="alert">{error}</p> : null}
      <div className="exp-row">
        <button type="submit" className="btn primary" disabled={busy}>{busy ? "Sending…" : "Send to the site owner"}</button>
        <a className="btn" href="/experiences">Cancel</a>
      </div>
    </form>
  );
}
