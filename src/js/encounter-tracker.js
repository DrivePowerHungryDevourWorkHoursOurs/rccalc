(function () {
	var button = document.getElementById('tracker-button');
	if (!button) return;
	var KEY = 'rcNuzlocke';
	var data = window.RC_ENCOUNTERS || [];
	// In-game access order, pieced together from the wiki. Edit this list to change it.
	var ORDER = ['Mitis Town', 'Route 1', 'Cheshma Town', 'Gale Forest', 'Route 2', 'Route 3', 'Silvent City', 'Route 4',
		'Carnation Meadow', 'Route 5', 'Old Graveyard', 'Brimber City', 'Route 6', 'Mt. Igneus', 'Route 7', 'Lagoona Lake',
		'Route 8', 'Rosecove City', 'Route 9', 'Fortulose Manor', 'Grove of Dreams', 'Route 10', 'Cragonos Mines',
		'Cragonos Cliffs', 'Cragonos Peak', 'Anthian City', 'Housing District', 'Anthian Sewers', 'Route 11',
		'Desert Catacombs', 'Aredia City', 'Route 12', 'Glistening Grotto', 'Terminus Cave', "Nature's Den", 'Old Aredia',
		'Aredia Ruins', 'Route 13', 'Chamber of the Jewel', 'Route 14', 'Route 15', 'Frostveil Catacombs', 'Dendrite Chamber',
		'Calcite Chamber', 'Martensite Chamber', 'Route 16', 'Freezing Fissure', 'Cosmeos Valley', 'Tinbell Construction Site',
		'Decca Beach', 'Safari Zone', 'Secret Grove', 'Cragonos Spring', 'Route 17', 'Crescent Town', 'Eclipse Base',
		'Gene Lab', 'Route 18', 'Aborille Outpost', 'Distortion World', 'Victory Road - Sector 1',
		'Victory Road - Dragonspiral Cliffs', 'Victory Road - Sector 2', 'Victory Road - Sector 3',
		'Victory Road - Sector 4', 'Victory Road - Rorian Peak'];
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
	data.forEach(function (r) { familyOf[r.name] = r.family; });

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
		'.rc-view .dex-item img.rc-type{width:32px}.rc-view .dex-item small{min-width:44px;text-align:right}',
		'.rc-view .dex-search{color:inherit;background:transparent;border:1px solid #777;border-radius:4px;padding:3px 6px}',
		'.rc-view .rc-art{width:96px;height:96px;object-fit:contain}.rc-view .rc-status .btn{margin:0 4px 4px 0}',
		'.rc-view .rc-box{display:flex;flex-wrap:wrap;gap:4px}.rc-view .rc-box button{background:none;border:1px solid #777;border-radius:5px;padding:2px}',
		'.rc-view .rc-box img{width:40px;height:36px;object-fit:contain;display:block}.rc-view .rc-lost img{filter:grayscale(1);opacity:.6}'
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
			renderList();
			list.scrollTop = 0;
		};
	});
	var search = el('input', 'dex-search', side);
	search.placeholder = 'Search places or Pok\u00e9mon...';
	search.setAttribute('aria-label', 'Search places or Pok\u00e9mon');
	var list = el('div', 'dex-list', side);
	var main = el('div', 'dex-main', body);
	var info = el('div', '', main);
	var tables = el('div', '', main);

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
	function go(loc) {
		current = loc;
		render();
		tables.scrollTop = info.scrollTop = 0;
		var on = list.querySelector('.rc-on');
		if (on) on.scrollIntoView({block: 'nearest'});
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
		shown.forEach(function (loc) {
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

	function renderInfo(have) {
		var pick = state[current];
		var index = locations.indexOf(current);
		info.textContent = '';
		el('h2', '', info, current);
		el('p', '', info, 'Place ' + (index + 1) + ' of ' + locations.length);

		if (pick) {
			sprite(pick.mon, info).className = 'rc-art';
			el('p', 'dex-big', info, pick.mon);
			var status = el('div', 'rc-status', info);
			[['caught', 'Caught'], ['dead', 'Dead'], ['missed', 'Missed']].forEach(function (s) {
				button_('btn' + (pick.status === s[0] ? ' btn-primary' : ''), status, s[1], function () { pick.status = s[0]; save(); })
					.setAttribute('aria-pressed', pick.status === s[0]);
			});
			button_('btn', status, 'Clear', function () { delete state[current]; save(); });
		} else {
			el('p', '', info, 'No encounter yet. Pick one from the list.');
		}

		var nav = el('p', 'rc-status', info);
		button_('btn', nav, 'Previous', function () { go(locations[index - 1]); }).disabled = index === 0;
		button_('btn', nav, 'Next', function () { go(locations[index + 1]); }).disabled = index === locations.length - 1;
		var open = locations.slice(index + 1).concat(locations.slice(0, index)).filter(function (loc) { return !state[loc]; })[0];
		button_('btn', nav, 'Next open place', function () { go(open); }).disabled = !open;

		var used = locations.filter(function (loc) { return state[loc]; });
		[['Your team and box', 'caught'], ['Lost', 'lost']].forEach(function (group) {
			var here = used.filter(function (loc) { return state_of(loc) === group[1]; });
			if (!here.length) return;
			el('p', '', info, group[0] + ':');
			var box = el('div', 'rc-box' + (group[1] === 'lost' ? ' rc-lost' : ''), info);
			here.forEach(function (loc) {
				var b = button_('', box, '', function () { go(loc); });
				b.title = state[loc].mon + ', ' + loc;
				sprite(state[loc].mon, b).alt = b.title;
			});
		});
	}

	function renderTables(have) {
		var pick = state[current] || {};
		tables.textContent = '';
		// walking first, then fishing and surfing, then everything else
		function kind(r) { return /HM0[18]|TM|Headbutt/.test(r.method) ? 2 : /Grass|Cave|Sand|Sewer|Wild|^Encounters/.test(r.method) ? 0 : /Rod|Surf/.test(r.method) ? 1 : 2; }
		var rows = data.filter(function (r) { return r.location === current; }).sort(function (a, b) { return kind(a) - kind(b); });
		// one heading per method and level range; repeated species have their odds added
		var groups = {};
		rows.forEach(function (r) {
			var title = r.method + (r.levels ? ', Lv. ' + r.levels : '');
			var group = groups[title] = groups[title] || {};
			var mon = group[r.name] = group[r.name] || {name: r.name, rate: null, types: r.types};
			if (r.rate !== null) mon.rate = Math.round(((mon.rate || 0) + r.rate) * 100) / 100;
		});
		Object.keys(groups).forEach(function (title) {
			el('h4', '', tables, title);
			Object.keys(groups[title]).forEach(function (name) {
				var mon = groups[title][name];
				var dupe = pick.mon !== name && isDupe(have, name, current);
				var row = button_('dex-item' + (pick.mon === name ? ' rc-on' : ''), tables, '', function () {
					if (pick.mon === name) delete state[current];
					else state[current] = {mon: name, status: 'caught'};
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
		var scrolls = [info.scrollTop, tables.scrollTop];
		summary.textContent = data.length ? used + ' of ' + locations.length + ' places used, ' + Object.keys(have).length + ' families caught' : 'Encounter data did not load.';
		renderList();
		if (current) {
			renderInfo(have);
			renderTables(have);
		}
		info.scrollTop = scrolls[0];
		tables.scrollTop = scrolls[1];
	}

	search.oninput = function () {
		var first = shownLocations()[0];
		if (search.value.trim() && first) go(first);
		else renderList();
	};
	close.onclick = function () { view.style.display = 'none'; };
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') view.style.display = 'none';
	});
	button.onclick = function (e) {
		e.preventDefault();
		view.style.display = 'flex';
		render();
	};
})();
