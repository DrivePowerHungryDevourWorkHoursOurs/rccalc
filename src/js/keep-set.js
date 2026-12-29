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
		".dex-side{width:290px;flex:none;display:flex;flex-direction:column;gap:6px}.dex-tabs{display:flex;flex-wrap:wrap;gap:4px}.dex-view .dex-tabs .btn{flex:1 1 40%;margin:0;border-radius:5px;white-space:nowrap}.dex-view .dex-back{width:auto;white-space:nowrap;margin:0}" +
		".dex-tabs .dex-on{outline:2px solid #5897fb;outline-offset:-2px}.dex-list{flex:1;overflow:auto}" +
		".dex-item{display:flex;align-items:center;gap:6px;border:1px solid #777;border-radius:5px;padding:2px 6px;margin-bottom:3px;min-height:32px;cursor:pointer}" +
		".dex-item span{flex:1}.dex-item:hover{background:rgba(128,128,128,.25)}.dex-item .dex-mon{width:32px;height:28px;object-fit:contain}" +
		".dex-main{flex:1;display:flex;gap:16px}.dex-main>div{flex:1;min-width:0;overflow:auto}" +
		".dex-view h2{margin:0 0 6px}.dex-view h4{text-align:center;margin:8px 0 4px}.dex-view p{margin:8px 0}" +
		".dex-view table{width:100%;border-collapse:collapse}.dex-view td{border:1px solid #777;padding:4px 6px}" +
		".dex-view a{cursor:pointer}.dex-view .dex-stat td{border:0;padding:1px 5px;text-align:right}.dex-view .dex-stat .dex-barcell{width:65%;text-align:left}.dex-fill{height:11px;border-radius:2px;border:1px solid rgba(0,0,0,.35)}" +
		".dex-evo{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:4px 0}.dex-evo img{width:40px;height:40px;object-fit:contain;vertical-align:middle}.dex-view .dex-evo a{text-decoration:underline}" +
		"@media(max-width:800px){.dex-body,.dex-main{flex-direction:column;overflow:auto}.dex-side{width:auto;height:45vh}.dex-body>div,.dex-main>div{flex:none}}"
	).appendTo("head");

	function type(t) { return '<img loading="lazy" alt="' + esc(t) + '" title="' + esc(t) + '" src="' + SPRITES + "types/" + encodeURIComponent(t) + '.png"> '; }
	function category(c) { return '<img loading="lazy" alt="' + c + '" title="' + c + '" src="' + SPRITES + "categories/" + c + '.png">'; }
	function acc(v) { return v === true ? "-" : v + "%"; }
	function changeList(c) {
		return "<p><b>Changes from vanilla:</b></p>" + (c && c.length ? "<ul><li>" + c.map(esc).join("</li><li>") + "</li></ul>" : "<p>None</p>");
	}
	function link(name) { return '<a data-dex="' + toId(name) + '">' + esc(name) + "</a>"; }

	// Stats in the dex's style
	function statRows(p) {
		var total = 0;
		var rows = [["hp", "HP"], ["atk", "Attack"], ["def", "Defense"], ["spa", "Sp. Atk"], ["spd", "Sp. Def"], ["spe", "Speed"]].map(function (s) {
			var v = p.b[s[0]];
			total += v;
			return "<tr><td>" + s[1] + ':</td><td><b>' + v + '</b></td><td class="dex-barcell"><div class="dex-fill" style="width:' + Math.min(100, v / 2) +
				"%;background:hsl(" + Math.floor(v * 180 / 255) + ',80%,45%)"></div></td></tr>';
		}).join("");
		return rows + "<tr><td>Total:</td><td>" + total + "</td></tr>";
	}

	// A Pokemon with its sprite; the one being viewed is bold instead of a link
	function chip(name, current) {
		var p = RCDEX.s[toId(name)];
		if (!p) return "";
		var label = p === current ? "<b>" + esc(p.n) + "</b>" : link(p.n);
		return '<span><img loading="lazy" alt="" src="' + spriteUrl(p) + '"> ' + label + "</span>";
	}

	function evolutions(root, current) {
		var stages = [], level = [root.n];
		while (level.length && stages.length < 4) {
			stages.push(level);
			level = [].concat.apply([], level.map(function (n) { return (RCDEX.s[toId(n)] || {}).evos || []; }));
		}
		if (stages.length < 2) return "<p>Does not evolve</p>";
		var html = '<div class="dex-evo">' + stages.map(function (names) {
			return "<div>" + names.map(function (n) { return "<div>" + chip(n, current) + "</div>"; }).join("") + "</div>";
		}).join("<span>\u2192</span>") + "</div>";
		if (current.pre) {
			var how = current.lv ? "level " + current.lv : current.item || "";
			if (current.et) how = [current.et, current.item, current.cond].filter(Boolean).join(" ");
			else if (current.cond) how += " " + current.cond;
			html += "<div>Evolves from " + esc(current.pre) + (how ? " (" + esc(how) + ")" : "") + "</div>";
		}
		return html;
	}

	function forms(p) {
		var base = toId(p.base || p.n);
		var ids = Object.keys(RCDEX.s).filter(function (k) { return k === base || toId(RCDEX.s[k].base) === base; });
		if (ids.length < 2) return "";
		return '<p><b>Formes:</b></p><div class="dex-evo">' + ids.map(function (k) { return chip(RCDEX.s[k].n, p); }).join("") + "</div>";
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

	function renderAbility(id) {
		var a = RCDEX.a[id];
		if (!a) return;
		var who = Object.keys(RCDEX.s).filter(function (k) { return RCDEX.s[k].a.map(toId).indexOf(id) > -1; });
		$main.html("<div><h2>" + esc(a[0]) + "</h2><p>" + esc(a[1]) + "</p>" + changeList(a[2]) + "</div><div><h4>Pok\u00e9mon with this ability</h4>" +
			who.map(function (k) { return item("dex", k, RCDEX.s[k]); }).join("") + "</div>");
	}

	function item(kind, id, x) {
		if (kind === "abil") return '<div class="dex-item" data-abil="' + id + '"><span>' + esc(x[0]) + "</span><small>Ability</small></div>";
		if (kind === "move") return '<div class="dex-item" data-move="' + id + '"><span>' + esc(x[0]) + "</span>" + type(x[1]) + category(x[2]) + "</div>";
		return '<div class="dex-item" data-dex="' + id + '"><img class="dex-mon" loading="lazy" alt="" src="' + spriteUrl(x) + '">' +
			"<span>" + esc(x.n) + "</span>" + x.t.map(type).join("") + "</div>";
	}

	function filter() {
		var q = toId($view.find(".dex-search").val());
		var html = "";
		if (tab === "all" || tab === "dex") Object.keys(RCDEX.s).sort(function (a, b) { return RCDEX.s[a].num - RCDEX.s[b].num; }).forEach(function (k) {
			if (k.indexOf(q) > -1) html += item("dex", k, RCDEX.s[k]);
		});
		if (tab === "all" || tab === "move") Object.keys(RCDEX.m).sort().forEach(function (k) {
			if (k.indexOf(q) > -1) html += item("move", k, RCDEX.m[k]);
		});
		if (tab === "all" || tab === "abil") Object.keys(RCDEX.a).sort().forEach(function (k) {
			if (k.indexOf(q) > -1) html += item("abil", k, RCDEX.a[k]);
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
			"<p>Abilities: " + p.a.map(function (n) { return '<a data-abil="' + toId(n) + '">' + esc(n) + "</a>"; }).join(", ") + "</p><p>Gender: " + gender + "</p><p>Weight: " + p.w + " kg</p>" +
			'<p>Base stats:</p><table class="dex-stat"><tbody class="dex-stats">' + statRows(p) + "</tbody></table>" +
			"<p><b>Evolution:</b></p>" + evolutions(root, p) + forms(p) + changeList(p.ch) + "</div><div>" +
			(moves || "<p>No learnset listed.</p>") + "</div>");
	}

	function close() { $view.hide(); $("body").css("overflow", ""); }

	function build() {
		$view = $('<div class="dex-view"><div style="margin-bottom:8px"><button type="button" class="btn dex-back">Calculator</button></div>' +
			'<div class="dex-body"><div class="dex-side"><div class="dex-tabs"><button type="button" class="btn dex-on" data-tab="all">All</button>' +
			'<button type="button" class="btn" data-tab="dex">Pokémon</button><button type="button" class="btn" data-tab="move">Moves</button><button type="button" class="btn" data-tab="abil">Abilities</button></div>' +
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
		$view.on("click", "[data-abil]", function () { renderAbility($(this).attr("data-abil")); });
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
