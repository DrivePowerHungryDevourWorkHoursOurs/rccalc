// evolution.js - "Evolve" button under the held item icon, with a tray of the evolution line.
// Load AFTER trainer-party.js (which does the saving).

// Evolutions come live from dex.pbblegacy.com (RC_LIVE, loaded by rc_overrides.js). The lines below
// are only used for species the dex has no link for (or if it fails to load): add missing ones here.
// One family per line. ">" means "evolves into", "|" separates choices at the same step,
// ";" adds another path. Only list a mega/form after the exact species that can reach it.
var EVOLUTION_FAMILIES = [
  "Bulbasaur > Ivysaur > Venusaur > Venusaur-Mega",
  "Charmander > Charmeleon > Charizard > Charizard-Mega-X | Charizard-Mega-Y",
  "Squirtle > Wartortle > Blastoise > Blastoise-Mega",
  "Caterpie > Metapod > Butterfree",
  "Weedle > Kakuna > Beedrill > Beedrill-Mega",
  "Pidgey > Pidgeotto > Pidgeot > Pidgeot-Mega",
  "Rattata > Raticate",
  "Rattata-Alola > Raticate-Alola",
  "Spearow > Fearow",
  "Ekans > Arbok",
  "Sandshrew > Sandslash",
  "Sandshrew-Alola > Sandslash-Alola",
  "Nidoran-F > Nidorina > Nidoqueen",
  "Nidoran-M > Nidorino > Nidoking",
  "Vulpix > Ninetales",
  "Vulpix-Alola > Ninetales-Alola",
  "Zubat > Golbat > Crobat",
  "Oddish > Gloom > Vileplume | Bellossom",
  "Paras > Parasect",
  "Venonat > Venomoth",
  "Diglett > Dugtrio",
  "Diglett-Alola > Dugtrio-Alola",
  "Meowth > Persian",
  "Meowth-Alola > Persian-Alola",
  "Meowth-Galar > Perrserker",
  "Psyduck > Golduck",
  "Mankey > Primeape > Annihilape",
  "Growlithe > Arcanine",
  "Growlithe-Hisui > Arcanine-Hisui",
  "Poliwag > Poliwhirl > Poliwrath | Politoed",
  "Abra > Kadabra > Alakazam > Alakazam-Mega",
  "Machop > Machoke > Machamp",
  "Bellsprout > Weepinbell > Victreebel > Victreebel-Mega",
  "Tentacool > Tentacruel",
  "Geodude > Graveler > Golem",
  "Geodude-Alola > Graveler-Alola > Golem-Alola",
  "Ponyta > Rapidash",
  "Ponyta-Galar > Rapidash-Galar",
  "Slowpoke > Slowking; Slowpoke > Slowbro > Slowbro-Mega",
  "Slowpoke-Galar > Slowbro-Galar | Slowking-Galar",
  "Magnemite > Magneton > Magnezone",
  "Farfetch’d-Galar > Sirfetch’d",
  "Doduo > Dodrio",
  "Seel > Dewgong",
  "Grimer > Muk",
  "Grimer-Alola > Muk-Alola",
  "Shellder > Cloyster",
  "Gastly > Haunter > Gengar > Gengar-Mega",
  "Onix > Steelix > Steelix-Mega",
  "Drowzee > Hypno",
  "Krabby > Kingler",
  "Voltorb > Electrode",
  "Voltorb-Hisui > Electrode-Hisui",
  "Exeggcute > Exeggutor | Exeggutor-Alola",
  "Cubone > Marowak | Marowak-Alola",
  "Lickitung > Lickilicky",
  "Koffing > Weezing | Weezing-Galar",
  "Rhyhorn > Rhydon > Rhyperior",
  "Tangela > Tangrowth",
  "Kangaskhan > Kangaskhan-Mega",
  "Horsea > Seadra > Kingdra",
  "Goldeen > Seaking",
  "Staryu > Starmie > Starmie-Mega",
  "Scyther > Kleavor; Scyther > Scizor > Scizor-Mega",
  "Pinsir > Pinsir-Mega",
  "Magikarp > Gyarados > Gyarados-Mega",
  "Eevee > Vaporeon | Jolteon | Flareon | Espeon | Umbreon | Leafeon | Glaceon | Sylveon",
  "Porygon > Porygon2 > Porygon-Z",
  "Omanyte > Omastar",
  "Kabuto > Kabutops",
  "Aerodactyl > Aerodactyl-Mega",
  "Dratini > Dragonair > Dragonite > Dragonite-Mega",
  "Mewtwo > Mewtwo-Mega-X | Mewtwo-Mega-Y",
  "Chikorita > Bayleef > Meganium > Meganium-Mega",
  "Cyndaquil > Quilava > Typhlosion | Typhlosion-Hisui",
  "Totodile > Croconaw > Feraligatr > Feraligatr-Mega",
  "Sentret > Furret",
  "Hoothoot > Noctowl",
  "Ledyba > Ledian",
  "Spinarak > Ariados",
  "Chinchou > Lanturn",
  "Pichu > Pikachu > Raichu-Alola; Pichu > Pikachu > Raichu > Raichu-Mega-X | Raichu-Mega-Y",
  "Cleffa > Clefairy > Clefable > Clefable-Mega",
  "Igglybuff > Jigglypuff > Wigglytuff",
  "Togepi > Togetic > Togekiss",
  "Natu > Xatu",
  "Mareep > Flaaffy > Ampharos > Ampharos-Mega",
  "Hoppip > Skiploom > Jumpluff",
  "Aipom > Ambipom",
  "Sunkern > Sunflora",
  "Yanma > Yanmega",
  "Wooper > Quagsire",
  "Wooper-Paldea > Clodsire",
  "Murkrow > Honchkrow",
  "Misdreavus > Mismagius",
  "Girafarig > Farigiraf",
  "Pineco > Forretress",
  "Dunsparce > Dudunsparce | Dudunsparce-Three-Segment",
  "Gligar > Gliscor",
  "Snubbull > Granbull",
  "Qwilfish-Hisui > Overqwil",
  "Heracross > Heracross-Mega",
  "Sneasel > Weavile",
  "Sneasel-Hisui > Sneasler",
  "Teddiursa > Ursaring > Ursaluna | Ursaluna-Bloodmoon",
  "Slugma > Magcargo",
  "Swinub > Piloswine > Mamoswine",
  "Corsola-Galar > Cursola",
  "Remoraid > Octillery",
  "Skarmory > Skarmory-Mega",
  "Houndour > Houndoom > Houndoom-Mega",
  "Phanpy > Donphan",
  "Stantler > Wyrdeer",
  "Tyrogue > Hitmonlee | Hitmonchan | Hitmontop",
  "Smoochum > Jynx",
  "Elekid > Electabuzz > Electivire",
  "Magby > Magmar > Magmortar",
  "Larvitar > Pupitar > Tyranitar > Tyranitar-Mega",
  "Treecko > Grovyle > Sceptile > Sceptile-Mega",
  "Torchic > Combusken > Blaziken > Blaziken-Mega",
  "Mudkip > Marshtomp > Swampert > Swampert-Mega",
  "Poochyena > Mightyena",
  "Zigzagoon > Linoone",
  "Zigzagoon-Galar > Linoone-Galar > Obstagoon",
  "Wurmple > Silcoon > Beautifly; Wurmple > Cascoon > Dustox",
  "Lotad > Lombre > Ludicolo",
  "Seedot > Nuzleaf > Shiftry",
  "Taillow > Swellow",
  "Wingull > Pelipper",
  "Ralts > Kirlia > Gardevoir > Gardevoir-Mega; Ralts > Kirlia > Gallade > Gallade-Mega",
  "Surskit > Masquerain",
  "Shroomish > Breloom",
  "Slakoth > Vigoroth > Slaking",
  "Nincada > Ninjask | Shedinja",
  "Whismur > Loudred > Exploud",
  "Makuhita > Hariyama",
  "Azurill > Marill > Azumarill",
  "Nosepass > Probopass",
  "Skitty > Delcatty",
  "Sableye > Sableye-Mega",
  "Mawile > Mawile-Mega",
  "Aron > Lairon > Aggron > Aggron-Mega",
  "Meditite > Medicham > Medicham-Mega",
  "Electrike > Manectric > Manectric-Mega",
  "Gulpin > Swalot",
  "Carvanha > Sharpedo > Sharpedo-Mega",
  "Wailmer > Wailord",
  "Numel > Camerupt > Camerupt-Mega",
  "Spoink > Grumpig",
  "Trapinch > Vibrava > Flygon",
  "Cacnea > Cacturne",
  "Swablu > Altaria > Altaria-Mega",
  "Barboach > Whiscash",
  "Corphish > Crawdaunt",
  "Baltoy > Claydol",
  "Lileep > Cradily",
  "Anorith > Armaldo",
  "Feebas > Milotic",
  "Shuppet > Banette > Banette-Mega",
  "Duskull > Dusclops > Dusknoir",
  "Absol > Absol-Mega | Absol-Mega-Z",
  "Wynaut > Wobbuffet",
  "Snorunt > Glalie > Glalie-Mega; Snorunt > Froslass > Froslass-Mega",
  "Spheal > Sealeo > Walrein",
  "Clamperl > Huntail | Gorebyss",
  "Bagon > Shelgon > Salamence > Salamence-Mega",
  "Beldum > Metang > Metagross > Metagross-Mega",
  "Latias > Latias-Mega",
  "Latios > Latios-Mega",
  "Kyogre > Kyogre-Primal",
  "Groudon > Groudon-Primal",
  "Rayquaza > Rayquaza-Mega",
  "Turtwig > Grotle > Torterra",
  "Chimchar > Monferno > Infernape",
  "Piplup > Prinplup > Empoleon",
  "Starly > Staravia > Staraptor > Staraptor-Mega",
  "Bidoof > Bibarel",
  "Kricketot > Kricketune",
  "Shinx > Luxio > Luxray",
  "Budew > Roselia > Roserade",
  "Cranidos > Rampardos",
  "Shieldon > Bastiodon",
  "Burmy > Wormadam | Wormadam-Sandy | Wormadam-Trash | Mothim",
  "Combee > Vespiquen",
  "Buizel > Floatzel",
  "Cherubi > Cherrim",
  "Shellos > Gastrodon",
  "Drifloon > Drifblim",
  "Buneary > Lopunny > Lopunny-Mega",
  "Glameow > Purugly",
  "Chingling > Chimecho > Chimecho-Mega",
  "Stunky > Skuntank",
  "Bronzor > Bronzong",
  "Bonsly > Sudowoodo",
  "Mime Jr. > Mr. Mime; Mime Jr. > Mr. Mime-Galar > Mr. Rime",
  "Happiny > Chansey > Blissey",
  "Gible > Gabite > Garchomp > Garchomp-Mega | Garchomp-Mega-Z",
  "Munchlax > Snorlax",
  "Riolu > Lucario > Lucario-Mega | Lucario-Mega-Z",
  "Hippopotas > Hippowdon",
  "Skorupi > Drapion",
  "Croagunk > Toxicroak",
  "Finneon > Lumineon",
  "Mantyke > Mantine",
  "Snover > Abomasnow > Abomasnow-Mega",
  "Heatran > Heatran-Mega",
  "Darkrai > Darkrai-Mega",
  "Snivy > Servine > Serperior",
  "Tepig > Pignite > Emboar > Emboar-Mega",
  "Oshawott > Dewott > Samurott | Samurott-Hisui",
  "Patrat > Watchog",
  "Lillipup > Herdier > Stoutland",
  "Purrloin > Liepard",
  "Pansage > Simisage",
  "Pansear > Simisear",
  "Panpour > Simipour",
  "Munna > Musharna",
  "Pidove > Tranquill > Unfezant",
  "Blitzle > Zebstrika",
  "Roggenrola > Boldore > Gigalith",
  "Woobat > Swoobat",
  "Drilbur > Excadrill > Excadrill-Mega",
  "Audino > Audino-Mega",
  "Timburr > Gurdurr > Conkeldurr",
  "Tympole > Palpitoad > Seismitoad",
  "Sewaddle > Swadloon > Leavanny",
  "Venipede > Whirlipede > Scolipede > Scolipede-Mega",
  "Cottonee > Whimsicott",
  "Petilil > Lilligant | Lilligant-Hisui",
  "Basculin-White-Striped > Basculegion | Basculegion-F",
  "Sandile > Krokorok > Krookodile",
  "Darumaka > Darmanitan",
  "Darumaka-Galar > Darmanitan-Galar",
  "Dwebble > Crustle",
  "Scraggy > Scrafty > Scrafty-Mega",
  "Yamask > Cofagrigus",
  "Yamask-Galar > Runerigus",
  "Tirtouga > Carracosta",
  "Archen > Archeops",
  "Trubbish > Garbodor",
  "Zorua > Zoroark",
  "Zorua-Hisui > Zoroark-Hisui",
  "Minccino > Cinccino",
  "Gothita > Gothorita > Gothitelle",
  "Solosis > Duosion > Reuniclus",
  "Ducklett > Swanna",
  "Vanillite > Vanillish > Vanilluxe",
  "Deerling > Sawsbuck",
  "Karrablast > Escavalier",
  "Foongus > Amoonguss",
  "Frillish > Jellicent",
  "Joltik > Galvantula",
  "Ferroseed > Ferrothorn",
  "Klink > Klang > Klinklang",
  "Tynamo > Eelektrik > Eelektross > Eelektross-Mega",
  "Elgyem > Beheeyem",
  "Litwick > Lampent > Chandelure > Chandelure-Mega",
  "Axew > Fraxure > Haxorus",
  "Cubchoo > Beartic",
  "Shelmet > Accelgor",
  "Mienfoo > Mienshao",
  "Golett > Golurk > Golurk-Mega",
  "Pawniard > Bisharp > Kingambit",
  "Rufflet > Braviary | Braviary-Hisui",
  "Vullaby > Mandibuzz",
  "Deino > Zweilous > Hydreigon",
  "Larvesta > Volcarona",
  "Chespin > Quilladin > Chesnaught > Chesnaught-Mega",
  "Fennekin > Braixen > Delphox > Delphox-Mega",
  "Froakie > Frogadier > Greninja > Greninja-Mega",
  "Bunnelby > Diggersby",
  "Fletchling > Fletchinder > Talonflame",
  "Scatterbug > Spewpa > Vivillon | Vivillon-Fancy",
  "Litleo > Pyroar > Pyroar-Mega",
  "Flabébé > Floette > Florges",
  "Floette-Eternal > Floette-Mega",
  "Skiddo > Gogoat",
  "Pancham > Pangoro",
  "Espurr > Meowstic | Meowstic-F; Meowstic > Meowstic-Mega; Meowstic-F > Meowstic-Mega",
  "Honedge > Doublade > Aegislash",
  "Spritzee > Aromatisse",
  "Swirlix > Slurpuff",
  "Inkay > Malamar > Malamar-Mega",
  "Binacle > Barbaracle > Barbaracle-Mega",
  "Skrelp > Dragalge > Dragalge-Mega",
  "Clauncher > Clawitzer",
  "Helioptile > Heliolisk",
  "Tyrunt > Tyrantrum",
  "Amaura > Aurorus",
  "Hawlucha > Hawlucha-Mega",
  "Goomy > Sliggoo > Goodra; Goomy > Sliggoo-Hisui > Goodra-Hisui",
  "Phantump > Trevenant",
  "Pumpkaboo > Gourgeist",
  "Pumpkaboo-Small > Gourgeist-Small",
  "Pumpkaboo-Large > Gourgeist-Large",
  "Pumpkaboo-Super > Gourgeist-Super",
  "Bergmite > Avalugg | Avalugg-Hisui",
  "Noibat > Noivern",
  "Zygarde > Zygarde-Mega",
  "Diancie > Diancie-Mega",
  "Rowlet > Dartrix > Decidueye | Decidueye-Hisui",
  "Litten > Torracat > Incineroar",
  "Popplio > Brionne > Primarina",
  "Pikipek > Trumbeak > Toucannon",
  "Yungoos > Gumshoos",
  "Grubbin > Charjabug > Vikavolt",
  "Crabrawler > Crabominable > Crabominable-Mega",
  "Cutiefly > Ribombee",
  "Rockruff > Lycanroc | Lycanroc-Midnight | Lycanroc-Dusk",
  "Mareanie > Toxapex",
  "Mudbray > Mudsdale",
  "Dewpider > Araquanid",
  "Fomantis > Lurantis",
  "Morelull > Shiinotic",
  "Salandit > Salazzle",
  "Stufful > Bewear",
  "Bounsweet > Steenee > Tsareena",
  "Wimpod > Golisopod > Golisopod-Mega",
  "Sandygast > Palossand",
  "Type: Null > Silvally",
  "Drampa > Drampa-Mega",
  "Jangmo-o > Hakamo-o > Kommo-o",
  "Cosmog > Cosmoem > Solgaleo | Lunala",
  "Magearna > Magearna-Mega",
  "Poipole > Naganadel",
  "Zeraora > Zeraora-Mega",
  "Meltan > Melmetal",
  "Grookey > Thwackey > Rillaboom",
  "Scorbunny > Raboot > Cinderace",
  "Sobble > Drizzile > Inteleon",
  "Skwovet > Greedent",
  "Rookidee > Corvisquire > Corviknight",
  "Blipbug > Dottler > Orbeetle",
  "Nickit > Thievul",
  "Gossifleur > Eldegoss",
  "Wooloo > Dubwool",
  "Chewtle > Drednaw",
  "Yamper > Boltund",
  "Rolycoly > Carkol > Coalossal",
  "Applin > Flapple | Appletun; Applin > Dipplin > Hydrapple",
  "Silicobra > Sandaconda",
  "Arrokuda > Barraskewda",
  "Toxel > Toxtricity | Toxtricity-Low-Key",
  "Sizzlipede > Centiskorch",
  "Clobbopus > Grapploct",
  "Sinistea > Polteageist",
  "Sinistea-Antique > Polteageist-Antique",
  "Hatenna > Hattrem > Hatterene",
  "Impidimp > Morgrem > Grimmsnarl",
  "Milcery > Alcremie",
  "Falinks > Falinks-Mega",
  "Snom > Frosmoth",
  "Cufant > Copperajah",
  "Duraludon > Archaludon",
  "Dreepy > Drakloak > Dragapult",
  "Kubfu > Urshifu | Urshifu-Rapid-Strike",
  "Sprigatito > Floragato > Meowscarada",
  "Fuecoco > Crocalor > Skeledirge",
  "Quaxly > Quaxwell > Quaquaval",
  "Lechonk > Oinkologne | Oinkologne-F",
  "Tarountula > Spidops",
  "Nymble > Lokix",
  "Pawmi > Pawmo > Pawmot",
  "Tandemaus > Maushold | Maushold-Four",
  "Fidough > Dachsbun",
  "Smoliv > Dolliv > Arboliva",
  "Nacli > Naclstack > Garganacl",
  "Charcadet > Armarouge | Ceruledge",
  "Tadbulb > Bellibolt",
  "Wattrel > Kilowattrel",
  "Maschiff > Mabosstiff",
  "Shroodle > Grafaiai",
  "Bramblin > Brambleghast",
  "Toedscool > Toedscruel",
  "Capsakid > Scovillain > Scovillain-Mega",
  "Rellor > Rabsca",
  "Flittle > Espathra",
  "Tinkatink > Tinkatuff > Tinkaton",
  "Wiglett > Wugtrio",
  "Finizen > Palafin",
  "Varoom > Revavroom",
  "Glimmet > Glimmora > Glimmora-Mega",
  "Greavard > Houndstone",
  "Cetoddle > Cetitan",
  "Tatsugiri > Tatsugiri-Curly-Mega",
  "Tatsugiri-Droopy > Tatsugiri-Droopy-Mega",
  "Tatsugiri-Stretchy > Tatsugiri-Stretchy-Mega",
  "Frigibax > Arctibax > Baxcalibur > Baxcalibur-Mega",
  "Gimmighoul > Gholdengo",
  "Poltchageist > Sinistcha",
  "Poltchageist-Artisan > Sinistcha-Masterpiece"
];
// Stone given when you pick a mega (and removed when you leave it)
var EVOLUTION_ITEMS = {
  "Beedrill-Mega": "Beedrillite", "Charizard-Mega-X": "Charizardite X", "Charizard-Mega-Y": "Charizardite Y",
  "Mewtwo-Mega-X": "Mewtwonite X", "Mewtwo-Mega-Y": "Mewtwonite Y", "Heracross-Mega": "Heracronite", "Slowbro-Mega": "Slowbronite",
  "Raichu-Mega-X": "Raichunite X", "Raichu-Mega-Y": "Raichunite Y",
  "Meowstic-Mega": "Meowsticite",
  "Tatsugiri-Curly-Mega": "Tatsugirinite", "Tatsugiri-Droopy-Mega": "Tatsugirinite", "Tatsugiri-Stretchy-Mega": "Tatsugirinite"
};

