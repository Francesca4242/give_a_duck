/* Egg Bomb (online): hot potato with a hard-boiled grudge. A category appears. Whoever holds the egg
   shouts an answer and passes it to any duck (not straight back!). The fuse is secret. When it goes
   off, the holder is splatted and gets a forfeit. Fewest splats wins. */
const MIN_HOLD = 1000;

export default {
  min: 3,
  start(R, roster, opts) {
    const rounds = [5, 8, 12].includes(+opts.rounds) ? +opts.rounds : 8;
    const g = { roster, rounds, round: 0, splats: {}, holder: R.pick(roster), from: null };
    roster.forEach((p) => (g.splats[p] = 0));
    setup(R, g);
    return g;
  },
  tick(R, g) { if (g.phase === "live" && R.now() > g.fuseAt + 1500) boom(R, g); },
  act(R, g, pid, m, isHost) {
    switch (m.a) {
      case "light":
        if (g.phase !== "ready" || !(pid === g.holder || isHost)) return;
        g.phase = "live";
        g.litAt = R.now(); g.heldSince = R.now();
        g.fuseAt = R.now() + (g.fuseMin + Math.random() * (g.fuseMax - g.fuseMin)) * 1000;
        R.later(g.fuseAt - R.now(), () => boom(R, g));
        return;
      case "pass": {
        if (g.phase !== "live" || pid !== g.holder) return;
        if (R.now() > g.fuseAt) { boom(R, g); return; }
        if (R.now() - g.heldSince < MIN_HOLD) return "Say something first! 🗣️";
        if (!g.roster.includes(m.to) || m.to === pid) return;
        if (m.to === g.from && passable(R, g).length > 1) return "No passing straight back! 🙅";
        g.from = pid; g.holder = m.to; g.heldSince = R.now(); g.passes++;
        return;
      }
      case "next":
        if (g.phase !== "boom") return;
        if (g.round < g.rounds - 1) { g.round++; setup(R, g); }
        else {
          g.phase = "final";
          const min = Math.min(...g.roster.map((p) => g.splats[p]));
          g.roster.filter((p) => g.splats[p] === min).forEach((p) => R.award(p, 2));
        }
        return;
    }
  },
  view(R, g, pid) {
    const v = { phase: g.phase, round: g.round + 1, rounds: g.rounds, cat: g.cat, holder: g.holder, from: g.from, splats: g.splats, passes: g.passes };
    if (g.phase === "live") { v.litAt = g.litAt; v.heldSince = g.heldSince; if (pid === g.holder) v.targets = passable(R, g); }
    if (g.phase === "boom") v.forfeit = g.forfeit;
    return v;
  },
};

function passable(R, g) {
  const others = g.roster.filter((p) => p !== g.holder);
  const live = others.filter((p) => R.connected(p));
  const pool = live.length ? live : others;
  const noBack = pool.filter((p) => p !== g.from);
  return noBack.length ? noBack : pool;
}

function setup(R, g) {
  g.cat = R.fresh("eggbomb", R.C.pool(R.C.eggbomb, R.cheeky), 1)[0];
  g.phase = "ready"; g.from = null; g.passes = 0; g.forfeit = null;
  // fuse grows a little with the flock so everyone gets a go
  const n = g.roster.length;
  g.fuseMin = 12 + Math.min(12, n); g.fuseMax = 30 + Math.min(25, n * 2);
  R.clearLater();
}

function boom(R, g) {
  if (g.phase !== "live") return;
  R.clearLater();
  g.splats[g.holder]++;
  g.forfeit = R.pick(R.C.splats);
  g.phase = "boom";
}
