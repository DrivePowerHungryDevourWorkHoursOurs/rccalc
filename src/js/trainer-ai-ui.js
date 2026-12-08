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
		}
	}

	function renderAI() {
		var aiOptions = createAiOptionsDict();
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

		// percentages next to each of the AI's moves (same format as the Run & Bun calc)
		result.dist.forEach(function (rate, i) {
			var name = damageResults[1][i].move.name;
			var reasons = result.options.filter(function (o) { return o.move === name; }).map(function (o) {
				return "Clause " + o.clause + ": " + o.why + " (" + (o.prob * 100).toFixed(2) + "%)";
			});
			$("#resultMoveRateR" + (i + 1)).text((rate * 100).toFixed(2) + "%").attr("title", reasons.join("\n"));
		});

		var $dbg = $("#aiDebugOut").empty();
		var total = result.dist.reduce(function (a, b) { return a + b; }, 0);
		if (total < 0.9999) {
			$dbg.append($("<div>").text((100 - total * 100).toFixed(2) + "% not shown: no clause picked a move " +
				"(switch logic isn't written yet)."));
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
