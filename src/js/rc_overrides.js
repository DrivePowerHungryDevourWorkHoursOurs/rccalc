// Roria Conquest overrides vs vanilla: base stats, types, ability slots 0 and 1.
// Stat keys use the calc's short names: hp, at, df, sa, sd, sp. A null ability means that slot was removed.
var RC_STAT_OVERRIDES = {"Bulbasaur":{"hp":50,"sa":70},"Ivysaur":{"hp":65,"sa":85},"Venusaur":{"hp":85,"sa":105},"Venusaur-Mega":{"hp":85,"sa":127},"Venusaur-Gmax":{"hp":85,"sa":105},"Charmander":{"at":73,"df":33,"sd":40},"Charmeleon":{"at":85,"df":48,"sd":55},"Charizard":{"hp":80,"at":100,"df":70,"sa":110,"sd":75},"Charizard-Mega-X":{"hp":80,"at":135,"df":120,"sa":115},"Charizard-Mega-Y":{"hp":80,"at":103},"Charizard-Gmax":{"hp":80,"at":100,"df":70,"sa":110,"sd":75},"Squirtle":{"hp":55,"at":47,"sd":59},"Wartortle":{"hp":70,"at":62,"sd":75},"Blastoise":{"hp":90,"at":82,"sd":100},"Blastoise-Mega":{"hp":90,"at":97},"Blastoise-Gmax":{"hp":90,"at":82,"sd":100},"Pidgey":{"hp":50,"at":55,"sa":60,"sp":66},"Pidgeotto":{"at":70,"sa":80,"sp":86},"Pidgeot":{"df":70,"sa":100,"sp":106},"Pidgeot-Mega":{"df":95,"sd":95},"Fearow":{"hp":80,"at":105,"df":75,"sa":51,"sp":105},"Arbok":{"hp":90,"at":100,"sa":45,"sd":100,"sp":95},"Sandslash":{"hp":90,"at":110,"sp":85},"Nidoqueen":{"sd":95,"sp":91},"Nidoking":{"df":90,"sd":85},"Ninetales":{"hp":84,"df":89,"sa":105,"sp":101},"Ninetales-Alola":{"hp":84,"df":89,"sa":105,"sp":110},"Wigglytuff":{"hp":120,"at":30,"df":90,"sa":95,"sd":100},"Zubat":{"at":60,"sa":55},"Golbat":{"at":95,"df":55,"sa":85,"sd":55},"Oddish":{"hp":55,"sa":85,"sp":40},"Gloom":{"hp":65,"df":80,"sa":90,"sd":80},"Vileplume":{"hp":80,"at":90,"df":95},"Parasect":{"hp":80,"df":100,"sa":45,"sd":100,"sp":70},"Golduck":{"sa":105,"sp":95},"Growlithe-Hisui":{"hp":55,"at":70,"sa":70,"sp":60},"Arcanine":{"sa":80,"sp":100},"Arcanine-Hisui":{"hp":90},"Poliwrath":{"hp":80,"at":110,"df":85,"sd":85,"sp":80},"Alakazam-Mega":{"sd":95},"Tentacruel":{"df":70,"sa":95},"Golem":{"sa":25,"sd":105},"Rapidash":{"at":115,"sa":60,"sd":70,"sp":120},"Farfetch’d":{"hp":70,"at":105,"df":75,"sa":40,"sd":75,"sp":85},"Dodrio":{"hp":75,"at":120,"df":90,"sa":45,"sd":50},"Dewgong":{"at":50,"df":95,"sa":85,"sd":105,"sp":90},"Grimer-Alola":{"sa":50,"sd":60},"Muk-Alola":{"df":80,"sa":75},"Hypno":{"at":43,"df":90,"sa":103,"sp":47},"Electrode":{"sa":110,"sd":60},"Electrode-Hisui":{"sa":110,"sd":60},"Exeggutor-Alola":{"hp":105,"at":95,"df":95,"sd":85,"sp":25},"Marowak":{"sa":30,"sd":100,"sp":80},"Hitmonlee":{"hp":75,"df":75,"sa":30,"sd":100,"sp":100},"Hitmonchan":{"hp":75,"df":100,"sa":30,"sd":100,"sp":90},"Rhydon":{"sa":15,"sd":70},"Goldeen":{"hp":54,"at":84,"df":65,"sa":34,"sd":53,"sp":74},"Seaking":{"hp":90,"at":100,"df":80,"sa":30,"sd":90,"sp":90},"Staryu":{"hp":40},"Starmie":{"hp":65,"at":65,"sa":105},"Starmie-Mega":{"hp":65,"at":95},"Jynx":{"hp":80,"at":25,"df":65,"sp":100},"Eevee":{"hp":65,"df":60,"sa":55},"Eevee-Gmax":{"hp":65,"df":60,"sa":55},"Vaporeon":{"at":60,"df":65,"sp":80},"Jolteon":{"hp":80,"at":60,"df":65},"Flareon":{"sa":65,"sp":95},"Kabuto":{"at":90,"sd":55},"Kabutops":{"hp":70,"sd":75,"sp":85},"Articuno":{"at":75,"df":95,"sa":125,"sd":100,"sp":95},"Articuno-Galar":{"df":90},"Chikorita":{"hp":65,"at":42,"df":55,"sa":66,"sd":70,"sp":20},"Bayleef":{"hp":80,"at":55,"df":70,"sa":80,"sd":85,"sp":35},"Meganium":{"hp":100,"at":75,"sa":100,"sd":105,"sp":55},"Meganium-Mega":{"hp":100,"at":107,"sp":55},"Cyndaquil":{"hp":34,"df":34,"sa":70,"sd":45,"sp":75},"Quilava":{"hp":53,"df":49,"sa":90,"sd":60,"sp":90},"Typhlosion":{"hp":73,"df":79,"sd":80,"sp":110},"Typhlosion-Hisui":{"hp":77,"at":69,"sa":120,"sp":106},"Totodile":{"sp":48},"Croconaw":{"hp":80,"sa":44,"sp":63},"Feraligatr":{"hp":100,"sa":64,"sp":83},"Feraligatr-Mega":{"hp":100,"sa":74,"sp":83},"Furret":{"at":105,"df":75,"sa":30,"sd":85,"sp":110},"Noctowl":{"at":20,"df":75,"sa":96,"sd":106,"sp":100},"Ledian":{"at":100,"df":75,"sa":30,"sd":100,"sp":100},"Ariados":{"at":105,"df":80,"sa":30,"sd":90,"sp":105},"Crobat":{"df":85,"sd":85},"Chinchou":{"hp":85,"at":48,"df":48,"sd":66},"Lanturn":{"hp":140,"at":70,"df":70,"sa":86,"sd":86},"Xatu":{"hp":75,"at":55,"sa":105,"sp":105},"Mareep":{"hp":65,"df":50,"sa":75,"sd":65},"Flaaffy":{"hp":80,"df":65,"sa":100,"sd":75},"Ampharos":{"df":90,"sa":120,"sd":100},"Ampharos-Mega":{"at":135,"df":95},"Bellossom":{"at":50,"sa":100,"sp":80},"Sudowoodo":{"hp":100,"at":120,"sd":75,"sp":60},"Politoed":{"at":55,"df":100},"Jumpluff":{"at":95,"df":95,"sa":30,"sd":100},"Sunflora":{"hp":85,"at":55,"df":75,"sp":76},"Quagsire":{"hp":105,"df":90,"sa":75,"sd":75},"Umbreon":{"at":60,"sa":80},"Dunsparce":{"at":80,"sa":75},"Steelix":{"at":105,"sa":35},"Steelix-Mega":{"at":135,"sa":35,"sd":105},"Granbull":{"df":85,"sa":25,"sd":85,"sp":95},"Shuckle":{"hp":40,"df":220,"sd":220},"Ursaring":{"sa":35,"sp":95},"Magcargo":{"hp":50,"sa":100,"sd":90},"Corsola":{"hp":85,"df":105,"sa":105,"sd":105},"Octillery":{"at":65,"sp":105},"Delibird":{"hp":80,"df":75,"sa":105,"sd":75,"sp":100},"Mantine":{"hp":100},"Skarmory":{"hp":85,"sa":20},"Skarmory-Mega":{"hp":85,"sa":20},"Kingdra":{"hp":80,"at":100,"sa":100},"Donphan":{"sa":50,"sd":70},"Tyrogue":{"hp":55,"at":70,"sp":70},"Hitmontop":{"hp":75,"sd":100,"sp":100},"Treecko":{"at":70,"sa":45},"Grovyle":{"at":90,"sa":65},"Sceptile":{"at":110,"sa":85},"Sceptile-Mega":{"at":135,"sa":125},"Mightyena":{"hp":85,"at":125,"sa":40,"sp":100},"Linoone":{"hp":85,"at":80,"sp":110},"Beautifly":{"hp":80,"at":50,"sa":115,"sp":110},"Dustox":{"at":40,"sa":100,"sp":110},"Ludicolo":{"hp":85,"df":85},"Nuzleaf":{"at":85,"df":55,"sa":80,"sd":50,"sp":75},"Shiftry":{"at":110,"sa":110,"sp":90},"Swellow":{"df":70,"sa":85,"sd":70},"Masquerain":{"hp":73,"df":80,"sa":115,"sd":85,"sp":95},"Slaking":{"hp":110,"at":120,"sa":50,"sd":85},"Shedinja":{"at":120,"df":1,"sa":100,"sd":1},"Exploud":{"at":51,"df":83,"sa":106,"sp":93},"Hariyama":{"hp":124,"df":85,"sd":85},"Sableye":{"sa":75},"Sableye-Mega":{"sa":95},"Aggron":{"hp":80,"at":120,"sd":75},"Aggron-Mega":{"hp":80,"sd":85},"Manectric":{"df":75,"sd":75},"Manectric-Mega":{"df":95,"sd":95},"Sharpedo":{"df":35,"sp":100},"Sharpedo-Mega":{"df":65,"sp":110},"Wailord":{"hp":140,"df":85,"sa":100,"sd":85,"sp":30},"Camerupt":{"hp":85,"df":80,"sd":90},"Camerupt-Mega":{"hp":85,"df":110,"sd":120},"Vibrava":{"sa":70,"sp":80},"Flygon":{"sa":100,"sp":110},"Cacturne":{"sa":105,"sp":90},"Seviper":{"hp":83,"at":120,"df":70,"sa":60,"sd":55,"sp":95},"Lunatone":{"sa":125,"sd":95,"sp":80},"Solrock":{"at":125,"df":95,"sp":80},"Whiscash":{"hp":140,"at":85,"sa":65,"sd":85},"Claydol":{"hp":85,"df":125,"sa":85,"sd":125,"sp":25},"Cradily":{"hp":95,"df":107,"sd":120},"Armaldo":{"df":110,"sa":30,"sp":75},"Castform-Sunny":{"hp":85,"at":85,"df":85,"sa":85,"sd":85,"sp":85},"Castform-Rainy":{"hp":85,"at":85,"df":85,"sa":85,"sd":85,"sp":85},"Castform-Snowy":{"hp":85,"at":85,"df":85,"sa":85,"sd":85,"sp":85},"Kecleon":{"hp":80,"at":95,"df":80,"sa":95},"Banette":{"hp":75,"df":75,"sd":70,"sp":75},"Banette-Mega":{"hp":75,"at":150,"df":85,"sd":90,"sp":100},"Tropius":{"hp":105,"df":88,"sa":100,"sd":94,"sp":65},"Absol":{"hp":75,"at":115,"sp":90},"Absol-Mega":{"hp":75,"df":70,"sd":70},"Glalie":{"hp":100,"sp":90},"Glalie-Mega":{"hp":100,"sp":110},"Relicanth":{"at":110,"sp":80},"Turtwig":{"sa":40,"sd":70},"Grotle":{"sa":50,"sd":80},"Torterra":{"sa":70,"sd":100},"Piplup":{"sa":66},"Prinplup":{"sa":86},"Empoleon":{"sa":116},"Bibarel":{"hp":86,"df":72,"sa":80,"sd":72},"Kricketune":{"at":120,"sp":107},"Luxray":{"df":80,"sa":70,"sd":80,"sp":95},"Roserade":{"hp":70},"Rampardos":{"hp":100,"df":72,"sa":75,"sp":28},"Vespiquen":{"hp":80,"at":100},"Pachirisu":{"hp":80,"at":20,"df":85,"sa":60,"sd":95},"Cherubi":{"hp":65,"df":55,"sa":82,"sd":63,"sp":45},"Cherrim":{"hp":80,"df":80,"sa":97,"sd":98},"Cherrim-Sunshine":{"hp":80,"sa":107,"sp":105},"Gastrodon":{"at":75,"df":75,"sa":95},"Ambipom":{"at":113,"df":74,"sd":75},"Drifloon":{"at":55,"df":38,"sa":65,"sd":48},"Drifblim":{"hp":130,"at":75,"df":76,"sa":95,"sd":84,"sp":82},"Honchkrow":{"df":97,"sa":55,"sd":87},"Purugly":{"hp":100,"at":85,"df":79,"sd":74,"sp":68},"Skuntank":{"hp":105,"at":80,"df":77,"sa":90,"sd":73,"sp":85},"Bronzong":{"hp":70,"sa":91},"Chatot":{"hp":79,"df":59,"sa":99,"sd":59,"sp":106},"Spiritomb":{"hp":65,"sa":97},"Lucario":{"at":115,"sa":110},"Hippowdon":{"sa":60,"sd":80},"Drapion":{"hp":80,"at":100,"sd":85},"Toxicroak":{"at":116,"sa":90,"sp":96},"Lumineon":{"hp":80,"at":63,"df":85,"sa":85,"sd":105,"sp":96},"Abomasnow":{"hp":95,"at":100,"df":90,"sa":100,"sd":90},"Abomasnow-Mega":{"hp":95,"at":130,"df":120,"sa":140,"sd":120},"Lickilicky":{"at":95},"Electivire":{"sa":85,"sp":105},"Magmortar":{"at":83,"df":75,"sd":83,"sp":100},"Togekiss":{"hp":90,"at":30,"df":100,"sp":90},"Yanmega":{"at":106,"sa":100,"sd":66},"Glaceon":{"hp":80},"Gliscor":{"at":100},"Mamoswine":{"sa":60,"sd":70},"Porygon-Z":{"at":70,"sd":85},"Gallade":{"hp":70,"df":80,"sd":100,"sp":88},"Gallade-Mega":{"hp":70,"df":98,"sa":70},"Probopass":{"df":150,"sa":85},"Dusknoir":{"hp":55,"at":110,"sa":55},"Froslass-Mega":{"at":90},"Cresselia":{"df":120,"sd":130},"Snivy":{"sa":50,"sp":53},"Servine":{"sa":65,"sp":85},"Serperior":{"sa":80,"sp":115},"Tepig":{"at":73,"df":40,"sa":35,"sp":60},"Pignite":{"df":50,"sa":45,"sp":82},"Emboar":{"df":60,"sa":65,"sp":112},"Oshawott":{"at":63,"df":60,"sa":48,"sp":60},"Dewott":{"at":83,"df":75,"sa":45,"sd":67,"sp":75},"Samurott":{"at":108,"df":100,"sa":70,"sd":77,"sp":85},"Watchog":{"at":105,"sp":97},"Simisage":{"at":105,"sa":105,"sp":114},"Simisear":{"at":105,"sa":105,"sp":114},"Simipour":{"at":105,"sa":105,"sp":114},"Musharna":{"df":90,"sd":100},"Zebstrika":{"at":110},"Swoobat":{"at":47,"df":65,"sa":97,"sd":70},"Audino":{"hp":105,"sa":73},"Audino-Mega":{"hp":105,"sa":93},"Seismitoad":{"sd":81},"Leavanny":{"hp":85,"at":105,"sp":105},"Scolipede":{"hp":85,"df":94},"Scolipede-Mega":{"hp":85,"df":154},"Whimsicott":{"sa":97},"Lilligant":{"hp":75,"at":45,"df":80,"sd":80},"Krookodile":{"at":120,"df":90,"sa":45,"sd":75,"sp":95},"Maractus":{"hp":100,"at":70,"df":72,"sd":92,"sp":45},"Scrafty":{"at":100,"sp":60},"Scrafty-Mega":{"at":140,"sp":70},"Sigilyph":{"hp":80,"at":50,"sp":107},"Cofagrigus":{"hp":70,"sa":105},"Carracosta":{"hp":75,"at":110,"sa":90,"sd":70},"Garbodor":{"hp":96,"at":84,"sa":101,"sp":55},"Garbodor-Gmax":{"hp":96,"at":84,"sa":101,"sp":55},"Cinccino":{"at":100,"df":70,"sa":50},"Gothitelle":{"at":45,"df":105,"sa":105},"Reuniclus":{"at":55,"df":85},"Swanna":{"at":90,"df":65,"sa":97,"sd":65,"sp":103},"Vanilluxe":{"hp":85,"at":80},"Sawsbuck":{"at":110},"Emolga":{"sa":87},"Amoonguss":{"hp":120,"df":75},"Galvantula":{"at":60,"sa":114,"sp":116},"Klinklang":{"hp":65,"sa":80},"Eelektross":{"sp":70},"Eelektross-Mega":{"sp":100},"Beheeyem":{"hp":90},"Chandelure-Mega":{"at":65,"sp":100},"Accelgor":{"sa":110},"Stunfisk":{"hp":111,"at":60,"df":87,"sa":85,"sd":100},"Stunfisk-Galar":{"hp":117,"at":94,"df":109,"sa":76,"sd":94},"Druddigon":{"hp":95,"at":130,"sa":40,"sp":55},"Golurk":{"hp":96},"Bouffalant":{"sa":24,"sp":71},"Braviary":{"sa":41,"sp":101},"Braviary-Hisui":{"sp":90},"Mandibuzz":{"at":70},"Heatmor":{"at":100,"df":70,"sd":80,"sp":80},"Deino":{"at":55,"sa":55},"Zweilous":{"at":65,"sa":85},"Hydreigon":{"at":103,"sp":100},"Chespin":{"sa":38,"sd":60},"Quilladin":{"sa":36,"sd":83},"Chesnaught":{"sa":54,"sd":100},"Chesnaught-Mega":{"sd":120},"Diggersby":{"at":60,"df":100,"sd":50},"Talonflame":{"at":90,"sa":60,"sd":71},"Vivillon":{"at":62,"df":75,"sa":100,"sd":75,"sp":90},"Furfrou":{"hp":95,"df":80,"sa":55},"Aegislash":{"df":150,"sd":150},"Aegislash-Blade":{"at":150,"sa":150},"Slurpuff":{"at":90,"df":95,"sa":75,"sd":95,"sp":80},"Malamar":{"hp":90,"at":95,"df":90,"sa":88,"sp":93},"Malamar-Mega":{"hp":90,"at":105,"df":90,"sa":118,"sp":108},"Barbaracle":{"sp":70},"Barbaracle-Mega":{"sp":90},"Dragalge":{"sa":100},"Dragalge-Mega":{"sa":135},"Tyrantrum":{"hp":90,"at":122,"sd":70,"sp":80},"Amaura":{"at":42,"df":60,"sa":78,"sd":70,"sp":54},"Aurorus":{"at":64,"df":85,"sa":112,"sd":100,"sp":66},"Sylveon":{"df":80},"Sliggoo-Hisui":{"hp":68,"df":53,"sp":60},"Klefki":{"hp":80,"df":100,"sd":90},"Noivern":{"sa":112},"Volcanion":{"at":100,"sp":80},"Rowlet":{"hp":70,"at":58,"sd":42,"sp":50},"Dartrix":{"hp":80,"at":78,"sd":52,"sp":70},"Decidueye":{"hp":80,"at":110,"sd":70,"sp":100},"Decidueye-Hisui":{"hp":90,"at":120,"sa":80,"sd":80,"sp":85},"Grubbin":{"hp":55,"at":67,"df":50,"sa":60,"sd":50},"Charjabug":{"hp":60,"at":85,"sa":65,"sd":80},"Vikavolt":{"at":95,"sp":80},"Oricorio":{"df":80,"sa":105,"sd":80,"sp":100},"Oricorio-Pom-Pom":{"df":80,"sa":105,"sd":80,"sp":100},"Oricorio-Pa'u":{"df":80,"sa":105,"sd":80,"sp":100},"Oricorio-Sensu":{"df":80,"sa":105,"sd":80,"sp":100},"Mudsdale":{"sa":50,"sd":90},"Silvally":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Bug":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Dark":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Dragon":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Electric":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Fairy":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Fighting":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Fire":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Flying":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Ghost":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Grass":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Ground":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Ice":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Poison":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Psychic":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Rock":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Steel":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Silvally-Water":{"hp":100,"at":100,"df":100,"sa":100,"sd":100,"sp":100},"Turtonator":{"hp":90,"at":48,"sd":105},"Guzzlord":{"hp":163,"at":117,"df":103,"sa":53,"sd":103,"sp":31},"Inteleon":{"hp":75,"df":75,"sa":120,"sd":75,"sp":125},"Inteleon-Gmax":{"hp":75,"df":75,"sa":120,"sd":75,"sp":125},"Perrserker":{"hp":90,"sd":90},"Falinks-Mega":{"sd":60},"Pincurchin":{"hp":62,"at":107,"df":110},"Wyrdeer":{"df":90,"sa":92},"Oinkologne":{"df":80,"sa":55},"Oinkologne-F":{"df":75,"sa":55},"Capsakid":{"hp":52},"Flittle":{"sd":40},"Tinkaton":{"at":85,"df":80,"sp":100},"Wugtrio":{"hp":50,"df":70},"Bombirdier":{"hp":85,"at":110,"sp":102},"Varoom":{"sd":65},"Revavroom":{"sd":87},"Veluza":{"sa":55,"sd":70,"sp":103},"Iron Jugulis":{"at":74,"sd":86},"Golurk-Mega":{"hp":96},"Meowstic-M-Mega":{"hp":74,"at":48,"df":76,"sa":143,"sd":101,"sp":124},"Tatsugiri-Curly-Mega":{"at":55,"sp":102},"Tatsugiri-Droopy-Mega":{"at":55,"sp":102},"Tatsugiri-Stretchy-Mega":{"at":55,"sp":102}};
var RC_TYPE_OVERRIDES = {"Arbok":["Poison","Dark"],"Golduck":["Water","Psychic"],"Meganium":["Grass","Fairy"],"Furret":["Normal","Ground"],"Noctowl":["Psychic","Flying"],"Ledian":["Bug","Fighting"],"Bellossom":["Grass","Fairy"],"Sunflora":["Grass","Fire"],"Slowking-Galar":["Psychic","Poison"],"Dunsparce":["Normal","Ground"],"Sneasel-Hisui":["Poison","Fighting"],"Magcargo":["Fire","Ground"],"Zigzagoon-Galar":["Normal","Dark"],"Linoone-Galar":["Normal","Dark"],"Masquerain":["Bug","Water"],"Aron":["Steel","Ground"],"Lairon":["Steel","Ground"],"Aggron":["Steel","Ground"],"Spoink":["Psychic","Normal"],"Grumpig":["Psychic","Normal"],"Milotic":["Water","Fairy"],"Tropius":["Grass","Dragon"],"Absol-Mega":["Dark","Fairy"],"Glalie-Mega":["Ice","Dark"],"Luxray":["Electric","Dark"],"Cherrim-Sunshine":["Grass","Fire"],"Mismagius":["Ghost","Fairy"],"Electivire":["Electric","Fighting"],"Dusknoir":["Ghost","Fighting"],"Samurott":["Water","Steel"],"Lilligant":["Grass","Fairy"],"Shelmet":["Bug","Water"],"Accelgor":["Bug","Water"],"Delphox":["Fire","Fairy"],"Sliggoo-Hisui":["Dragon","Steel"],"Goodra":["Dragon","Water"],"Goodra-Hisui":["Dragon","Steel"],"Grubbin":["Bug","Ground"],"Necrozma-Dusk-Mane":["Steel","Psychic"],"Necrozma-Dawn-Wings":["Ghost","Psychic"],"Obstagoon":["Normal","Dark"],"Pincurchin":["Electric","Water"],"Snom":["Bug","Ice"],"Frosmoth":["Bug","Ice"],"Morpeko":["Dark","Electric"],"Morpeko-Hangry":["Dark","Electric"],"Dracozolt":["Dragon","Electric"],"Calyrex-Shadow":["Ghost","Psychic"],"Ursaluna":["Normal","Ground"],"Ursaluna-Bloodmoon":["Normal","Ground"],"Sneasler":["Poison","Fighting"],"Oinkologne":["Normal","Ground"],"Oinkologne-F":["Normal","Ground"],"Wiglett":["Water","Ground"],"Wugtrio":["Water","Ground"],"Dudunsparce":["Normal","Ground"],"Dudunsparce-Three-Segment":["Normal","Ground"],"Walking Wake":["Dragon","Water"],"Shox":["Electric","Normal"]};
var RC_ABILITY_OVERRIDES = {"Bulbasaur":{"1":"Poison Touch"},"Ivysaur":{"1":"Poison Touch"},"Venusaur":{"1":"Poison Touch"},"Venusaur-Gmax":{"1":"Poison Touch"},"Charmander":{"1":"Flash Fire"},"Charmeleon":{"1":"Flash Fire"},"Charizard":{"1":"Flash Fire"},"Charizard-Gmax":{"1":"Flash Fire"},"Squirtle":{"1":"Rain Dish"},"Wartortle":{"1":"Rain Dish"},"Blastoise":{"1":"Rain Dish"},"Blastoise-Gmax":{"1":"Rain Dish"},"Pidgey":{"0":"Quick Feet"},"Pidgeotto":{"0":"Quick Feet"},"Pidgeot":{"0":"Quick Feet"},"Fearow":{"0":"Sniper"},"Clefable-Mega":{"0":"Unaware"},"Zubat":{"1":"Sniper"},"Golbat":{"1":"Sniper"},"Oddish":{"1":"Effect Spore"},"Gloom":{"1":"Effect Spore"},"Vileplume":{"1":"Effect Spore"},"Victreebel-Mega":{"0":"Corrosion"},"Rapidash":{"0":"Reckless"},"Farfetch’d":{"0":"Sharpness"},"Dodrio":{"0":"Rock Head"},"Grimer-Alola":{"1":"Corrosion"},"Muk-Alola":{"1":"Corrosion"},"Gengar":{"0":"Levitate"},"Gengar-Gmax":{"0":"Levitate"},"Hypno":{"1":"Inner Focus"},"Exeggutor-Alola":{"1":"Harvest"},"Hitmonlee":{"0":"Technician"},"Hitmonchan":{"0":"Technician"},"Rhyhorn":{"0":"Sap Sipper"},"Rhydon":{"0":"Sap Sipper"},"Staryu":{"0":"Regenerator"},"Starmie":{"0":"Regenerator"},"Starmie-Mega":{"0":"Pure Power"},"Jynx":{"0":"Slush Rush","1":"Snow Cloak"},"Chikorita":{"1":"Natural Cure"},"Bayleef":{"1":"Natural Cure"},"Meganium":{"1":"Natural Cure"},"Cyndaquil":{"1":"Flash Fire"},"Quilava":{"1":"Flash Fire"},"Typhlosion":{"1":"Flash Fire"},"Typhlosion-Hisui":{"1":"Clear Body"},"Totodile":{"1":"Strong Jaw"},"Croconaw":{"1":"Strong Jaw"},"Feraligatr":{"1":"Strong Jaw"},"Feraligatr-Mega":{"0":"Sheer Force"},"Sentret":{"0":"Adrenaline","1":"Soundproof"},"Furret":{"0":"Adrenaline","1":"Soundproof"},"Hoothoot":{"0":"Tinted Lens","1":"Tangled Feet"},"Noctowl":{"0":"Tinted Lens","1":"Tangled Feet"},"Ledyba":{"1":"Iron Fist"},"Ledian":{"1":"Iron Fist"},"Spinarak":{"1":"Sniper"},"Ariados":{"1":"Sniper"},"Crobat":{"1":"Sniper"},"Natu":{"1":"Tangled Feet"},"Xatu":{"1":"Tangled Feet"},"Mareep":{"1":"Fluffy"},"Flaaffy":{"1":"Fluffy"},"Ampharos":{"1":"Volt Absorb"},"Ampharos-Mega":{"0":"Fluffy"},"Sudowoodo":{"0":"Iron Fist"},"Hoppip":{"1":"Unburden"},"Skiploom":{"1":"Unburden"},"Jumpluff":{"1":"Unburden"},"Murkrow":{"0":"Intimidate"},"Dunsparce":{"1":"Sand Rush"},"Steelix-Mega":{"0":"Filter"},"Granbull":{"1":"Strong Jaw"},"Shuckle":{"1":"Oblivious"},"Heracross":{"0":"Skill Link"},"Teddiursa":{"1":"Defiant"},"Ursaring":{"1":"Defiant"},"Slugma":{"0":"Solid Rock"},"Magcargo":{"0":"Solid Rock"},"Swinub":{"1":"Thick Fat"},"Piloswine":{"1":"Thick Fat"},"Corsola":{"0":"Rough Skin"},"Delibird":{"1":"Adaptability"},"Skarmory":{"0":"Infiltrator"},"Skarmory-Mega":{"0":"Tough Claws"},"Houndour":{"0":"Flash Fire","1":"Solar Power"},"Houndoom":{"0":"Flash Fire","1":"Solar Power"},"Phanpy":{"0":"Sturdy","1":"Sand Veil"},"Donphan":{"1":"Sand Veil"},"Raikou":{"1":"Inner Focus"},"Entei":{"1":"Inner Focus"},"Suicune":{"1":"Inner Focus"},"Treecko":{"1":"Unburden"},"Grovyle":{"1":"Unburden"},"Sceptile":{"1":"Unburden"},"Sceptile-Mega":{"0":"Technician"},"Torchic":{"1":"Striker"},"Combusken":{"1":"Striker"},"Blaziken":{"1":"Striker"},"Mudkip":{"1":"Damp"},"Marshtomp":{"1":"Damp"},"Swampert":{"1":"Damp"},"Poochyena":{"0":"Intimidate","1":"Moxie"},"Mightyena":{"1":"Moxie"},"Zigzagoon":{"1":"Quick Feet"},"Linoone":{"1":"Quick Feet"},"Dustox":{"0":"Compound Eyes"},"Nuzleaf":{"1":"Wind Rider"},"Taillow":{"1":"Reckless"},"Swellow":{"1":"Reckless"},"Slakoth":{"1":"Run Away"},"Vigoroth":{"1":"Run Away"},"Slaking":{"1":"Run Away"},"Sableye":{"0":"Synchronize","1":"Insomnia"},"Lairon":{"0":"Heatproof"},"Aggron":{"0":"Heatproof"},"Wailmer":{"0":"Drizzle","1":"Berserk"},"Wailord":{"0":"Drizzle","1":"Berserk"},"Camerupt":{"0":"Flash Fire"},"Vibrava":{"0":"Tinted Lens","1":"Sand Force"},"Flygon":{"0":"Tinted Lens","1":"Sand Force"},"Cacnea":{"0":"Sand Rush"},"Cacturne":{"0":"Sand Rush"},"Zangoose":{"0":"Tough Claws"},"Seviper":{"0":"Strong Jaw"},"Barboach":{"1":"Sheer Force"},"Whiscash":{"1":"Sheer Force"},"Lileep":{"0":"Storm Drain"},"Cradily":{"0":"Storm Drain"},"Anorith":{"0":"Swift Swim"},"Armaldo":{"0":"Swift Swim"},"Banette":{"1":"Technician"},"Absol":{"0":"Intimidate"},"Absol-Mega":{"0":"Sharpness"},"Snorunt":{"1":"Strong Jaw"},"Glalie":{"1":"Strong Jaw"},"Turtwig":{"1":"Shell Armor"},"Grotle":{"1":"Shell Armor"},"Torterra":{"1":"Shell Armor"},"Chimchar":{"1":"Limber"},"Monferno":{"1":"Limber"},"Infernape":{"1":"Limber"},"Piplup":{"1":"Filter"},"Prinplup":{"1":"Filter"},"Empoleon":{"1":"Filter"},"Kricketune":{"0":"Sharpness"},"Shinx":{"0":"Reckless"},"Luxio":{"0":"Reckless"},"Luxray":{"0":"Reckless"},"Roserade":{"1":"Technician"},"Shieldon":{"1":"Battle Armor"},"Bastiodon":{"1":"Battle Armor"},"Pachirisu":{"0":"Static","1":"Cheek Pouch"},"Ambipom":{"1":"Skill Link"},"Drifloon":{"0":"Inflate"},"Drifblim":{"0":"Inflate"},"Buneary":{"0":"Limber","1":"Technician"},"Lopunny":{"0":"Limber","1":"Technician"},"Honchkrow":{"0":"Intimidate"},"Bronzong":{"1":"Drizzle"},"Gible":{"0":"Infiltrator","1":"Pressure"},"Gabite":{"0":"Infiltrator","1":"Pressure"},"Garchomp":{"0":"Infiltrator","1":"Pressure"},"Lucario":{"1":"Iron Fist"},"Croagunk":{"0":"Technician"},"Toxicroak":{"0":"Technician"},"Rhyperior":{"0":"Sap Sipper"},"Togekiss":{"0":"Vital Spirit"},"Leafeon":{"0":"Sharpness"},"Glaceon":{"0":"Snow Warning"},"Gliscor":{"0":"Infiltrator","1":"Sand Force"},"Mamoswine":{"1":"Thick Fat"},"Froslass":{"1":"Snow Warning"},"Rotom-Fan":{"0":"Infiltrator"},"Snivy":{"1":"Shed Skin"},"Servine":{"1":"Shed Skin"},"Serperior":{"1":"Shed Skin"},"Tepig":{"1":"Reckless"},"Pignite":{"1":"Reckless"},"Emboar":{"1":"Reckless"},"Emboar-Mega":{"0":"Reckless"},"Oshawott":{"1":"Shell Armor"},"Dewott":{"1":"Shell Armor"},"Samurott":{"1":"Shell Armor"},"Samurott-Hisui":{"1":"Shell Armor"},"Patrat":{"1":"Steadfast"},"Watchog":{"0":"Inner Focus","1":"Steadfast"},"Pansage":{"0":"Chlorophyll"},"Simisage":{"0":"Chlorophyll"},"Pansear":{"0":"Flash Fire"},"Simisear":{"0":"Flash Fire"},"Panpour":{"0":"Swift Swim"},"Simipour":{"0":"Swift Swim"},"Munna":{"0":"Wonder Skin"},"Musharna":{"0":"Wonder Skin"},"Pidove":{"0":"Competitive"},"Tranquill":{"0":"Competitive"},"Unfezant":{"0":"Competitive"},"Blitzle":{"0":"Sap Sipper","1":"Reckless"},"Zebstrika":{"0":"Sap Sipper","1":"Reckless"},"Gigalith":{"0":"Rough Skin"},"Excadrill-Mega":{"0":"Mold Breaker"},"Audino-Mega":{"0":"Regenerator"},"Seismitoad":{"1":"Poison Heal"},"Throh":{"1":"Thick Fat"},"Sawk":{"1":"Quick Feet"},"Leavanny":{"0":"Sharpness"},"Scolipede-Mega":{"0":"Merciless","1":null},"Lilligant":{"1":"Adaptability"},"Darmanitan-Zen":{"0":"Sheer Force"},"Scrafty-Mega":{"1":null},"Tirtouga":{"1":"Shell Armor"},"Carracosta":{"1":"Shell Armor"},"Archen":{"0":"Adrenaline"},"Archeops":{"0":"Adrenaline"},"Ducklett":{"1":"Hydration"},"Swanna":{"1":"Hydration"},"Vanillite":{"1":null},"Vanillish":{"1":null},"Escavalier":{"0":"Defiant"},"Joltik":{"1":"Static"},"Galvantula":{"1":"Static"},"Klink":{"0":"Motor Drive","1":"Sturdy"},"Klang":{"0":"Motor Drive","1":"Sturdy"},"Klinklang":{"0":"Motor Drive","1":"Sturdy"},"Chandelure-Mega":{"0":"Shadow Tag"},"Axew":{"0":"Steelworker"},"Fraxure":{"0":"Steelworker"},"Haxorus":{"0":"Steelworker"},"Beartic":{"0":"Intimidate"},"Accelgor":{"0":"Infiltrator","1":"Damp"},"Stunfisk":{"1":"Sand Force"},"Stunfisk-Galar":{"1":"Limber"},"Golett":{"1":"Sand Force"},"Golurk":{"1":"Sand Force"},"Braviary":{"0":"Intimidate"},"Braviary-Hisui":{"0":"Competitive"},"Vullaby":{"0":"Infiltrator"},"Mandibuzz":{"0":"Infiltrator"},"Heatmor":{"0":"White Smoke"},"Durant":{"0":"Defiant"},"Deino":{"0":"Mold Breaker"},"Zweilous":{"0":"Mold Breaker"},"Chespin":{"1":"Bulletproof"},"Quilladin":{"1":"Bulletproof"},"Chesnaught":{"1":"Bulletproof"},"Fennekin":{"1":"Frisk"},"Braixen":{"1":"Frisk"},"Delphox":{"1":"Frisk"},"Bunnelby":{"0":"Guts"},"Diggersby":{"0":"Guts"},"Fletchling":{"1":"Keen Eye"},"Fletchinder":{"1":"Flash Fire"},"Talonflame":{"1":"Flash Fire"},"Scatterbug":{"0":"Friend Guard"},"Spewpa":{"0":"Friend Guard","1":"Shed Skin"},"Vivillon":{"0":"Friend Guard"},"Pyroar-Mega":{"0":"Hubris","1":null},"Flabébé":{"0":"Natural Cure","1":"Magic Guard"},"Floette":{"0":"Natural Cure","1":"Magic Guard"},"Florges":{"0":"Natural Cure","1":"Magic Guard"},"Furfrou":{"1":"Battle Armor"},"Meowstic":{"0":"Prankster"},"Meowstic-F":{"0":"Competitive"},"Swirlix":{"0":"Well-Baked Body","1":"Cute Charm"},"Slurpuff":{"0":"Well-Baked Body","1":"Cute Charm"},"Malamar-Mega":{"1":null},"Barbaracle-Mega":{"0":"Striker","1":null},"Skrelp":{"0":"Corrosion","1":"Swift Swim"},"Dragalge":{"0":"Corrosion","1":"Swift Swim"},"Dragalge-Mega":{"0":"Regenerator","1":null},"Tyrunt":{"1":"Intimidate"},"Tyrantrum":{"1":"Intimidate"},"Amaura":{"1":"Snow Warning"},"Aurorus":{"1":"Snow Warning"},"Sylveon":{"1":"Natural Cure"},"Hawlucha-Mega":{"0":"Mold Breaker"},"Goomy":{"0":"Gooey"},"Sliggoo":{"0":"Gooey"},"Goodra":{"0":"Gooey"},"Zygarde-Mega":{"0":"Power Construct"},"Hoopa-Unbound":{"0":"Frisk"},"Rowlet":{"1":"Wind Rider"},"Dartrix":{"1":"Wind Rider"},"Decidueye":{"1":"Wind Rider"},"Decidueye-Hisui":{"1":"Big Pecks"},"Litten":{"1":"Guts"},"Torracat":{"1":"Guts"},"Incineroar":{"1":"Guts"},"Popplio":{"1":"Water Absorb"},"Brionne":{"1":"Water Absorb"},"Primarina":{"1":"Water Absorb"},"Grubbin":{"1":"Hustle"},"Charjabug":{"1":"Hustle"},"Vikavolt":{"1":"Lightning Rod"},"Mudbray":{"0":"Inner Focus"},"Mudsdale":{"0":"Inner Focus"},"Turtonator":{"1":"Flame Body"},"Grookey":{"1":"Defiant"},"Thwackey":{"1":"Defiant"},"Rillaboom":{"1":"Defiant"},"Rillaboom-Gmax":{"1":"Defiant"},"Scorbunny":{"1":"Run Away"},"Raboot":{"1":"Run Away"},"Cinderace":{"1":"Run Away"},"Cinderace-Gmax":{"1":"Run Away"},"Sobble":{"1":"Keen Eye"},"Drizzile":{"1":"Keen Eye"},"Inteleon":{"1":"Keen Eye"},"Inteleon-Gmax":{"1":"Keen Eye"},"Falinks-Mega":{"0":"Defiant"},"Calyrex-Ice":{"0":"As One"},"Calyrex-Shadow":{"0":"As One"},"Wyrdeer":{"1":"Scrappy"},"Sprigatito":{"1":"Magician"},"Floragato":{"1":"Magician"},"Meowscarada":{"1":"Magician"},"Fuecoco":{"1":"Flame Body"},"Crocalor":{"1":"Flame Body"},"Skeledirge":{"1":"Flame Body"},"Quaxly":{"1":"Dancer"},"Quaxwell":{"1":"Dancer"},"Quaquaval":{"1":"Dancer"},"Lechonk":{"0":"Lingering Aroma"},"Tinkatink":{"1":"Pickpocket"},"Tinkatuff":{"1":"Pickpocket"},"Tinkaton":{"1":"Pickpocket"},"Wiglett":{"0":"Technician","1":"Water Absorb"},"Wugtrio":{"0":"Technician","1":"Water Absorb"},"Varoom":{"1":"Speed Boost"},"Revavroom":{"1":"Speed Boost"},"Dudunsparce":{"1":"Sand Rush"},"Dudunsparce-Three-Segment":{"1":"Sand Rush"},"Raichu-Mega-X":{"0":"Electric Surge"},"Raichu-Mega-Y":{"0":"Lightning Rod"},"Absol-Mega-Z":{"0":"Tough Claws"},"Staraptor-Mega":{"0":"Reckless"},"Garchomp-Mega-Z":{"0":"Levitate"},"Lucario-Mega-Z":{"0":"Mega Launcher"},"Heatran-Mega":{"0":"Filter"},"Meowstic-M-Mega":{"0":"Psychic Surge"},"Golisopod-Mega":{"0":"Battle Armor"},"Scovillain-Mega":{"0":"Chlorophyll"},"Tatsugiri-Curly-Mega":{"0":"Mega Launcher"},"Tatsugiri-Droopy-Mega":{"0":"Mega Launcher"},"Tatsugiri-Stretchy-Mega":{"0":"Mega Launcher"}};

// ---------------------------------------------------------------------------
// Live sync with https://dex.pbblegacy.com/
// On page load the calc loads the dex's data files and applies them directly,
// so the calc follows dex updates automatically (Pokemon stats/types/abilities
// from pokedex.js, move data from movedex.js). If the dex can't be reached
// (offline, blocked, slow) the calc uses the RC_*_OVERRIDES tables above for
// Pokemon and its own built-in moves.js data for moves.
// scripts/sync_rc.js can refresh the Pokemon fallback tables from the dex.
// ---------------------------------------------------------------------------
var RC_BASE = 'https://dex.pbblegacy.com/data/';
var RC_ADD_NEW_MOVES = true; // also add moves that exist on the dex but not in the calc
var RC_LIVE = null;          // dex Pokedex (BattlePokedex) once loaded
var RC_MOVES_LIVE = null;    // dex Movedex (BattleMovedex) once loaded

(function loadLiveDex() {
	var hasJQ = !!(window.jQuery && window.jQuery.holdReady);
	var pending = 0, captures = [];
	var prev = Object.getOwnPropertyDescriptor(window, 'exports');

	// Only the dex scripts see an `exports` object; other scripts still see none.
	try {
		Object.defineProperty(window, 'exports', {
			configurable: true,
			get: function () {
				var cs = document.currentScript;
				for (var i = 0; i < captures.length; i++) if (captures[i].el === cs) return captures[i].obj;
				return undefined;
			}
		});
	} catch (e) {}

	function restoreExports() {
		try {
			if (prev) Object.defineProperty(window, 'exports', prev);
			else delete window.exports;
		} catch (e) {}
	}

	function load(file, onData) {
		var el = document.createElement('script');
		var cap = { el: el, obj: {} };
		var done = false;
		captures.push(cap);
		pending++;
		// Delay $(document).ready handlers until loaded (or 3s passes),
		// so shared_controls.js needs no changes.
		if (hasJQ) window.jQuery.holdReady(true);
		function finish(ok) {
			if (done) return;
			done = true;
			if (ok) { try { onData(cap.obj); } catch (e) {} }
			if (--pending === 0) restoreExports();
			if (hasJQ) window.jQuery.holdReady(false);
		}
		el.onload = function () { finish(true); };
		el.onerror = function () { finish(false); };
		// Query string is only a cache-buster (10 minute buckets).
		el.src = RC_BASE + file + '?v=' + Math.floor(Date.now() / 600000);
		document.head.appendChild(el);
		setTimeout(function () { finish(false); }, 3000); // never hang the calc
	}

	function nonEmpty(o) { return o && Object.keys(o).length ? o : null; }
	load('pokedex.js', function (ex) { RC_LIVE = nonEmpty(ex.BattlePokedex); });
	load('movedex.js', function (ex) {
		// Expected export is BattleMovedex; fall back to whatever the file exports.
		var data = ex.BattleMovedex || ex.BattleMoves;
		if (!data) { var ks = Object.keys(ex); if (ks.length === 1) data = ex[ks[0]]; }
		RC_MOVES_LIVE = nonEmpty(data);
	});
})();

// Meowstic's Mega is the same for both forms, so the calc has a single "Meowstic-Mega". Whatever the dex / the tables
// above say for "Meowstic-M-Mega" is applied to it (and to Meowstic-F-Mega if the calc has that too).
var RC_NAME_ALIASES = { 'Meowstic-M-Mega': ['Meowstic-Mega', 'Meowstic-F-Mega'], 'Meowstic-F-Mega': ['Meowstic-Mega'] };
function rcTargets(name) { return [name].concat(RC_NAME_ALIASES[name] || []); }

function applyRCLive(speciesTable) {
	var STAT = { hp: 'hp', atk: 'at', def: 'df', spa: 'sa', spd: 'sd', spe: 'sp' };
	Object.keys(RC_LIVE).forEach(function (id) {
		var e = RC_LIVE[id];
		rcTargets(e.name).forEach(function (target) {
			var sp = speciesTable[target], k;
			if (!sp) return; // RC-only forms the calc doesn't know are skipped
			if (e.baseStats && sp.bs) {
				for (k in STAT) {
					if (typeof e.baseStats[k] === 'number') sp.bs[STAT[k]] = e.baseStats[k];
				}
			}
			if (e.types) sp.types = e.types.slice();
			if (e.abilities) {
				sp.abilities = sp.abilities || {};
				if (e.abilities['0']) sp.abilities['0'] = e.abilities['0'];
				if (e.abilities['1']) sp.abilities['1'] = e.abilities['1'];
				else delete sp.abilities['1']; // slot removed in RC
				// Hidden ability intentionally left as the calc's vanilla data.
			}
		});
	});
}

// ---- Moves ----------------------------------------------------------------
// The calc keeps move data in two places: the raw table calc.MOVES[gen] (used
// by the UI, e.g. base power and the dropdown list) and prebuilt Move objects
// returned by calc.Generations.get(gen).moves.get(id) (used for damage). Both
// are updated here. Dex field names (Showdown style) -> calc field names.
var RC_MOVE_FLAGS = {
	makesContact: 'contact', isPunch: 'punch', isBite: 'bite', isBullet: 'bullet',
	isSound: 'sound', isPulse: 'pulse', isSlicing: 'slicing', isWind: 'wind'
};
var RC_EXTRA_MOVES = {}; // Move objects for dex-only moves, by id

function rcApplyDexMove(raw, d) {
	var k;
	// Dex uses basePower 0 for variable-power moves (Low Kick etc.); keep the calc's value then.
	if (typeof d.basePower === 'number' && !(d.basePower === 0 && raw.bp > 0 && d.category !== 'Status')) raw.bp = d.basePower;
	if (d.type) raw.type = d.type;
	if (d.category) raw.category = d.category;
	if (typeof d.priority === 'number' && d.priority !== 0) raw.priority = d.priority; // 0 left alone: calc handles e.g. Grassy Glide itself
	if (d.target) raw.target = d.target;
	if (d.multihit) raw.multihit = d.multihit;
	if (d.drain) raw.drain = d.drain.slice();
	if (d.recoil) raw.recoil = d.recoil.slice();
	// Secondary effects: the calc only stores a boolean (used by Sheer Force, Shield Dust, etc.).
	// Dex: `secondary` (object) or `secondaries` (array) when present, null/empty when removed.
	var hasSec = !!d.secondary || !!(d.secondaries && d.secondaries.length);
	if (hasSec) raw.secondaries = true;
	else if ('secondary' in d || 'secondaries' in d) delete raw.secondaries;
	if (d.flags) {
		for (k in RC_MOVE_FLAGS) {
			if (d.flags[RC_MOVE_FLAGS[k]]) raw[k] = true;
			else delete raw[k];
		}
	}
}

function rcSyncMoveInstance(inst, raw) {
	var k, keys = ['type', 'category', 'priority', 'target', 'multihit', 'drain', 'recoil'];
	inst.basePower = raw.bp;
	for (k = 0; k < keys.length; k++) {
		if (raw[keys[k]] !== undefined) inst[keys[k]] = raw[keys[k]];
	}
	if (raw.secondaries) inst.secondaries = true;
	else delete inst.secondaries;
	inst.flags = inst.flags || {};
	for (k in RC_MOVE_FLAGS) {
		if (raw[k]) inst.flags[RC_MOVE_FLAGS[k]] = 1;
		else delete inst.flags[RC_MOVE_FLAGS[k]];
	}
}

function applyRCMoves() {
	if (!RC_MOVES_LIVE) return;
	var rawTable = calc.MOVES[9];
	var gm = calc.Generations.get(9).moves;
	var proto = Object.getPrototypeOf(gm);
	var template = gm.get('tackle');

	// Let calc.Generations.get(9).moves.get() find dex-only moves too.
	if (!proto.__rcPatched) {
		var origGet = proto.get;
		proto.get = function (id) {
			var m = origGet.call(this, id);
			return m || (this.gen === 9 ? RC_EXTRA_MOVES[id] : undefined);
		};
		proto.__rcPatched = true;
	}

	Object.keys(RC_MOVES_LIVE).forEach(function (key) {
		var d = RC_MOVES_LIVE[key];
		if (!d || !d.name || !d.type || !d.category) return;
		if (d.isZ || d.isMax || /^Hidden Power /.test(d.name)) return;
		var raw = rawTable[d.name];
		if (raw) {
			rcApplyDexMove(raw, d);
			var inst = gm.get(calc.toID(d.name));
			if (inst) rcSyncMoveInstance(inst, raw);
		} else if (RC_ADD_NEW_MOVES && template) {
			raw = {};
			rcApplyDexMove(raw, d);
			rawTable[d.name] = raw;
			var id = calc.toID(d.name);
			var m = RC_EXTRA_MOVES[id] || Object.create(Object.getPrototypeOf(template));
			m.kind = 'Move'; m.id = id; m.name = d.name; m.flags = m.flags || {};
			rcSyncMoveInstance(m, raw);
			RC_EXTRA_MOVES[id] = m;
		}
	});
}

function applyRCOverrides(speciesTable) {
	try { applyRCMoves(); } catch (e) { if (window.console) console.error('RC moves sync failed', e); }
	if (RC_LIVE) { applyRCLive(speciesTable); return; }
	// Fallback: baked-in Pokemon snapshot
	var name, sp, k;
	function each(table, fn) {
		for (name in table) rcTargets(name).forEach(function (t) { if (speciesTable[t]) fn(speciesTable[t], table[name]); });
	}
	each(RC_STAT_OVERRIDES, function (sp, o) {
		if (!sp.bs) return;
		for (k in o) sp.bs[k] = o[k];
	});
	each(RC_TYPE_OVERRIDES, function (sp, o) { sp.types = o.slice(); });
	each(RC_ABILITY_OVERRIDES, function (sp, o) {
		sp.abilities = sp.abilities || {};
		for (k in o) {
			if (o[k]) sp.abilities[k] = o[k];
			else delete sp.abilities[k];
		}
	});
}
