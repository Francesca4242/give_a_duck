/* Murder Most Fowl (online): a whodunnit. Everyone gets a character and a motive; one duck is the
   murderer and knows the weapon. Innocents hold private clues ruling weapons out. Three rounds of
   evidence (an alibi, an anonymous note that might be from the killer, then forensics) with arguing
   in between. Finally everyone accuses a suspect and names the weapon. */
const N_WEAPONS = 6;

export default {
  min: 4,
  start(R, roster, opts) {
    const C = R.C.murder;
    const seconds = [90, 120, 180, 0].includes(+opts.seconds) ? +opts.seconds : 120;
    const [victim, scene] = R.fresh("murder:scene", R.C.pool(C.scenarios, R.cheeky), 1)[0];
    const chars = R.shuffle(C.characters).slice(0, roster.length);
    const motives = R.fresh("murder:motive", R.C.pool(C.motives, R.cheeky), roster.length);
    const weapons = R.shuffle(C.weapons).slice(0, N_WEAPONS);
    const murderer = R.pick(roster), weapon = R.pick(weapons);
    const innocents = R.shuffle(roster.filter((p) => p !== murderer));
    // deal the wrong weapons out to the innocents so the flock can deduce the right one together
    const clues = Object.fromEntries(roster.map((p) => [p, []]));
    const wrong = R.shuffle(weapons.filter((w) => w !== weapon));
    wrong.forEach((w, i) => clues[innocents[i % innocents.length]].push(w));
    const g = {
      roster, victim, scene, weapons, murderer, weapon, seconds, clues,
      cards: Object.fromEntries(roster.map((p, i) => [p, { character: chars[i], motive: motives[i] }])),
      phase: "brief", round: 0, ready: {}, notes: {}, evidence: [], cleared: [], votes: {},
    };
    return g;
  },
  act(R, g, pid, m, isHost) {
    if (!g.roster.includes(pid)) return;
    switch (m.a) {
      case "ready":
        if (g.phase !== "brief") return;
        g.ready[pid] = true;
        if (g.roster.filter(R.connected).every((p) => g.ready[p])) nextRound(R, g);
        return;
      case "note":
        if (g.phase !== "round" || g.round !== 1 || !g.roster.includes(m.who) || m.who === pid) return;
        g.notes[pid] = m.who;
        return;
      case "next":
        if (!isHost) return;
        if (g.phase === "brief" || g.phase === "round") nextRound(R, g);
        else if (g.phase === "vote") reveal(R, g);
        return;
      case "vote": {
        if (g.phase !== "vote") return;
        const v = g.votes[pid] || {};
        if (m.who !== undefined) { if (!g.roster.includes(m.who) || m.who === pid) return; v.who = m.who; }
        if (m.weapon !== undefined) { if (!g.weapons.includes(m.weapon)) return; v.weapon = m.weapon; }
        g.votes[pid] = v;
        if (g.roster.filter(R.connected).every((p) => g.votes[p] && g.votes[p].who && g.votes[p].weapon)) reveal(R, g);
        return;
      }
    }
  },
  view(R, g, pid) {
    const me = g.cards[pid];
    const v = {
      phase: g.phase, round: g.round, victim: g.victim, scene: g.scene, weapons: g.weapons, seconds: g.seconds, deadline: g.deadline,
      cast: g.roster.map((p) => ({ pid: p, character: g.cards[p].character })),
      evidence: g.evidence, cleared: g.cleared,
    };
    if (me) v.me = { character: me.character, motive: me.motive, murderer: pid === g.murderer, weapon: pid === g.murderer ? g.weapon : null, clues: g.clues[pid] };
    if (g.phase === "brief") v.ready = Object.keys(g.ready);
    if (g.phase === "round" && g.round === 1) { v.myNote = g.notes[pid] || null; v.noted = Object.keys(g.notes); }
    if (g.phase === "vote") { v.myVote = g.votes[pid] || {}; v.voted = Object.keys(g.votes).filter((p) => g.votes[p].who && g.votes[p].weapon); }
    if (g.phase === "reveal") Object.assign(v, { murderer: g.murderer, weapon: g.weapon, votes: g.votes, accused: g.accused, caught: g.caught, motives: Object.fromEntries(g.roster.map((p) => [p, g.cards[p].motive])), clues: g.clues });
    return v;
  },
};

function nextRound(R, g) {
  R.clearLater();
  if (g.phase === "round" && g.round >= 3) { g.phase = "vote"; g.deadline = null; return; }
  g.phase = "round";
  g.round++;
  const suspects = g.roster.filter((p) => !g.cleared.includes(p));
  const innocentSuspects = suspects.filter((p) => p !== g.murderer);
  if (g.round === 1) {
    // a solid alibi clears one innocent (only if that leaves at least three suspects)
    if (suspects.length > 3) {
      const p = R.pick(innocentSuspects);
      g.cleared.push(p);
      g.evidence.push({ kind: "alibi", who: p, text: R.pick(R.C.murder.alibis) });
    } else g.evidence.push({ kind: "flavour", text: "The body is still warm. Nobody has an alibi. Nobody." });
  } else if (g.round === 2) {
    // one anonymous note is read out: half the time it's the murderer's (a frame-up), otherwise a random duck's
    const fromKiller = Math.random() < 0.5 && g.notes[g.murderer];
    const others = Object.keys(g.notes).filter((p) => p !== g.murderer);
    let target = null;
    if (fromKiller) target = g.notes[g.murderer];
    else if (others.length) target = g.notes[R.pick(others)];
    else if (g.notes[g.murderer]) target = g.notes[g.murderer];
    if (target) g.evidence.push({ kind: "note", who: target, text: "An anonymous note was slipped under the door" });
    else g.evidence.push({ kind: "flavour", text: "Nobody slipped a note under the door. Suspiciously quiet flock." });
  } else {
    // forensics: a true clue about the murderer's name, unless that gives it away; otherwise rule out a weapon
    const len = (p) => R.name(p).replace(/[^a-z]/gi, "").length;
    const parity = len(g.murderer) % 2;
    const same = suspects.filter((p) => len(p) % 2 === parity);
    if (same.length >= 2 && same.length < suspects.length) {
      g.evidence.push({ kind: "forensic", text: `Smudged handwriting on the will: the murderer's name has an ${parity ? "ODD" : "EVEN"} number of letters.` });
    } else {
      const wrong = g.weapons.filter((w) => w !== g.weapon);
      g.evidence.push({ kind: "forensic", text: `The lab is certain it was NOT ${R.pick(wrong)}.` });
    }
  }
  if (g.seconds) { g.deadline = R.now() + g.seconds * 1000; } else g.deadline = null;
}

function reveal(R, g) {
  if (g.phase !== "vote") return;
  const tally = {};
  Object.values(g.votes).forEach((v) => { if (v.who) tally[v.who] = (tally[v.who] || 0) + 1; });
  const max = Math.max(0, ...Object.values(tally));
  const top = Object.keys(tally).filter((p) => tally[p] === max);
  g.accused = top.length === 1 ? top[0] : null; // a tie means nobody is arrested
  g.caught = g.accused === g.murderer;
  g.roster.forEach((p) => {
    if (p === g.murderer) { if (!g.caught) R.award(p, 3); return; }
    if (g.caught) R.award(p, 1);
    const v = g.votes[p] || {};
    if (v.who === g.murderer) R.award(p, 1);
    if (v.weapon === g.weapon) R.award(p, 1);
  });
  g.tally = tally;
  g.phase = "reveal"; g.deadline = null;
}
