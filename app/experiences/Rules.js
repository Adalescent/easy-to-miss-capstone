// The community rules, shown before anyone can post, reply or react (and on the appeal page).
export const RULES = [
  "Be kind and respectful. Share your own experience; don't judge, tease or argue with anyone else's.",
  "No cuss words, slurs, racist or hateful words, and nothing sexual or explicit, not even as a joke or when quoting someone.",
  "Usernames must be safe for school: no cuss words, slurs, explicit or violent words, or names of hateful people.",
  "Keep it private. Don't share full names, schools, addresses, phone numbers or social media accounts, yours or anyone else's.",
  "Hard topics are okay to talk about. Posts that go into graphic detail are blurred for everyone and wait for the site owner to check them first.",
  "This isn't a crisis line or medical advice. If you're in danger or thinking about suicide, call or text 988 (or 911 in an emergency).",
  "You must be 13 or older to post, reply or react.",
];

export function RulesList() {
  return (
    <ol className="exp-rules">
      {RULES.map((r) => (
        <li key={r}>{r}</li>
      ))}
    </ol>
  );
}

export function StrikeRule({ hours = 24 }) {
  return (
    <p className="exp-strike-rule">
      <strong>If a rule is broken:</strong> the first time is a warning and a {hours}-hour break from posting,
      replying and reacting. Breaking a rule again after that is a permanent block. You can ask the site owner to
      review a block on the <a href="/experiences/appeal">appeal page</a>.
    </p>
  );
}
