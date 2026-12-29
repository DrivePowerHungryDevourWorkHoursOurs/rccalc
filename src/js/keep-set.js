// keep-set.js - "Pokédex" button for each side (#p1, #p2), with a built-in Pokédex view.
// Data: js/data/rcdex.js (offline snapshot), then brought up to date from dex.pbblegacy.com by
// js/dex-live.js. Both load on first use. Load AFTER jQuery and shared_controls.js, BEFORE evolution.js.

// How a species evolves, e.g. "Lv 36 in Lost Islands/Grove of Dreams". Used by the Evolve tray and the
// Pokédex. `e` is a dex entry (evoType, evoLevel, ...); `from` is the entry it evolves from.
function rcDescribeEvo(e, from) {
	var lv = e.evoLevel ? "Lv " + e.evoLevel : "";
	var how = {
		trade: "Use Link Stone", useItem: "Use " + e.evoItem, levelHold: "Level up holding " + e.evoItem,
		levelMove: e.evoMove ? "Level up knowing " + e.evoMove : "Level up",
		levelFriendship: "Friendship", levelExtra: "Level up", other: ""
	}[e.evoType];
	// Trade evolutions use the Link Stone; ones that need an item say so ("Use Link Stone while holding King's Rock")
	if (e.evoType === "trade" && e.evoItem) how += " while holding " + e.evoItem;
	// Location only matters when this form can't be told apart by what it evolves from. Perrserker comes from
	// Meowth-Galar (its own species), so it needs no location; Decidueye-Hisui comes from the same Dartrix as
	// Decidueye, so it does.
	var where = e.evoRegion && !(from && from.baseSpecies) ? "in " + e.evoRegion : "";
	return [how === undefined ? lv : how, e.evoCondition, where].filter(Boolean).join(" ") || lv;
}

