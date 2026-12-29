// trainer-ai.js — Trainer AI move selection.
// Pure logic, no DOM. Exposes window.TrainerAI (or module.exports in Node).
//
// Clauses run in order. A clause returns null (didn't fire) or an array of options
// {move, prob, clause, why} whose probs sum to <= 1. Any leftover probability
// (e.g. the 33% setup roll) falls through to the later clauses.

(function (root) {
  var VERSION = 'r15 (status berries, North Pole, Substitute setup, no-teammate support moves, Iron Ball grounds)';
  var ROLL_INDEX = 7; // "the eighth roll": 8th of the 16 damage rolls (0-based index 7)
  var SWITCHING = 'Switching';
  var STATUS_MIN_SCORE = -Infinity; // spec gives no cutoff for the status clause

  function set(a) { var o = {}; a.forEach(function (x) { o[x] = 1; }); return o; }
  function has(map, k) { return Object.prototype.hasOwnProperty.call(map, k); }

  // ---------- move tags (name based; extend freely) ----------
  var SETUP = set(['Swords Dance', 'Dragon Dance', 'Nasty Plot', 'Calm Mind', 'Bulk Up', 'Quiver Dance',
    'Shell Smash', 'Agility', 'Rock Polish', 'Autotomize', 'Iron Defense', 'Amnesia', 'Acid Armor',
    'Barrier', 'Cosmic Power', 'Coil', 'Growth', 'Hone Claws', 'Work Up', 'Belly Drum', 'Shift Gear',
    'Tail Glow', 'Geomancy', 'Cotton Guard', 'Defend Order', 'Victory Dance', 'No Retreat',
    'Clangorous Soul', 'Fillet Away', 'Howl', 'Meditate', 'Sharpen', 'Double Team', 'Minimize',
    'Stockpile', 'Charge', 'Harden', 'Withdraw', 'Defense Curl', 'Curse', 'Tidy Up']);
  var SETUP_DMG = set(['Torch Song', 'Charge Beam', 'Flame Charge', 'Trailblaze', 'Power-Up Punch', 'Scale Shot']);
  var RECOVERY = set(['Recover', 'Roost', 'Soft-Boiled', 'Slack Off', 'Milk Drink', 'Heal Order', 'Moonlight',
    'Morning Sun', 'Synthesis', 'Shore Up', 'Wish', 'Rest', 'Strength Sap', 'Life Dew', 'Jungle Healing',
    'Lunar Blessing', 'Floral Healing', 'Rest']);
  var SUN_RECOVERY = set(['Moonlight', 'Morning Sun', 'Synthesis']);
  var PIVOT = set(['U-turn', 'Volt Switch', 'Flip Turn', 'Parting Shot', 'Teleport', 'Baton Pass',
    'Chilly Reception', 'Shed Tail']);
  var SELF_DESTRUCT = set(['Explosion', 'Self-Destruct', 'Misty Explosion', 'Memento', 'Healing Wish',
    'Lunar Dance', 'Final Gambit']);
  var EXPLOSIONS = set(['Explosion', 'Self-Destruct', 'Misty Explosion']);
  // Drawback moves. Name based on purpose: the calc's move data is incomplete (e.g. Close Combat, Hammer Arm,
  // Hyper Beam and Explosion carry no flag at all), so these lists are the authority and the calc's flags
  // are only used as an extra signal.
  var RECOIL = set(['Brave Bird', 'Flare Blitz', 'Double-Edge', 'Head Smash', 'Wood Hammer', 'Wild Charge',
    'Volt Tackle', 'Take Down', 'Submission', 'Head Charge', 'Light of Ruin', 'Shadow End', 'Shadow Rush']);
  // HP lost that Rock Head does NOT stop: crash damage, HP cost, Struggle
  var INDIRECT = set(['High Jump Kick', 'Jump Kick', 'Axe Kick', 'Supercell Slam', 'Mind Blown', 'Steel Beam',
    'Chloroblast', 'Struggle']);
  var SELF_DROP = set(['Close Combat', 'Superpower', 'Overheat', 'Draco Meteor', 'Leaf Storm', 'Psycho Boost',
    'Fleur Cannon', 'Hammer Arm', 'Ice Hammer', 'Armor Cannon', 'Dragon Ascent', 'V-create', 'Clanging Scales',
    'Hyperspace Fury', 'Make It Rain', 'Headlong Rush', 'Spin Out']);
  var LOCKS_IN = set(['Outrage', 'Petal Dance', 'Thrash', 'Raging Fury']);
  var PHASE = set(['Roar', 'Whirlwind', 'Dragon Tail', 'Circle Throw']);
  var HAZARD_MAX = {'Stealth Rock': 1, 'Spikes': 3, 'Toxic Spikes': 2, 'Sticky Web': 1};
  var PROTECT = set(['Protect', 'Detect', "King's Shield", 'Spiky Shield', 'Baneful Bunker', 'Obstruct',
    'Silk Trap', 'Burning Bulwark', 'Endure', 'Wide Guard', 'Quick Guard', 'Max Guard']);
  var HAZE = set(['Haze', 'Clear Smog']);
  // status-inflicting moves: name -> accuracy
  var SLEEP = {'Spore': 100, 'Sleep Powder': 75, 'Hypnosis': 60, 'Sing': 55, 'Lovely Kiss': 75,
    'Grass Whistle': 55, 'Dark Void': 50, 'Yawn': 100};
  var BURN = {'Will-O-Wisp': 85};
  var POISON = {'Toxic': 90, 'Poison Powder': 75, 'Poison Gas': 90, 'Toxic Thread': 100};
  var PARA = {'Thunder Wave': 90, 'Stun Spore': 75, 'Glare': 100};
  var POWDER = set(['Spore', 'Sleep Powder', 'Poison Powder', 'Stun Spore', 'Powder', 'Cotton Spore']);
  var SOUND_STATUS = set(['Sing', 'Roar', 'Growl', 'Screech', 'Metal Sound', 'Perish Song', 'Grass Whistle']);
  var WIND_STATUS = set(['Whirlwind']);
  var GRASS_STATUS = set(['Spore', 'Sleep Powder', 'Stun Spore', 'Grass Whistle', 'Leech Seed', 'Cotton Spore']);
  var FOE_OTHER = set(['Taunt', 'Leech Seed', 'Attract', 'Encore', 'Disable', 'Torment', 'Screech', 'Growl',
    'Thief', 'Trick', 'Switcheroo', 'Covet']);
  var ITEM_SWAP = set(['Thief', 'Covet', 'Trick', 'Switcheroo']);
  var IGNORE_ABILITY = set(['Mold Breaker', 'Teravolt', 'Turboblaze']);
  var DOUBLES_ONLY = set(['Follow Me', 'Rage Powder', 'Helping Hand', 'Spotlight', 'Coaching', 'Dragon Cheer',
    'Ally Switch']);
  // utility move groups
  var SPEED_DROP = set(['Bulldoze', 'Icy Wind', 'Electroweb', 'Mud Shot', 'Low Sweep', 'Rock Tomb', 'Glaciate',
    'Cotton Spore', 'String Shot', 'Scary Face', 'Tar Shot', 'Constrict']);
  var SPEED_BOOST = set(['Trailblaze', 'Scale Shot', 'Agility', 'Rock Polish', 'Autotomize', 'Flame Charge',
    'Shift Gear']);
  var DEF_DROP = set(['Acid Spray', 'Screech', 'Fake Tears', 'Metal Sound', 'Tickle']);
  var REDIRECT = set(['Follow Me', 'Rage Powder', 'Spotlight']);
  var TEAM_SUPPORT = set(['Coaching', 'Dragon Cheer', 'Ally Switch']);

  var Z_SETUP = set(['Happy Hour', 'Hold Hands', 'Conversion', 'Celebrate']);
  var BULLET = set(['Aura Sphere', 'Shadow Ball', 'Sludge Bomb', 'Focus Blast', 'Energy Ball', 'Pollen Puff', 'Pyro Ball']);
  var CHARGE = set(['Solar Beam', 'Solar Blade', 'Meteor Beam', 'Electro Shot', 'Sky Attack', 'Skull Bash', 'Razor Wind', 'Fly', 'Dig', 'Dive', 'Bounce', 'Phantom Force', 'Shadow Force', 'Freeze Shock', 'Ice Burn', 'Geomancy', 'Sky Drop']);
  var SPREAD = set(['Earthquake', 'Rock Slide', 'Heat Wave', 'Surf', 'Discharge', 'Lava Plume', 'Sludge Wave', 'Dazzling Gleam', 'Blizzard', 'Muddy Water', 'Eruption', 'Water Spout', 'Hyper Voice', 'Icy Wind', 'Electroweb', 'Bulldoze', 'Snarl', 'Make It Rain', 'Glacial Lance', 'Astral Barrage', 'Breaking Swipe']);

  function statusKind(m) {
    if (has(SLEEP, m)) return 'sleep';
    if (has(BURN, m)) return 'burn';
    if (has(POISON, m)) return 'poison';
    if (has(PARA, m)) return 'para';
    return null;
  }
  function statusAcc(m) { return SLEEP[m] || BURN[m] || POISON[m] || PARA[m]; }
  function isSetup(m) { return has(SETUP, m) || has(SETUP_DMG, m); }
  function isFoeStatus(m) {
    return !!statusKind(m) || has(PHASE, m) && !has(SETUP_DMG, m) || has(HAZARD_MAX, m) || has(FOE_OTHER, m);
  }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function totalPositive(boosts) {
    var t = 0;
    Object.keys(boosts || {}).forEach(function (k) { if (boosts[k] > 0) t += boosts[k]; });
    return t;
  }
  function isSun(ctx) { var w = ctx.field && ctx.field.weather; return w === 'Sun' || w === 'Harsh Sunshine'; }
  function isRain(ctx) { var w = ctx.field && ctx.field.weather; return w === 'Rain' || w === 'Heavy Rain'; }
  function isGrounded(mon) {
    if (mon.item === 'Iron Ball') return true;
    return (mon.types || []).indexOf('Flying') < 0 && mon.ability !== 'Levitate' && mon.item !== 'Air Balloon';
  }

  // ---------- trainer-sheet manual strategies ----------
  // Scoped to the trainers/species listed in the sheet (first 5 tabs: Gym Leaders, Rivals,
  // Team Eclipse, Victory Road, Pokemon League). Clause 1 does NOTHING for anyone else.
  //   rules: rolled before the generic rules, even when the AI sees a KO
  //   late:  rolled after the generic rules, only when the AI sees no KO
  function rule(move, p, why, when) { return {move: move, p: p, why: why, when: when}; }
  function slowerThanFoe(c) { return c.ai.stats.spe < c.target.stats.spe; }
  function ownHazards(ctx) {
    var side = ctx.aiSide;
    return !!(ctx.aiWebOrTSpikes || side && (side.isSR || side.spikes > 0 || side.steelsurge || side.vinelash ||
      side.wildfire || side.cannonade || side.volcalith));
  }

  // --- pre-KO manual rules ---
  var ROCKS = rule('Stealth Rock', 1, 'set Stealth Rock if not up', function (c) { return !c.hazards.sr; });
  var TSPIKES = rule('Toxic Spikes', 1, 'set Toxic Spikes if not up', function (c) { return !c.hazards.tspikes; });
  var RAIN = rule('Rain Dance', 1, 'set rain if not raining', function (c) { return !isRain(c); });
  var SUN = rule('Sunny Day', 1, 'set sun if not sunny', function (c) { return !isSun(c); });
  var TAILWIND_IF_NOT_UP = rule('Tailwind', 1, 'Tailwind if not up', function (c) { return !c.aiSide.isTailwind; });
  var SUN_THEN_TAILWIND = TAILWIND_IF_NOT_UP;
  var HEAL_BELL = rule('Heal Bell', 1, 'cure own status', function (c) { return !!c.ai.status; });
  var SPIN = rule('Rapid Spin', 1, 'Rapid Spin if own hazards', function (c) { return ownHazards(c); });
  var MORTAL_SPIN = rule('Mortal Spin', 1, 'Mortal Spin if own hazards', function (c) { return ownHazards(c); });
  var DEFOG = rule('Defog', 1, 'Defog if own hazards', function (c) { return ownHazards(c); });
  var COURT_CHANGE = rule('Court Change', 1, 'Court Change if Sticky Web on foe side',
    function (c) { return !!c.hazards.web; });

  // --- late (no-KO) manual rules ---
  var SR50 = rule('Stealth Rock', 0.5, 'Stealth Rock 50% (no KO)', function (c) { return !c.hazards.sr; });
  var STONE_AXE50 = rule('Stone Axe', 0.5, 'Stone Axe 50% (no KO)', function (c) { return !c.hazards.sr; });
  var CEASELESS50 = rule('Ceaseless Edge', 0.5, 'Ceaseless Edge 50% (no KO)',
    function (c) { return (c.hazards.spikes || 0) < 3; });
  var SPIKES50 = rule('Spikes', 0.5, 'Spikes 50% (no KO)', function (c) { return (c.hazards.spikes || 0) < 3; });
  var TSPIKES50 = rule('Toxic Spikes', 0.5, 'Toxic Spikes 50% (no KO)',
    function (c) { return (c.hazards.tspikes || 0) < 2; });
  var WEB50 = rule('Sticky Web', 0.5, 'Sticky Web 50% (no KO)', function (c) { return !c.hazards.web; });
  var WEB67 = rule('Sticky Web', 0.67, 'Sticky Web 67% (no KO)', function (c) { return !c.hazards.web; });
  var FAKE_OUT = rule('Fake Out', 1, 'Fake Out (no KO)', function () { return true; });
  // Pre-KO: Fake Out on turn 1. Immune targets (Ghost, Inner Focus, Shield Dust, Psychic Terrain, Dazzling-type
  // abilities...) are filtered out by legalMoves/isRedundant and by clauseUtility's damage check.
  var FAKE_OUT_FIRST = rule('Fake Out', 1, 'Fake Out on turn 1', function (c) { return c.firstTurn; });
  var TAILWIND50 = rule('Tailwind', 0.5, 'Tailwind 50% (no KO, slower)',
    function (c) { return !c.aiSide.isTailwind && slowerThanFoe(c); });
  var ICY_WIND25 = rule('Icy Wind', 0.25, 'Icy Wind 25% (no KO)', function () { return true; });
  var TRICK_ROOM50 = rule('Trick Room', 0.5, 'Trick Room 50% (no KO, slower)',
    function (c) { return !c.trickRoom && slowerThanFoe(c); });
  var DRAGON_CHEER25 = rule('Dragon Cheer', 0.25, 'Dragon Cheer 25% (no KO)', function () { return true; });
  var FOLLOW_ME33 = rule('Follow Me', 1 / 3, 'Follow Me 33% (no KO)', function () { return true; });
  var COACHING25 = rule('Coaching', 0.25, 'Coaching 25% (no KO)', function () { return true; });
  var ACID_SPRAY33 = rule('Acid Spray', 1 / 3, 'Acid Spray 33% (no KO)', function () { return true; });
  var ALLY_SWITCH25 = rule('Ally Switch', 0.25, 'Ally Switch 25% (no KO)', function () { return true; });
  var BULLDOZE25 = rule('Bulldoze', 0.25, 'Bulldoze 25% (no KO)', function () { return true; });
  var ROCK_TOMB25 = rule('Rock Tomb', 0.25, 'Rock Tomb 25% (no KO)', function () { return true; });
  var ENCORE50 = rule('Encore', 0.5, 'Encore 50% (no KO, last move status)',
    function (c) { return !!c.target.lastMoveStatus && !c.freeTurn; });
  var SURF = rule('Surf', 0.5, 'partner Volcanion (50%)',
    function (c) { return c.doubles && c.partnerVolcanion; });
  var SOAK33 = rule('Soak', 1 / 3, 'partner can exploit a Water type (33%)', function (c) {
    var t = c.target.types, ab = c.target.ability;
    return c.doubles && c.partnerSoak && !c.foeSub && !(t.length === 1 && t[0] === 'Water') &&
      ab !== 'Magic Bounce' && ab !== 'Good As Gold';
  });
  // Screens vs physical / special / mixed (mixed: 50% split randomly between Reflect and Light Screen)
  var screensRules = [
    rule('Reflect', 0.5, 'Reflect 50% (no KO, physical)', function (c) {
      return !c.aiSide.isReflect && isPhysicalAttacker(c.target) && !isSpecialAttacker(c.target);
    }),
    rule('Light Screen', 0.5, 'Light Screen 50% (no KO, special)', function (c) {
      return !c.aiSide.isLightScreen && isSpecialAttacker(c.target) && !isPhysicalAttacker(c.target);
    }),
    rule('Reflect', 0.25, 'Reflect 25% (no KO, mixed)', function (c) {
      return !c.aiSide.isReflect && !isPhysicalAttacker(c.target) && !isSpecialAttacker(c.target);
    }),
    rule('Light Screen', 0.25, 'Light Screen 25% (no KO, mixed)', function (c) {
      return !c.aiSide.isLightScreen && !isPhysicalAttacker(c.target) && !isSpecialAttacker(c.target);
    })
  ];

  var MANUALS = {
    // ---------- Gym Leaders ----------
    'Gym Leader Chad': {
      'Geodude-Alola': { rules: [ROCKS] },
      'Geodude': { rules: [ROCKS] },
      'Chinchou': { rules: [rule('Charge Beam', 1, 'Charge Beam on turn 1',
        function (c) { return c.firstTurn; })] },
      'Pikachu': { rules: [FAKE_OUT_FIRST] }
    },
    'Gym Leader Sebastian': {
      'Carkol': { rules: [SR50] },
      'Torracat': { rules: [FAKE_OUT_FIRST] }
    },
    'Gym Leader Quentin': {
      'Pelipper': { rules: [rule('U-turn', 1, 'foe is Electric type',
        function (c) { return c.target.types.indexOf('Electric') >= 0; })] },
      'Tentacruel': { rules: [TSPIKES, SPIN] },
      'Ludicolo': { rules: [RAIN] }
    },
    'Gym Leader Fissy (Doubles)': {
      'Whimsicott': { rules: [SUN, SUN_THEN_TAILWIND] },
      'Jumpluff': { rules: [SUN, SUN_THEN_TAILWIND] }
    },
    'Gym Leader Chad Rematch (Optional)': {
      'Tapu Koko': { rules: [
        rule('Reflect', 1, 'set Reflect if not up', function (c) { return !c.aiSide.isReflect; }),
        rule('Light Screen', 1, 'set Light Screen if not up', function (c) { return !c.aiSide.isLightScreen; })] },
      'Rotom-Wash': { rules: [DEFOG] },
      'Rotom-W': { rules: [DEFOG] }
    },
    'Gym Leader Sebastian Rematch (Optional)': { 'Torkoal': { rules: [ROCKS, SPIN] } },
    'Gym Leader Quentin Rematch (Optional)': {
      'Tentacruel': { rules: [TSPIKES, SPIN] },
      'Ludicolo': { rules: [RAIN] }
    },

    // ---------- Rivals ----------
    'Jake (Route 5)': {
      'Skiddo': { rules: [rule('Leech Seed', 1 / 3, 'Leech Seed (33%)',
        function (c) { return !c.foeSeeded; })] }
    },
    'Jake & Tess B2B (Route 9)': { 'Vaporeon': { rules: [HEAL_BELL] } },
    'Jake (Route 14)': { 'Garchomp': { rules: [ROCKS] }, 'Vaporeon': { rules: [HEAL_BELL] } },
    'Jake (Eclipse Base)': { 'Garchomp': { rules: [ROCKS] }, 'Vaporeon': { rules: [HEAL_BELL] } },
    'Tess (Frostveil)': { 'Druddigon': { rules: [ROCKS] } },
    'Tess (VR Singles)': {
      'Archaludon': { late: [SR50] },
      'Gouging Fire': { late: [BULLDOZE25] }
    },


    // ---------- Team Eclipse ----------
    'Eclipse Admin Harry': {
      'Vullaby': { rules: [rule('Mean Look', 1, 'Mean Look on turn 1', function (c) {
        return c.firstTurn && c.target.types.indexOf('Ghost') < 0 && c.target.ability !== 'Magic Bounce';
      })] }
    },

    // ---------- Victory Road ----------
    'Articunofan (VR Singles)': {
      'Iron Treads': { late: [SR50] },
      'Samurott-Hisui': { late: [CEASELESS50] }
    },
    'Azuriter (VR Singles)': { 'Magcargo': { late: [SR50] } },
    'Doodle (VR Singles)': { 'Excadrill': { rules: [SPIN], late: [SR50] } },
    'Elmo (VR Singles)': { 'Kabutops': { rules: [SPIN], late: [STONE_AXE50] } },
    'Nacho (VR Singles)': { 'Landorus-Therian': { late: [SR50] } },
    'RuudDude (VR Singles)': { 'Ribombee': { late: [WEB50] } },
    'Clair Obscur (VR Singles)': { 'Banette': { late: [ENCORE50] }, 'Terapagos': { rules: [SPIN] }, 'Terapagos-Terastal': { rules: [SPIN] } },
    'Gimmick (VR Singles)': {
      'Araquanid': { late: [WEB67] },
      'Cinderace': { rules: [COURT_CHANGE] },
      'Gothitelle': { late: [TRICK_ROOM50] }
    },
    'Nico (VR Singles)': { 'Deoxys-Attack': { late: [SR50] }, 'Marshadoow': { late: [ROCK_TOMB25] } },
    'Agency (VR Singles)': { 'Dragapult': { late: screensRules } },
    'might dragon (VR Singles)': { 'Torkoal': { rules: [SPIN], late: [SR50] } },
    'Eco (VR Doubles)': {
      'Salamence': { late: [TAILWIND50] },
      'Flutter Mane': { late: [ICY_WIND25] }
    },
    'Jahim (VR Doubles)': {
      'Salamence': { late: [TAILWIND50] },
      'Rillaboom': { late: [FAKE_OUT] }
    },
    'kidd0 (VR Singles)': {
      'Landorus-Therian': { late: [SR50] },
      'Glimmora': { rules: [MORTAL_SPIN] }
    },
    'MikuSnow (VR Doubles)': {
      'Miraidon': { late: [DRAGON_CHEER25] },
      'Ogerpon-Wellspring': { late: [FOLLOW_ME33, ENCORE50] },
      'Landorus-Incarnate': { late: [SR50] }
    },
    'ObamaPrism (VR Doubles)': {
      'Flutter Mane': { late: [ICY_WIND25] },
      'Zapdos': { late: [TAILWIND50] }
    },
    'Osha (VR Doubles)': {
      'Dragapult': { late: [DRAGON_CHEER25, SURF] },
      'Garchomp': { late: [SURF] },
      'Sneasler': { late: [FAKE_OUT, COACHING25] },
      'Samurott-Hisui': { late: [CEASELESS50] }
    },
    'Percy (VR Singles)': {
      'Ting Lu': { late: [SPIKES50] },
      'Torkoal': { late: [SR50] }
    },
    'Mr Tah (VR Doubles)': {
      'Iron Hands': { late: [FAKE_OUT] },
      'Bronzong': { late: [ALLY_SWITCH25, TRICK_ROOM50] },
      'Porygon2': { late: [TRICK_ROOM50] },
      'Wailord': { late: [SOAK33] }
    },
    'MrTah (VR Doubles)': {
      'Iron Hands': { late: [FAKE_OUT] },
      'Bronzong': { late: [ALLY_SWITCH25, TRICK_ROOM50] },
      'Porygon2': { late: [TRICK_ROOM50] },
      'Wailord': { late: [SOAK33] }
    },
    'Res (VR Doubles)': {
      'Iron Jugulis': { late: [TAILWIND50, DRAGON_CHEER25] },
      'Slowking-Galar': { late: [ACID_SPRAY33] }
    },

    // ---------- Pokemon League ----------
    'Sleepy (Ice E4 Singles)': { 'Avalugg-Hisui': { rules: [SPIN], late: [SR50] } },
    'Desire (Steel E4 Doubles)': { 'Skarmory': { late: [TAILWIND50] } },
    'Glow (Fighting E4 Singles)': { 'Great Tusk': { late: [SR50] } },
    'Infrared (Fairy E4 Doubles)': {
      'Togekiss': { late: [TAILWIND50, FOLLOW_ME33] },
      'Milotic': { late: [ICY_WIND25] }
    },
    'Champion Brad (Singles)': { 'Kabutops': { rules: [SPIN], late: [STONE_AXE50] } },
    'Champion Lando (Singles)': { 'Deoxys-Speed': { late: screensRules } },
  };

  // setId: the set selector's value, "Species (Lvl N Trainer name)"
  // Normalized lookup makes formatting differences (Mr Tah / MrTah, (Doubles) / (VR Doubles), etc.) match.
  function normKey(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/\((?:vr\s*)?(?:singles|doubles|optional)\)/g, '')
      .replace(/[^a-z0-9]/g, '');
  }
  function normSpecies(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  var MANUALS_NORM = null;
  function manualsNorm() {
    if (MANUALS_NORM) return MANUALS_NORM;
    MANUALS_NORM = {};
    Object.keys(MANUALS).forEach(function (t) {
      var n = normKey(t);
      if (!MANUALS_NORM[n]) MANUALS_NORM[n] = MANUALS[t];
    });
    return MANUALS_NORM;
  }
  function lookupManual(table, species) {
    if (!table) return null;
    if (has(table, species)) return table[species];
    var ns = normSpecies(species);
    for (var k in table) {
      if (Object.prototype.hasOwnProperty.call(table, k) && normSpecies(k) === ns) return table[k];
    }
    return null;
  }
  function manualFor(setId) {
    var m = /^(.*?) \((.*)\)$/.exec(setId || '');
    if (!m) return null;
    var trainer = m[2].replace(/^Lvl \d+ /, '').replace(/ \[\d+\]$/, '');
    var species = m[1].replace(/-Mega(-[XYZ])?$/, '');
    if (has(MANUALS, trainer)) {
      var hit = lookupManual(MANUALS[trainer], species);
      if (hit) return hit;
    }
    var nt = normKey(trainer);
    var idx = manualsNorm();
    if (idx[nt]) {
      var hit2 = lookupManual(idx[nt], species);
      if (hit2) return hit2;
    }
    return null;
  }

  // ---------- damage layer ----------
  // Defender rules the AI applies to every calc it makes (confirmed):
  //  - Disguise: every calc against an intact Mimikyu (Disguise, not Busted) is seen as 0 damage.
  //  - Focus Sash / Sturdy: a hit that would OHKO a full-HP holder is seen as a 2HKO (it leaves 1 HP).
  function adjustForDefender(result, d) {
    var def = result && result.defender;
    if (!def || typeof def.curHP !== 'function') return d;
    if (def.ability === 'Disguise' && (def.name === 'Mimikyu' || def.name === 'Mimikyu-Totem')) return 0; // busted forms take damage
    // North Pole (RC): absorbs Ice moves
    var atk = result.attacker;
    if (def.ability === 'North Pole' && result.move && result.move.type === 'Ice' &&
      !(atk && has(IGNORE_ABILITY, atk.ability))) return 0;
    var cur = def.curHP();
    if (d >= cur && cur > 1 && cur === def.maxHP() && (def.item === 'Focus Sash' || def.ability === 'Sturdy')) {
      return cur - 1;
    }
    return d;
  }
  function eighthRoll(result) { return adjustForDefender(result, rawEighthRoll(result)); }
  function rawEighthRoll(result) {
    var d = result.damage;
    if (typeof d === 'number') return d;
    if (typeof d[0] !== 'number') {
      return d.reduce(function (s, hit) {
        return s + (hit.length > ROLL_INDEX ? hit[ROLL_INDEX] : hit[hit.length - 1]);
      }, 0);
    }
    if (d.length < 16) return sum(d);
    // some calc versions list one hit's rolls and apply the hit count in range()
    var hits = result.move && result.move.hits > 1 && d[15] && result.range ? Math.round(result.range()[1] / d[15]) : 1;
    return d[ROLL_INDEX] * (hits || 1);
  }
  function dmg(ctx, attacker, defender, moveName) {
    return eighthRoll(ctx.calc(attacker, defender, moveName));
  }
  function isOHKO(ctx, m) { return dmg(ctx, ctx.ai, ctx.target, m) >= ctx.target.curHP; }
  function is2HKO(ctx, m) { return dmg(ctx, ctx.ai, ctx.target, m) * 2 >= ctx.target.maxHP; }

  // Highest damage the target can do to the AI (eighth roll). Cached per ctx.
  function worstHit(ctx) {
    if (ctx._worst === undefined) {
      var worst = 0;
      ctx.target.moves.forEach(function (m) { worst = Math.max(worst, dmg(ctx, ctx.target, ctx.ai, m)); });
      ctx._worst = worst;
    }
    return ctx._worst;
  }
  // true = NOT at risk (spec "survival flag")
  function survival(ctx) {
    var worst = worstHit(ctx);
    if (worst === 0) return true;
    return ctx.ai.curHP > worst * 1.1 && worst < ctx.ai.maxHP / 2;
  }
  function atRiskOf2HKO(ctx) { return !survival(ctx); }

  // ---------- stat profiles ----------
  function isPhysicalAttacker(mon) {
    return mon.stats.atk > mon.stats.spa && (mon.moveCats || []).indexOf('Special') < 0;
  }
  function isSpecialAttacker(mon) {
    return mon.stats.spa > mon.stats.atk && (mon.moveCats || []).indexOf('Physical') < 0;
  }
  function isBulky(mon) {
    var s = mon.stats, buf = (mon.level || 100) / 2;
    return s.def > s.atk + buf || s.spd > s.spa + buf || (s.hp > s.atk + buf && s.hp > s.spa + buf);
  }

  // ---------- move info / drawbacks ----------
  // ctx.info(name) -> { priority, status, category, recoil, indirect, selfDebuff, locked }
  function hasDrawback(ctx, m) {
    var info = ctx.info(m), ability = ctx.ai.ability;
    if (info.recoil && ability !== 'Rock Head') return true;
    if (info.indirect) return true; // crash / Mind Blown / Steel Beam / Chloroblast / Struggle: Rock Head doesn't stop these
    if (info.selfDebuff && ability !== 'Contrary') return true;
    return !!info.locked;
  }
  function damagers(ctx, moves) {
    var out = [];
    moves.forEach(function (m) {
      var info = ctx.info(m);
      if (info.status) return;
      var d = dmg(ctx, ctx.ai, ctx.target, m);
      if (d > 0) out.push({move: m, dmg: d, priority: info.priority || 0});
    });
    return out;
  }
  function uniform(list, clause, why, total) {
    total = total === undefined ? 1 : total;
    return list.map(function (e) {
      return {move: e.move, prob: total / list.length, clause: clause, why: why};
    });
  }
  function names(moves) { return moves.map(function (m) { return {move: m}; }); }
  function maxBy(list, key) {
    var best = Math.max.apply(null, list.map(function (e) { return e[key]; }));
    return list.filter(function (e) { return e[key] === best; });
  }

  // ---------- redundancy checks ----------
  function statusBlocked(ctx, m, kind, tAb) {
    var tg = ctx.target, types = tg.types || [];
    var hasType = function (t) { return types.indexOf(t) >= 0; };
    var grounded = isGrounded(tg), terrain = ctx.field && ctx.field.terrain;
    if (tg.status) return true; // already statused
    var cures = {sleep: 'Chesto Berry', burn: 'Rawst Berry', poison: 'Pecha Berry', para: 'Cheri Berry'};
    if ((tg.item === 'Lum Berry' || tg.item === cures[kind]) && !/^(Unnerve|As One)/.test(ctx.ai.ability || '')) return true;
    if (tAb === 'Natural Cure' || tAb === 'Comatose' || tAb === 'Purifying Salt') return true;
    if (tAb === 'Hydration' && isRain(ctx)) return true;
    if (tAb === 'Leaf Guard' && isSun(ctx)) return true;
    if (grounded && terrain === 'Misty') return true;
    if (has(GRASS_STATUS, m) && tAb === 'Sap Sipper') return true;
    if (kind === 'sleep') {
      if (['Insomnia', 'Vital Spirit', 'Sweet Veil'].indexOf(tAb) >= 0) return true;
      if (grounded && terrain === 'Electric') return true;
    } else if (kind === 'burn') {
      if (hasType('Fire')) return true;
      if (['Water Veil', 'Water Bubble', 'Thermal Exchange', 'Flash Fire', 'Well-Baked Body'].indexOf(tAb) >= 0) return true;
    } else if (kind === 'poison') {
      if ((hasType('Poison') || hasType('Steel')) && ctx.ai.ability !== 'Corrosion') return true;
      if (['Immunity', 'Pastel Veil'].indexOf(tAb) >= 0) return true;
    } else if (kind === 'para') {
      if (hasType('Electric')) return true;
      if (m === 'Thunder Wave' && (hasType('Ground') || ['Volt Absorb', 'Motor Drive', 'Lightning Rod'].indexOf(tAb) >= 0)) return true;
      if (tAb === 'Limber') return true;
    }
    return false;
  }

  function isRedundant(ctx, m) {
    var ai = ctx.ai, tg = ctx.target, info = ctx.info(m), types = tg.types || [];
    var tAb = has(IGNORE_ABILITY, ai.ability) ? '' : tg.ability;
    var foe = isFoeStatus(m) && info.status;
    var kind = statusKind(m);
    var weather = ctx.field && ctx.field.weather, terrain = ctx.field && ctx.field.terrain;

    // spread move that would KO the partner or leave it in KO range
    if (ctx.allyHurt && ctx.allyHurt.indexOf(m) >= 0) return true;

    // flag abilities
    if (foe && tAb === 'Magic Bounce') return true;
    if (foe && !has(HAZARD_MAX, m) && tAb === 'Good As Gold') return true;
    if (foe && ai.ability === 'Prankster' && types.indexOf('Dark') >= 0) return true;
    if (has(SOUND_STATUS, m) && tAb === 'Soundproof') return true;
    if (has(WIND_STATUS, m) && (tAb === 'Wind Rider' || tAb === 'Wind Power')) return true;
    if (has(POWDER, m) && (tAb === 'Overcoat' || types.indexOf('Grass') >= 0 || tg.item === 'Safety Goggles')) return true;
    if (has(EXPLOSIONS, m) && tAb === 'Damp') return true;

    // setup into Unaware / Haze / Clear Smog
    if (has(SETUP, m) && (tAb === 'Unaware' || tg.moves.some(function (x) { return has(HAZE, x); }))) return true;
    // protect / recovery / setup while at risk of a 2HKO
    if ((has(PROTECT, m) || has(RECOVERY, m) || has(SETUP, m)) && atRiskOf2HKO(ctx)) return true;

    // calc says 0: type / ability / item immunity, redirect abilities, primal weather
    if (!info.status && dmg(ctx, ai, tg, m) === 0) return true;
    if (has(BULLET, m) && tAb === 'Bulletproof') return true;
    if (has(GRASS_STATUS, m) && tAb === 'Sap Sipper') return true;
    if (info.status && ctx.choiceLocked && m !== 'Trick' && m !== 'Switcheroo') return true;
    if (info.status && ctx.foeSub && isFoeStatus(m) && !has(HAZARD_MAX, m) && !has(SOUND_STATUS, m) &&
      ai.ability !== 'Infiltrator') return true;
    if ((m === 'Protect' || m === 'Detect' || has(PROTECT, m) && m !== 'Wide Guard' && m !== 'Quick Guard') &&
      ctx.protectedLast) return true;
    if (m === 'Encore' && (ctx.foeFirstTurn || ctx.foeEncored)) return true;
    if (info.type === 'Fire' && tg.moves.indexOf('Powder') >= 0) return true;
    if (has(CHARGE, m) && tg.moves.some(function (x) { return has(PROTECT, x); })) return true;
    if (kind && (ctx.safeguard || (tAb === 'Flower Veil' || ctx.foeFlowerVeil) && types.indexOf('Grass') >= 0)) return true;

    // status moves
    if (kind && statusBlocked(ctx, m, kind, tAb)) return true;

    // hazards (Side tracks Stealth Rock and Spikes only)
    if (has(HAZARD_MAX, m)) {
      var hz = ctx.hazards || {};
      var layers = m === 'Stealth Rock' ? (hz.sr ? 1 : 0) : m === 'Spikes' ? (hz.spikes || 0) :
        m === 'Toxic Spikes' ? (hz.tspikes || 0) : (hz.web ? 1 : 0);
      if (layers >= HAZARD_MAX[m]) return true;
    }

    // weather / terrain redundancy
    var weatherMove = {'Sunny Day': ['Sun', 'Harsh Sunshine'], 'Rain Dance': ['Rain', 'Heavy Rain'],
      'Sandstorm': ['Sand'], 'Snowscape': ['Snow', 'Hail'], 'Hail': ['Snow', 'Hail']}[m];
    if (weatherMove && (weatherMove.indexOf(weather) >= 0 || tAb === 'Air Lock' || tAb === 'Cloud Nine')) return true;
    var terrainMove = {'Electric Terrain': 'Electric', 'Grassy Terrain': 'Grassy', 'Misty Terrain': 'Misty',
      'Psychic Terrain': 'Psychic'}[m];
    if (terrainMove && terrain === terrainMove) return true;

    // field effects that are already up on the AI's side
    var aiSide = ctx.aiSide || {};
    if (m === 'Tailwind' && aiSide.isTailwind) return true;
    if (m === 'Trick Room' && ctx.trickRoom) return true;
    if (m === 'Reflect' && aiSide.isReflect) return true;
    if (m === 'Light Screen' && aiSide.isLightScreen) return true;
    if (m === 'Aurora Veil' && (aiSide.isAuroraVeil || !(weather === 'Snow' || weather === 'Hail'))) return true;

    // phase / item swap
    if (has(PHASE, m) && info.status && (tAb === 'Guard Dog' || tAb === 'Suction Cups' || tg.commander)) return true;
    if (has(ITEM_SWAP, m)) {
      if (m === 'Thief' && tAb === 'Unburden') return true;
      if (['Sticky Hold', 'Multitype', 'RKS System'].indexOf(tAb) >= 0) return true;
      var it = tg.item || '';
      if (/ite( [XYZ])?$/.test(it) && it !== 'Eviolite' || / Z$/.test(it) || /^Choice /.test(it) ||
        ['Assault Vest', 'Toxic Orb', 'Flame Orb', 'Sticky Barb', 'Ring Target', 'Black Sludge', 'Iron Ball',
          'Macho Brace', 'Power Weight', 'Power Bracer', 'Power Belt', 'Power Lens', 'Power Band',
          'Power Anklet'].indexOf(it) >= 0) return true;
    }

    // miscellaneous
    if ((m === 'Fake Out' || m === 'First Impression') && !ctx.firstTurn) return true;
    if (m === 'Fake Out' && (tAb === 'Inner Focus' || tAb === 'Shield Dust')) return true;
    if (info.priority > 0 && terrain === 'Psychic' && isGrounded(tg)) return true;
    if (info.priority > 0 && ['Armor Tail', 'Queenly Majesty', 'Dazzling'].indexOf(tAb) >= 0) return true;
    if (m === 'Belly Drum' || m === 'Clangorous Soul' || m === 'Fillet Away') {
      if (ai.curHP < ai.maxHP / 2) return true;
    }
    if (m === 'Substitute' || m === 'Shed Tail') {
      if (ai.curHP < ai.maxHP / 2 || tAb === 'Infiltrator') return true;
    }
    if (m === 'Leech Seed' && (types.indexOf('Grass') >= 0 || tAb === 'Magic Guard')) return true;
    if ((m === 'Shell Smash' || m === 'Belly Drum') && totalPositive(ai.boosts) >= 6) return true;
    if (m === 'Copycat' && ctx.firstTurn) return true;
    if (m === 'Rest') {
      var holds = ai.item === 'Chesto Berry' || ai.item === 'Lum Berry';
      var sleepMove = ai.moves.indexOf('Sleep Talk') >= 0 || ai.moves.indexOf('Snore') >= 0;
      var hydra = (ai.ability === 'Hydration' && isRain(ctx)) || (ai.ability === 'Leaf Guard' && isSun(ctx));
      if (!(holds || sleepMove || hydra || ai.status || ai.curHP < ai.maxHP / 3)) return true;
    }
    if ((m === 'Taunt' || m === 'Attract' || m === 'Captivate') && tAb === 'Oblivious') return true;
    if (m === 'Poltergeist' && !tg.item) return true;
    if (has(DOUBLES_ONLY, m) && !ctx.doubles) return true;
    // no teammate left to support
    if ((m === 'Follow Me' || m === 'Rage Powder' || m === 'Helping Hand') && ctx.lastMon) return true;
    if ((m === 'Sucker Punch' || m === 'Thunderclap') && ctx.aiFaster) return true; // target slower than the user
    return false;
  }

  function legalMoves(ctx) {
    return ctx.ai.moves.filter(function (m) {
      if (ctx.ai.disabled && ctx.ai.disabled.indexOf(m) >= 0) return false;
      return !isRedundant(ctx, m);
    });
  }

  // ---------- shared clause helpers ----------
  function freeTurn(ctx) { return !!ctx.freeTurn || !!ctx.foeEncored || ctx.target.status === 'slp'; }
  function setupMoves(moves, canZ) {
    var pure = moves.filter(function (m) { return has(SETUP, m) || canZ && has(Z_SETUP, m); });
    return pure.length ? pure : moves.filter(function (m) { return has(SETUP_DMG, m); });
  }
  function opponentCanSetupOrRecover(ctx) {
    return ctx.target.moves.some(function (m) { return isSetup(m) || has(RECOVERY, m); });
  }

  // ---------- clauses ----------
  // 1: manual strategies — ONLY for the trainer+species pairs listed in the sheet.
  // No generic utility rules here: anything without a manual falls straight through.
  function clauseUtility(ctx, moves) {
    var manual = ctx.manual;
    if (!manual) return null;
    var tg = ctx.target, rem = 1, out = [];
    function usable(m) { return ctx.info(m).status || dmg(ctx, ctx.ai, tg, m) > 0; } // skip immune targets
    function of(list) {
      return moves.filter(function (m) { return list.indexOf(m) >= 0 && usable(m); });
    }
    function runRules(list) {
      (list || []).forEach(function (r) {
        if (rem < 1e-9) return;
        if (r.when && !r.when(ctx)) return;
        var cands = of([r.move]);
        if (!cands.length) return;
        cands.forEach(function (m) {
          out.push({move: m, prob: rem * r.p / cands.length, clause: 1, why: 'sheet manual: ' + r.why});
        });
        rem *= (1 - r.p);
      });
    }
    runRules(manual.rules);
    var seesKO = damagers(ctx, moves).some(function (e) { return e.dmg >= tg.curHP; });
    if (seesKO) return out.length ? out : null;
    runRules(manual.late);
    return out.length ? out : null;
  }

  // 2: 33% chance of setup on a free turn / paralyzed / frozen special attacker / burnt physical attacker
  function clause2(ctx, moves) {
    var tg = ctx.target, why = null;
    if (freeTurn(ctx)) why = 'free turn';
    else if (tg.status === 'par') why = 'target paralyzed';
    else if (tg.status === 'frz' && isSpecialAttacker(tg)) why = 'target frozen, target is a special attacker';
    else if (tg.status === 'brn' && isPhysicalAttacker(tg)) why = 'target burnt, target is a physical attacker';
    if (!why) return null;
    var sm = setupMoves(moves, ctx.canZ);
    if (!sm.length) return null;
    return uniform(names(sm), 2, 'setup (33%): ' + why, 1 / 3);
  }

  // 3: priority KO (strongest)
  function clause3(ctx, moves) {
    var kos = damagers(ctx, moves).filter(function (e) { return e.priority > 0 && e.dmg >= ctx.target.curHP; });
    if (!kos.length) return null;
    return uniform(maxBy(kos, 'dmg'), 3, 'priority move KOs');
  }

  // 4: OHKO (random, drawback-free preferred), else outspeed 2HKO (most damage)
  function clause4(ctx, moves) {
    var all = damagers(ctx, moves);
    var ohkos = all.filter(function (e) { return e.dmg >= ctx.target.curHP; });
    if (ohkos.length) {
      var clean = ohkos.filter(function (e) { return !hasDrawback(ctx, e.move); });
      return uniform(clean.length ? clean : ohkos, 4, 'OHKO');
    }
    if (ctx.aiFaster) {
      var two = all.filter(function (e) { return e.dmg * 2 >= ctx.target.maxHP; });
      if (two.length) return uniform(maxBy(two, 'dmg'), 4, 'outspeed 2HKO (most damage)');
    }
    return null;
  }

  // 5: under 1/4 max HP -> strongest priority move
  function clause5(ctx, moves) {
    if (!(ctx.ai.curHP < ctx.ai.maxHP / 4)) return null;
    var pri = damagers(ctx, moves).filter(function (e) { return e.priority > 0; });
    if (!pri.length) return null;
    return uniform(maxBy(pri, 'dmg'), 5, 'under 1/4 HP: strongest priority move');
  }

  // Switch logic (clauses 6 and 12). The AI "selects" the pseudo-move 'Switching'.
  // Shared requirements: smart trainer, the target has used at least 1 move (not its first turn out),
  // and the AI has been out for more than 1 turn.
  function switchReady(ctx) { return ctx.isSmart && !ctx.foeFirstTurn && !ctx.firstTurn; }
  function positiveBoosts(ctx) {
    var b = ctx.ai.boosts || {};
    return Object.keys(b).reduce(function (n, k) { return n + Math.max(0, b[k] || 0); }, 0);
  }
  // 6: switch logic when the AI is hurt (< 67% HP) and has fewer than 2 total positive stat boosts
  function clause6(ctx) {
    if (!switchReady(ctx) || positiveBoosts(ctx) >= 2 || ctx.ai.curHP >= ctx.ai.maxHP * 0.67) return null;
    return [{move: SWITCHING, prob: 1, clause: 6, why: 'smart trainer switch logic (HP < 67%, < 2 positive boosts)'}];
  }

  // 7: at or below 50% HP -> recovery, else pivot, else self-destruct
  function clause7(ctx, moves) {
    if (!(ctx.ai.curHP <= ctx.ai.maxHP / 2)) return null;
    if (ctx.ai.status !== 'tox') {
      var rec = moves.filter(function (m) {
        if (!has(RECOVERY, m)) return false;
        if (has(SUN_RECOVERY, m) && ctx.field.weather && !isSun(ctx)) return false;
        return true;
      });
      if (rec.length) return uniform(names(rec), 7, 'at/below 50% HP: recovery');
    }
    if (!ctx.lastMon) {
      var piv = moves.filter(function (m) { return has(PIVOT, m); });
      if (piv.length) return uniform(names(piv), 7, 'at/below 50% HP: pivot');
      var boom = moves.filter(function (m) { return has(SELF_DESTRUCT, m); });
      if (boom.length) return uniform(names(boom), 7, 'at/below 50% HP: self-destruct');
    }
    return null;
  }

  // 8: stop the opponent setting up
  function clause8(ctx, moves) {
    if (moves.indexOf('Taunt') >= 0 && opponentCanSetupOrRecover(ctx) && (ctx.aiFaster || freeTurn(ctx))) {
      return [{move: 'Taunt', prob: 1, clause: 8, why: 'target has setup/recovery moves'}];
    }
    if (totalPositive(ctx.target.boosts) > 1) {
      var haze = moves.filter(function (m) { return has(HAZE, m); });
      if (haze.length) return uniform(names(haze), 8, 'target boosted: clear boosts');
      var phase = moves.filter(function (m) { return has(PHASE, m); });
      if (phase.length) return uniform(names(phase), 8, 'target boosted: phase it out');
      if (!ctx.lastMon) {
        var piv = moves.filter(function (m) { return has(PIVOT, m); });
        if (piv.length) return uniform(names(piv), 8, 'target boosted: pivot');
      }
    }
    return null;
  }

  // 9: setup when not at risk of a 2HKO
  function clause9(ctx, moves) {
    if (!survival(ctx)) return null;
    var side = ctx.aiSide || {};
    var screens = (side.isReflect && side.isLightScreen) || side.isAuroraVeil;
    var boosts = totalPositive(ctx.ai.boosts), why = null;
    if (ctx.firstTurn) why = "AI's first turn";
    else if (freeTurn(ctx) && boosts < 2) why = 'free turn';
    else if (screens && boosts < 2) why = 'protected by screens';
    else if (ctx.aiSub && boosts < 2) why = 'behind a Substitute';
    if (!why) return null;
    var sm = setupMoves(moves, ctx.canZ);
    if (!sm.length) return null;
    return uniform(names(sm), 9, 'setup: ' + why);
  }

  // 10: status moves by score (base 5, minus an accuracy penalty)
  function statusScore(ctx, m) {
    var kind = statusKind(m), score = 5, tg = ctx.target, ai = ctx.ai;
    var hex = ai.moves.indexOf('Hex') >= 0;
    if (kind === 'sleep') score += 3 + (totalPositive(tg.boosts) > 0 ? 1 : 0);
    else if (kind === 'burn') score += (isPhysicalAttacker(tg) ? 2 : 0) + (hex ? 1 : 0);
    else if (kind === 'poison') {
      score += 1 + (isBulky(tg) ? 2 : 0) + (hex || ai.ability === 'Merciless' ? 1 : 0);
    } else if (kind === 'para') score += 1 + (ctx.aiFaster ? 0 : 2);
    return score - (100 - statusAcc(m)) / 25;
  }
  function clause10(ctx, moves) {
    var cands = moves.filter(function (m) { return statusKind(m); })
      .map(function (m) { return {move: m, score: statusScore(ctx, m)}; })
      .filter(function (e) { return e.score >= STATUS_MIN_SCORE; });
    if (!cands.length) return null;
    var best = maxBy(cands, 'score');
    return uniform(best, 10, 'best status score (' + best[0].score.toFixed(2) + ')');
  }

  // 11: strongest damaging move (smart trainers need a 4HKO)
  function clause11(ctx, moves) {
    var all = damagers(ctx, moves);
    if (!all.length) return null;
    var clean = all.filter(function (e) { return e.dmg >= ctx.target.curHP && !hasDrawback(ctx, e.move); });
    var best = maxBy(clean.length ? clean : all, 'dmg');
    if (ctx.isSmart && best[0].dmg * 4 < ctx.target.maxHP) return null;
    return uniform(best, 11, 'max damage');
  }

  // 12: no move was chosen by now -> every move was deemed useless -> switch logic (Step 6 requirements minus HP/boosts)
  function clause12(ctx) {
    if (!switchReady(ctx)) return null;
    return [{move: SWITCHING, prob: 1, clause: 12, why: 'no move selected: all moves deemed useless'}];
  }

  // 13: random move, preferring moves that pass the redundancy checks
  function clause13(ctx, moves) {
    var pool = moves.length ? moves : ctx.ai.moves;
    if (!pool.length) return null;
    return uniform(names(pool), 13, moves.length ? 'random legal move' : 'random move (all redundant)');
  }

  var clauses = [
    {n: 1, name: 'manual strategies (utility moves)', run: clauseUtility},
    {n: 2, name: 'setup 33% triggers', run: clause2},
    {n: 3, name: 'priority KO', run: clause3},
    {n: 4, name: 'OHKO / outspeed 2HKO', run: clause4},
    {n: 5, name: '< 1/4 HP priority', run: clause5},
    {n: 6, name: 'smart switch logic', run: clause6},
    {n: 7, name: '<= 50% HP recover/pivot/boom', run: clause7},
    {n: 8, name: 'prevent setup', run: clause8},
    {n: 9, name: 'setup', run: clause9},
    {n: 10, name: 'status scoring', run: clause10},
    {n: 11, name: 'max damage', run: clause11},
    {n: 12, name: 'switch fallback', run: clause12},
    {n: 13, name: 'random fallback', run: clause13}
  ];

  // Returns {options: [{move, prob, clause, why}]} with probs summing to 1 (minus unwritten switch outcomes).
  function chooseMove(ctx) {
    var penalties = [[ctx.suckerFails, function (m) { return m === 'Sucker Punch' || m === 'Thunderclap'; }],
      [ctx.wideGuards, function (m) { return has(SPREAD, m); }]];
    function mix(moves, i) {
      if (i === penalties.length) return runClauses(ctx, moves);
      var rest = moves.filter(function (m) { return !penalties[i][1](m); });
      var f = Math.max(0, 1 - (penalties[i][0] || 0) / 3);
      if (rest.length === moves.length || f === 1 || !rest.length) return mix(moves, i + 1);
      var out = [];
      [[moves, f], [rest, 1 - f]].forEach(function (v) {
        if (v[1] > 0) mix(v[0], i + 1).forEach(function (o) {
          out.push({move: o.move, prob: o.prob * v[1], clause: o.clause, why: o.why});
        });
      });
      return out;
    }
    var merged = {};
    mix(legalMoves(ctx), 0).forEach(function (o) {
      var key = o.clause + '|' + o.move;
      if (!merged[key]) merged[key] = {move: o.move, prob: 0, clause: o.clause, why: o.why};
      merged[key].prob += o.prob;
    });
    var options = Object.keys(merged).map(function (k) { return merged[k]; })
      .sort(function (a, b) { return b.prob - a.prob; });
    return {options: options};
  }
  function runClauses(ctx, moves) {
    var mass = 1, all = [];
    for (var i = 0; i < clauses.length && mass > 1e-9; i++) {
      var out = clauses[i].run(ctx, moves);
      if (!out || !out.length) continue;
      var used = sum(out.map(function (o) { return o.prob; }));
      out.forEach(function (o) {
        all.push({move: o.move, prob: o.prob * mass, clause: o.clause, why: o.why});
      });
      mass *= (1 - used);
    }
    return all;
  }

  // Plain-text diagnostics for the UI's debug box.
  function debug(ctx) {
    var lines = [], legal = legalMoves(ctx);
    lines.push('legal moves: ' + (legal.join(', ') || '(none)'));
    lines.push('target HP ' + ctx.target.curHP + '/' + ctx.target.maxHP + ', AI HP ' + ctx.ai.curHP + '/' + ctx.ai.maxHP +
      ', AI faster: ' + !!ctx.aiFaster + ', survival: ' + survival(ctx) + ' (worst hit on AI ' + worstHit(ctx) + ')');
    lines.push('hazards on foe side: ' + JSON.stringify(ctx.hazards) + ', smart: ' + !!ctx.isSmart +
      ', first turn: ' + !!ctx.firstTurn);
    ctx.ai.moves.forEach(function (m) {
      var info = ctx.info(m);
      lines.push(m + ': status=' + !!info.status + ' category=' + info.category + ' priority=' + (info.priority || 0) +
        ' damage(8th roll)=' + dmg(ctx, ctx.ai, ctx.target, m) + ' redundant=' + isRedundant(ctx, m));
    });
    return lines;
  }

  // ---------- calc adapter ----------
  // Same entry point shape as the Run & Bun calc: generateMoveDist(damageResults, aiOptions) -> number[4],
  // one probability per move slot of the AI (the Pokemon in the p2 box). damageResults[0] is the player's
  // moves, damageResults[1] the AI's, exactly as the page's calculateAllMoves() produces them.
  //
  // aiOptions keys (checkbox ids on the page): smartTrainerAiOpt, firstTurnOutAiOpt, freeTurnAiOpt,
  // lastMonAiOpt, trickRoomAiOpt, foeLastStatusAiOpt, stickyWebAiOpt, tSpikesAiOpt (0-2), debugAiOpt.
  // The page's category dropdown only offers Physical/Special, so a Move built from it can report a status
  // move as Physical. The calc's own move data is authoritative for "is this a status move".
  function categoryOf(move) {
    try {
      if (typeof GENERATION !== 'undefined' && typeof calc !== 'undefined') {
        var d = GENERATION.moves.get(calc.toID(move.name));
        if (d && d.category === 'Status') return 'Status';
      }
    } catch (e) { /* fall through */ }
    return move.category;
  }
  function selfDebuffs(move) {
    if (has(SELF_DROP, move.name)) return true;
    try {
      if (typeof GENERATION !== 'undefined' && typeof calc !== 'undefined') {
        var d = GENERATION.moves.get(calc.toID(move.name));
        var boosts = d && d.self && d.self.boosts;
        if (boosts) return Object.keys(boosts).some(function (k) { return boosts[k] < 0; });
      }
    } catch (e) { /* fall through */ }
    return !!move.dropsStats;
  }
  function moveInfoOf(move) {
    var category = categoryOf(move), n = move.name;
    return {
      priority: move.priority || 0,
      status: category === 'Status',
      category: category,
      type: move.type,
      recoil: !!move.recoil || has(RECOIL, n),
      indirect: !!(move.hasCrashDamage || move.mindBlownRecoil || move.struggleRecoil) || has(INDIRECT, n),
      selfDebuff: selfDebuffs(move),
      locked: has(LOCKS_IN, n)
    };
  }
  function isRealMove(move) { return move.name && move.name !== '(No Move)'; }
  function monInfoOf(p, moveObjs) {
    var real = moveObjs.filter(isRealMove);
    return {
      ability: p.ability, item: p.item, types: p.types.slice(), status: p.status || '',
      boosts: p.boosts, stats: p.stats, level: p.level,
      moves: real.map(function (m) { return m.name; }),
      moveCats: real.map(categoryOf),
      curHP: p.curHP(), maxHP: p.maxHP()
    };
  }

  // The AI's own view of its damage: no crits, minimum hits, Protean STAB, charge penalty, Substitute.
  function aiDamage(attacker, defender, move, field, foeSub) {
    var data = GENERATION.moves.get(calc.toID(move.name)) || {};
    var mv = move.clone(), user = attacker, multi = data.multihit;
    mv.isCrit = false;
    if (multi) {
      var max = Array.isArray(multi) ? multi[1] : multi;
      // Fixed-count moves (Double Kick, Triple Axel, Triple Kick, Population Bomb...) count every hit. They used
      // to drop to 1 hit when the move had per-hit accuracy checks, which only scored Triple Axel's 20 BP first hit.
      var min = Array.isArray(multi) ? multi[0] : multi;
      if (attacker.item === 'Loaded Dice' && max > 3) min = Math.max(min, 4);
      mv.hits = attacker.ability === 'Skill Link' ? max : min;
    }
    if (attacker.ability === 'Protean' || attacker.ability === 'Libero') {
      user = attacker.clone();
      user.species = Object.assign({}, user.species, {types: [mv.type]});
      user.types = [mv.type];
    }
    var result = calc.calculate(GENERATION, user, defender, mv, field), d = rawEighthRoll(result);
    var n = move.name;
    // Weather only skips the charge if it's actually in effect for the AI's Pokemon
    var negated = [attacker.ability, defender.ability].some(function (a) { return a === 'Air Lock' || a === 'Cloud Nine'; });
    var w = negated || attacker.item === 'Utility Umbrella' ? '' : field.weather || '';
    var skips = attacker.item === 'Power Herb' || /^Solar /.test(n) && (/Sun/.test(w) || attacker.ability === 'Mega Sol') ||
      n === 'Electro Shot' && /Rain/.test(w);
    if (has(CHARGE, n) && !skips) d = d / 1.5;
    d = adjustForDefender(result, d); // after the penalty, so Sash / Sturdy judge the reduced hit
    var bypass = attacker.ability === 'Infiltrator' || !!(data.flags && data.flags.sound);
    if (foeSub && !bypass && d < Math.floor(defender.maxHP() / 4)) d = 0;
    return d;
  }

  // Spread moves that also hit the AI's partner (Earthquake, Surf...)
  var HITS_ALLY = set(['Earthquake', 'Magnitude', 'Bulldoze', 'Surf', 'Discharge', 'Lava Plume', 'Sludge Wave',
    'Explosion', 'Self-Destruct', 'Misty Explosion', 'Boomburst', 'Brutal Swing', 'Petal Blizzard', 'Parabolic Charge',
    'Searing Shot', 'Sparkling Aria']);
  // Ally KO redundancy: true if the move KOs the partner, or brings it into KO range of either foe
  function hurtsAlly(user, ally, foes, move, field) {
    var data = GENERATION.moves.get(calc.toID(move.name)) || {};
    if (categoryOf(move) === 'Status' || !(data.target === 'allAdjacent' || has(HITS_ALLY, move.name))) return false;
    if (ally.ability === 'Telepathy' && !has(IGNORE_ABILITY, user.ability)) return false;
    var onAlly = field.clone();
    onAlly.defenderSide = field.attackerSide.clone();
    var d = aiDamage(user, ally, move, onAlly, false), hp = ally.curHP();
    if (d <= 0) return false;
    if (d >= hp) return true;
    var back = field.clone();
    back.attackerSide = field.defenderSide.clone();
    back.defenderSide = field.attackerSide.clone();
    var worst = 0;
    foes.forEach(function (f) {
      f.moves.filter(isRealMove).forEach(function (m) {
        worst = Math.max(worst, eighthRoll(calc.calculate(GENERATION, f.mon, ally, m, back)));
      });
    });
    return worst < hp && worst >= hp - d;
  }

  function buildCtx(damageResults, opt) {
    var playerRes = damageResults[0], aiRes = damageResults[1];
    var p1 = playerRes[0].attacker, p2 = aiRes[0].attacker;
    var field = aiRes[0].field; // p2's view: attackerSide = the AI's side, defenderSide = the player's
    var ai = monInfoOf(p2, aiRes.map(function (r) { return r.move; }));
    var target = monInfoOf(p1, playerRes.map(function (r) { return r.move; }));
    target.lastMoveStatus = !!opt.foeLastStatusAiOpt;
    var trickRoom = !!opt.trickRoomAiOpt;
    var ctx = {
      ai: ai, target: target,
      aiFaster: trickRoom ? p2.stats.spe < p1.stats.spe : p2.stats.spe > p1.stats.spe,
      trickRoom: trickRoom,
      isSmart: !!opt.smartTrainerAiOpt,
      firstTurn: !!opt.firstTurnOutAiOpt,
      freeTurn: !!opt.freeTurnAiOpt,
      lastMon: !!opt.lastMonAiOpt,
      foeSub: !!opt.foeSubAiOpt, choiceLocked: !!opt.choiceLockedAiOpt, protectedLast: !!opt.protectLastAiOpt,
      foeFirstTurn: !!opt.foeFirstTurnAiOpt, foeEncored: !!opt.foeEncoredAiOpt, safeguard: !!opt.safeguardAiOpt,
      aiSub: !!opt.aiSubAiOpt, canZ: !!opt.zMoveAiOpt, suckerFails: +opt.suckerFailsAiOpt || 0, wideGuards: +opt.wideGuardAiOpt || 0,
      doubles: field.gameType !== 'Singles',
      field: {weather: field.weather, terrain: field.terrain},
      aiSide: field.attackerSide,
      manual: manualFor(opt.aiSetId),
      aiWebOrTSpikes: !!opt.aiWebAiOpt || +opt.aiTSpikesAiOpt > 0,
      foeSeeded: !!field.defenderSide.isSeeded,
      partnerVolcanion: !!opt.partnerVolcanionAiOpt, partnerSoak: !!opt.partnerSoakAiOpt,
      // Side only tracks Stealth Rock and Spikes; Toxic Spikes and Sticky Web come from the options.
      hazards: {
        sr: field.defenderSide.isSR, spikes: field.defenderSide.spikes,
        tspikes: +opt.tSpikesAiOpt || 0, web: !!opt.stickyWebAiOpt
      }
    };
    // Doubles slots saved on the page (trainer-target.js)
    var slots = ctx.doubles && typeof root.tpSlots === 'function' ? root.tpSlots() : null;
    if (slots) {
      ctx.foeFlowerVeil = slots.foes.some(function (f) { return f.mon.ability === 'Flower Veil'; });
      if (slots.ally) {
        // sheet manuals that depend on the partner
        if (/^Volcanion/.test(slots.ally.name)) ctx.partnerVolcanion = true;
        if (slots.allyMoves.filter(isRealMove).some(function (m) {
          return categoryOf(m) !== 'Status' && (m.type === 'Electric' || m.type === 'Grass' || m.name === 'Freeze-Dry');
        })) ctx.partnerSoak = true;
        var foes = slots.foes.length ? slots.foes :
          [{mon: p1, moves: playerRes.map(function (r) { return r.move; })}];
        ctx.allyHurt = aiRes.map(function (r) { return r.move; }).filter(isRealMove)
          .filter(function (m) { return hurtsAlly(p2, slots.ally, foes, m, field); })
          .map(function (m) { return m.name; });
      }
    }
    function find(results, name) {
      for (var i = 0; i < results.length; i++) if (results[i].move.name === name) return results[i];
      throw new Error('TrainerAI: no calc result for ' + name);
    }
    ctx.calc = function (attacker, defender, name) {
      var r = find(attacker === ai ? aiRes : playerRes, name);
      if (attacker !== ai || typeof calc === 'undefined' || categoryOf(r.move) === 'Status') return r;
      return {damage: aiDamage(p2, p1, r.move, field, ctx.foeSub)};
    };
    ctx.info = function (name) {
      for (var i = 0; i < aiRes.length; i++) if (aiRes[i].move.name === name) return moveInfoOf(aiRes[i].move);
      return {priority: 0, status: true, category: 'Status'};
    };
    ctx.slots = aiRes.map(function (r) { return isRealMove(r.move) ? r.move.name : null; });
    return ctx;
  }

  // Full analysis: per-slot distribution plus the clause/reason behind each option and debug lines.
  function analyze(damageResults, aiOptions) {
    var opt = aiOptions || {};
    var ctx = buildCtx(damageResults, opt);
    var out = chooseMove(ctx);
    var dist = ctx.slots.map(function () { return 0; });
    out.options.forEach(function (o) {
      var slots = [];
      ctx.slots.forEach(function (n, i) { if (n === o.move) slots.push(i); });
      slots.forEach(function (i) { dist[i] += o.prob / slots.length; });
    });
    var switching = sum(out.options.filter(function (o) { return o.move === SWITCHING; })
      .map(function (o) { return o.prob; }));
    return {dist: dist, switching: switching, options: out.options, debug: opt.debugAiOpt ? debug(ctx) : []};
  }
  function generateMoveDist(damageResults, aiOptions) { return analyze(damageResults, aiOptions).dist; }

  var api = {
    manualFor: manualFor,
    aiDamage: aiDamage, buildCtx: buildCtx, statusKind: statusKind,
    version: VERSION, debug: debug, analyze: analyze, generateMoveDist: generateMoveDist,
    chooseMove: chooseMove, legalMoves: legalMoves, isRedundant: isRedundant, eighthRoll: eighthRoll,
    isOHKO: isOHKO, is2HKO: is2HKO, survival: survival, atRiskOf2HKO: atRiskOf2HKO,
    hasDrawback: hasDrawback, clauses: clauses
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TrainerAI = api;
})(typeof window !== 'undefined' ? window : globalThis);