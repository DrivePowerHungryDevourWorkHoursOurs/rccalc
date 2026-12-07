// evolution.js - "Evolve" button under the held item icon, with a tray of the evolution line.
// Load AFTER trainer-party.js (which does the saving).

// One family per line. ">" means "evolves into", "|" separates choices at the same step,
// ";" adds another path. Only list a mega/form after the exact species that can reach it.
var EVOLUTION_FAMILIES = [
  "Weedle > Kakuna > Beedrill > Beedrill-Mega",
  "Gossifleur > Eldegoss",
  "Eevee > Vaporeon | Jolteon | Flareon | Espeon | Umbreon | Leafeon | Glaceon | Sylveon",
  "Pichu > Pikachu > Raichu > Raichu-Mega-X | Raichu-Mega-Y; Pichu > Pikachu > Raichu-Alola",
  "Popplio > Brionne > Primarina",
  "Applin > Flapple | Appletun; Applin > Dipplin > Hydrapple",
  "Grookey > Thwackey > Rillaboom",
  "Kubfu > Urshifu | Urshifu-Rapid-Strike",
  "Silicobra > Sandaconda",
  "Charmander > Charmeleon > Charizard > Charizard-Mega-X | Charizard-Mega-Y",
  "Mew",
  "Mewtwo > Mewtwo-Mega-X | Mewtwo-Mega-Y",
  "Heracross > Heracross-Mega",
  "Porygon > Porygon2 > Porygon-Z",
  "Sawk",
  "Throh",
  "Sandshrew > Sandslash; Sandshrew-Alola > Sandslash-Alola",
  "Vulpix > Ninetales; Vulpix-Alola > Ninetales-Alola",
  "Koffing > Weezing | Weezing-Galar",
  "Zorua > Zoroark; Zorua-Hisui > Zoroark-Hisui",
  "Meowth > Persian; Meowth-Alola > Persian-Alola; Meowth-Galar > Perrserker",
  "Oshawott > Dewott > Samurott | Samurott-Hisui",
  "Rowlet > Dartrix > Decidueye | Decidueye-Hisui",
  "Cyndaquil > Quilava > Typhlosion | Typhlosion-Hisui",
  "Diglett > Dugtrio; Diglett-Alola > Dugtrio-Alola",
  "Geodude > Graveler > Golem; Geodude-Alola > Graveler-Alola > Golem-Alola",
  "Grimer > Muk; Grimer-Alola > Muk-Alola",
  "Exeggcute > Exeggutor | Exeggutor-Alola",
  "Cubone > Marowak | Marowak-Alola",
  "Growlithe > Arcanine; Growlithe-Hisui > Arcanine-Hisui",
  "Voltorb > Electrode; Voltorb-Hisui > Electrode-Hisui",
  "Ponyta > Rapidash; Ponyta-Galar > Rapidash-Galar",
  "Slowpoke > Slowbro > Slowbro-Mega; Slowpoke > Slowking; Slowpoke-Galar > Slowbro-Galar | Slowking-Galar",
  "Zigzagoon > Linoone; Zigzagoon-Galar > Linoone-Galar > Obstagoon",
  "Yamask > Cofagrigus; Yamask-Galar > Runerigus",
  "Sneasel > Weavile; Sneasel-Hisui > Sneasler",
  "Wooper > Quagsire; Wooper-Paldea > Clodsire",
  "Petilil > Lilligant | Lilligant-Hisui",
  "Rufflet > Braviary | Braviary-Hisui",
  "Goomy > Sliggoo > Goodra; Goomy > Sliggoo-Hisui > Goodra-Hisui",
  "Bergmite > Avalugg | Avalugg-Hisui"
];
// Stone given when you pick a mega (and removed when you leave it)
var EVOLUTION_ITEMS = {
  "Beedrill-Mega": "Beedrillite", "Charizard-Mega-X": "Charizardite X", "Charizard-Mega-Y": "Charizardite Y",
  "Mewtwo-Mega-X": "Mewtwonite X", "Mewtwo-Mega-Y": "Mewtwonite Y", "Heracross-Mega": "Heracronite", "Slowbro-Mega": "Slowbronite",
  "Raichu-Mega-X": "Raichunite X", "Raichu-Mega-Y": "Raichunite Y"
};

