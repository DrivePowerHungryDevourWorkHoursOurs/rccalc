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

	el('style', '', document.head, [
		'#rcTracker{position:fixed;inset:12px;z-index:10000;display:flex;flex-direction:column;background:#161a28;color:#e8eaf4;border:1px solid #4c63a3;border-radius:10px;text-align:left;font-size:13px}',
		'#rcTracker .bar{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:10px 14px;background:#273661;border-radius:10px 10px 0 0}',
		'#rcTracker .bar b{font-size:17px;margin-right:auto}',
		'#rcTracker input,#rcTracker select,#rcTracker .bar button{background:#10131f!important;color:#fff!important;border:1px solid #5a6fae!important;border-radius:6px;padding:4px 8px}',
		'#rcTracker .grid{flex:1;min-height:0;grid-auto-rows:max-content;overflow:auto;padding:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px;align-items:start}',
		'#rcTracker .card{background:#222840;border:1px solid #39426a;border-radius:10px;overflow:hidden}',
		'#rcTracker h3{margin:0;padding:8px 10px;font-size:14px;background:#303b66;color:#fff}',
		'#rcTracker .caught h3{background:#2d6a45}#rcTracker .dead h3{background:#7a2f38}#rcTracker .missed h3{background:#55586a}',
		'#rcTracker .pick{display:flex;align-items:center;gap:8px;padding:6px 10px;min-height:52px;border-bottom:1px solid #39426a}',
		'#rcTracker .pick span{flex:1;font-weight:bold}#rcTracker .dead .pick img{filter:grayscale(1)}',
		'#rcTracker .pick img{width:48px;height:48px;object-fit:contain}',
		'#rcTracker .rows{max-height:300px;overflow:auto}',
		'#rcTracker h4{margin:0;padding:5px 10px;font-size:12px;background:#1c2135;color:#aab6e8}',
		'#rcTracker button.mon{display:grid;grid-template-columns:40px 1fr auto;gap:8px;align-items:center;width:100%;padding:2px 10px;background:none;border:0;border-top:1px solid #30385a;color:inherit;text-align:left;cursor:pointer}',
		'#rcTracker button.mon:hover{background:#313a60}#rcTracker button.mon.chosen{background:#2d6a45}',
		'#rcTracker button.mon:disabled{opacity:.35;text-decoration:line-through;cursor:default}',
		'#rcTracker button.mon img{width:40px;height:36px;object-fit:contain}'
	].join(''));

	var panel = el('div', '', document.body);
	panel.id = 'rcTracker';
	panel.style.display = 'none';
	var bar = el('div', 'bar', panel);
	el('b', '', bar, 'Encounter Tracker');
	var summary = el('span', '', bar);
	var search = el('input', '', bar);
	search.type = 'search';
	search.placeholder = 'Find a place or Pok\u00e9mon';
	search.setAttribute('aria-label', 'Find a place or Pok\u00e9mon');
	var close = el('button', '', bar, 'Close');
	close.type = 'button';
	var grid = el('div', 'grid', panel);

	function save() {
		try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
		render();
	}

	function card(loc, have) {
		var pick = state[loc] || {};
		// walking first, then fishing and surfing, then everything else
		function kind(r) { return /HM0[18]|TM|Headbutt/.test(r.method) ? 2 : /Grass|Cave|Sand|Sewer|Wild|^Encounters/.test(r.method) ? 0 : /Rod|Surf/.test(r.method) ? 1 : 2; }
		var rows = data.filter(function (r) { return r.location === loc; }).sort(function (a, b) { return kind(a) - kind(b); });
		var box = el('div', 'card ' + (pick.mon ? pick.status : ''), grid);
		el('h3', '', box, loc);

		var head = el('div', 'pick', box);
		if (pick.mon) sprite(pick.mon, head);
		el('span', '', head, pick.mon || 'No encounter yet');
		if (pick.mon) {
			var status = el('select', '', head);
			status.setAttribute('aria-label', 'Status for ' + loc);
			[['caught', 'Caught'], ['dead', 'Dead'], ['missed', 'Missed']].forEach(function (s) {
				el('option', '', status, s[1]).value = s[0];
			});
			status.value = pick.status;
			status.onchange = function () { pick.status = status.value; save(); };
		}

		// one heading per method and level range; repeated species have their odds added
		var groups = {};
		rows.forEach(function (r) {
			var title = r.method + (r.levels ? ' \u00b7 Lv. ' + r.levels : '');
			var group = groups[title] = groups[title] || {};
			var mon = group[r.name] = group[r.name] || {name: r.name, rate: null};
			if (r.rate !== null) mon.rate = Math.round(((mon.rate || 0) + r.rate) * 100) / 100;
		});
		var body = el('div', 'rows', box);
		body.setAttribute('data-location', loc);
		Object.keys(groups).forEach(function (title) {
			el('h4', '', body, title);
			Object.keys(groups[title]).forEach(function (name) {
				var mon = groups[title][name];
				var row = el('button', 'mon' + (pick.mon === name ? ' chosen' : ''), body);
				row.type = 'button';
				row.disabled = pick.mon !== name && isDupe(have, name, loc);
				row.title = row.disabled ? 'Duplicate' : '';
				sprite(name, row);
				el('span', '', row, name);
				el('span', '', row, mon.rate === null ? '\u2014' : mon.rate + '%');
				row.onclick = function () {
					if (pick.mon === name) delete state[loc];
					else state[loc] = {mon: name, status: 'caught'};
					save();
				};
			});
		});
	}

	function render() {
		var top = grid.scrollTop;
		var inner = {};
		grid.querySelectorAll('.rows').forEach(function (n) { inner[n.getAttribute('data-location')] = n.scrollTop; });
		var have = owned();
		var term = search.value.trim().toLowerCase();
		grid.textContent = '';
		var used = locations.filter(function (loc) { return state[loc]; }).length;
		summary.textContent = data.length ? used + ' of ' + locations.length + ' places used, ' + Object.keys(have).length + ' families caught' : 'Encounter data did not load.';
		locations.filter(function (loc) {
			return !term || loc.toLowerCase().indexOf(term) >= 0 || data.some(function (r) {
				return r.location === loc && r.name.toLowerCase().indexOf(term) >= 0;
			});
		}).forEach(function (loc) { card(loc, have); });
		grid.querySelectorAll('.rows').forEach(function (n) { n.scrollTop = inner[n.getAttribute('data-location')] || 0; });
		grid.scrollTop = top;
	}

	search.oninput = render;
	close.onclick = function () { panel.style.display = 'none'; };
	button.onclick = function (e) {
		e.preventDefault();
		var opening = panel.style.display === 'none';
		panel.style.display = opening ? 'flex' : 'none';
		if (opening) render();
	};
})();