$(function () {
  var parent, parents, kids, method, builtFrom, byName = {};

  // Text shown under a species in the tray, e.g. "Lv 36 in Lost Islands/Grove of Dreams"
  function describe(e) {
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
    var from = byName[e.prevo];
    var where = e.evoRegion && !(from && from.baseSpecies) ? "in " + e.evoRegion : "";
    return [how === undefined ? lv : how, e.evoCondition, where].filter(Boolean).join(" ") || lv;
  }

  // parent[to] is the main pre-evolution; parents[to] lists every one (only a few things have two, like
  // Meowstic-Mega, which both Meowstic and Meowstic-F reach). Only the EVOLUTION_FAMILIES lines pass multi=true.
  function link(from, to, how, multi) {
    if (!from || !to || from === to || isBefore(to, from)) return;
    if (parent[to]) {
      if (!multi || parents[to].indexOf(from) >= 0) return;
      parents[to].push(from);
      (kids[from] = kids[from] || []).push(to);
      return;
    }
    parent[to] = from;
    parents[to] = [from];
    (kids[from] = kids[from] || []).push(to);
    if (how) method[to] = how;
  }

  // (re)built when the dex data arrives, which happens after page load
  function build() {
    var live = (typeof RC_LIVE !== "undefined" && RC_LIVE) || {};
    if (builtFrom === live || (builtFrom && !Object.keys(live).length)) return;
    builtFrom = live; parent = {}; parents = {}; kids = {}; method = {};
    var list = Object.keys(live).map(function (id) { return live[id]; });
    byName = {};
    list.forEach(function (e) { byName[e.name] = e; });
    list.forEach(function (e) {
      if (e.prevo) link(e.prevo, e.name, describe(e));
      (e.evos || []).forEach(function (n) { link(e.name, n, byName[n] && describe(byName[n])); });
      // Meowstic's Mega is the same for both forms: it is "Meowstic-Mega" (see EVOLUTION_FAMILIES), never -M-/-F-
      if (/^(Mega|Primal)|-(Mega|Primal)/.test(e.forme || "") && !/^Meowstic-[MF]-Mega$/.test(e.name)) {
        var base = typeof e.battleOnly === "string" ? e.battleOnly : e.baseSpecies;
        if (e.requiredItem) EVOLUTION_ITEMS[e.name] = e.requiredItem;
        link(base, e.name, e.requiredItem || (e.requiredMove && "Knows " + e.requiredMove));
      }
    });
    EVOLUTION_FAMILIES.forEach(function (line) {
      line.split(";").forEach(function (path) {
        var from = null;
        path.split(">").forEach(function (step) {
          var names = step.split("|").map($.trim);
          names.forEach(function (n) { link(from, n, EVOLUTION_ITEMS[n], true); });
          from = names[0];
        });
      });
    });
  }

  function rootOf(n) { while (parent[n]) n = parent[n]; return n; }
  function baseName(n) { return (pokedex[n] && pokedex[n].baseSpecies) || n; }
  // every starting species of this line, e.g. Sandshrew and Sandshrew-Alola
  function rootsFor(n) {
    var base = baseName(rootOf(n)), roots = [];
    Object.keys(kids).forEach(function (k) {
      if (!parent[k] && pokedex[k] && baseName(k) === base) roots.push(k);
    });
    return roots;
  }

  // Reachable: itself, anything before or after it, and the other choices from the same pre-evolution
  function isBefore(a, b) {
    if (a === b) return true;
    return (parents[b] || []).some(function (p) { return isBefore(a, p); });
  }
  function canReach(from, to) {
    return isBefore(from, to) || isBefore(to, from) ||
      (parents[from] || []).some(function (p) { return (parents[to] || []).indexOf(p) >= 0; });
  }

  $("<style>").text(
    ".evo-btn{position:absolute;top:182px;right:42px;width:40px;height:40px;padding:0;background:var(--button-color,#e6e6e6);color:var(--text,#222);border:2px solid #888;border-radius:4px;cursor:pointer;box-shadow:none}" +
    ".evo-btn:disabled{opacity:.45;cursor:default}" +
    ".evo-tray{position:absolute;z-index:10000;max-height:80vh;overflow:auto;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:8px;background:var(--fieldset-color,#f7f7f7);color:var(--text,#222);border:1px solid #888;border-radius:4px;box-shadow:0 6px 24px rgba(0,0,0,.6)}" +
    ".evo-row{display:flex;align-items:center;gap:4px}.evo-col{display:flex;flex-direction:column;gap:3px}" +
    ".evo-col.evo-wide{display:grid;grid-template-columns:auto auto}.evo-note{font:10px Verdana,sans-serif;opacity:.75}" +
    ".evo-mon.evo-no,.evo-mon.evo-no:hover{opacity:.3;filter:grayscale(1);cursor:not-allowed;border-color:transparent}" +
    ".evo-mon{width:76px;padding:2px;background:transparent;color:inherit;border:1px solid transparent;border-radius:3px;cursor:pointer;font:9px Verdana,sans-serif;box-shadow:none;text-shadow:none}" +
    ".evo-mon:hover{border-color:#888}.evo-mon.evo-now{border-color:#5897fb;background:rgba(88,151,251,.25);cursor:default}" +
    ".evo-mon small{display:block;opacity:.7;font-size:8px}" +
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
      build();
      var name = window.tpEvolution && window.tpEvolution[$box.attr("id")].species();
      function listed(n) { return !!(parent[n] || kids[n]); }
      var node = name && (listed(name) ? name : baseName(name));
      var can = !!node && listed(node);
      return { name: name, node: node, roots: can ? rootsFor(node) : [], can: can };
    }
    function refresh() {
      var s = state();
      $btn.prop("disabled", !s.can).attr("title", s.can ? "Evolution line" : "No evolutions listed");
    }

    // skip: evolutions drawn elsewhere (the shared slot, see below), so they aren't repeated under this one
    function branch(n, s, skip) {
      var ok = canReach(s.node, n);
      var $row = $('<div class="evo-row"></div>');
      var $mon = $('<button type="button" class="evo-mon"><img alt=""></button>')
        .toggleClass("evo-now", n === s.node).toggleClass("evo-no", !ok).prop("disabled", !ok)
        .attr("title", ok ? n : s.name + " can't become " + n).appendTo($row);
      $mon.append(document.createTextNode(n));
      if (method[n]) $mon.append($("<small></small>").text(method[n]));
      window.tpEvolution.sprite($mon.find("img"), n);
      $mon.on("click", function () {
        close();
        // re-check: the side may have changed since the tray opened
        if (n !== s.node && state().name === s.name) window.tpEvolution[$box.attr("id")].evolve(n);
      });
      var next = (kids[n] || []).filter(function (k) { return pokedex[k] && (!skip || skip.indexOf(k) < 0); });
      if (next.length) {
        // An evolution that several of these branches share (Meowstic-Mega, reached from both Meowstic and
        // Meowstic-F) gets a single slot to the right of the whole column instead of one under each branch
        var shared = [];
        next.forEach(function (k) {
          (kids[k] || []).forEach(function (c) {
            var ps = parents[c] || [];
            if (pokedex[c] && ps.length > 1 && shared.indexOf(c) < 0 &&
                ps.every(function (p) { return next.indexOf(p) >= 0; })) shared.push(c);
          });
        });
        var wide = next.length > 4;   // e.g. Eevee: two columns instead of one tall one
        $row.append("<span>&#9656;</span>");
        var $group = $('<div class="evo-row"></div>').appendTo($row);
        var $next = $('<div class="evo-col"></div>').toggleClass("evo-wide", wide).appendTo($group);
        next.forEach(function (k) { $next.append(branch(k, s, shared)); });
        if (shared.length) {
          $group.append("<span>&#9656;</span>");
          var $shared = $('<div class="evo-col"></div>').appendTo($group);
          shared.forEach(function (c) { $shared.append(branch(c, s)); });
        }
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
      // Keep it under the button that was pressed. On a phone the page is wider than the screen ($(window).width() is
      // only the visible part), so clamping to that dragged the tray back to the left box; clamp to the whole page.
      var at = $btn.offset();
      var pageW = Math.max($(document).width(), $(window).width());
      $tray.show().css({ top: at.top + 44, left: Math.max(4, Math.min(at.left - 20, pageW - $tray.outerWidth() - 4)) });
    });

    refresh();
    setInterval(refresh, 300);
  });
});
