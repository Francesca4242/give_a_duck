/* Frankenduck (online): exquisite-corpse drawing. Every duck starts a monster. Each one is drawn
   in three bands (head, body, legs) by three different ducks, who only see the stubs of the band above.
   Then someone who's never seen it names it, the host unveils them, and the flock votes for the best. */
const MAX_IMG = 400_000, GRACE = 5000, VOTE_SECS = 40;

export default {
  min: 3,
  start(R, roster, opts) {
    const n = roster.length;
    const seconds = [60, 90, 120].includes(+opts.seconds) ? +opts.seconds : 90;
    const twists = R.fresh("franken", R.C.pool(R.C.franken, R.cheeky), n * 3);
    const g = {
      phase: "draw", step: 0, seconds, subs: {}, votes: {},
      monsters: roster.map((_, c) => ({ parts: [null, null, null], by: [null, null, null], twists: twists.slice(c * 3, c * 3 + 3), name: null, namer: null })),
      r: { c: 0, i: 0 },
    };
    startDraw(R, g);
    return g;
  },
  tick(R, g) {
    if (!g.deadline || R.now() < g.deadline + GRACE) return;
    if (g.phase === "draw") advance(R, g);
    else if (g.phase === "vote") finish(R, g);
  },
  act(R, g, pid, m, isHost) {
    const inGame = g.roster.includes(pid);
    switch (m.a) {
      case "submit": {
        if (g.phase !== "draw" || !inGame || g.subs[pid]) return;
        const img = m.content;
        if (typeof img !== "string" || !img.startsWith("data:image/") || img.length > MAX_IMG) return "That drawing fell off the page. Try again?";
        const mo = g.monsters[mine(g, pid)];
        mo.parts[g.step] = img; mo.by[g.step] = pid;
        g.subs[pid] = true;
        if (g.roster.filter(R.connected).every((p) => g.subs[p])) advance(R, g);
        return;
      }
      case "name": {
        if (g.phase !== "name" || !inGame || g.subs[pid]) return;
        const name = String(m.text || "").trim().slice(0, 50);
        if (!name) return "Every monster deserves a name!";
        const mo = g.monsters[namedBy(g, pid)];
        mo.name = name; mo.namer = pid;
        g.subs[pid] = true;
        if (g.roster.filter(R.connected).every((p) => g.subs[p])) toReveal(R, g);
        return;
      }
      case "force":
        if (!isHost) return;
        if (g.phase === "draw") advance(R, g);
        else if (g.phase === "name") toReveal(R, g);
        else if (g.phase === "vote") finish(R, g);
        return;
      case "rnext": {
        if (g.phase !== "reveal" || !isHost) return;
        if (g.r.i < 3) g.r.i++;
        else if (g.r.c < g.monsters.length - 1) { g.r.c++; g.r.i = 0; }
        else { g.phase = "vote"; g.deadline = R.now() + VOTE_SECS * 1000; R.later(VOTE_SECS * 1000 + GRACE, () => finish(R, g)); }
        return;
      }
      case "rprev":
        if (g.phase !== "reveal" || !isHost) return;
        if (g.r.i > 0) g.r.i--; else if (g.r.c > 0) { g.r.c--; g.r.i = 3; }
        return;
      case "vote": {
        if (g.phase !== "vote" || !inGame) return;
        const c = +m.c;
        if (!(c >= 0 && c < g.monsters.length)) return;
        g.votes[pid] = c;
        if (g.roster.filter(R.connected).every((p) => g.votes[p] !== undefined)) finish(R, g);
        return;
      }
    }
  },
  view(R, g, pid) {
    const v = { phase: g.phase, step: g.step, seconds: g.seconds, deadline: g.deadline, done: Object.keys(g.subs), count: g.monsters.length };
    const show = (mo, upto = 3, named = true) => ({ parts: mo.parts.slice(0, upto), by: mo.by.slice(0, upto), twists: mo.twists.slice(0, upto), name: named ? mo.name : null, namer: named ? mo.namer : null });
    if (g.phase === "draw" && g.roster.includes(pid)) {
      const mo = g.monsters[mine(g, pid)];
      v.submitted = !!g.subs[pid];
      v.part = R.C.franken.parts[g.step];
      v.twist = mo.twists[g.step];
      v.above = g.step > 0 ? mo.parts[g.step - 1] : null;
    }
    if (g.phase === "name" && g.roster.includes(pid)) {
      v.submitted = !!g.subs[pid];
      if (!v.submitted) v.monster = show(g.monsters[namedBy(g, pid)], 3, false);
    }
    if (g.phase === "reveal") {
      // i = 0 head, 1 + body, 2 + legs, 3 + its name
      v.r = { c: g.r.c, i: g.r.i, monster: show(g.monsters[g.r.c], Math.min(3, g.r.i + 1), g.r.i >= 3) };
    }
    if (g.phase === "vote") {
      v.gallery = g.monsters.map((mo) => show(mo));
      v.myVote = g.votes[pid] ?? null;
      v.voted = Object.keys(g.votes);
    }
    if (g.phase === "final") {
      v.winners = g.winners.map((c) => ({ c, votes: g.tally[c] || 0, monster: show(g.monsters[c]) }));
    }
    return v;
  },
};

// At step k, player number p draws band k of monster (p + k) mod n, so all three bands have different artists.
function mine(g, pid) { const n = g.roster.length; return (g.roster.indexOf(pid) + g.step) % n; }
// Naming goes to someone who didn't draw the legs (n = 3 means they drew the head and never saw the rest).
function namedBy(g, pid) { const n = g.roster.length; return (g.roster.indexOf(pid) + 3) % n; }

function startDraw(R, g) {
  g.subs = {};
  g.deadline = R.now() + g.seconds * 1000;
  R.later(g.seconds * 1000 + GRACE, () => { if (g.phase === "draw") advance(R, g); });
}

function advance(R, g) {
  if (g.phase !== "draw") return;
  g.step++;
  if (g.step < 3) { startDraw(R, g); return; }
  g.phase = "name"; g.subs = {}; g.deadline = null; R.clearLater();
}

function toReveal(R, g) {
  if (g.phase !== "name") return;
  const silly = ["Gerald", "The Unspeakable One", "Big Steve", "Duckenstein", "Lord Quackington", "Sir Flaps-a-lot", "Brenda"];
  g.monsters.forEach((mo) => { if (!mo.name) mo.name = R.pick(silly); });
  g.phase = "reveal"; g.subs = {}; g.r = { c: 0, i: 0 };
}

function finish(R, g) {
  if (g.phase !== "vote") return;
  R.clearLater();
  const tally = {};
  Object.values(g.votes).forEach((c) => (tally[c] = (tally[c] || 0) + 1));
  const max = Math.max(0, ...Object.values(tally));
  g.tally = tally;
  g.winners = max ? Object.keys(tally).filter((c) => tally[c] === max).map(Number) : [];
  const credited = new Set();
  g.winners.forEach((c) => { const mo = g.monsters[c]; mo.by.concat(mo.namer).forEach((p) => p && credited.add(p)); });
  credited.forEach((p) => R.award(p, 1));
  g.phase = "final"; g.deadline = null;
}
