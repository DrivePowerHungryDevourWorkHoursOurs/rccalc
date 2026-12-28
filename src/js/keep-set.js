// keep-set.js - "Pokédex" button for each side (#p1, #p2), with a built-in Pokédex view.
// Data is in js/data/rcdex.js, loaded on first use. Load AFTER jQuery and shared_controls.js.

$(function () {
	var $view, $main;
	// Showdown-style ids: lowercase letters and digits only, accents removed
	function toId(name) { return String(name || "").normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, ""); }
	function esc(v) { return $("<div>").text(v).html().replace(/"/g, "&quot;"); }

	$("<style>").text(
		".dex-view{position:fixed;top:0;left:0;right:0;bottom:0;z-index:10000;overflow:auto;padding:12px;font-size:14px}" +
		".dex-wrap{max-width:1000px;margin:auto}.dex-bar{display:flex;gap:8px;margin-bottom:12px}" +
		".dex-cols{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}.dex-cols>div{flex:1 1 320px;min-width:0}" +
		".dex-view h2{margin:0 0 6px}.dex-view h4{text-align:center;margin:12px 0 4px}.dex-view p{margin:8px 0}" +
		".dex-type{display:inline-block;padding:1px 7px;margin-right:4px;border-radius:3px;color:#fff;font-size:11px;text-transform:uppercase}" +
		".dex-view table{width:100%;border-collapse:collapse}.dex-view td{border:1px solid #777;padding:4px 6px}" +
		".dex-view a{cursor:pointer}.dex-stat td{border:0;padding:1px 6px}.dex-fill{height:8px;border-radius:2px}"
	).appendTo("head");

	var COLORS = {Normal: "#8a8a6a", Fire: "#e8502a", Water: "#4a78d8", Electric: "#c8a000", Grass: "#4f9e38", Ice: "#4aa8a8",
		Fighting: "#a8432c", Poison: "#8a3c8a", Ground: "#b09040", Flying: "#8070c8", Psychic: "#d8487a", Bug: "#8a9a18",
		Rock: "#998030", Ghost: "#605090", Dragon: "#6030e0", Dark: "#604838", Steel: "#8888a8", Fairy: "#c870a0"};
	function type(t) { return '<span class="dex-type" style="background:' + (COLORS[t] || "#666") + '">' + esc(t) + "</span>"; }
	function link(name) { return '<a data-dex="' + toId(name) + '">' + esc(name) + "</a>"; }

	// Evolution family as indented lines, starting from the first stage
	function family(name, depth) {
		var p = RCDEX.s[toId(name)];
		if (!p || depth > 3) return "";
		var how = p.lv ? "level " + p.lv : p.item || "";
		if (p.et) how = [p.et, p.item, p.cond].filter(Boolean).join(" ");
		else if (p.cond) how += " " + p.cond;
		return '<div style="margin-left:' + depth * 16 + 'px">' + (depth ? "→ " : "") + link(p.n) +
			(how && depth ? " <small>(" + esc(how) + ")</small>" : "") + "</div>" +
			(p.evos || []).map(function (e) { return family(e, depth + 1); }).join("");
	}

	function table(title, rows) {
		if (!rows.length) return "";
		return "<h4>" + esc(title) + "</h4><table>" + rows.map(function (r) {
			var m = RCDEX.m[r[1]];
			return "<tr>" + (r[0] === null ? "" : "<td>Lv. " + r[0] + "</td>") + "<td>" + esc(m[0]) + "</td><td>" + type(m[1]) +
				"</td><td>" + m[2] + "</td><td>" + (m[3] || "-") + "</td><td>" + (m[4] === true ? "-" : m[4] + "%") + "</td><td>" + m[5] + " PP</td></tr>";
		}).join("") + "</table>";
	}

	function render(id, sprite) {
		var p = RCDEX.s[id];
		if (!p) { $main.html("<p>No Pokédex entry found. Try the search box.</p>"); return; }
		var root = p, i;
		for (i = 0; i < 3 && root.pre && RCDEX.s[toId(root.pre)]; i++) root = RCDEX.s[toId(root.pre)];
		if (p.base && root === p) root = RCDEX.s[toId(p.base)] || p;

		var total = 0;
		var stats = [["hp", "HP"], ["atk", "Attack"], ["def", "Defense"], ["spa", "Sp. Atk"], ["spd", "Sp. Def"], ["spe", "Speed"]].map(function (s) {
			var v = p.b[s[0]];
			total += v;
			return "<tr><td>" + s[1] + "</td><td>" + v + '</td><td style="width:65%"><div class="dex-fill" style="width:' + Math.min(100, v / 1.8) +
				"%;background:hsl(" + Math.min(120, v) + ',90%,45%)"></div></td></tr>';
		}).join("");
		var gender = typeof p.g === "string" ? {M: "Male only", F: "Female only", N: "Genderless"}[p.g] :
			(p.g ? p.g.M * 100 + "% male, " + p.g.F * 100 + "% female" : "50% male, 50% female");

		// Forms without their own learnset use the base species' one
		var learn = p.l || (RCDEX.s[toId(p.base)] || {}).l || {L: [], M: [], T: [], E: []};
		var plain = function (list) { return list.map(function (m) { return [null, m]; }); };
		var moves = table("Level-up", learn.L);
		var pre = RCDEX.s[toId(p.pre)];
		if (pre && pre.l) moves += table("Level-up (" + pre.n + ")", pre.l.L);
		moves += table("TM / HM", plain(learn.M.slice().sort())) + table("Tutor", plain(learn.T)) + table("Egg", plain(learn.E));

		$main.html('<div class="dex-cols"><div>' + (sprite ? '<img alt="" style="float:right;max-width:120px" src="' + esc(sprite) + '">' : "") +
			"<h2>" + esc(p.n) + " <small>#" + p.num + "</small></h2>" + p.t.map(type).join("") +
			"<p>Abilities: " + esc(p.a.join(", ")) + "</p><p>Gender: " + gender + "</p><p>Weight: " + p.w + " kg</p>" +
			family(root.n, 0) + '<p>Base stats:</p><table class="dex-stat">' + stats + "<tr><td>BST</td><td>" + total + "</td><td></td></tr></table></div><div>" +
			(moves || "<p>No learnset listed.</p>") + "</div></div>");
		$view.scrollTop(0);
	}

	function close() { $view.hide(); $("body").css("overflow", ""); }

	function build() {
		$view = $('<div class="dex-view"><div class="dex-wrap"><div class="dex-bar"><button type="button" class="dex-back">Back to calculator</button>' +
			'<input class="dex-search" list="dex-names" placeholder="Search Pokémon..."><datalist id="dex-names"></datalist></div><div></div></div></div>').appendTo("body");
		$main = $view.find(".dex-bar").next();
		$view.find("datalist").html(Object.keys(RCDEX.s).map(function (k) { return '<option value="' + esc(RCDEX.s[k].n) + '">'; }).join(""));
		$view.find(".dex-back").css("color", "#000").on("click", close);
		$view.find(".dex-search").on("change", function () { if (RCDEX.s[toId(this.value)]) { render(toId(this.value)); this.value = ""; } });
		$view.on("click", "a[data-dex]", function () { render($(this).attr("data-dex")); });
		$(document).on("keydown", function (e) { if (e.key === "Escape") close(); });
	}

	function open(species, sprite) {
		if (!window.RCDEX) {
			$.ajax({url: "./js/data/rcdex.js", dataType: "script", cache: true})
				.done(function () { open(species, sprite); })
				.fail(function () { alert("Couldn't load js/data/rcdex.js"); });
			return;
		}
		if (!$view) build();
		// match the current light / dark theme
		var bg = $("body").css("background-color");
		$view.css({background: /rgba\(.*, 0\)|transparent/.test(bg) ? "#fff" : bg, color: $("body").css("color")}).show();
		$("body").css("overflow", "hidden");
		render(toId(species === "Aegislash-Both" ? "Aegislash" : species), sprite);
	}

	function speciesOf($info) {
		// The Forme dropdown changes the species without changing the set label
		var $forme = $info.find("select.forme").first();
		if ($forme.val() && $forme.closest("div").css("display") !== "none") return $forme.val();
		var full = $info.find("input.set-selector").first().val() || "";
		var i = full.indexOf(" (");
		return i < 0 ? full : full.substring(0, i);
	}

	$(".poke-info").each(function () {
		var $info = $(this);
		var $sel = $info.find("input.set-selector").first();
		if (!$sel.length || $info.find(".dex-btn").length) return;
		var $btn = $('<button type="button" class="dex-btn">Pokédex</button>').css({display: "block", margin: "2px 0"}).on("click", function () {
			var $img = $info.find(".tp-sprite");
			if (speciesOf($info)) open(speciesOf($info), $img.css("visibility") === "hidden" ? "" : $img.attr("src"));
		});
		// Sits inside the imported-sets block once it shows, under the dropdown before that
		var $imp = $sel.next("span");
		function place() {
			var inside = $imp.length && $imp.css("display") !== "none" && $imp.children("button").not($btn).length;
			if ($btn[0].parentNode === (inside ? $imp[0] : $sel.parent()[0])) return;
			if (inside) $imp.children("button").not($btn).first().before($btn);
			else if ($imp.length) $imp.before($btn);
			else $sel.after($btn);
		}
		place();
		setInterval(place, 400);
	});
});
