// trainer-ai-ui.js — shows the Trainer AI's predicted move under the damage results.
// Load AFTER index_randoms_controls.js and trainer-ai.js. The AI is the Pokemon in the #p2 box.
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

	function moveInfo(move) {
		return {
			priority: move.priority || 0,
			status: move.category === "Status",
			recoil: !!(move.recoil || move.hasCrashDamage || move.mindBlownRecoil || move.struggleRecoil),
			selfDebuff: selfDebuffs(move.name, move),
			locked: LOCKED.indexOf(move.name) >= 0
		};
	}

	function realMoves(poke) {
		return poke.moves.filter(function (m) { return m.name && m.name !== "(No Move)"; });
	}

	function buildCtx(p1, p2) {
		var ai = {
			ability: p2.ability, item: p2.item,
			moves: realMoves(p2).map(function (m) { return m.name; }),
			curHP: p2.curHP(), maxHP: p2.maxHP()
		};
		var target = {
			ability: p1.ability, item: p1.item,
			moves: realMoves(p1).map(function (m) { return m.name; }),
			curHP: p1.curHP(), maxHP: p1.maxHP()
		};
		var ctx = {
			ai: ai, target: target,
			aiFaster: p2.stats.spe > p1.stats.spe,
			isSmart: $("#aiSmart").prop("checked")
		};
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
			return {priority: 0, status: true};
		};
		return ctx;
	}

	function renderAI() {
		var $list = $("#aiResultList");
		if (!$list.length || !damageResults) return;
		var p1 = damageResults[0][0].attacker;
		var p2 = damageResults[1][0].attacker;
		$("#aiResultHeader").text(p2.name + "'s predicted move");
		$list.empty();
		var out;
		try {
			out = TrainerAI.chooseMove(buildCtx(p1, p2));
		} catch (e) {
			$list.append($("<div>").text("AI error: " + e.message));
			return;
		}
		if (!out.options.length) {
			$list.append($("<div>").text("No clause picked a move yet (later clauses aren't written)."));
			return;
		}
		$list.append($("<div>").css("font-weight", "bold").text("Clause " + out.clause + ": " + out.name));
		out.options.forEach(function (o) {
			$list.append($("<div>").text(Math.round(o.prob * 100) + "%  " + o.move + "  (" + o.why + ")"));
		});
	}

	// Run after every normal calculation.
	var original = window.performCalculations;
	window.performCalculations = function () {
		original.apply(this, arguments);
		renderAI();
	};
	$("#aiSmart").change(renderAI);
})();
