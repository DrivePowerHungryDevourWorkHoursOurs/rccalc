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

	function el(tag, text, parent) {
		var node = document.createElement(tag);
		if (text) node.textContent = text;
		if (parent) parent.appendChild(node);
		return node;
	}
	function monName(r) { return r.name + (r.form ? ' (' + r.form + ')' : ''); }
	function rank(name) { var i = ORDER.indexOf(name); return i < 0 ? ORDER.length : i; }

	var locations = data.map(function (r) { return r.location; })
		.filter(function (name, i, all) { return all.indexOf(name) === i; })
		.sort(function (a, b) { return rank(a) - rank(b) || a.localeCompare(b); });
	var familyOf = {};
	data.forEach(function (r) { familyOf[monName(r)] = r.family; });

	// family -> locations where it was caught (dead ones still count, missed ones do not)
	function owned() {
		var result = {};
		Object.keys(state).forEach(function (loc) {
			var pick = state[loc];
			if (pick.mon && pick.status !== 'missed') (result[familyOf[pick.mon]] = result[familyOf[pick.mon]] || []).push(loc);
		});
		return result;
	}
	function isDupe(have, mon, loc) {
		return (have[familyOf[mon]] || []).some(function (other) { return other !== loc; });
	}

	el('style', '#rcTracker{position:fixed;top:70px;left:50%;transform:translateX(-50%);z-index:10000;width:min(760px,96vw);max-height:82vh;overflow:auto;padding:12px;box-sizing:border-box;background:#242a3d;color:#eee;border:1px solid #4c63a3;border-radius:8px;text-align:left}' +
		'#rcTracker select,#rcTracker button{color:#000;margin-right:6px}#rcTracker .loc{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:flex-start;padding:5px 0;border-top:1px solid #3a4262}' +
		'#rcTracker details{flex:1;min-width:200px}#rcTracker summary{cursor:pointer}#rcTracker .used summary{color:#8fd694}#rcTracker .dupe{opacity:.45;text-decoration:line-through}#rcTracker td{padding:1px 8px 1px 0}', document.head);
	var panel = el('div', '', document.body);
	panel.id = 'rcTracker';
	panel.style.display = 'none';
	var close = el('button', 'Close', panel);
	close.type = 'button';
	var summary = el('span', '', panel);
	var list = el('div', '', panel);
	var open = {};

	function save() {
		try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
		render();
	}

	function render() {
		var scroll = panel.scrollTop;
		var have = owned();
		list.textContent = '';
		summary.textContent = data.length ? ' ' + Object.keys(have).length + ' families caught' : ' Encounter data did not load.';
		locations.forEach(function (loc) {
			var pick = state[loc] || {};
			var rows = data.filter(function (r) { return r.location === loc; });
			var line = el('div', '', list);
			line.className = 'loc' + (pick.mon ? ' used' : '');
			var details = el('details', '', line);
			details.open = !!open[loc];
			details.ontoggle = function () { open[loc] = details.open; };
			el('summary', loc, details);
			var table = el('table', '', details);
			rows.forEach(function (r) {
				var tr = el('tr', '', table);
				if (isDupe(have, monName(r), loc)) tr.className = 'dupe';
				el('td', monName(r), tr);
				el('td', r.method || '', tr);
				el('td', r.levels ? 'Lv. ' + r.levels : '', tr);
				el('td', r.rate === null ? '?' : r.rate + '%', tr);
			});

			var mon = el('select', '', line);
			mon.setAttribute('aria-label', 'Encounter for ' + loc);
			el('option', '- encounter -', mon).value = '';
			rows.map(monName).filter(function (n, i, all) { return all.indexOf(n) === i; }).forEach(function (n) {
				var dupe = isDupe(have, n, loc);
				var option = el('option', n + (dupe ? ' (dupe)' : ''), mon);
				option.value = n;
				option.disabled = dupe && pick.mon !== n;
			});
			mon.value = pick.mon || '';
			mon.onchange = function () {
				if (mon.value) state[loc] = {mon: mon.value, status: pick.status || 'caught'};
				else delete state[loc];
				save();
			};

			var status = el('select', '', line);
			status.setAttribute('aria-label', 'Status for ' + loc);
			[['caught', 'Caught'], ['dead', 'Dead'], ['missed', 'Missed']].forEach(function (s) {
				el('option', s[1], status).value = s[0];
			});
			status.value = pick.status || 'caught';
			status.disabled = !pick.mon;
			status.onchange = function () {
				state[loc] = {mon: pick.mon, status: status.value};
				save();
			};
		});
		panel.scrollTop = scroll;
	}

	close.onclick = function () { panel.style.display = 'none'; };
	button.onclick = function (e) {
		e.preventDefault();
		var opening = panel.style.display === 'none';
		panel.style.display = opening ? 'block' : 'none';
		if (opening) render();
	};
})();
