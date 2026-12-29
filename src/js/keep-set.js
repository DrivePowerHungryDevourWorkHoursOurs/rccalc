// keep-set.js - "Pokédex" button for each side (#p1, #p2), with a built-in Pokédex view.
// Data is in js/data/rcdex.js, loaded on first use. Load AFTER jQuery and shared_controls.js.

$(function () {
	var $view, $main, $list, tab = "all";
	var SPRITES = "https://play.pokemonshowdown.com/sprites/";
	// Showdown-style ids: lowercase letters and digits only, accents removed
	function toId(name) { return String(name || "").normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, ""); }
	function esc(v) { return $("<div>").text(v).html().replace(/"/g, "&quot;"); }

	$("<style>").text(
		".dex-view{position:fixed;top:0;left:0;right:0;bottom:0;z-index:10000;display:flex;flex-direction:column;padding:10px;box-sizing:border-box;font-size:14px}" +
		".dex-body{flex:1;min-height:0;display:flex;gap:10px}.dex-body>div{border:1px solid #777;border-radius:8px;padding:8px;box-sizing:border-box;min-height:0}" +
		".dex-side{width:290px;flex:none;display:flex;flex-direction:column;gap:6px}.dex-tabs{display:flex}.dex-tabs .btn{flex:1}" +
		".dex-tabs .dex-on{outline:2px solid #5897fb;outline-offset:-2px}.dex-list{flex:1;overflow:auto}" +
		".dex-item{display:flex;align-items:center;gap:6px;border:1px solid #777;border-radius:5px;padding:2px 6px;margin-bottom:3px;min-height:32px;cursor:pointer}" +
		".dex-item span{flex:1}.dex-item:hover{background:rgba(128,128,128,.25)}.dex-item .dex-mon{width:32px;height:28px;object-fit:contain}" +
		".dex-main{flex:1;display:flex;gap:16px}.dex-main>div{flex:1;min-width:0;overflow:auto}" +
		".dex-view h2{margin:0 0 6px}.dex-view h4{text-align:center;margin:8px 0 4px}.dex-view p{margin:8px 0}" +
		".dex-view table{width:100%;border-collapse:collapse}.dex-view td{border:1px solid #777;padding:4px 6px}" +
		".dex-view a{cursor:pointer}.dex-view .dex-stat td{border:0;padding:1px 6px}.dex-fill{height:8px;border-radius:2px}" +
		"@media(max-width:800px){.dex-body,.dex-main{flex-direction:column;overflow:auto}.dex-side{width:auto;height:45vh}.dex-body>div,.dex-main>div{flex:none}}"
	).appendTo("head");

	function type(t) { return '<img loading="lazy" alt="' + esc(t) + '" title="' + esc(t) + '" src="' + SPRITES + "types/" + encodeURIComponent(t) + '.png"> '; }
	function category(c) { return '<img loading="lazy" alt="' + c + '" title="' + c + '" src="' + SPRITES + "categories/" + c + '.png">'; }
	function acc(v) { return v === true ? "-" : v + "%"; }
	function changeList(c) {
		return "<p><b>Changes from vanilla:</b></p>" + (c && c.length ? "<ul><li>" + c.map(esc).join("</li><li>") + "</li></ul>" : "<p>None</p>");
	}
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
			return "<tr>" + (r[0] === null ? "" : "<td>" + (r[0] ? "Lv. " + r[0] : "Evo") + "</td>") + '<td><a data-move="' + r[1] + '">' + esc(m[0]) + "</a></td><td>" + type(m[1]) +
				"</td><td>" + category(m[2]) + "</td><td>" + (m[3] || "-") + "</td><td>" + acc(m[4]) + "</td><td>" + m[5] + " PP</td></tr>";
		}).join("") + "</table>";
	}

	function renderMove(id) {
		var m = RCDEX.m[id];
		var learners = Object.keys(RCDEX.s).filter(function (k) {
			var l = RCDEX.s[k].l;
			return l && (l.L.some(function (x) { return x[1] === id; }) || l.M.concat(l.T, l.E).indexOf(id) > -1);
		});
		$main.html("<div><h2>" + esc(m[0]) + "</h2>" + type(m[1]) + category(m[2]) + "<p>" + esc(m[6]) + "</p><p>Power: " + (m[3] || "-") +
			"</p><p>Accuracy: " + acc(m[4]) + "</p><p>PP: " + m[5] + "</p>" + changeList(m[7]) + "</div><div><h4>Learned by</h4>" +
			learners.map(function (k) { return item("dex", k, RCDEX.s[k]); }).join("") + "</div>");
	}

	function spriteUrl(x) {
		return SPRITES + "gen5/" + toId(x.base || x.n) + (x.base ? "-" + toId(x.n.slice(x.base.length)) : "") + ".png";
	}

	function item(kind, id, x) {
		if (kind === "move") return '<div class="dex-item" data-move="' + id + '"><span>' + esc(x[0]) + "</span>" + type(x[1]) + category(x[2]) + "</div>";
		return '<div class="dex-item" data-dex="' + id + '"><img class="dex-mon" loading="lazy" alt="" src="' + spriteUrl(x) + '">' +
			"<span>" + esc(x.n) + "</span>" + x.t.map(type).join("") + "</div>";
	}

	function filter() {
		var q = toId($view.find(".dex-search").val());
		var html = "";
		if (tab !== "move") Object.keys(RCDEX.s).sort(function (a, b) { return RCDEX.s[a].num - RCDEX.s[b].num; }).forEach(function (k) {
			if (k.indexOf(q) > -1) html += item("dex", k, RCDEX.s[k]);
		});
		if (tab !== "dex") Object.keys(RCDEX.m).sort().forEach(function (k) {
			if (k.indexOf(q) > -1) html += item("move", k, RCDEX.m[k]);
		});
		$list.html(html || "<p>No results.</p>").scrollTop(0);
	}

	function render(id, sprite) {
		var p = RCDEX.s[id];
		if (!p) { $main.html("<div><p>No Pokédex entry found. Try the search box.</p></div>"); return; }
		sprite = sprite || spriteUrl(p);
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

		$main.html("<div>" + (sprite ? '<img alt="" style="float:right;max-width:120px" src="' + esc(sprite) + '">' : "") +
			"<h2>" + esc(p.n) + " <small>#" + p.num + "</small></h2>" + p.t.map(type).join("") +
			"<p>Abilities: " + esc(p.a.join(", ")) + "</p><p>Gender: " + gender + "</p><p>Weight: " + p.w + " kg</p>" +
			family(root.n, 0) + '<p>Base stats:</p><table class="dex-stat">' + stats + "<tr><td>BST</td><td>" + total + "</td><td></td></tr></table>" + changeList(p.ch) + "</div><div>" +
			(moves || "<p>No learnset listed.</p>") + "</div>");
	}

	function close() { $view.hide(); $("body").css("overflow", ""); }

	function build() {
		$view = $('<div class="dex-view"><div style="margin-bottom:8px"><button type="button" class="btn dex-back">Back to calculator</button></div>' +
			'<div class="dex-body"><div class="dex-side"><div class="dex-tabs"><button type="button" class="btn dex-on" data-tab="all">All</button>' +
			'<button type="button" class="btn" data-tab="dex">Pokémon</button><button type="button" class="btn" data-tab="move">Moves</button></div>' +
			'<input class="dex-search" placeholder="Search..."><div class="dex-list"></div></div><div class="dex-main"></div></div></div>').appendTo("body");
		$main = $view.find(".dex-main");
		$list = $view.find(".dex-list");
		$view.find(".dex-back").on("click", close);
		$view.find(".dex-search").on("input", filter);
		$view.find("[data-tab]").on("click", function () {
			tab = $(this).attr("data-tab");
			$view.find("[data-tab]").removeClass("dex-on");
			$(this).addClass("dex-on");
			filter();
		});
		$view.on("click", "[data-dex]", function () { render($(this).attr("data-dex")); });
		$view.on("click", "[data-move]", function () { renderMove($(this).attr("data-move")); });
		$(document).on("keydown", function (e) { if (e.key === "Escape") close(); });
		filter();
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
		$view.css({background: /rgba\(.*, 0\)|transparent/.test(bg) ? "#fff" : bg, color: $("body").css("color")}).css("display", "flex");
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
