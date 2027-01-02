(function () {
	var button = document.getElementById('tracker-button');
	if (!button) return;
	var KEY = 'rcNuzlocke';
	var data = window.RC_ENCOUNTERS || [];
	var weather = window.RC_WEATHER || [];
	// Boss splits, in play order. Edit these lists to move places around.
	var SPLITS = [
		['Chad Split', ['Mitis Town', 'Route 1', 'Cheshma Town', 'Route 2', 'Gale Forest', 'Route 3', 'Route 4']],
		['Sebastian Split', ['Route 5', 'Old Graveyard', 'Route 6', 'Calcite Chamber', 'Mt. Igneus']],
		['Quentin Split', ['Route 7', 'Lagoona Lake', 'Route 8', 'Rosecove City']],
		['Stephen Split', ['Route 9', 'Fortulose Manor', 'Grove of Dreams', 'Route 10', 'Cragonos Mines', 'Cragonos Cliffs',
			'Cragonos Peak', 'Bell Tower', 'Anthian City - Housing District', 'Between Dreams (Northern Lights)', 'Anthian City - Park District']],
		['Prince Ryan Split', ['Anthian Sewers', 'Route 11', 'Aredia City', 'Old Aredia', 'Aredia Ruins']],
		['Fissy Split', ['Carnation Meadow', 'Desert Catacombs', 'Glistening Grotto', 'Route 12', "Nature's Den", 'Route 13', 'Chamber of the Jewel', 'Route 14']],
		['Zeek Split', ['Igneus Depths', 'Cragonos Spring', 'Route 15', 'Dendrite Chamber', 'Martensite Chamber']],
		['Captain B Split', ['Route 16', 'Freezing Fissure', 'Cosmeos Valley', 'Tinbell Construction Site', 'Decca Beach', 'Safari Zone',
			'Domain of Hope', 'Domain of Abundance', 'Domain of Life', 'Domain of Conflict', 'Path of Truth', 'Steam Chamber',
			'Obsidia Island', 'Voltridia Island', 'Frigidia Island', 'Route 17', 'Crescent Town', 'Route 18', 'Aborille Outpost',
			"Ocean's Origin", 'Terminus Cave']],
		['Elite Four Split', ['Victory Road - Sector 1', 'Victory Road - Dragonspiral Cliffs', 'Victory Road - Sector 2',
			'Victory Road - Sector 3', 'Victory Road - Sector 4', 'Victory Road - Rorian Peak']]
	];
	var ORDER = [], splitOf = {};
	SPLITS.forEach(function (split) {
		split[1].forEach(function (loc) { ORDER.push(loc); splitOf[loc] = split[0]; });
	});
	var state = {};
	try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}

	function el(tag, cls, parent, text) {
		var node = document.createElement(tag);
		if (cls) node.className = cls;
		if (text) node.textContent = text;
		if (parent) parent.appendChild(node);
		return node;
	}
	function sprite(name, parent) {
		var img = el('img', '', parent);
		img.alt = '';
		img.loading = 'lazy';
		img.onerror = function () { img.style.visibility = 'hidden'; };
		img.src = './img/Pokemon/' + encodeURIComponent(name.replace(/'/g, '\u2019')) + '.png';
		return img;
	}
	function rank(name) { var i = ORDER.indexOf(name); return i < 0 ? ORDER.length : i; }

	var locations = data.map(function (r) { return r.location; })
		.filter(function (name, i, all) { return all.indexOf(name) === i; })
		.sort(function (a, b) { return rank(a) - rank(b) || a.localeCompare(b); });
	var familyOf = {};
	data.concat(weather).forEach(function (r) { familyOf[r.name] = r.family; });
	if (state['Housing District']) state['Anthian City - Housing District'] = state['Housing District'];
	delete state['Housing District'];
	delete state['Forecast (weather)'];

	// Update picks saved under the old "Name (Form)" style
	var REGIONS = {Alolan: 'Alola', Galarian: 'Galar', Hisuian: 'Hisui', Paldean: 'Paldea'};
	Object.keys(state).forEach(function (loc) {
		var pick = state[loc];
		var old = /^(.*?) \((.*)\)$/.exec(pick.mon || '');
		if (!old) return;
		var region = REGIONS[old[2].split(' ')[0]];
		pick.mon = region ? old[1] + '-' + region : old[2] === 'Female' ? old[1] + '-F' : old[1];
	});

	// family -> locations where it was caught (dead ones still count, missed ones do not)
	function owned() {
		var result = {};
		Object.keys(state).forEach(function (loc) {
			var pick = state[loc];
			if (familyOf[pick.mon] && pick.status !== 'missed') (result[familyOf[pick.mon]] = result[familyOf[pick.mon]] || []).push(loc);
		});
		return result;
	}
	function isDupe(have, mon, loc) {
		return (have[familyOf[mon]] || []).some(function (other) { return other !== loc; });
	}

	// The Pokédex (keep-set.js) supplies the .dex-* styles; these are only the tracker's extras
	el('style', '', document.head, [
		'.rc-view button.dex-item{width:100%;background:none;color:inherit;font:inherit;text-align:left}',
		'.rc-view button.dex-item:hover{background:rgba(128,128,128,.25)}',
		'.rc-view button.dex-item.rc-on{outline:2px solid #5897fb;outline-offset:-2px}',
		'.rc-view button.dex-item:disabled{opacity:.4;cursor:default;transform:none}.rc-view button.dex-item:disabled span{text-decoration:line-through}',
		'.rc-view .dex-item img.rc-type{width:32px}.rc-view .dex-item small{min-width:34px;text-align:right}',
		'.rc-view .dex-search{color:inherit;background:transparent;border:1px solid #777;border-radius:4px;padding:3px 6px}',
		'.rc-view .rc-grid{position:relative;flex:1;min-width:0;overflow:auto;overscroll-behavior:contain;display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));grid-auto-rows:max-content;gap:10px;align-items:start}',
		'.rc-view .rc-card{border:1px solid #777;border-radius:8px;padding:8px}.rc-view .rc-card h2{font-size:20px;margin:0 0 6px}',
		'.rc-view .rc-pick{display:flex;flex-wrap:wrap;align-items:center;gap:4px;min-height:40px;margin-bottom:4px}.rc-view .rc-pick b{flex:1}.rc-view .rc-pick img{width:40px;height:36px;object-fit:contain}',
		'.rc-view .rc-pick .btn{margin:0;padding:2px 7px;font-size:12px}',
		'.rc-view .rc-rows{max-height:340px;overflow:auto;padding-right:2px}.rc-view .rc-card h4{font-size:13px}',
		'.rc-view .dex-list,.rc-view .rc-rows{overscroll-behavior:contain}',
		'.rc-view .rc-split{grid-column:1/-1;font-size:18px;font-weight:bold;border-bottom:2px solid #5897fb;padding:6px 2px 2px}',
		'.rc-view .dex-list .rc-split{font-size:13px;margin:8px 0 4px}.rc-view .rc-title{display:flex;align-items:flex-start;gap:6px}.rc-view .rc-title h2{flex:1}.rc-view .rc-title .btn{margin:0;padding:2px 8px;font-size:12px}',
		'.rc-view .btn[aria-pressed="true"]{outline:2px solid #5897fb;outline-offset:-2px}',
		'@media(max-width:800px){.rc-view .rc-grid{flex:none}}'
	].join(''));

	var view = el('div', 'dex-view rc-view', document.body);
	view.style.display = 'none';
	var top = el('div', '', view);
	top.style.marginBottom = '8px';
	var close = el('button', 'btn dex-back', top, 'Calculator');
	close.type = 'button';
	var summary = el('span', 'dex-status', top);
	var body = el('div', 'dex-body', view);
	var side = el('div', 'dex-side', body);
	var tabs = el('div', 'dex-tabs', side);
	var tab = 'all', current = locations[0];
	var TABS = {all: 'All', open: 'Open', caught: 'Caught', lost: 'Lost'};
	Object.keys(TABS).forEach(function (id) {
		var b = el('button', 'btn' + (id === tab ? ' dex-on' : ''), tabs, TABS[id]);
		b.type = 'button';
		b.onclick = function () {
			tab = id;
			tabs.querySelectorAll('button').forEach(function (other) { other.classList.toggle('dex-on', other === b); });
			render();
			list.scrollTop = grid.scrollTop = 0;
		};
	});
	var search = el('input', 'dex-search', side);
	search.placeholder = 'Search places or Pok\u00e9mon...';
	search.setAttribute('aria-label', 'Search places or Pok\u00e9mon');
	var list = el('div', 'dex-list', side);
	var grid = el('div', 'rc-grid', body);
	var pageOverflow = '', weatherOn = {};

	function state_of(loc) {
		var pick = state[loc];
		return !pick ? 'open' : pick.status === 'caught' ? 'caught' : 'lost';
	}
	function button_(cls, parent, text, onclick) {
		var b = el('button', cls, parent, text);
		b.type = 'button';
		b.onclick = onclick;
		return b;
	}
	function save() {
		try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
		render();
	}
	// scroll only the card grid to a place
	function go(loc) {
		current = loc;
		renderList();
		var card = grid.querySelector('[data-location="' + loc + '"]');
		if (card) grid.scrollTop = card.offsetTop - (parseFloat(getComputedStyle(grid).paddingTop) || 0);
	}

	function shownLocations() {
		var term = search.value.trim().toLowerCase();
		return locations.filter(function (loc) {
			if (tab !== 'all' && state_of(loc) !== tab) return false;
			return !term || loc.toLowerCase().indexOf(term) >= 0 || data.some(function (r) {
				return r.location === loc && r.name.toLowerCase().indexOf(term) >= 0;
			});
		});
	}

	function renderList() {
		var scroll = list.scrollTop;
		list.textContent = '';
		var shown = shownLocations();
		var lastSplit;
		shown.forEach(function (loc) {
			if (splitOf[loc] !== lastSplit) el('div', 'rc-split', list, lastSplit = splitOf[loc]);
			var pick = state[loc];
			var item = button_('dex-item' + (loc === current ? ' rc-on' : ''), list, '', function () { go(loc); });
			if (pick) sprite(pick.mon, item).className = 'dex-mon';
			else el('img', 'dex-mon', item).style.visibility = 'hidden';
			el('span', '', item, loc);
			if (pick) el('small', '', item, {caught: 'Caught', dead: 'Dead', missed: 'Missed'}[pick.status]);
		});
		if (!shown.length) el('p', '', list, 'No places match.');
		list.scrollTop = scroll;
	}

	function renderCard(loc, have) {
		var pick = state[loc] || {};
		var card = el('div', 'rc-card', grid);
		card.setAttribute('data-location', loc);
		var title_ = el('div', 'rc-title', card);
		el('h2', '', title_, loc);
		var here = data.filter(function (r) { return r.location === loc; });
		var showWeather = !!weatherOn[loc];
		// places that only have a special encounter get no weather button
		if (here.some(function (r) { return !/^Special/.test(r.method); })) {
			button_('btn' + (showWeather ? ' btn-primary' : ''), title_, 'Weather', function () {
				weatherOn[loc] = !showWeather;
				render();
				var rows_ = grid.querySelector('[data-location="' + loc + '"] .rc-rows');
				if (rows_) rows_.scrollTop = 0;
			}).setAttribute('aria-pressed', showWeather);
		}

		var head = el('div', 'rc-pick', card);
		if (pick.mon) {
			sprite(pick.mon, head);
			el('b', '', head, pick.mon);
			[['caught', 'Caught'], ['dead', 'Dead'], ['missed', 'Missed']].forEach(function (s) {
				button_('btn' + (pick.status === s[0] ? ' btn-primary' : ''), head, s[1], function () { pick.status = s[0]; save(); })
					.setAttribute('aria-pressed', pick.status === s[0]);
			});
		} else {
			el('span', '', head, 'No encounter yet');
		}

		var body_ = el('div', 'rc-rows', card);
		// walking first, then fishing and surfing, then everything else
		function kind(r) { return /HM0[18]|TM|Headbutt/.test(r.method) ? 2 : /Grass|Cave|Sand|Sewer|Wild|^Encounters/.test(r.method) ? 0 : /Rod|Surf/.test(r.method) ? 1 : 2; }
		var rows = (showWeather ? weather.slice() : here).sort(function (a, b) { return kind(a) - kind(b); });
		// one heading per method and level range; repeated species have their odds added
		var groups = {};
		rows.forEach(function (r) {
			var title = r.method + (r.levels ? ', Lv. ' + r.levels : '');
			var group = groups[title] = groups[title] || {};
			var mon = group[r.name] = group[r.name] || {name: r.name, rate: null, types: r.types};
			if (r.rate !== null) mon.rate = Math.round(((mon.rate || 0) + r.rate) * 100) / 100;
		});
		Object.keys(groups).forEach(function (title) {
			el('h4', '', body_, title);
			Object.keys(groups[title]).forEach(function (name) {
				var mon = groups[title][name];
				var dupe = pick.mon !== name && isDupe(have, name, loc);
				var row = button_('dex-item' + (pick.mon === name ? ' rc-on' : ''), body_, '', function () {
					if (pick.mon === name) delete state[loc];
					else state[loc] = {mon: name, status: 'caught'};
					save();
				});
				row.disabled = dupe;
				row.title = dupe ? 'Duplicate' : '';
				sprite(name, row).className = 'dex-mon';
				el('span', '', row, name);
				mon.types.forEach(function (type) {
					var img = el('img', 'rc-type', row);
					img.alt = img.title = type;
					img.src = 'https://play.pokemonshowdown.com/sprites/types/' + type + '.png';
				});
				el('small', '', row, mon.rate === null ? '\u2014' : mon.rate + '%');
			});
		});
	}

	function render() {
		var have = owned();
		var used = locations.filter(function (loc) { return state[loc]; }).length;
		var top_ = grid.scrollTop, inner = {};
		grid.querySelectorAll('.rc-card').forEach(function (c) { inner[c.getAttribute('data-location')] = c.querySelector('.rc-rows').scrollTop; });
		summary.textContent = data.length ? used + ' of ' + locations.length + ' places used, ' + Object.keys(have).length + ' families caught' : 'Encounter data did not load.';
		renderList();
		grid.textContent = '';
		var lastSplit;
		shownLocations().forEach(function (loc) {
			if (splitOf[loc] !== lastSplit) el('div', 'rc-split', grid, lastSplit = splitOf[loc]);
			renderCard(loc, have);
		});
		grid.querySelectorAll('.rc-card').forEach(function (c) { c.querySelector('.rc-rows').scrollTop = inner[c.getAttribute('data-location')] || 0; });
		grid.scrollTop = top_;
	}

	search.oninput = function () {
		render();
		grid.scrollTop = 0;
	};
	function hide() {
		if (view.style.display === 'none') return;
		view.style.display = 'none';
		document.documentElement.style.overflow = pageOverflow;
	}
	close.onclick = hide;
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') hide();
	});
	button.onclick = function (e) {
		e.preventDefault();
		if (view.style.display !== 'none') return;
		pageOverflow = document.documentElement.style.overflow;
		document.documentElement.style.overflow = 'hidden';
		view.style.display = 'flex';
		render();
	};
})();
