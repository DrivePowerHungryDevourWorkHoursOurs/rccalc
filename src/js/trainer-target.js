// trainer-target.js — which of two foes the AI (p2) aims at in doubles. Load AFTER trainer-switch.js.
(function () {
	var saved = {};
	var REDIRECT = {"Sap Sipper": "Grass", "Lightning Rod": "Electric", "Storm Drain": "Water"};

	function score(me, other) {
		var ai = damageResults[1][0].attacker, field = damageResults[1][0].field;
		var back = damageResults[0][0].field;
		var results = [
			me.moves.map(function (m) { return calc.calculate(GENERATION, me.mon, ai, m, back); }),
			damageResults[1].map(function (r) { return calc.calculate(GENERATION, ai, me.mon, r.move, field); })
		];
		var trick = $("#trickRoomAiOpt").prop("checked");
		var ctx = TrainerAI.buildCtx(results, {trickRoomAiOpt: trick});
		var total = 0;
		results[1].forEach(function (r) {
			var name = r.move.name, type = r.move.type;
			if (name === "(No Move)" || REDIRECT[other.mon.ability] === type) return; // drawn to the other foe
			if (ctx.info(name).status) {
				if (TrainerAI.statusKind(name) && !TrainerAI.isRedundant(ctx, name)) total += 2;
				return;
			}
			var d = ctx.calc(ctx.ai, ctx.target, name).damage;
			var faster = ctx.aiFaster ? 1 : 0;
			if (d >= ctx.target.curHP) total += 2 + (r.move.priority > 0 ? 2 : 0) + faster;
			else if (d * 2 >= ctx.target.maxHP) total += 1 + faster;
		});
		var boosted = Object.keys(me.mon.boosts).some(function (k) { return me.mon.boosts[k] > 0; });
		return total + (boosted ? 1 : 0);
	}

	function render() {
		var $out = $(".aiTargetOut").empty();
		// targeting only exists in doubles
		var doubles = !!damageResults && damageResults[0][0].field.gameType !== "Singles";
		$("#aiTargetBox").toggle(doubles && $("#enableAiOpt").prop("checked"));
		if (!doubles) return;
		if (!$("#enableAiOpt").prop("checked") || !damageResults || !saved.left || !saved.right) return;
		try {
			var l = score(saved.left, saved.right), r = score(saved.right, saved.left);
			var pick = r > l ? saved.right : saved.left; // ties go left
			$out.text("Targets " + pick.mon.name + " (left " + saved.left.mon.name + ": " + l +
				", right " + saved.right.mon.name + ": " + r + ")");
		} catch (e) {
			$out.text("Targeting error: " + e.message);
			if (window.console) console.error(e);
		}
	}

	function save(side) {
		if (!damageResults) return;
		saved[side] = {
			mon: damageResults[0][0].attacker.clone(),
			moves: damageResults[0].map(function (r) { return r.move; })
		};
		$(".aiTargetOut").text("Saved " + side + " foe. Save both to compare.");
		render();
	}
	$(".aiLeft").on("click", function () { save("left"); });
	$(".aiRight").on("click", function () { save("right"); });

	var original = window.performCalculations;
	window.performCalculations = function () { original.apply(this, arguments); render(); };
})();
