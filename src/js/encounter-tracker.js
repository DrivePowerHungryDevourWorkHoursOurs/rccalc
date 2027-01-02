(function () {
	var button = document.getElementById('tracker-button');
	if (!button) return;
	var KEY = 'rcTrackerCaught';
	var data = window.RC_ENCOUNTERS || [];
	var caught = {};
	try { caught = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}

	function el(tag, text, parent) {
		var node = document.createElement(tag);
		if (text) node.textContent = text;
		if (parent) parent.appendChild(node);
		return node;
	}

	var style = el('style', '#rcTracker{position:fixed;top:70px;left:50%;transform:translateX(-50%);z-index:10000;width:min(640px,94vw);max-height:80vh;overflow:auto;padding:12px;box-sizing:border-box;background:#242a3d;color:#eee;border:1px solid #4c63a3;border-radius:8px;text-align:left}' +
		'#rcTracker select,#rcTracker button{color:#000;margin-right:8px}#rcTracker h4{margin:14px 0 4px}#rcTracker table{width:100%;border-collapse:collapse}#rcTracker td{padding:3px 6px;border-top:1px solid #3a4262}', document.head);
	var panel = el('div', '', document.body);
	panel.id = 'rcTracker';
	panel.style.display = 'none';
	var select = el('select', '', panel);
	select.setAttribute('aria-label', 'Location');
	var close = el('button', 'Close', panel);
	close.type = 'button';
	var count = el('span', '', panel);
	var list = el('div', '', panel);

	data.map(function (r) { return r.location; })
		.filter(function (name, i, all) { return all.indexOf(name) === i; })
		.sort(function (a, b) { return a.localeCompare(b, undefined, {numeric: true}); })
		.forEach(function (name) { el('option', name, select).value = name; });

	function render() {
		list.textContent = '';
		var rows = data.filter(function (r) { return r.location === select.value; });
		var groups = {};
		var species = {};
		rows.forEach(function (r) {
			var title = (r.method || 'Encounters') + (r.levels ? ' (Lv. ' + r.levels + ')' : ' (level unknown)');
			(groups[title] = groups[title] || []).push(r);
			species[r.name + (r.form ? ' (' + r.form + ')' : '')] = true;
		});
		function tally() {
			var names = Object.keys(species);
			var got = names.filter(function (n) { return caught[n]; }).length;
			count.textContent = data.length ? got + ' of ' + names.length + ' caught here' : 'Encounter data did not load.';
		}
		Object.keys(groups).forEach(function (title) {
			el('h4', title, list);
			var table = el('table', '', list);
			groups[title].forEach(function (r) {
				var name = r.name + (r.form ? ' (' + r.form + ')' : '');
				var tr = el('tr', '', table);
				var label = el('label', '', el('td', '', tr));
				var box = el('input', '', label);
				box.type = 'checkbox';
				box.checked = !!caught[name];
				box.setAttribute('data-name', name);
				label.appendChild(document.createTextNode(' ' + name));
				el('td', r.rarity || '', tr);
				el('td', r.rate === null ? '?' : r.rate + '%', tr);
				box.onchange = function () {
					if (box.checked) caught[name] = true;
					else delete caught[name];
					try { localStorage.setItem(KEY, JSON.stringify(caught)); } catch (e) {}
					list.querySelectorAll('input').forEach(function (other) {
						other.checked = !!caught[other.getAttribute('data-name')];
					});
					tally();
				};
			});
		});
		tally();
	}

	select.onchange = render;
	close.onclick = function () { panel.style.display = 'none'; };
	button.onclick = function (e) {
		e.preventDefault();
		var opening = panel.style.display === 'none';
		panel.style.display = opening ? 'block' : 'none';
		if (opening) render();
	};
})();
