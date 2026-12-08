// trainer-ai-ui.js — shows the Trainer AI's predicted move under the damage results.
// Load AFTER index_randoms_controls.js and trainer-ai.js. The AI is the Pokemon in the #p2 box.
// The whole feature is OFF until the "Enable Trainer AI" box is ticked.
(function () {
	var LOCKED = ["Outrage", "Petal Dance", "Thrash", "Raging Fury"];

	function selfDebuffs(name, move) {
		try {
			var data = GENERATION.moves.get(calc.toID(name));
			var boosts = data && data.self && data.self.boosts;
			if (boosts) {
				return Object.keys(boosts).some(function (k) { return boosts[k] < 0; });
			}
		} catch (e) { /* fall through */ }
		return !!move.dropsStats;
	}

	// The page's category dropdown only offers Physical/Special, so a Move built from it can report a status
	// move as Physical. The calc's own move data is authoritative for "is this a status move".
	function dataCategory(move) {
		try {
			var d = GENERATION.moves.get(calc.toID(move.name));
			if (d && d.category) return d.category;
		} catch (e) { /* fall through */ }
		return move.category;
	}
	function categoryOf(move) {
		return dataCategory(move) === "Status" ? "Status" : move.category;
	}

	function moveInfo(move) {
		var category = categoryOf(move);
		return {
			priority: move.priority || 0,
			status: category === "Status",
			category: category,
			recoil: !!(move.recoil || move.hasCrashDamage || move.mindBlownRecoil || move.struggleRecoil),
			selfDebuff: selfDebuffs(move.name, move),
			locked: LOCKED.indexOf(move.name) >= 0
		};
	}

	function realMoves(poke) {
		return poke.moves.filter(function (m) { return m.name && m.name !== "(No Move)"; });
	}

	function monInfo(p) {
		var moves = realMoves(p);
		return {
			ability: p.ability, item: p.item, types: p.types.slice(), status: p.status || "",
			boosts: p.boosts, stats: p.stats, level: p.level,
			moves: moves.map(function (m) { return m.name; }),
			moveCats: moves.map(categoryOf),
			curHP: p.curHP(), maxHP: p.maxHP()
		};
	}

	function buildCtx(p1, p2) {
		var ai = monInfo(p2), target = monInfo(p1);
		// p2's view of the field: its own side is attackerSide, the player's side is defenderSide.
		var field = createField().clone().swap();
		var ctx = {
			ai: ai, target: target,
			trickRoom: $("#aiTrickRoom").prop("checked"),
			aiFaster: $("#aiTrickRoom").prop("checked") ? p2.stats.spe < p1.stats.spe : p2.stats.spe > p1.stats.spe,
			isSmart: $("#aiSmart").prop("checked"),
			firstTurn: $("#aiFirstTurn").prop("checked"),
			freeTurn: $("#aiFreeTurn").prop("checked"),
			lastMon: $("#aiLastMon").prop("checked"),
			doubles: field.gameType !== "Singles",
			field: {weather: field.weather, terrain: field.terrain},
			aiSide: field.attackerSide,
			// Side only tracks Stealth Rock and Spikes (no Toxic Spikes / Sticky Web).
			// Toxic Spikes and Sticky Web come from the manual boxes.
			hazards: {
				sr: field.defenderSide.isSR, spikes: field.defenderSide.spikes,
				tspikes: +$("#aiTSpikes").val() || 0, web: $("#aiWeb").prop("checked")
			}
		};
		target.lastMoveStatus = $("#aiFoeStatusMove").prop("checked");
		// The page already calculated every move both ways; look those results up by move name.
		ctx.calc = function (attacker, defender, name) {
			var side = attacker === ai ? 1 : 0;
			var moves = side ? p2.moves : p1.moves;
			for (var i = 0; i < moves.length; i++) {
				if (moves[i].name === name) return damageResults[side][i];
			}
			throw new Error("TrainerAI: no calc result for " + name);
		};
		ctx.info = function (name) {
			var moves = p2.moves;
			for (var i = 0; i < moves.length; i++) {
				if (moves[i].name === name) return moveInfo(moves[i]);
			}
			return {priority: 0, status: true, category: "Status"};
		};
		return ctx;
	}

	function renderAI() {
		var enabled = $("#aiEnabled").prop("checked");
		$("#aiOptions").toggle(enabled);
		var $list = $("#aiResultList");
		$list.empty();
		if (!enabled) return; // AI off: nothing is computed
		if (!damageResults) return;
		var p1 = damageResults[0][0].attacker;
		var p2 = damageResults[1][0].attacker;
		$("#aiResultHeader").text(p2.name + "'s predicted move  [AI file: " + (TrainerAI.version || "OLD BUILD - update trainer-ai.js") + "]");
		var out, ctx;
		try {
			ctx = buildCtx(p1, p2);
			out = TrainerAI.chooseMove(ctx);
		} catch (e) {
			$list.append($("<div>").text("AI error: " + e.message));
			if (window.console) console.error(e);
			return;
		}
		if (!out.options.length) {
			$list.append($("<div>").text("No clause picked a move (switch logic isn't written yet)."));
			return;
		}
		out.options.forEach(function (o) {
			$list.append($("<div>").text(
				Math.round(o.prob * 100) + "%  " + o.move + "  (clause " + o.clause + ": " + o.why + ")"));
		});
		if ($("#aiDebug").prop("checked")) {
			var $dbg = $("<div>").css({color: "#999", marginTop: "0.5em", fontSize: "smaller"});
			TrainerAI.debug(ctx).forEach(function (line) { $dbg.append($("<div>").text(line)); });
			$list.append($dbg);
		}
	}

	// Run after every normal calculation.
	var original = window.performCalculations;
	window.performCalculations = function () {
		original.apply(this, arguments);
		renderAI();
	};
	$("#aiEnabled, #aiSmart, #aiFirstTurn, #aiFreeTurn, #aiLastMon, #aiTrickRoom, #aiFoeStatusMove, #aiWeb, #aiTSpikes, #aiDebug")
		.change(renderAI);
	renderAI();
})();