$(function () {
  var parent = {}, kids = {}, family = {};
  EVOLUTION_FAMILIES.forEach(function (line) {
    var roots = [];
    line.split(";").forEach(function (path) {
      var from = null;
      path.split(">").forEach(function (step, i) {
        var names = step.split("|").map($.trim);
        names.forEach(function (n) {
          if (!i && roots.indexOf(n) < 0) roots.push(n);
          family[n] = roots;
          kids[n] = kids[n] || [];
          if (from && !parent[n]) { parent[n] = from; kids[from].push(n); }
        });
        from = names[0];
      });
    });
  });

  // Reachable: itself, anything before or after it, and the other choices from the same pre-evolution
  function isBefore(a, b) { for (; b; b = parent[b]) if (a === b) return true; return false; }
  function canReach(from, to) {
    return isBefore(from, to) || isBefore(to, from) || (!!parent[from] && parent[from] === parent[to]);
  }

  $("<style>").text(
    ".evo-btn{position:absolute;top:182px;right:42px;width:40px;height:40px;padding:0;background:var(--button-color,#e6e6e6);color:var(--text,#222);border:2px solid #888;border-radius:4px;cursor:pointer;box-shadow:none}" +
    ".evo-btn:disabled{opacity:.45;cursor:default}" +
    ".evo-tray{position:absolute;z-index:10000;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:8px;background:var(--fieldset-color,#f7f7f7);color:var(--text,#222);border:1px solid #888;border-radius:4px;box-shadow:0 6px 24px rgba(0,0,0,.6)}" +
    ".evo-row{display:flex;align-items:center;gap:4px}.evo-col{display:flex;flex-direction:column;gap:3px}" +
    ".evo-col.evo-wide{display:grid;grid-template-columns:auto auto}.evo-note{font:10px Verdana,sans-serif;opacity:.75}" +
    ".evo-mon.evo-no,.evo-mon.evo-no:hover{opacity:.3;filter:grayscale(1);cursor:not-allowed;border-color:transparent}" +
    ".evo-mon{width:76px;padding:2px;background:transparent;color:inherit;border:1px solid transparent;border-radius:3px;cursor:pointer;font:9px Verdana,sans-serif;box-shadow:none;text-shadow:none}" +
    ".evo-mon:hover{border-color:#888}.evo-mon.evo-now{border-color:#5897fb;background:rgba(88,151,251,.25);cursor:default}" +
    ".evo-mon img{display:block;margin:0 auto;width:48px;height:48px;object-fit:contain}"
  ).appendTo("head");

  var $tray = $('<div class="evo-tray"></div>').hide().appendTo("body");
  function close() { $tray.hide(); }
  $(document).on("mousedown", function (e) { if (!$(e.target).closest(".evo-tray,.evo-btn").length) close(); });
  $(document).on("keydown", function (e) { if (e.key === "Escape") close(); });

  $("#p1, #p2").each(function () {
    var $box = $(this);
    var $btn = $('<button type="button" class="evo-btn" aria-label="Evolve"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 11l7-7 7 7M4 18l7-7 7 7"/></svg></button>').appendTo($box);

    // name: what is on screen; node: its entry in the evolution data
    function state() {
      var name = window.tpEvolution && window.tpEvolution[$box.attr("id")].species();
      var sp = name && pokedex[name];
      var node = family[name] ? name : (sp && sp.baseSpecies);
      var roots = family[node];
      var can = !!roots && Object.keys(family).some(function (n) {
        return n !== node && pokedex[n] && canReach(node, n);
      });
      return { name: name, node: node, roots: roots || [], can: can };
    }
    function refresh() {
      var s = state();
      $btn.prop("disabled", !s.can).attr("title", s.can ? "Evolution line" : "No evolutions listed");
    }

    function branch(n, s) {
      var ok = canReach(s.node, n);
      var $row = $('<div class="evo-row"></div>');
      var $mon = $('<button type="button" class="evo-mon"><img alt=""></button>')
        .toggleClass("evo-now", n === s.node).toggleClass("evo-no", !ok).prop("disabled", !ok)
        .attr("title", ok ? n : s.name + " can't become " + n).appendTo($row);
      $mon.append(document.createTextNode(n));
      window.tpEvolution.sprite($mon.find("img"), n);
      $mon.on("click", function () {
        close();
        // re-check: the side may have changed since the tray opened
        if (n !== s.node && state().name === s.name) window.tpEvolution[$box.attr("id")].evolve(n);
      });
      var next = kids[n].filter(function (k) { return pokedex[k]; });
      if (next.length) {
        var wide = next.length > 4;   // e.g. Eevee: two columns instead of one tall one
        $row.append("<span>&#9656;</span>");
        var $next = $('<div class="evo-col"></div>').toggleClass("evo-wide", wide).appendTo($row);
        next.forEach(function (k) { $next.append(branch(k, s)); });
      }
      return $row;
    }

    $btn.on("click", function () {
      if ($tray.is(":visible") && $tray.data("side") === $box.attr("id")) return close();
      var s = state();
      $tray.empty().data("side", $box.attr("id"));
      s.roots.forEach(function (r) { if (pokedex[r]) $tray.append(branch(r, s)); });
      if ($tray.find(".evo-no").length) {
        $tray.append($('<div class="evo-note"></div>').text("Greyed out: not available to " + s.name));
      }
      var at = $btn.offset();
      $tray.show().css({ top: at.top + 44, left: Math.max(4, Math.min(at.left - 20, $(window).width() - $tray.outerWidth() - 4)) });
    });

    refresh();
    setInterval(refresh, 300);
  });
});
