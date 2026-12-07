// evolution.js - "Evolve" button under the held item icon, with a tray of the evolution line.
// Load AFTER trainer-party.js (which does the saving).

// One family per entry: a list of stages, each a list of species (calc names).
// Branches, megas and other forms just share a stage. Names the calc doesn't have are not shown.
var EVOLUTION_FAMILIES = [
  [["Weedle"], ["Kakuna"], ["Beedrill"], ["Beedrill-Mega"]],
  [["Gossifleur"], ["Eldegoss"]],
  [["Eevee"], ["Vaporeon", "Jolteon", "Flareon", "Espeon", "Umbreon", "Leafeon", "Glaceon", "Sylveon"]],
  [["Pichu"], ["Pikachu"], ["Raichu", "Raichu-Alola"], ["Raichu-Mega-X", "Raichu-Mega-Y"]],
  [["Popplio"], ["Brionne"], ["Primarina"]],
  [["Applin"], ["Flapple", "Appletun", "Dipplin"], ["Hydrapple"]],
  [["Grookey"], ["Thwackey"], ["Rillaboom"]],
  [["Kubfu"], ["Urshifu", "Urshifu-Rapid-Strike"]],
  [["Silicobra"], ["Sandaconda"]],
  [["Charmander"], ["Charmeleon"], ["Charizard"], ["Charizard-Mega-X", "Charizard-Mega-Y"]],
  [["Mew"]],
  [["Mewtwo"], ["Mewtwo-Mega-X", "Mewtwo-Mega-Y"]],
  [["Heracross"], ["Heracross-Mega"]],
  [["Porygon"], ["Porygon2"], ["Porygon-Z"]],
  [["Sawk"]],
  [["Throh"]]
];
// Stone given when you pick a mega (and removed when you leave it)
var EVOLUTION_ITEMS = {
  "Beedrill-Mega": "Beedrillite", "Charizard-Mega-X": "Charizardite X", "Charizard-Mega-Y": "Charizardite Y",
  "Mewtwo-Mega-X": "Mewtwonite X", "Mewtwo-Mega-Y": "Mewtwonite Y", "Heracross-Mega": "Heracronite",
  "Raichu-Mega-X": "Raichunite X", "Raichu-Mega-Y": "Raichunite Y"
};

$(function () {
  function familyOf(name) {
    for (var i = 0; i < EVOLUTION_FAMILIES.length; i++) {
      var found = EVOLUTION_FAMILIES[i].some(function (s) { return s.indexOf(name) >= 0; });
      if (found) return EVOLUTION_FAMILIES[i];
    }
    return null;
  }

  $("<style>").text(
    ".evo-btn{position:absolute;top:182px;right:42px;width:40px;height:40px;padding:0;background:var(--button-color,#e6e6e6);color:var(--text,#222);border:2px solid #888;border-radius:4px;cursor:pointer;box-shadow:none}" +
    ".evo-btn:disabled{opacity:.45;cursor:default}" +
    ".evo-tray{position:absolute;z-index:10000;display:flex;align-items:center;gap:4px;padding:8px;background:var(--fieldset-color,#f7f7f7);color:var(--text,#222);border:1px solid #888;border-radius:4px;box-shadow:0 6px 24px rgba(0,0,0,.6)}" +
    ".evo-stage{display:grid;grid-auto-flow:column;grid-template-rows:repeat(4,auto);gap:3px}" +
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

    function state() {
      var name = window.tpEvolution && window.tpEvolution[$box.attr("id")].species();
      var sp = name && pokedex[name];
      var family = name && (familyOf(name) || (sp && familyOf(sp.baseSpecies)));
      var stages = (family || []).map(function (s) {
        return s.filter(function (n) { return pokedex[n]; });
      }).filter(function (s) { return s.length; });
      var count = [].concat.apply([], stages).length;
      return { name: name, stages: stages, can: count > 1 };
    }
    function refresh() {
      var s = state();
      $btn.prop("disabled", !s.can).attr("title", s.can ? "Evolution line" : "No evolutions listed");
    }

    $btn.on("click", function () {
      if ($tray.is(":visible") && $tray.data("side") === $box.attr("id")) return close();
      var s = state();
      $tray.empty().data("side", $box.attr("id"));
      s.stages.forEach(function (stage, i) {
        if (i) $tray.append("<span>&#9656;</span>");
        var $stage = $('<div class="evo-stage"></div>').appendTo($tray);
        stage.forEach(function (name) {
          var $mon = $('<button type="button" class="evo-mon"><img alt=""></button>')
            .toggleClass("evo-now", name === s.name).appendTo($stage);
          $mon.append(document.createTextNode(name));
          window.tpEvolution.sprite($mon.find("img"), name);
          $mon.on("click", function () {
            close();
            // re-check: the side may have changed since the tray opened
            if (name !== s.name && state().name === s.name) window.tpEvolution[$box.attr("id")].evolve(name);
          });
        });
      });
      var at = $btn.offset();
      $tray.show().css({ top: at.top + 44, left: Math.max(4, Math.min(at.left - 20, $(window).width() - $tray.outerWidth() - 4)) });
    });

    refresh();
    setInterval(refresh, 300);
  });
});
