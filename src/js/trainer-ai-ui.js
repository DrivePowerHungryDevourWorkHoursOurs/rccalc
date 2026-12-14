// trainer-ai-ui.js — Trainer AI move percentages, wired the way the Run & Bun calc does it:
//   * an "AI options" block of inputs (ids ending in AiOpt) collected into a dict,
//   * the dict persisted in localStorage,
//   * TrainerAI.generateMoveDist(damageResults, aiOptions) -> one percentage per AI move,
//     shown next to each of the AI's moves in the results list.
// Load AFTER index_randoms_controls.js and trainer-ai.js. The AI is the Pokemon in the #p2 box.
// The whole feature is OFF until "Enable Trainer AI" is ticked.
(function () {
	var STORAGE_KEY = "trainerAiOptionsDict";
	var INPUTS = "#aiOptions :input";

	// id -> value for every input in the options block (checkboxes: boolean, selects: string)
	function createAiOptionsDict() {
		var dict = {};
		$(INPUTS).each(function () {
			var id = $(this).attr("id");
			if (!id) return;
			dict[id] = $(this).is(":checkbox") ? $(this).is(":checked") : $(this).val();
		});
		return dict;
	}

	function saveAiOptionsToStorage() {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(createAiOptionsDict()));
		} catch (e) { /* storage unavailable: ignore */ }
	}

	function loadAiOptionsFromStorage() {
		try {
			var raw = localStorage.getItem(STORAGE_KEY);
			return raw ? JSON.parse(raw) : null;
		} catch (e) {
			return null;
		}
	}

	function applyAiOptionsDict(dict) {
		if (!dict) return;
		$(INPUTS).each(function () {
			var id = $(this).attr("id");
			if (!id || !dict.hasOwnProperty(id)) return;
			if ($(this).is(":checkbox")) $(this).prop("checked", !!dict[id]);
			else $(this).val(dict[id]);
		});
	}

	function initAiOptionsPersistence() {
		var stored = loadAiOptionsFromStorage();
		if (stored) applyAiOptionsDict(stored);
		else saveAiOptionsToStorage();
		$(INPUTS).on("change", saveAiOptionsToStorage);
	}

	function setVisible(enabled) {
		$("#aiOptionsBody").toggle(enabled);
		$(".resultMoveRateR").toggle(enabled);
		if (!enabled) {
			$("#aiDebugOut").empty();
			$(".resultMoveRateR").text("").attr("title", "");
			$("#aiClauseOut").hide().empty();
		}
	}

	// The AI's set id lives outside #aiOptions (in the #p2 set selector). The trainer-sheet
	// manual strategies in trainer-ai.js are keyed off it (manualFor(opt.aiSetId)), so read
	// it straight from the selector and pass it through with the options.
	function currentAiSetId() {
		var v = $("#p2 input.set-selector").first().val();
		return v || undefined;
	}

	function renderAI() {
		var aiOptions = createAiOptionsDict();
		aiOptions.aiSetId = currentAiSetId(); // needed for the trainer-sheet manuals
		var enabled = !!aiOptions.enableAiOpt;
		setVisible(enabled);
		if (!enabled || !damageResults) return; // AI off: nothing is computed

		var result;
		try {
			result = TrainerAI.analyze(damageResults, aiOptions);
		} catch (e) {
			$("#aiDebugOut").empty().append($("<div>").text("AI error: " + e.message));
			if (window.console) console.error(e);
			return;
		}

		// percentages next to each of the AI's moves (same format as the Run & Bun calc).
		// When the switch logic (clause 6 or 12) takes everything, every move shows 0% and "Switching".
		var sw = result.switching || 0, allSwitch = sw > 0.9999;
		var swReasons = result.options.filter(function (o) { return o.move === "Switching"; }).map(function (o) {
			return "Clause " + o.clause + ": " + o.why + " (" + (o.prob * 100).toFixed(2) + "%)";
		});
		result.dist.forEach(function (rate, i) {
			var name = damageResults[1][i].move.name;
			var real = name !== "(No Move)";
			var reasons = allSwitch && real ? swReasons : result.options.filter(function (o) { return o.move === name; }).map(function (o) {
				return "Clause " + o.clause + ": " + o.why + " (" + (o.prob * 100).toFixed(2) + "%)";
			});
			var text = (allSwitch ? 0 : rate * 100).toFixed(2) + "%" + (allSwitch && real ? " Switching" : "");
			$("#resultMoveRateR" + (i + 1)).text(text).attr("title", reasons.join("\n"));
		});

		// which clause(s) the move choice came from, under the AI's move list
		var byClause = {};
		result.options.forEach(function (o) {
			var c = byClause[o.clause] = byClause[o.clause] || {prob: 0, why: []};
			c.prob += o.prob;
			if (c.why.indexOf(o.why) < 0) c.why.push(o.why);
		});
		var nums = Object.keys(byClause).map(Number).sort(function (x, y) { return x - y; });
		var $cl = $("#aiClauseOut").empty().show();
		if (!nums.length) {
			$cl.text("Move selection: no clause picked a move");
		} else {
			$cl.append($("<b>").text("Move selection: "));
			nums.forEach(function (n, i) {
				var def = TrainerAI.clauses.filter(function (c) { return c.n === n; })[0];
				var txt = "Clause " + n + (def ? " \u2013 " + def.name : "") +
					(nums.length > 1 ? " (" + +(byClause[n].prob * 100).toFixed(2) + "%)" : "");
				$cl.append($("<span>").text(txt).attr("title", byClause[n].why.join("\n")));
				if (i < nums.length - 1) $cl.append(document.createTextNode("; "));
			});
		}

		var $dbg = $("#aiDebugOut").empty();
		if (sw > 0.0001 && !allSwitch) {
			$dbg.append($("<div>").css("font-weight", "bold").attr("title", swReasons.join("\n"))
				.text("Switching: " + (sw * 100).toFixed(2) + "% (moves above are the rest)"));
		}
		var total = result.dist.reduce(function (a, b) { return a + b; }, 0) + sw;
		if (total < 0.9999) {
			$dbg.append($("<div>").text((100 - total * 100).toFixed(2) + "% not shown: no clause picked a move."));
		}
		if (aiOptions.debugAiOpt) {
			$dbg.append($("<div>").text("AI file: " + (TrainerAI.version || "OLD BUILD - update trainer-ai.js")));
			result.debug.forEach(function (line) { $dbg.append($("<div>").text(line)); });
		}
	}

	initAiOptionsPersistence();

	// Run after every normal calculation. The AI inputs carry the calc-trigger class, so changing one recalculates.
	var original = window.performCalculations;
	window.performCalculations = function () {
		original.apply(this, arguments);
		renderAI();
	};
	setVisible(!!createAiOptionsDict().enableAiOpt);
})();