#!/usr/bin/env node
'use strict';
// Refreshes src/js/data/rcdex.js, the Pokédex's offline snapshot.
//   node scripts/sync_dex.js                 from https://dex.pbblegacy.com/
//   node scripts/sync_dex.js <dex data dir>  from a local clone's data/ folder
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const lib = require('../src/js/dex-live.js');

const OUT = path.join(__dirname, '../src/js/data/rcdex.js');

(async () => {
	const dir = process.argv[2];
	const data = {};
	for (const [name, urls, global] of lib.files) {
		const local = urls[0].split('/data/')[1];
		let error;
		for (const url of dir ? [path.join(dir, local)] : urls) {
			try {
				let text;
				if (dir) {
					text = fs.readFileSync(url, 'utf8');
				} else {
					const res = await fetch(url);
					if (!res.ok) throw new Error(`HTTP ${res.status}`);
					text = await res.text();
				}
				const sandbox = {};
				sandbox.window = sandbox.exports = sandbox;
				vm.runInNewContext(text, sandbox);
				data[name] = sandbox[global] || sandbox[global + 'Vanilla'];
				if (!data[name]) throw new Error(`did not define ${global}`);
				break;
			} catch (e) {
				error = new Error(`${url}: ${e.message}`);
			}
		}
		if (!data[name]) throw error;
	}

	const old = {window: {}};
	vm.runInNewContext(fs.readFileSync(OUT, 'utf8'), old);
	const dex = lib.build(data, old.window.RCDEX);
	const date = new Date().toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
	fs.writeFileSync(OUT, `// Generated from dex.pbblegacy.com (github.com/InfraredGodYT/Roria-Conquest-Dex, MIT), ${date}\n` +
		`window.RCDEX=${JSON.stringify(dex)};\n`);
	console.log(`Wrote ${Object.keys(dex.s).length} Pokemon, ${Object.keys(dex.m).length} moves, ${Object.keys(dex.a).length} abilities`);
})().catch(e => { console.error(e.message); process.exit(1); });
