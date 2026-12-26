// trainer-target.js — which of two foes the AI (p2) aims at in doubles. Load AFTER trainer-switch.js.
(function () {
	var saved = {};
	var REDIRECT = {"Sap Sipper": "Grass", "Lightning Rod": "Electric", "Storm Drain": "Water", "North Pole": "Ice"};

	function foeCtx(me, extra) {
		var ai = damageResults[1][0].attacker, field = damageResults[1][0].field;
		var back = damageResults[0][0].field;
		var results = [
			me.moves.map(function (m) { return calc.calculate(GENERATION, me.mon, ai, m, back); }),
			damageResults[1].map(function (r) { return calc.calculate(GENERATION, ai, me.mon, r.move, field); })
		];
		var opts = {trickRoomAiOpt: $("#trickRoomAiOpt").prop("checked")};
		Object.keys(extra || {}).forEach(function (k) { opts[k] = extra[k]; });
		return {results: results, ctx: TrainerAI.buildCtx(results, opts)};
	}

	// Pokemon whose sheet manual says Fake Out hits a random foe (unless immune): 50/50, or 100% on the one that isn't immune
	var FAKE_OUT_BLOCKERS = ["Armor Tail", "Queenly Majesty", "Dazzling"];
	function fakeOutLine() {
		var m = TrainerAI.manualFor($("#p2 input.set-selector").val());
		if (!m || !m.randomFakeOut) return "";
		var ok = {};
		["left", "right"].forEach(function (side) {
			var f = foeCtx(saved[side], {firstTurnOutAiOpt: $("#firstTurnOutAiOpt").prop("checked")}), ctx = f.ctx;
			if (ctx.ai.moves.indexOf("Fake Out") < 0) return;
			ok[side] = !TrainerAI.isRedundant(ctx, "Fake Out") && FAKE_OUT_BLOCKERS.indexOf(ctx.target.ability) < 0;
		});
		var live = ["left", "right"].filter(function (s) { return ok[s]; });
		if (!live.length) return "";
		var share = live.length === 2 ? "50% each" : "100%";
		return ". Fake Out (if used): " + live.map(function (s) { return saved[s].mon.name; }).join(" / ") + " " + share +
			(live.length === 1 ? " (other is immune)" : "");
	}

	// Same eighth-roll logic as the move AI (handles numbers, one hit's rolls, and per-hit roll arrays),
	// so multi-hit moves count every hit here too.
	function totalDamage(result) { return TrainerAI.eighthRoll(result); }

	function score(me, other) {
		var f = foeCtx(me), results = f.results, ctx = f.ctx;
		var total = 0;
		results[1].forEach(function (r) {
			var name = r.move.name, type = r.move.type;
			if (name === "(No Move)" || REDIRECT[other.mon.ability] === type) return; // drawn to the other foe
			if (ctx.info(name).status) {
				if (TrainerAI.statusKind(name) && !TrainerAI.isRedundant(ctx, name)) total += 2;
				return;
			}
			var d = totalDamage(ctx.calc(ctx.ai, ctx.target, name));
			var faster = ctx.aiFaster ? 1 : 0;
			if (d >= ctx.target.curHP) total += 2 + (r.move.priority > 0 ? 2 : 0) + faster;
			else if (d * 2 >= ctx.target.maxHP) total += 1 + faster;
		});
		var boosted = Object.keys(me.mon.boosts).some(function (k) { return me.mon.boosts[k] > 0; });
		return total + (boosted ? 1 : 0);
	}

	var lastP1 = null;
	function p1Key() { return ($("#p1 input.set-selector").val() || "") + "|" + damageResults[0][0].attacker.name; }
	function hpPct(mon) {
		var cur = mon.curHP(), max = mon.maxHP(), p = Math.round(100 * cur / max);
		if (p === 0 && cur > 0) p = 1;
		else if (p === 100 && cur < max) p = 99;
		return p;
	}
	function setHpPct(mon, pct) {
		var max = mon.maxHP(), hp = Math.round(max * pct / 100);
		mon.originalCurHP = Math.max(pct > 0 ? 1 : 0, Math.min(max, hp));
	}
	function slotEl(side) { return $({left: ".aiLeftMon", right: ".aiRightMon", allyLeft: ".aiAllyLeftMon", allyRight: ".aiAllyRightMon"}[side]); }
	// The slots change the move AI (ally KO, Flower Veil), so run the whole calc again
	function recalc() { $("#enableAiOpt").trigger("change"); }

	// Icon, name and an editable HP % for the Pokemon saved in a slot
	function drawSlot(side) {
		var s = saved[side], $el = slotEl(side).empty();
		if (!s) return;
		var $img = $('<img class="aiSlotIcon" alt="" draggable="false">').attr("title", s.mon.name);
		if (window.tpParty) window.tpParty.icon($img, s.mon.name);
		var $hp = $('<input class="aiSlotHp" inputmode="decimal" maxlength="3" title="HP % of this Pokemon">').val(hpPct(s.mon));
		$hp.on("input change", function () {
			var v = parseFloat($(this).val());
			if (isNaN(v)) return;
			setHpPct(s.mon, Math.max(0, Math.min(100, v)));
			recalc();
		});
		$el.append($img, $('<span class="aiSlotName"></span>').text(s.mon.name), $hp, "%");
	}

	// If the Pokemon loaded in the foe box is one of the saved ones and its HP was edited, the slot follows it
	function followFoeHP() {
		var p1 = damageResults[0][0].attacker, key = p1Key();
		if (lastP1 && lastP1.key === key && lastP1.hp !== p1.originalCurHP) {
			["left", "right"].forEach(function (side) {
				var s = saved[side];
				if (!s || s.key !== key) return;
				s.mon.originalCurHP = Math.min(p1.originalCurHP, s.mon.maxHP());
				var $in = slotEl(side).find(".aiSlotHp");
				if (!$in.is(":focus")) $in.val(hpPct(s.mon));
			});
		}
		lastP1 = {key: key, hp: p1.originalCurHP};
	}

	function render() {
		var $out = $(".aiTargetOut").empty();
		// targeting only exists in doubles
		var doubles = !!damageResults && damageResults[0][0].field.gameType !== "Singles";
		$("#aiTargetBox, #aiAllyBox").toggle(doubles && $("#enableAiOpt").prop("checked"));
		if (damageResults) followFoeHP();
		if (!doubles) return;
		if (!$("#enableAiOpt").prop("checked") || !damageResults || !saved.left || !saved.right) return;
		try {
			var l = score(saved.left, saved.right), r = score(saved.right, saved.left);
			var pick = r > l ? saved.right : saved.left; // ties go left
			$out.text("Targets " + pick.mon.name + " (left " + saved.left.mon.name + ": " + l +
				", right " + saved.right.mon.name + ": " + r + ")" + fakeOutLine());
		} catch (e) {
			$out.text("Targeting error: " + e.message);
			if (window.console) console.error(e);
		}
	}

	function save(side) {
		if (!damageResults) return;
		saved[side] = {
			mon: damageResults[0][0].attacker.clone(),
			moves: damageResults[0].map(function (r) { return r.move; }),
			key: p1Key()
		};
		lastP1 = {key: saved[side].key, hp: damageResults[0][0].attacker.originalCurHP};
		drawSlot(side);
		$(".aiTargetOut").text("Saved " + side + " foe. Save both to compare.");
		recalc();
	}
	// The AI's two slots: load each AI Pokemon in the Pokemon 2 box and press its button
	function saveAlly(side) {
		if (!damageResults) return;
		saved[side] = {
			mon: damageResults[1][0].attacker.clone(),
			moves: damageResults[1].map(function (r) { return r.move; }),
			key: $("#p2 input.set-selector").val()
		};
		drawSlot(side);
		recalc();
	}
	$(".aiAllyLeft").on("click", function () { saveAlly("allyLeft"); });
	$(".aiAllyRight").on("click", function () { saveAlly("allyRight"); });
	// trainer-ai.js reads this. The partner is the AI slot that is not the set loaded in the Pokemon 2 box.
	window.tpSlots = function () {
		var key = $("#p2 input.set-selector").val();
		var others = [saved.allyLeft, saved.allyRight].filter(function (a) { return a && a.key !== key; });
		var a = others.length === 1 && others[0].mon.curHP() > 0 ? others[0] : null;
		return {
			ally: a && a.mon, allyMoves: a ? a.moves : [],
			foes: [saved.left, saved.right].filter(Boolean)
		};
	};

	$(".aiLeft").on("click", function () { save("left"); });
	$(".aiRight").on("click", function () { save("right"); });

	// trainer-switch.js reads this: in doubles the AI calcs its Switch Scores against the first active foe from left to right
	window.tpTarget = {leftFoe: function () { return saved.left || null; }};

	var original = window.performCalculations;
	window.performCalculations = function () { original.apply(this, arguments); render(); };
})();
