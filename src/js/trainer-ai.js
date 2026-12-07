// trainer-ai.js — Trainer AI move selection (scaffold).
// Pure logic, no DOM. Load AFTER the calc scripts. Exposes window.TrainerAI (or module.exports in Node).
//
// Pipeline: redundancy filter -> ordered clauses (first clause that returns wins).
// Each clause returns null (didn't fire) or [{move, prob, clause, why}] (prob sums to 1).

(function (root) {
  var ROLL_INDEX = 7; // "the eighth roll": 8th of the 16 damage rolls (0-based index 7)

  // ---------- damage layer ----------

  // Damage of ONE move at the eighth roll, from a calc Result.
  function eighthRoll(result) {
    var d = result.damage;
    if (typeof d === 'number') return d;                      // fixed damage
    if (typeof d[0] !== 'number') {                           // multihit: number[][]
      return d.reduce(function (sum, hit) {
        return sum + (hit.length > ROLL_INDEX ? hit[ROLL_INDEX] : hit[hit.length - 1]);
      }, 0);
    }
    if (d.length < 16) return d.reduce(function (a, b) { return a + b; }, 0); // fixed multihit list
    return d[ROLL_INDEX];
  }

  // ctx.calc(attacker, defender, move) -> calc Result. Injected so this file stays testable.
  function dmg(ctx, attacker, defender, moveName) {
    var r = ctx.calc(attacker, defender, moveName);
    return eighthRoll(r);
  }

  // OHKO is judged against the target's CURRENT HP, 2HKO against MAX HP (per spec).
  function isOHKO(ctx, moveName) {
    return dmg(ctx, ctx.ai, ctx.target, moveName) >= ctx.target.curHP;
  }
  function is2HKO(ctx, moveName) {
    return dmg(ctx, ctx.ai, ctx.target, moveName) * 2 >= ctx.target.maxHP;
  }

  // Survival flag (spec "Extra Details"): highest attack the TARGET can do to the AI.
  // Returns true when the AI is NOT at risk.
  function survival(ctx) {
    var worst = 0;
    ctx.target.moves.forEach(function (m) {
      worst = Math.max(worst, dmg(ctx, ctx.target, ctx.ai, m));
    });
    if (worst === 0) return true; // check skipped
    return ctx.ai.curHP > worst * 1.1 && worst < ctx.ai.maxHP / 2;
  }
  function atRiskOf2HKO(ctx) { return !survival(ctx); } // assumption: "at risk of 2HKO" == survival false

  // ---------- shared helpers for the damage clauses ----------

  // ctx.info(moveName) -> { priority, status, recoil, selfDebuff, locked }
  //   recoil: any recoil (standard or custom: Mind Blown, Chloroblast, Hi Jump Kick...)
  //   selfDebuff: lowers the user's own stats (Overheat, Close Combat, Hammer Arm...)
  //   locked: Outrage, Petal Dance, Thrash, Raging Fury
  function hasDrawback(ctx, moveName) {
    var info = ctx.info(moveName), ability = ctx.ai.ability;
    if (info.recoil && ability !== 'Rock Head') return true;
    if (info.selfDebuff && ability !== 'Contrary') return true;
    return !!info.locked;
  }

  // Legal damaging moves that actually hurt the target, with their eighth-roll damage.
  function damagers(ctx, moves) {
    var out = [];
    moves.forEach(function (m) {
      var info = ctx.info(m);
      if (info.status) return;
      var d = dmg(ctx, ctx.ai, ctx.target, m);
      if (d > 0) out.push({ move: m, dmg: d, priority: info.priority || 0 });
    });
    return out;
  }

  // Equal-weight options for a list of moves.
  function uniform(list, clause, why) {
    return list.map(function (e) {
      return { move: e.move, prob: 1 / list.length, clause: clause, why: why };
    });
  }

  function maxBy(list, key) {
    var best = Math.max.apply(null, list.map(function (e) { return e[key]; }));
    return list.filter(function (e) { return e[key] === best; });
  }

  // ---------- clause 3: priority KO ----------
  // Priority moves that KO the target (current HP); uses the strongest one.
  function clause3(ctx, moves) {
    var kos = damagers(ctx, moves).filter(function (e) {
      return e.priority > 0 && e.dmg >= ctx.target.curHP;
    });
    if (!kos.length) return null;
    return uniform(maxBy(kos, 'dmg'), 3, 'priority move KOs');
  }

  // ---------- clause 4: OHKO, else outspeed 2HKO ----------
  // OHKO (vs current HP) counts whether or not the AI is faster.
  // Several OHKOs: random pick, but moves without drawbacks win over ones with drawbacks.
  // No OHKO and AI is faster: 2HKO (vs max HP) moves, strongest one.
  function clause4(ctx, moves) {
    var all = damagers(ctx, moves);

    var ohkos = all.filter(function (e) { return e.dmg >= ctx.target.curHP; });
    if (ohkos.length) {
      var clean = ohkos.filter(function (e) { return !hasDrawback(ctx, e.move); });
      return uniform(clean.length ? clean : ohkos, 4, 'OHKO');
    }

    if (ctx.aiFaster) {
      var twoHKOs = all.filter(function (e) { return e.dmg * 2 >= ctx.target.maxHP; });
      if (twoHKOs.length) return uniform(maxBy(twoHKOs, 'dmg'), 4, 'outspeed 2HKO (most damage)');
    }
    return null;
  }

  // ---------- clause 11: strongest damaging move ----------
  // Smart trainers skip this if nothing gets a 4HKO (vs max HP) and fall through to clause 12.
  function clause11(ctx, moves) {
    var all = damagers(ctx, moves);
    if (!all.length) return null;
    var best = maxBy(all, 'dmg');
    if (ctx.isSmart && best[0].dmg * 4 < ctx.target.maxHP) return null;
    return uniform(best, 11, 'max damage');
  }

  // ---------- redundancy filter (TODO: one predicate per spec section) ----------
  var redundancyChecks = [
    // function (ctx, moveName) -> true if move is useless/fails
  ];
  function legalMoves(ctx) {
    return ctx.ai.moves.filter(function (m) {
      if (ctx.ai.disabled && ctx.ai.disabled.indexOf(m) >= 0) return false;
      return !redundancyChecks.some(function (check) { return check(ctx, m); });
    });
  }

  // ---------- clauses (numbering: manual strategy = 1) ----------
  var clauses = [
    { n: 1,  name: 'manual strategy',          run: function (ctx, moves) { return null; } },
    { n: 2,  name: 'setup 33% triggers',       run: function (ctx, moves) { return null; } },
    { n: 3, name: 'priority KO', run: clause3 },
    { n: 4, name: 'OHKO / outspeed 2HKO', run: clause4 },
    { n: 5,  name: '< 1/4 HP priority',        run: function (ctx, moves) { return null; } },
    { n: 6,  name: 'smart switch logic',       run: function (ctx, moves) { return null; } },
    { n: 7,  name: '<= 50% HP recover/pivot/boom', run: function (ctx, moves) { return null; } },
    { n: 8,  name: 'prevent setup',            run: function (ctx, moves) { return null; } },
    { n: 9,  name: 'setup',                    run: function (ctx, moves) { return null; } },
    { n: 10, name: 'status scoring',           run: function (ctx, moves) { return null; } },
    { n: 11, name: 'max damage', run: clause11 },
    { n: 12, name: 'switch fallback',          run: function (ctx, moves) { return null; } },
    { n: 13, name: 'random fallback',          run: function (ctx, moves) { return null; } }
  ];

  function chooseMove(ctx) {
    var moves = legalMoves(ctx);
    for (var i = 0; i < clauses.length; i++) {
      var out = clauses[i].run(ctx, moves);
      if (out && out.length) return { clause: clauses[i].n, name: clauses[i].name, options: out };
    }
    return { clause: null, name: 'none', options: [] };
  }

  var api = {
    chooseMove: chooseMove, legalMoves: legalMoves, eighthRoll: eighthRoll,
    isOHKO: isOHKO, is2HKO: is2HKO, survival: survival, atRiskOf2HKO: atRiskOf2HKO,
    clauses: clauses, hasDrawback: hasDrawback, redundancyChecks: redundancyChecks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TrainerAI = api;
})(typeof window !== 'undefined' ? window : globalThis);
