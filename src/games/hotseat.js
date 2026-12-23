/* Hot Seat (online): truth or dare, written by the flock. One duck sits in the hot seat; everyone else
   secretly writes them a truth or a dare. The victim picks one from the anonymous pile, does it (or
   chickens out), then guesses who wrote it. Fool them and you score. The Duck Gods slip in a card too. */
const ASK_SECS = 60, GODS = "gods";

export default {
  min: 3,
  start(R, roster, opts) {
    const laps = [1, 2].includes(+opts.laps) ? +opts.laps : 1;
    let order = [];
    for (let i = 0; i < laps; i++) order = order.concat(R.shuffle(roster));
    const g = { order, turn: 0, scores: {}, chickens: {} };
    roster.forEach((p) => { g.scores[p] = 0; g.chickens[p] = 0; });
    startTurn(R, g);
    return g;
  },
  tick(R, g) { if (g.phase === "ask" && g.deadline && R.now() > g.deadline + 3000) toPick(R, g); },
  act(R, g, pid, m, isHost) {
    const victim = g.order[g.turn], isVictim = pid === victim;
    switch (m.a) {
      case "write": {
        if (g.phase !== "ask" || isVictim || !g.roster.includes(pid)) return;
        const text = String(m.text || "").trim().slice(0, 160);
        if (!text) return "Write something juicy!";
        g.cards[pid] = { kind: m.kind === "dare" ? "dare" : "truth", text };
        if (writers(R, g).every((p) => g.cards[p])) toPick(R, g);
        return;
      }
      case "force":
        if (g.phase === "ask" && isHost) toPick(R, g);
        return;
      case "pick": {
        if (g.phase !== "pick" || !(isVictim || (isHost && !R.connected(victim)))) return;
        const i = m.i === "random" ? Math.floor(Math.random() * g.pile.length) : +m.i;
        if (!g.pile[i]) return;
        g.chosen = i; g.phase = "do";
        return;
      }
      case "did": {
        if (g.phase !== "do" || !(isVictim || isHost)) return;
        g.chicken = !!m.chicken;
        if (g.chicken) g.chickens[victim]++;
        g.phase = "guess";
        return;
      }
      case "guess": {
        if (g.phase !== "guess" || !(isVictim || (isHost && !R.connected(victim)))) return;
        const author = g.pile[g.chosen].by;
        g.guess = m.who;
        g.right = m.who === author;
        const add = (p, n) => { if (p && p !== GODS) { g.scores[p] = (g.scores[p] || 0) + n; R.award(p, n); } };
        if (g.right && !g.chicken) add(victim, 2);
        else if (g.right) add(victim, 1);
        else add(author, 1);
        if (g.chicken) add(author, 1); // you broke them
        if (!g.chicken) add(victim, 1); // bravery bonus
        g.phase = "result";
        return;
      }
      case "next":
        if (g.phase !== "result") return;
        if (g.turn < g.order.length - 1) { g.turn++; startTurn(R, g); }
        else g.phase = "final";
        return;
      case "skip":
        if (!isHost || g.phase === "final") return;
        R.clearLater();
        if (g.turn < g.order.length - 1) { g.turn++; startTurn(R, g); } else g.phase = "final";
        return;
    }
  },
  view(R, g, pid) {
    const victim = g.order[g.turn];
    const v = { phase: g.phase, victim, turn: g.turn + 1, of: g.order.length, deadline: g.deadline, scores: g.scores, chickens: g.chickens };
    if (g.phase === "ask") {
      v.writers = writers(R, g, true);
      v.done = Object.keys(g.cards);
      v.mine = g.cards[pid] || null;
    }
    if (g.phase !== "ask" && g.pile) {
      v.pile = g.pile.map((c, i) => ({ i, kind: c.kind, text: c.text, mine: c.by === pid }));
      v.suspects = g.roster.filter((p) => p !== victim).concat(GODS);
    }
    if (g.chosen !== null && g.phase !== "ask") v.chosen = g.chosen;
    if (g.phase === "guess" || g.phase === "result") v.chicken = g.chicken;
    if (g.phase === "result") Object.assign(v, { author: g.pile[g.chosen].by, guess: g.guess, right: g.right });
    return v;
  },
};

function writers(R, g, all) { const victim = g.order[g.turn]; return g.roster.filter((p) => p !== victim && (all || R.connected(p))); }

function startTurn(R, g) {
  g.phase = "ask"; g.cards = {}; g.pile = null; g.chosen = null; g.chicken = false; g.guess = null; g.right = null;
  g.deadline = R.now() + ASK_SECS * 1000;
  R.later(ASK_SECS * 1000 + 2000, () => toPick(R, g));
}

function toPick(R, g) {
  if (g.phase !== "ask") return;
  R.clearLater();
  const kind = Math.random() < 0.5 ? "truth" : "dare";
  const gods = R.fresh("hotseat:" + kind, R.C.pool(R.C.hotseat[kind], R.cheeky), 1)[0];
  g.pile = R.shuffle(Object.entries(g.cards).map(([by, c]) => ({ by, kind: c.kind, text: c.text })).concat({ by: GODS, kind, text: gods }));
  g.phase = "pick"; g.deadline = null;
}
