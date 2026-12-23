/* Secret Quirks (online): improv. Two or three actors get a scene plus a secret quirk each and play
   it out loud. The audience then guesses everyone's quirk. Actors score when they're read correctly,
   the audience scores for reading them. Everybody acts at least once. */
const GUESS_SECS = 45;

export default {
  min: 3,
  start(R, roster, opts) {
    const n = roster.length;
    let k = +opts.actors || (n >= 6 ? 3 : 2);
    k = Math.max(1, Math.min(k, n - 1));
    const seconds = [60, 90, 120].includes(+opts.seconds) ? +opts.seconds : 90;
    const order = R.shuffle(roster);
    const rounds = Math.ceil(n / k);
    const casts = [];
    for (let r = 0; r < rounds; r++) {
      const cast = [];
      for (let j = 0; j < k; j++) cast.push(order[(r * k + j) % n]);
      casts.push(cast);
    }
    const g = { casts, round: 0, seconds, scores: {} };
    roster.forEach((p) => (g.scores[p] = 0));
    setup(R, g);
    return g;
  },
  tick(R, g) {
    if (!g.deadline || R.now() < g.deadline + 2000) return;
    if (g.phase === "scene") toGuess(R, g);
    else if (g.phase === "guess") score(R, g);
  },
  act(R, g, pid, m, isHost) {
    const cast = g.casts[g.round], actor = cast.includes(pid);
    switch (m.a) {
      case "action":
        if (g.phase !== "brief" || !(actor || isHost)) return;
        g.phase = "scene";
        g.deadline = R.now() + g.seconds * 1000;
        R.later(g.seconds * 1000 + 1500, () => toGuess(R, g));
        return;
      case "cut":
        if (g.phase === "scene" && (actor || isHost)) toGuess(R, g);
        return;
      case "guess": {
        if (g.phase !== "guess" || actor || !g.roster.includes(pid)) return;
        const picks = m.picks || {};
        if (!cast.every((a) => Number.isInteger(picks[a]) && picks[a] >= 0 && picks[a] < g.options[a].length)) return "Guess a quirk for every actor!";
        g.guesses[pid] = Object.fromEntries(cast.map((a) => [a, picks[a]]));
        if (audience(R, g).every((p) => g.guesses[p])) score(R, g);
        return;
      }
      case "force":
        if (g.phase === "guess" && isHost) score(R, g);
        return;
      case "next":
        if (g.phase !== "result") return;
        if (g.round < g.casts.length - 1) { g.round++; setup(R, g); } else g.phase = "final";
        return;
    }
  },
  view(R, g, pid) {
    const cast = g.casts[g.round];
    const v = { phase: g.phase, round: g.round + 1, rounds: g.casts.length, cast, scene: g.scene, deadline: g.deadline, seconds: g.seconds, scores: g.scores };
    v.actor = cast.includes(pid);
    if (v.actor && g.phase !== "result") v.myQuirk = g.quirks[pid];
    if (g.phase === "guess") {
      if (!v.actor) v.options = Object.fromEntries(cast.map((a) => [a, g.options[a]]));
      v.myGuess = g.guesses[pid] || null;
      v.audience = audience(R, g, true);
      v.done = Object.keys(g.guesses);
    }
    if (g.phase === "result") {
      v.results = cast.map((a) => ({ pid: a, quirk: g.quirks[a], right: Object.keys(g.guesses).filter((p) => g.options[a][g.guesses[p][a]] === g.quirks[a]) }));
      v.myGuess = g.guesses[pid] ? Object.fromEntries(cast.map((a) => [a, g.options[a][g.guesses[pid][a]]])) : null;
    }
    return v;
  },
};

function audience(R, g, all) { const cast = g.casts[g.round]; return g.roster.filter((p) => !cast.includes(p) && (all || R.connected(p))); }

function setup(R, g) {
  const cast = g.casts[g.round];
  const pool = R.C.pool(R.C.quirks, R.cheeky);
  g.scene = R.fresh("scenes", R.C.pool(R.C.scenes, R.cheeky), 1)[0];
  const real = R.fresh("quirks", pool, cast.length);
  g.quirks = Object.fromEntries(cast.map((a, i) => [a, real[i]]));
  // each actor's options: their real quirk, the other actors' quirks (so you have to tell them apart), plus decoys
  const decoys = R.shuffle(pool.filter((q) => !real.includes(q)));
  g.options = {};
  cast.forEach((a, i) => { g.options[a] = R.shuffle([real[i], ...real.filter((_, j) => j !== i), ...decoys.slice(i * 3, i * 3 + 3)].slice(0, 5)); });
  g.guesses = {};
  g.phase = "brief"; g.deadline = null;
}

function toGuess(R, g) {
  if (g.phase !== "scene") return;
  g.phase = "guess";
  g.deadline = R.now() + GUESS_SECS * 1000;
  R.later(GUESS_SECS * 1000 + 1500, () => score(R, g));
}

function score(R, g) {
  if (g.phase !== "guess") return;
  R.clearLater();
  const cast = g.casts[g.round];
  Object.entries(g.guesses).forEach(([p, picks]) => cast.forEach((a) => {
    if (g.options[a][picks[a]] === g.quirks[a]) { g.scores[p]++; g.scores[a]++; R.award(p, 1); R.award(a, 1); }
  }));
  g.phase = "result"; g.deadline = null;
}
