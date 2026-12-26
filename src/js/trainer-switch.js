// trainer-switch.js — which Pokemon the AI (p2) would send in. Load AFTER trainer-ai-ui.js.
(function (root) {
	// c: facts about one bench Pokemon; env: the situation. Returns {score, why[]}.
	function scoreSwitch(c, env) {
		var s = 0, why = [];
		function add(n, text) { if (n) { s += n; why.push((n > 0 ? "+" : "") + +n.toFixed(2) + " " + text); } }
		if (c.active || c.hp <= 0 || (env.trapped && env.mode !== "faint")) return {score: -10, why: ["can't switch in"]};
		if (env.mode !== "faint" && c.mega) return {score: -10, why: ["Mega Stone mid-turn"]};
		if (c.last) {
			// Last move deals damage but doesn't threaten a 2HKO (immunities don't count): +0.4 - (damage / current HP), clamped at 0,
			// rounded down to the nearest 10th (0.19 -> 0.1). Lower damage = higher score.
			if (c.last.dmg > 0 && c.last.dmg * 2 < c.hp) {
				var raw = Math.max(0, 0.4 - c.last.dmg / c.hp);
				add(Math.floor(raw * 10 + 1e-9) / 10, "last move isn't a 2HKO");
			}
			if (c.last.immune) add(1, "immune to last move");
			if (c.last.fails) add(2, "last move fails");
		}
		// Survival flag (same as the move AI): HP > 1.1x the worst hit AND the worst hit < half max HP.
		// A worst hit of 0 skips the check (counts as surviving).
		var surv = c.maxHit === 0 || (c.hp > c.maxHit * 1.1 && c.maxHit < c.maxHP / 2);
		if (surv) add(2, "survives all moves");
		add(-c.rock / 2, "Stealth Rock");
		add(-c.spikes / 3, "Spikes");
		add(-c.tspikes / 2, "Toxic Spikes");
		add(-c.web, "Sticky Web");
		if (c.fallen) add(-1, "Supreme Overlord / Last Respects");
		if (c.commander) add(env.mode === "mid" ? 1 : 3, "Commander pair");
		if (env.mode !== "hard") {
			var best = 0, bestMoves = [];
			c.moves.forEach(function (m) {
				var v = 0;
				if (m.dmg >= env.foeHP) v = 2 + (m.priority > 0 ? 2 : 0) + (c.faster ? 1 : 0);
				else if (m.dmg * 2 >= env.foeMaxHP) v = 1 + (c.faster ? 1 : 0);
				// Highest score only (the score is not added up); every move tied at that score is listed
				if (v > best) { best = v; bestMoves = [m.name]; }
				else if (v === best && v > 0) bestMoves.push(m.name);
			});
			add(best, "revenge kill" + (bestMoves.length ? " (" + bestMoves.join(", ") + ")" : ""));
		}
		return {score: s, why: why};
	}
	// Highest score wins; ties go to the Pokemon listed first in the team. Scores must be above 0 to be chosen,
	// unless the switch is forced (replacing a fainted Pokemon), where the best available Pokemon is sent even at 0 or below.
	function pick(list, forced) {
		var best = null;
		for (var i = 0; i < list.length; i++) {
			var e = list[i];
			if (e.score === -10) continue;
			if (!forced && e.score <= 0) continue;
			if (!best || e.score > best.score) best = e;
		}
		return best;
	}
	if (typeof module !== "undefined" && module.exports) { module.exports = {scoreSwitch: scoreSwitch, pick: pick}; return; }

	function parseSet(id) {
		var m = /^(.*?) \((.*)\)$/.exec(id || "");
		return m ? {species: m[1], set: m[2]} : null;
	}
	// Same grouping as the Trainer Party panel: "Lvl 74 Zeek (Doubles)" and "Lvl 75 Zeek (Doubles)" are one trainer.
	var TRAINER_RE = /^Lvl (\d+) (.+?)(?: \[\d+\])?$/;
	function trainerOf(setName) { var m = TRAINER_RE.exec(setName); return m ? m[2] : setName; }
	// The set key species n uses for this trainer (exact match first, then any level of the same trainer)
	function setFor(n, setName) {
		if (!setdex[n]) return null;
		if (setdex[n][setName]) return setName;
		var t = trainerOf(setName);
		return Object.keys(setdex[n]).filter(function (k) { return TRAINER_RE.test(k) && trainerOf(k) === t; })[0] || null;
	}
	// createPokemon(string) can build from the library's vanilla species data, so rebuild with the site's pokedex
	// (the base stats and types the panels show).
	function withSiteStats(p, name) {
		var dex = typeof pokedex !== "undefined" && pokedex[name];
		if (!dex || !dex.bs) return p;
		var b = dex.bs;
		var out = new calc.Pokemon(GENERATION, name, {
			level: p.level, ability: p.ability, abilityOn: p.abilityOn, item: p.item, nature: p.nature,
			ivs: p.ivs, evs: p.evs, moves: p.moves,
			overrides: {baseStats: {hp: b.hp, atk: b.at, def: b.df, spa: b.sa, spd: b.sd, spe: b.sp}, types: dex.types}
		});
		// Overrides merge arrays by index, so replace types outright (a modded mono-type would keep the old second type)
		out.species.types = dex.types.slice();
		out.types = dex.types.slice();
		return out;
	}
	// Holding a Mega Stone: it is (or this trainer has a set for) its Mega form, or the item is a "...ite" stone.
	// Rayquaza Mega Evolves without a stone.
	function holdsMegaStone(name, setName, item) {
		if (name.indexOf("Rayquaza") === 0) return false;
		if (/-Mega(-[XYZ])?$/.test(name)) return true;
		var hasMegaForm = ["-Mega", "-Mega-X", "-Mega-Y", "-Mega-Z"].some(function (x) { return !!setFor(name + x, setName); });
		return hasMegaForm || (/ite( [XYZ])?$/.test(item || "") && item !== "Eviolite");
	}
	function analyzeBench(entry, setName, active, foe, env, opt) {
		var parts = entry.split(":"), name = parts[0].trim();
		var own = setFor(name, setName);
		if (!own) return {name: name, score: -10, why: ["no set found"]};
		var p = createPokemon(name + " (" + own + ")");
		p = withSiteStats(p, name);
		var isActive = name === active.name;
		if (isActive) p.originalCurHP = active.curHP();
		else if (parts[1] !== undefined && !isNaN(parseFloat(parts[1]))) {
			var pct = Math.min(100, Math.max(0, parseFloat(parts[1])));
			p.originalCurHP = Math.round(p.maxHP() * pct / 100);
		}
		var foeField = damageResults[0][0].field, aiField = damageResults[1][0].field, side = aiField.attackerSide;
		// A freshly built bench Pokemon only has its raw stats (nature/EVs/IVs/level). The calc works out its real
		// speed (Choice Scarf, Iron Ball, Tailwind, paralysis, weather/terrain abilities...) on the copies it returns,
		// so take it from there. The foe (taken from damageResults) already has its final speed.
		var benchSpe = null, foeSpe = null;
		function run(a, d, move, field) {
			var r = calc.calculate(GENERATION, a, d, move, field);
			if (d === p) { benchSpe = r.defender.stats.spe; foeSpe = r.attacker.stats.spe; }
			return {dmg: TrainerAI.eighthRoll(r), move: r.move};
		}
		function isStatus(move) {
			var d = GENERATION.moves.get(calc.toID(move.name));
			return !!d && d.category === "Status";
		}
		var foeMoves = env.foeMoves || damageResults[0].map(function (r) { return r.move; });
		var maxHit = Math.max.apply(null, foeMoves.map(function (m) { return run(foe, p, m, foeField).dmg; }));
		if (benchSpe === null) benchSpe = p.stats.spe;
		if (foeSpe === null) foeSpe = foe.stats.spe;
		var last = null, lm = foeMoves[+opt.foeLastMoveAiOpt - 1];
		if (lm && lm.name !== "(No Move)") {
			var d = run(foe, p, lm, foeField).dmg, status = isStatus(lm);
			var fails = status && TrainerAI.isRedundant({
				ai: {ability: foe.ability, item: foe.item, moves: [], curHP: foe.curHP(), maxHP: foe.maxHP(), boosts: foe.boosts},
				target: {ability: p.ability, item: p.item, types: p.types.slice(), status: p.status, moves: []},
				field: foeField, hazards: {}, firstTurn: true,
				info: function () { return {status: true, priority: lm.priority}; },
				calc: function () { return {damage: 0}; }
			}, lm.name);
			last = {dmg: d, immune: !status && d === 0, fails: fails};
		}
		var has = function (t) { return p.types.indexOf(t) >= 0; };
		var boots = p.item === "Heavy-Duty Boots", guard = p.ability === "Magic Guard";
		var grounded = p.item === "Iron Ball" || (!has("Flying") && p.ability !== "Levitate" && p.item !== "Air Balloon");
		var chart = GENERATION.types.get("rock").effectiveness;
		var rock = p.types.reduce(function (x, t) { return x * (chart[t] === undefined ? 1 : chart[t]); }, 1);
		var moves = p.moves.map(function (m) {
			var mv = typeof m === "string" ? new calc.Move(GENERATION, m, {ability: p.ability, item: p.item}) : m;
			var res = {dmg: TrainerAI.aiDamage(p, foe, mv, aiField, opt.foeSubAiOpt)};
			return {name: mv.name, dmg: res.dmg, priority: mv.priority || 0};
		});
		var c = {
			active: isActive, hp: p.curHP(), maxHP: p.maxHP(), last: last, maxHit: maxHit, moves: moves,
			mega: holdsMegaStone(name, setName, p.item),
			rock: side.isSR && !boots && !guard ? rock : 0,
			spikes: grounded && !boots && !guard ? side.spikes : 0,
			tspikes: grounded && !boots && !has("Poison") && !has("Steel") ? +opt.aiTSpikesAiOpt : 0,
			web: opt.aiWebAiOpt && grounded && !boots ? benchSpe / foeSpe : 0,
			fallen: p.ability === "Supreme Overlord" || moves.some(function (m) { return m.name === "Last Respects"; }),
			commander: opt.commanderAiOpt && aiField.gameType !== "Singles" && (name === "Dondozo" || p.ability === "Commander"),
			faster: opt.trickRoomAiOpt ? benchSpe < foeSpe : benchSpe > foeSpe
		};
		var out = scoreSwitch(c, env);
		out.name = name;
		return out;
	}
	// Team picker: one toggle chip per species that has a set under this trainer name, plus an optional HP %.
	// The chips write the hidden .aiTeam input ("Name:50, Name, ...") that the rest of this file reads.
	var editorKey = null, editorTrainer = null, editorNames = [], teamState = {};
	// Forms a Pokemon only turns into after it is out (Megas, Primals, Gmax, Hero/Busted/Blade, ...).
	// The AI calculates the base form until then, so these start switched off.
	var FORM_RE = /-(Mega(-[XYZ])?|Primal|Ultra|Gmax|Eternamax|Terastal|Stellar|Tera|Hero|Busted|Blade|Zen|Galar-Zen|School|Noice|Hangry|Gulping|Gorging|Pirouette|Ash|Complete|Sunshine|Sunny|Rainy|Snowy)$/;
	function turnsIntoForm(name, setName) {
		// Only the form itself (e.g. "-Mega", "-Primal") starts off. The base form holding the Mega Stone / Orb stays on.
		return FORM_RE.test(name);
	}
	function writeTeam(trigger) {
		var st = teamState[editorTrainer], parts = [];
		editorNames.forEach(function (n) {
			var e = st[n];
			if ((!e.on && !e.active) || e.sameMon) return;
			parts.push(n + (!e.active && e.pct !== "" && !isNaN(parseFloat(e.pct)) ? ":" + parseFloat(e.pct) : ""));
		});
		$(".aiTeam").val(parts.join(", "));
		if (trigger) $(".aiTeam").trigger("change");
	}
	function syncEditor(setName, active) {
		var trainer = trainerOf(setName);
		var names = Object.keys(setdex).filter(function (n) { return setFor(n, setName); });
		// Party order = the sets' "slot" numbers (same as the Trainer Party panel); ties keep dex order
		names = names.map(function (n, i) {
			var slot = setdex[n][setFor(n, setName)].slot;
			return {n: n, i: i, slot: slot == null ? 99 : slot};
		}).sort(function (a, b) { return a.slot - b.slot || a.i - b.i; })
			.map(function (e) { return e.n; });
		var key = [trainer, active.name].concat(names).join("|");
		if (key === editorKey) return;
		editorKey = key;
		editorTrainer = trainer;
		editorNames = names;
		// A Pokemon that already Mega Evolved is its base form: that base entry is the same Pokemon, not a bench slot
		var baseOfActive = (/^(.*)-Mega(-[XYZ])?$/.exec(active.name) || [])[1];
		var st = teamState[trainer] = teamState[trainer] || {};
		var $ed = $("#aiHpEditor").empty();
		names.forEach(function (n) {
			var e = st[n] = st[n] || {on: !turnsIntoForm(n, setName), pct: ""};
			e.active = n === active.name;
			e.sameMon = n === baseOfActive;
			var on = (e.on || e.active) && !e.sameMon;
			var $chip = $('<span class="ai-chip">').toggleClass("off", !on);
			var $cb = $('<input type="checkbox">').prop("checked", on).prop("disabled", e.active || e.sameMon);
			var $pct = $('<input inputmode="decimal" maxlength="3" placeholder="100" title="HP % (blank = full)">')
				.val(e.active ? "" : e.pct).prop("disabled", e.active || e.sameMon || !on).toggle(!e.active);
			$cb.on("change", function () {
				e.on = this.checked;
				$chip.toggleClass("off", !e.on);
				$pct.prop("disabled", !e.on);
				writeTeam(true);
			});
			$pct.on("input change", function () { e.pct = $.trim($(this).val()); writeTeam(true); });
			$chip.attr("title", e.active ? "Currently active (uses its real HP)" : e.sameMon ? "Already Mega Evolved: this is the active Pokemon" : turnsIntoForm(n, setName) ? "Turns into another form after switching in" : "")
				.append($("<label>").append($cb).append(" " + n + (e.active ? " (active)" : "")))
				.append($pct).append(e.active ? "" : "%");
			$ed.append($chip);
		});
		writeTeam(false);
	}
	function render() {
		var $out = $("#aiSwitchOut").empty();
		if (!$("#enableAiOpt").prop("checked") || !damageResults) return;
		var opt = {};
		$("#aiOptions :input[id]").each(function () {
			opt[this.id] = this.type === "checkbox" ? this.checked : $(this).val();
		});
		var id = parseSet($("#p2 input.set-selector").val());
		if (!id) return;
		try {
			var active = damageResults[1][0].attacker, foe = damageResults[0][0].attacker;
			var foeMoves = null;
			// In doubles the AI scores switches against the first active foe from left to right (the saved left foe)
			if (damageResults[0][0].field.gameType !== "Singles" && root.tpTarget) {
				var left = root.tpTarget.leftFoe();
				if (left) { foe = left.mon; foeMoves = left.moves; }
			}
			syncEditor(id.set, active);
			var env = {mode: opt.switchModeAiOpt, trapped: opt.trappedAiOpt, foeHP: foe.curHP(), foeMaxHP: foe.maxHP(), foeMoves: foeMoves};
			var list = $(".aiTeam").val().split(",").filter($.trim).map(function (e) {
				return analyzeBench($.trim(e), id.set, active, foe, env, opt);
			});
			var best = pick(list, env.mode === "faint");
			$out.append($("<b>").text("Switch-in: " + (best ? best.name : "none")));
			list.forEach(function (e) {
				$out.append($("<div>").text(e.name + ": " + +e.score.toFixed(2) + " (" + e.why.join(", ") + ")"));
			});
		} catch (e) {
			$out.text("Switch AI error: " + e.message);
			if (root.console) console.error(e);
		}
	}
	var original = root.performCalculations;
	root.performCalculations = function () { original.apply(this, arguments); render(); };
})(typeof window !== "undefined" ? window : globalThis);