$(function () {
	var $view, $main, $list, $status, tab = "all";
	var redraw = null; // repaints the page on screen after new data arrives
	var rows = [], shown = 0; // search results, added to the list a batch at a time
	var past = [], here = ""; // pages visited before this one, and which page this is
	var syncedAt = 0, syncing = false, syncStatus = "", problems = [];
	var SPRITES = "https://play.pokemonshowdown.com/sprites/";
	// Showdown-style ids: lowercase letters and digits only, accents removed
	function toId(name) { return String(name || "").normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, ""); }
	function esc(v) { return $("<div>").text(v).html().replace(/"/g, "&quot;"); }

	$("<style>").text(
		".dex-view{position:fixed;top:0;left:0;right:0;bottom:0;z-index:10000;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);display:flex;flex-direction:column;padding:10px;box-sizing:border-box;font-size:14px}" +
		".dex-body{flex:1;min-height:0;display:flex;gap:10px}.dex-body>div{border:1px solid #777;border-radius:8px;padding:8px;box-sizing:border-box;min-height:0}" +
		".dex-side{width:290px;flex:none;display:flex;flex-direction:column;gap:6px}.dex-tabs{display:flex;flex-wrap:wrap;gap:4px}.dex-view .dex-tabs .btn{flex:1 1 40%;margin:0;border-radius:5px;white-space:nowrap}.dex-view .dex-back,.dex-view .dex-nav{width:auto;white-space:nowrap;margin:0}" +
		".dex-tabs .dex-on{outline:2px solid #5897fb;outline-offset:-2px}.dex-list{flex:1;overflow:auto}" +
		".dex-item{display:flex;align-items:center;gap:6px;border:1px solid #777;border-radius:5px;padding:2px 6px;margin-bottom:3px;min-height:32px;cursor:pointer}" +
		".dex-item span{flex:1}.dex-item:hover{background:rgba(128,128,128,.25);transform:translateX(3px)}" +
		".dex-item{transition:background-color .15s,transform .15s;content-visibility:auto;contain-intrinsic-size:auto 32px}.dex-main,.dex-list{contain:layout paint}" +
		".dex-view .btn{transition:background-color .15s,outline-color .15s,transform .1s}.dex-view .btn:active{transform:scale(.97)}" +
		".dex-status{margin-left:10px;opacity:.7;font-size:12px}" +
		"@keyframes dex-fade{from{opacity:0}}@keyframes dex-rise{from{opacity:0;transform:translateY(8px)}}@keyframes dex-grow{from{transform:scaleX(0)}}@keyframes dex-pop{from{opacity:0;transform:scale(.9)}}" +
		".dex-view{animation:dex-fade .18s ease-out}.dex-main>div{animation:dex-rise .25s ease-out both}.dex-main>div+div{animation-delay:.05s}" +
		".dex-fill{transform-origin:left;animation:dex-grow .5s cubic-bezier(.2,.7,.3,1) both}.dex-art{animation:dex-pop .3s ease-out .08s both}" +
		".dex-evo img{transition:transform .15s}.dex-evo span:hover img{transform:translateY(-3px)}" +
		".dex-still>div,.dex-still .dex-fill,.dex-still .dex-art{animation:none}" +
		"@media(prefers-reduced-motion:reduce){.dex-view,.dex-view *{animation:none!important;transition:none!important}}" +
		".dex-item .dex-mon{width:32px;height:28px;object-fit:contain}" +
		".dex-main{flex:1;min-height:0;display:flex;gap:16px}.dex-main>div{flex:1;min-width:0;overflow:auto}" +
		".dex-view h2{margin:0 0 6px}.dex-view h4{text-align:center;margin:8px 0 4px}.dex-view p{margin:8px 0}" +
		".dex-view table{width:100%;border-collapse:collapse}.dex-view td{border:1px solid #777;padding:4px 6px}" +
		".dex-view a{cursor:pointer}.dex-view .dex-stat td{border:0;padding:1px 5px;text-align:right}.dex-view .dex-stat .dex-barcell{width:65%;text-align:left}.dex-fill{height:11px;border-radius:2px;border:1px solid rgba(0,0,0,.35)}" +
		".dex-figs{display:flex;gap:36px}.dex-big{font-size:28px}" +
		".dex-item.dex-mv,.dex-head{display:flex;align-items:center;gap:6px;padding:2px 6px;contain-intrinsic-size:auto 32px}.dex-mv span,.dex-head span{flex:0 1 160px;min-width:0}.dex-mv.dex-noted span{flex-basis:280px}" +
		".dex-mv>small,.dex-head>small{flex:none;width:34px;text-align:right}.dex-mv>.dex-lv,.dex-head>.dex-lv{width:40px;text-align:left}.dex-mv img{flex:none;width:32px}.dex-head{font-size:11px;opacity:.65;border:1px solid transparent}.dex-head i{width:70px;flex:none}" +
		".dex-noted span small{display:block;opacity:.7}.dex-page{flex:1;min-width:0;display:flex;flex-direction:column}.dex-view .dex-nav{align-self:flex-start;position:sticky;bottom:0;margin:6px 0 0}" +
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
		return "<span>" + icon(p) + " " + label + "</span>";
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
			var pre = RCDEX.s[toId(current.pre)];
			var how = rcDescribeEvo({evoType: current.et, evoLevel: current.lv, evoItem: current.item, evoCondition: current.cond,
				evoMove: current.mv, evoRegion: current.rg}, pre && {baseSpecies: pre.base});
			html += "<div>Evolves from " + esc(current.pre) + (how ? " (" + esc(how) + ")" : "") + "</div>";
		}
		return html + megaLine(current);
	}

	// "Mega evolves from ..." on a Mega's page. Meowstic's Mega is reached from either gender.
	function megaLine(p) {
		if (!p.base || !/-(Mega|Primal)/.test(p.n)) return "";
		var from = p.n === "Meowstic-Mega" ? ["Meowstic", "Meowstic-F"] : [p.from || p.base];
		var how = p.req ? " (" + esc(p.req) + ")" : "";
		return "<div>" + (/-Primal/.test(p.n) ? "Reverts" : "Mega evolves") + " from " + from.map(esc).join(" or ") + how + "</div>";
	}

	function forms(p) {
		var base = toId(p.base || p.n);
		var ids = Object.keys(RCDEX.s).filter(function (k) { return k === base || toId(RCDEX.s[k].base) === base; });
		if (ids.length < 2) return "";
		return '<p><b>Formes:</b></p><div class="dex-evo">' + ids.map(function (k) { return chip(RCDEX.s[k].n, p); }).join("") + "</div>";
	}

	// A move as a row, in the same style as the Pokémon lists. level is null outside level-up lists.
	function moveRow(id, level, note) {
		var m = RCDEX.m[id];
		return '<div class="dex-item dex-mv' + (note ? " dex-noted" : "") + '" data-move="' + id + '">' +
			(level === null ? "" : '<small class="dex-lv">' + (level ? "Lv. " + level : "Evo") + "</small>") +
			"<span>" + esc(m[0]) + (note ? "<small>" + esc(note) + "</small>" : "") + "</span>" +
			"<small>" + (m[3] || "\u2014") + "</small><small>" + (m[4] === true ? "\u2014" : m[4] + "%") + "</small><small>" + m[5] + "</small>" +
			type(m[1]) + category(m[2]) + "</div>";
	}
	function moveHead(level) {
		return '<div class="dex-head">' + (level ? '<small class="dex-lv"></small>' : "") +
			"<span>Move</span><small>Pow</small><small>Acc</small><small>PP</small><i></i></div>";
	}

	function table(title, rows) {
		if (!rows.length) return "";
		var level = rows[0][0] !== null;
		return "<h4>" + esc(title) + "</h4>" + moveHead(level) + rows.map(function (r) { return moveRow(r[1], r[0]); }).join("");
	}

	// Move categories (flag: [name, abilities that interact with it])
	var CATS = {
		contact: ["Contact", ["Tough Claws", "Long Reach", "Unseen Fist", "Piercing Drill", "Poison Touch", "Fluffy", "Aura Guard", "Static", "Flame Body", "Poison Point", "Effect Spore", "Cute Charm", "Rough Skin", "Iron Barbs", "Gooey", "Tangling Hair", "Aftermath", "Pickpocket", "Mummy", "Lingering Aroma", "Wandering Spirit", "Perish Body"]],
		wind: ["Wind", ["Wind Power", "Wind Rider"]], slicing: ["Slicing", ["Sharpness"]], kick: ["Kicking", ["Striker"]],
		punch: ["Punching", ["Iron Fist"]], bite: ["Biting", ["Strong Jaw"]], pulse: ["Pulse", ["Mega Launcher"]],
		bullet: ["Ball and bomb", ["Bulletproof"]], sound: ["Sound", ["Punk Rock", "Liquid Voice", "Soundproof"]],
		dance: ["Dance", ["Dancer"]], powder: ["Powder", ["Overcoat"]]
	};
	function catLink(f) { return '<a data-cat="' + f + '">' + CATS[f][0] + "</a>"; }
	function abilityLinks(names) {
		return names.filter(function (n) { return RCDEX.a[toId(n)]; }).map(function (n) { return '<a data-abil="' + toId(n) + '">' + esc(n) + "</a>"; }).join(", ");
	}

	function renderCategory(f) {
		var ids = Object.keys(RCDEX.m).filter(function (k) { return RCDEX.m[k][8].indexOf(f) > -1; }).sort();
		$main.html("<div><h2>" + CATS[f][0] + " moves</h2><p>Abilities: " + abilityLinks(CATS[f][1]) + "</p>" + moveHead(false) +
			ids.map(function (k) { return moveRow(k, null, RCDEX.m[k][6]); }).join("") + "</div>");
	}

	function renderMove(id) {
		var m = RCDEX.m[id];
		if (!m) { $main.html("<div><p>That move is no longer in the dex.</p></div>"); return; }
		var learners = Object.keys(RCDEX.s).filter(function (k) {
			var l = RCDEX.s[k].l;
			return l && (l.L.some(function (x) { return x[1] === id; }) || l.M.concat(l.T, l.E).indexOf(id) > -1);
		});
		var big = function (label, v, extra) { return "<div><small><b>" + label + ':</b></small><div class="dex-big">' + v + "</div>" + (extra || "") + "</div>"; };
		var flags = m[8].filter(function (f) { return CATS[f]; }).map(function (f) {
			return "<p>\u2713 " + catLink(f) + (f === "contact" ? "" : " (interacts with " + abilityLinks(CATS[f][1]) + ")") + "</p>";
		}).join("");
		$main.html("<div><h2>" + esc(m[0]) + "</h2><p><small><b>Type:</b></small><br>" + type(m[1]) + category(m[2]) + '</p><div class="dex-figs">' +
			big("Base power", m[3] || "\u2014") + big("Accuracy", m[4] === true ? "\u2014" : m[4] + "%") +
			big("PP", m[5], "<small>(max: " + (m[5] > 1 ? Math.floor(m[5] * 8 / 5) : m[5]) + ")</small>") + "</div><p>" + esc(m[9]) + "</p>" + flags +
			(m[10] ? "<p><small>In Doubles, hits all adjacent foes</small></p>" : "") + changeList(m[7]) + "</div><div><h4>Learned by</h4>" +
			learners.map(function (k) { return item("dex", k, RCDEX.s[k]); }).join("") + "</div>");
	}

	function spriteUrl(x) {
		return SPRITES + "gen5/" + toId(x.base || x.n) + (x.base ? "-" + toId(x.n.slice(x.base.length)) : "") + ".png";
	}

	function renderAbility(id) {
		var a = RCDEX.a[id];
		if (!a) return;
		var who = Object.keys(RCDEX.s).filter(function (k) { return RCDEX.s[k].a.map(toId).indexOf(id) > -1; });
		$main.html("<div><h2>" + esc(a[0]) + "</h2><p>" + esc(a[1]) + "</p>" + Object.keys(CATS).filter(function (f) { return CATS[f][1].map(toId).indexOf(id) > -1; }).map(function (f) {
			return "<p>See all " + catLink(f) + " moves</p>";
		}).join("") + changeList(a[2]) + "</div><div><h4>Pok\u00e9mon with this ability</h4>" +
			who.map(function (k) { return item("dex", k, RCDEX.s[k]); }).join("") + "</div>");
	}

	// Small sprites come from img/Pokemon; forms with no icon there fall back to Showdown
	function icon(x, cls) {
		return '<img loading="lazy" alt=""' + (cls ? ' class="' + cls + '"' : "") + ' src="img/Pokemon/' + encodeURIComponent(x.n.replace(/:/g, "_")) +
			'.png" onerror="this.onerror=null;this.src=\'' + spriteUrl(x) + '\'">';
	}

	function item(kind, id, x) {
		if (kind === "cat") return '<div class="dex-item" data-cat="' + id + '"><span>' + CATS[id][0] + " moves</span><small>Category</small></div>";
		if (kind === "abil") return '<div class="dex-item" data-abil="' + id + '"><span>' + esc(x[0]) + "</span><small>Ability</small></div>";
		if (kind === "move") return '<div class="dex-item" data-move="' + id + '"><span>' + esc(x[0]) + "</span>" + type(x[1]) + category(x[2]) + "</div>";
		return '<div class="dex-item" data-dex="' + id + '">' + icon(x, "dex-mon") +
			"<span>" + esc(x.n) + "</span>" + x.t.map(type).join("") + "</div>";
	}

	// Only build the rows near the top; more are added as the list is scrolled
	function more(count) {
		var next = rows.slice(shown, shown + (count || 80));
		shown += next.length;
		$list.append(next.map(function (r) { return item(r[0], r[1], r[2]); }).join(""));
	}

	function filter() {
		var q = toId($view.find(".dex-search").val());
		rows = [];
		if (tab === "all" || tab === "dex") Object.keys(RCDEX.s).sort(function (a, b) { return RCDEX.s[a].num - RCDEX.s[b].num; }).forEach(function (k) {
			if (k.indexOf(q) > -1) rows.push(["dex", k, RCDEX.s[k]]);
		});
		if (tab === "move" || tab === "all") Object.keys(CATS).forEach(function (f) {
			if ((toId(CATS[f][0]) + "moves").indexOf(q) > -1 && (tab === "move" || q)) rows.push(["cat", f]);
		});
		if (tab === "all" || tab === "move") Object.keys(RCDEX.m).sort().forEach(function (k) {
			if (k.indexOf(q) > -1) rows.push(["move", k, RCDEX.m[k]]);
		});
		if (tab === "all" || tab === "abil") Object.keys(RCDEX.a).sort().forEach(function (k) {
			if (k.indexOf(q) > -1) rows.push(["abil", k, RCDEX.a[k]]);
		});
		$list.html(rows.length ? "" : "<p>No results.</p>").scrollTop(0);
		shown = 0;
		more();
	}

	function render(id, sprite) {
		var p = RCDEX.s[id];
		if (!p) { $main.html("<div><p>No Pokédex entry found. Try the search box.</p></div>"); return; }
		sprite = sprite || spriteUrl(p);
		var root = p, i;
		if (p.base && !p.pre) root = RCDEX.s[toId(p.from || p.base)] || p; // a form: show its base's whole line
		for (i = 0; i < 3 && root.pre && RCDEX.s[toId(root.pre)]; i++) root = RCDEX.s[toId(root.pre)];

		var gender = typeof p.g === "string" ? {M: "Male only", F: "Female only", N: "Genderless"}[p.g] :
			(p.g ? p.g.M * 100 + "% male, " + p.g.F * 100 + "% female" : "50% male, 50% female");

		// Forms without their own learnset use the base species' one
		var learn = p.l || (RCDEX.s[toId(p.base)] || {}).l || {L: [], M: [], T: [], E: []};
		var plain = function (list) { return list.map(function (m) { return [null, m]; }); };
		var moves = table("Level-up", learn.L);
		var pre = RCDEX.s[toId(p.pre)];
		if (pre && pre.l) moves += table("Level-up (" + pre.n + ")", pre.l.L);
		moves += table("TM / HM", plain(learn.M.slice().sort())) + table("Tutor", plain(learn.T)) + table("Egg", plain(learn.E));

		$main.html("<div>" + (sprite ? '<img class="dex-art" alt="" style="float:right;max-width:120px" src="' + esc(sprite) + '">' : "") +
			"<h2>" + esc(p.n) + " <small>#" + p.num + "</small></h2>" + p.t.map(type).join("") +
			"<p>Abilities: " + p.a.map(function (n) { return '<a data-abil="' + toId(n) + '">' + esc(n) + "</a>"; }).join(", ") + "</p><p>Gender: " + gender + "</p><p>Weight: " + p.w + " kg</p>" +
			'<p>Base stats:</p><table class="dex-stat"><tbody class="dex-stats">' + statRows(p) + "</tbody></table>" +
			"<p><b>Evolution:</b></p>" + evolutions(root, p) + forms(p) + changeList(p.ch) + "</div><div>" +
			(moves || "<p>No learnset listed.</p>") + "</div>");
	}

	function close() { $view.hide(); $("body").css("overflow", ""); }

	// Show a page, remembering how to draw it again. animate is false for silent data refreshes.
	function show(draw, animate) {
		redraw = draw;
		$main.toggleClass("dex-still", animate === false);
		draw();
	}

	function setStatus() {
		$status.text(syncing ? "Checking dex.pbblegacy.com\u2026" : {
			live: "Up to date with dex.pbblegacy.com",
			partial: "Partly updated: some dex files didn't load",
			offline: "Couldn't update, showing the saved copy" + (problems.length ? " (" + problems[0] + ")" : "")
		}[syncStatus] || "").attr("title", problems.join("\n"));
	}

	function scrolls() {
		return {
			body: $view.find(".dex-body").scrollTop(),
			columns: $main.children().map(function () { return this.scrollTop; }).get()
		};
	}
	function scrollBack(at) {
		$main.children().each(function (i) { this.scrollTop = at.columns[i] || 0; });
		$view.find(".dex-body").scrollTop(at.body);
	}

	// Open a page, remembering the one being left so Back can return to it
	function go(key, draw) {
		if (key === here) return;
		if (here) past.push({key: here, draw: redraw, at: scrolls()});
		if (past.length > 50) past.shift();
		here = key;
		show(draw);
		$view.find(".dex-body").scrollTop(0);
		$view.find(".dex-nav").toggle(past.length > 0);
	}

	function back() {
		var page = past.pop();
		if (!page) return;
		here = page.key;
		show(page.draw);
		scrollBack(page.at);
		$view.find(".dex-nav").toggle(past.length > 0);
	}

	function repaint(data) {
		window.RCDEX = data;
		var had = shown, listTop = $list.scrollTop();
		var at = scrolls();
		filter();
		if (had > shown) more(had - shown);
		$list.scrollTop(listTop);
		if (redraw) show(redraw, false);
		scrollBack(at);
	}

	// Fetch the latest dex data in the background (at most every 10 minutes)
	function sync() {
		if (syncing || (syncStatus === "live" && Date.now() - syncedAt < 600000)) return;
		var worker, timer;
		function done(reply) {
			clearTimeout(timer);
			if (worker) worker.terminate();
			syncing = false;
			syncStatus = reply.status;
			problems = reply.problems || [];
			syncedAt = Date.now();
			setStatus();
			if (problems.length && window.console) console.warn("Pok\u00e9dex sync:\n" + problems.join("\n"));
			if (reply.data) repaint(reply.data);
		}
		syncing = true;
		setStatus();
		try {
			worker = new Worker("./js/dex-live.js");
		} catch (e) {
			return done({status: "offline", problems: [location.protocol === "file:" ? "open the calculator through its server, not as a file" : e.message]});
		}
		worker.onmessage = function (e) { done(e.data); };
		worker.onerror = function (e) { done({status: "offline", problems: [e.message || "js/dex-live.js didn't load"]}); };
		timer = setTimeout(function () { done({status: "offline", problems: ["timed out after 90 seconds"]}); }, 90000);
		// pokedex.js and movedex.js as rc_overrides.js loaded them, where that page has it
		var spare = {};
		if (window.RC_LIVE) spare.pokedex = window.RC_LIVE;
		if (window.RC_MOVES_LIVE) spare.moves = window.RC_MOVES_LIVE;
		worker.postMessage({snapshot: window.RCDEX, spare: spare});
	}

	function build() {
		$view = $('<div class="dex-view"><div style="margin-bottom:8px"><button type="button" class="btn dex-back">Calculator</button><span class="dex-status" role="status"></span></div>' +
			'<div class="dex-body"><div class="dex-side"><div class="dex-tabs"><button type="button" class="btn dex-on" data-tab="all">All</button>' +
			'<button type="button" class="btn" data-tab="dex">Pokémon</button><button type="button" class="btn" data-tab="move">Moves</button><button type="button" class="btn" data-tab="abil">Abilities</button></div>' +
			'<input class="dex-search" placeholder="Search..."><div class="dex-list"></div></div><div class="dex-page"><div class="dex-main"></div><button type="button" class="btn dex-nav" style="display:none">\u2190 Back</button></div></div></div>').appendTo("body");
		$main = $view.find(".dex-main");
		$list = $view.find(".dex-list");
		$status = $view.find(".dex-status");
		$view.find(".dex-back").on("click", close);
		$view.find(".dex-nav").on("click", back);
		var typing;
		$view.find(".dex-search").on("input", function () {
			clearTimeout(typing);
			typing = setTimeout(filter, 120);
		});
		$list.on("scroll", function () {
			if (this.scrollTop + this.clientHeight > this.scrollHeight - 400) more();
		});
		$view.find("[data-tab]").on("click", function () {
			tab = $(this).attr("data-tab");
			$view.find("[data-tab]").removeClass("dex-on");
			$(this).addClass("dex-on");
			filter();
		});
		function open(attr, draw) {
			$view.on("click", "[" + attr + "]", function () {
				var id = $(this).attr(attr);
				go(attr + ":" + id, function () { draw(id); });
			});
		}
		open("data-dex", render);
		open("data-abil", renderAbility);
		open("data-cat", renderCategory);
		open("data-move", renderMove);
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
		$view.css({background: /rgba\(.*, 0\)|transparent/.test(bg) ? "rgba(255, 255, 255, .72)" : bg.replace(/^rgb\((.*)\)$/, "rgba($1, .72)"), color: $("body").css("color")}).css("display", "flex");
		$("body").css("overflow", "hidden");
		// The Pokédex has no Gigantamax pages, and one shared Meowstic Mega
		if (/-Gmax$/.test(species)) { species = species.replace(/-Gmax$/, ""); sprite = ""; }
		if (/^Meowstic-[MF]-Mega$/.test(species)) species = "Meowstic-Mega";
		var id = toId(species === "Aegislash-Both" ? "Aegislash" : species);
		past = []; // a fresh visit from the calculator
		here = "";
		go("data-dex:" + id, function () { render(id, sprite); });
		sync();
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
