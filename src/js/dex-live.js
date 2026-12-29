// dex-live.js - keeps the built-in Pokédex in step with https://dex.pbblegacy.com/
// keep-set.js runs this file as a Web Worker, so downloading and processing the dex's data never freezes
// the page, and the data files get a clean global scope of their own. Anything that can't be fetched stays
// as it is in js/data/rcdex.js (the saved copy). Refresh that file with: node scripts/sync_dex.js
(function (root) {
	var DEX = "https://dex.pbblegacy.com/data/";
	var GAME = "https://play.pbblegacy.com/data/";            // where the dex itself syncs from
	var SHOWDOWN = "https://play.pokemonshowdown.com/data/"; // vanilla, for "Changes from vanilla"
	var STATS = [["hp", "HP"], ["atk", "Attack"], ["def", "Defense"], ["spa", "Sp. Atk"], ["spd", "Sp. Def"], ["spe", "Speed"]];
	// name, addresses to try in order, global the file defines
	var FILES = [
		["pokedex", [DEX + "pokedex.js", GAME + "pokedex.js"], "BattlePokedex"],
		["moves", [DEX + "movedex.js", GAME + "moves.js"], "BattleMovedex"],
		["abilities", [DEX + "abilities.js", GAME + "abilities.js"], "BattleAbilities"],
		["learnsets", [DEX + "learnsets.js", GAME + "learnsets.js"], "BattleLearnsets"],
		["vPokedex", [DEX + "vanilla/pokedex.js", SHOWDOWN + "pokedex.js"], "BattlePokedex"],
		["vMoves", [DEX + "vanilla/movedex.js", SHOWDOWN + "moves.js"], "BattleMovedex"],
		["vAbilities", [DEX + "vanilla/abilities.js", SHOWDOWN + "abilities.js"], "BattleAbilities"],
		["vLearnsets", [DEX + "vanilla/learnsets.js", SHOWDOWN + "learnsets.js"], "BattleLearnsets"]
	];
	// Meowstic and Meowstic-F share one Mega, which the dex calls "Meowstic-M-Mega"
	var RENAME = {"Meowstic-M-Mega": "Meowstic-Mega"};

	function toId(name) { return String(name || "").normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, ""); }
	function rename(n) { return RENAME[n] || n; }
	function arrow(a, b) { return a + " \u2192 " + b; }

	// Which dex entries get a page. No Gigantamax, Totem, costume or colour-only forms.
	function listed(e) {
		if (!e || !e.name || !e.baseStats || e.isCosmeticForme) return false;
		if (e.isNonstandard && e.isNonstandard !== "RC") return false;
		if (/gmax|totem/i.test(e.forme || "")) return false;
		return !(e.baseSpecies === "Pikachu" && e.forme && !/Mega/.test(e.forme));
	}

	function abilityList(a) {
		return ["0", "1", "H", "S"].map(function (k) { return a && a[k]; }).filter(Boolean);
	}

	function learnset(table, id, e) {
		var x = table[id] && table[id].learnset;
		if (!x && e.baseSpecies) x = table[toId(e.baseSpecies)] && table[toId(e.baseSpecies)].learnset;
		return x;
	}

	// {L: [[level, move]], M: [move], T: [move], E: [move]}
	function sortedLearnset(raw, moves) {
		var out = {L: [], M: [], T: [], E: []};
		Object.keys(raw).forEach(function (id) {
			if (!moves[id]) return;
			[].concat(raw[id]).forEach(function (src) {
				if (src.charAt(0) !== "9") return; // Roria only uses the current-gen entries
				var kind = src.charAt(1), level = parseInt(src.slice(2), 10) || 0;
				if (kind === "L") {
					if (!out.L.some(function (x) { return x[0] === level && x[1] === id; })) out.L.push([level, id]);
				} else if (out[kind] && out[kind].indexOf(id) < 0) out[kind].push(id);
			});
		});
		out.L.sort(function (a, b) { return a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0); });
		out.E.sort();
		out.T.sort();
		out.M.sort();
		return out;
	}

	function speciesChanges(e, id, d) {
		var v = d.vPokedex[id], out = [];
		if (!v) return out;
		var types = e.types.join("/"), vTypes = v.types.join("/");
		if (e.types.slice().sort().join() !== v.types.slice().sort().join()) out.push("Type: " + arrow(vTypes, types));
		var now = abilityList(e.abilities).join(", "), was = abilityList(v.abilities).join(", ");
		if (now !== was) out.push("Abilities: " + arrow(was, now));
		STATS.forEach(function (s) {
			var a = v.baseStats[s[0]], b = e.baseStats[s[0]];
			if (a !== b) out.push(s[1] + ": " + arrow(a, b) + " (" + (b > a ? "+" : "") + (b - a) + ")");
		});
		if (e.weightkg !== v.weightkg) out.push("Weight: " + arrow(v.weightkg, e.weightkg) + " kg");
		if (e.prevo && ["evoType", "evoLevel", "evoItem", "evoCondition", "evoMove"].some(function (k) { return e[k] !== v[k]; })) out.push("Evolution method changed");
		var mine = d.learnsets && d.vLearnsets && d.learnsets[id] && d.learnsets[id].learnset;
		if (mine) {
			var old = learnset(d.vLearnsets, id, e) || {};
			var added = Object.keys(mine).filter(function (m) {
				return !old[m] && d.moves && d.moves[m];
			}).map(function (m) { return d.moves[m].name; }).sort();
			if (added.length) out.push("New moves: " + added.join(", "));
		}
		return out;
	}

	function moveChanges(m, v) {
		if (!v) return ["New move in RC"];
		var out = [], acc = function (a) { return a === true ? "-" : a; };
		if (m.type !== v.type) out.push("Type: " + arrow(v.type, m.type));
		if (m.category !== v.category) out.push("Category: " + arrow(v.category, m.category));
		if (m.basePower !== v.basePower) out.push("Power: " + arrow(v.basePower, m.basePower));
		if (m.accuracy !== v.accuracy) out.push("Accuracy: " + arrow(acc(v.accuracy), acc(m.accuracy)));
		if (m.pp !== v.pp) out.push("PP: " + arrow(v.pp, m.pp));
		return out;
	}

	// d: whichever data files arrived; old: the RCDEX to fall back on
	function rcDexBuild(d, old) {
		var out = {s: old.s, m: old.m, a: old.a};
		var moves = d.moves || null;

		if (moves) {
			out.m = {};
			Object.keys(moves).forEach(function (id) {
				var m = moves[id];
				if (!m || !m.name || m.isZ || m.isMax || /^(CAP|Gigantamax)$/.test(m.isNonstandard)) return;
				var was = old.m[id];
				out.m[id] = [m.name, m.type, m.category, m.basePower, m.accuracy, m.pp, m.shortDesc || m.desc || "",
					d.vMoves ? moveChanges(m, d.vMoves[id]) : (was && was[7]) || 0,
					Object.keys(m.flags || {}), m.desc || m.shortDesc || "",
					m.target === "allAdjacentFoes" || m.target === "allAdjacent" ? 1 : 0];
				if (out.m[id][7] && !out.m[id][7].length) out.m[id][7] = 0;
			});
		}

		if (d.abilities) {
			out.a = {};
			// unnumbered placeholder abilities are only listed if a Pokemon actually has one
			var used = {};
			if (d.pokedex) Object.keys(d.pokedex).forEach(function (k) {
				if (listed(d.pokedex[k])) abilityList(d.pokedex[k].abilities).forEach(function (n) { used[toId(n)] = true; });
			});
			Object.keys(d.abilities).forEach(function (id) {
				var a = d.abilities[id];
				if (!a || !a.name || id === "noability" || a.isNonstandard === "CAP" || (!(a.num > 0) && !used[id])) return;
				var v = d.vAbilities && d.vAbilities[id];
				var desc = a.desc || a.shortDesc || "";
				var changes = (old.a[id] && old.a[id][2]) || [];
				if (d.vAbilities && (!v || v.desc || v.shortDesc)) changes = !v ? ["New ability in RC"] : (v.desc || v.shortDesc || "") !== desc ? ["Vanilla: " + (v.desc || v.shortDesc)] : [];
				out.a[id] = [a.name, desc, changes];
			});
		}

		if (d.pokedex) {
			out.s = {};
			var moveTable = moves || old.m;
			Object.keys(d.pokedex).forEach(function (key) {
				var e = d.pokedex[key];
				if (!listed(e)) return;
				var name = rename(e.name), id = toId(name), was = old.s[id] || {};
				var p = {
					ch: d.vPokedex ? speciesChanges(e, key, d) : was.ch || [],
					n: name, num: e.num, t: e.types.slice(), a: abilityList(e.abilities), w: e.weightkg,
					b: e.baseStats
				};
				if (d.vPokedex && !d.vLearnsets) {
					(was.ch || []).forEach(function (c) { if (c.indexOf("New moves:") === 0) p.ch.push(c); });
				}
				var gender = e.gender || e.genderRatio;
				if (gender) p.g = gender;
				var evos = (e.evos || []).filter(function (n) { return listed(d.pokedex[toId(n)]); });
				if (evos.length) p.evos = evos.map(rename);
				if (e.prevo) p.pre = e.prevo;
				if (e.evoLevel) p.lv = e.evoLevel;
				if (e.evoType) p.et = e.evoType;
				if (e.evoItem) p.item = e.evoItem;
				if (e.evoCondition) p.cond = e.evoCondition;
				if (e.evoMove) p.mv = e.evoMove;
				if (e.evoRegion) p.rg = e.evoRegion;
				if (e.requiredItem) p.req = e.requiredItem;
				if (typeof e.battleOnly === "string") p.from = e.battleOnly;
				if (e.baseSpecies) p.base = e.baseSpecies;
				if (d.learnsets) {
					var own = d.learnsets[key] && d.learnsets[key].learnset;
					if (own) p.l = sortedLearnset(own, moveTable);
				} else if (was.l) {
					p.l = was.l;
				}
				out.s[id] = p;
			});
		}
		return out;
	}

	// ---- loading (worker only) --------------------------------------------
	// Runs one data file and returns its table. The RC files assign to `exports`, the vanilla ones to `window`.
	function fetchTable(url, global) {
		var names = [global, global + "Vanilla"];
		root.window = root.exports = root;
		names.forEach(function (n) { root[n] = undefined; });
		root.importScripts(url + "?v=" + Math.floor(Date.now() / 600000)); // cache-buster, 10 minutes
		var table = root[names[0]] || root[names[1]];
		names.forEach(function (n) { root[n] = undefined; });
		if (!table || !Object.keys(table).length) throw new Error("no " + global + " in file");
		return table;
	}

	// message in: {snapshot, spare}. spare holds tables the calculator already loaded, used if a download fails.
	// message out: {status: "live" | "partial" | "offline", data (only if changed), problems: [text]}
	function work(msg) {
		var data = {}, problems = [], failed = 0;
		FILES.forEach(function (f) {
			var errors = [];
			var ok = f[1].some(function (url) {
				try {
					data[f[0]] = fetchTable(url, f[2]);
					return true;
				} catch (e) {
					errors.push(url.replace("https://", "") + ": " + (e.name === "NetworkError" ? "blocked or unreachable" : e.message));
					return false;
				}
			});
			if (ok) return;
			failed++;
			problems = problems.concat(errors);
			if (msg.spare[f[0]]) data[f[0]] = msg.spare[f[0]];
		});
		if (!Object.keys(data).length) return {status: "offline", problems: problems};
		try {
			var result = rcDexBuild(data, msg.snapshot);
			var changed = JSON.stringify(result) !== JSON.stringify(msg.snapshot);
			return {status: failed ? "partial" : "live", data: changed ? result : null, problems: problems};
		} catch (e) {
			return {status: "offline", problems: ["couldn't read the dex data: " + e.message]};
		}
	}

	if (typeof module !== "undefined" && module.exports) module.exports = {build: rcDexBuild, files: FILES};
	else if (root.importScripts) root.onmessage = function (e) { root.postMessage(work(e.data)); };
})(typeof self !== "undefined" ? self : this);
