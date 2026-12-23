/* Quacktionary (online): a real (ridiculous) word appears. Everyone invents a fake definition.
   Then spot the real one among the fakes. +2 for finding the truth, +1 for every duck you fool. */
const WRITE_SECS = 75, VOTE_SECS = 35, REAL = "real";

export default {
  min: 3,
  start(R, roster, opts) {
    const rounds = [3, 5, 7].includes(+opts.rounds) ? +opts.rounds : 5;
    const words = R.fresh("words", R.C.pool(R.C.words, R.cheeky), rounds);
    const g = { words, round: 0, scores: {} };
    roster.forEach((p) => (g.scores[p] = 0));
    startRound(R, g);
    return g;
  },
  tick(R, g) {
    if (!g.deadline || R.now() < g.deadline + 3000) return;
    if (g.phase === "write") toVote(R, g); else if (g.phase === "vote") reveal(R, g);
  },
  act(R, g, pid, m, isHost) {
    if (!g.roster.includes(pid) && m.a !== "next") return;
    switch (m.a) {
      case "write": {
        if (g.phase !== "write") return;
        const text = String(m.text || "").trim().replace(/\s+/g, " ").slice(0, 120);
        if (!text) return "Make something up!";
        g.fakes[pid] = text;
        if (g.roster.filter(R.connected).every((p) => g.fakes[p])) toVote(R, g);
        return;
      }
      case "vote": {
        if (g.phase !== "vote" || m.pick === pid || !g.options.includes(m.pick)) return;
        g.votes[pid] = m.pick;
        if (g.roster.filter(R.connected).every((p) => g.votes[p] || !canVote(g, p))) reveal(R, g);
        return;
      }
      case "force":
        if (!isHost) return;
        if (g.phase === "write") toVote(R, g); else if (g.phase === "vote") reveal(R, g);
        return;
      case "next":
        if (g.phase !== "result") return;
        if (g.round < g.words.length - 1) { g.round++; startRound(R, g); } else g.phase = "final";
        return;
    }
  },
  view(R, g, pid) {
    const [word, def] = g.words[g.round];
    const v = { phase: g.phase, round: g.round + 1, rounds: g.words.length, word, deadline: g.deadline, scores: g.scores };
    if (g.phase === "write") { v.mine = g.fakes[pid] || null; v.done = Object.keys(g.fakes); }
    if (g.phase === "vote" || g.phase === "result") {
      v.options = g.options.map((id) => ({ id, text: id === REAL ? def : g.fakes[id], mine: id === pid }));
      v.myVote = g.votes[pid] || null;
      v.voted = Object.keys(g.votes);
      v.canVote = canVote(g, pid);
    }
    if (g.phase === "result") {
      v.def = def;
      v.options.forEach((o) => { o.by = o.id === REAL ? null : o.id; o.voters = Object.keys(g.votes).filter((p) => g.votes[p] === o.id); });
      v.gains = g.gains;
    }
    return v;
  },
};

// there's always the real definition to vote for, but a late joiner with no fake still counts
function canVote(g, pid) { return g.roster.includes(pid); }

function startRound(R, g) {
  g.phase = "write"; g.fakes = {}; g.votes = {}; g.options = []; g.gains = {};
  g.deadline = R.now() + WRITE_SECS * 1000;
  R.later(WRITE_SECS * 1000 + 2000, () => toVote(R, g));
}

function toVote(R, g) {
  if (g.phase !== "write") return;
  const def = g.words[g.round][1].toLowerCase().replace(/[^a-z ]/g, "").trim();
  const ids = Object.keys(g.fakes).filter((p) => {
    // spookily guessed the real thing? Bonus, and it doesn't go on the board twice.
    if (g.fakes[p].toLowerCase().replace(/[^a-z ]/g, "").trim() === def) { g.scores[p] += 3; R.award(p, 3); g.gains[p] = 3; return false; }
    return true;
  });
  g.options = R.shuffle(ids.concat(REAL));
  g.phase = "vote";
  g.deadline = R.now() + VOTE_SECS * 1000;
  R.later(VOTE_SECS * 1000 + 2000, () => reveal(R, g));
}

function reveal(R, g) {
  if (g.phase !== "vote") return;
  R.clearLater();
  const add = (p, n) => { g.scores[p] = (g.scores[p] || 0) + n; g.gains[p] = (g.gains[p] || 0) + n; R.award(p, n); };
  Object.entries(g.votes).forEach(([p, pick]) => { if (pick === REAL) add(p, 2); else add(pick, 1); });
  g.phase = "result"; g.deadline = null;
}
