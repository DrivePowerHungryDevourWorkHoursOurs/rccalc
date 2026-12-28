// keep-set.js - "Pokédex" button for each side (#p1, #p2). Opens the selected Pokemon on the RC dex.
// Load AFTER jQuery and shared_controls.js.


$(function () {
	var DEX_URL = "https://dex.pbblegacy.com/pokemon/";

	function speciesOf($info) {
		// The Forme dropdown changes the species without changing the set label
		var $forme = $info.find("select.forme").first();
		if ($forme.val() && $forme.closest("div").css("display") !== "none") return $forme.val();
		var full = $info.find("input.set-selector").first().val() || "";
		var i = full.indexOf(" (");
		return i < 0 ? full : full.substring(0, i);
	}

	// The dex uses Showdown ids: lowercase letters and digits only, with accents removed
	function dexId(species) {
		if (species === "Aegislash-Both") species = "Aegislash";
		return species.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "");
	}

	// The dex shows as a view over the calculator in the same tab, so the calculator keeps its state
	var $view, $frame, $link;
	function closeDex() { $view.hide(); $("body").css("overflow", ""); }
	function openDex(url) {
		if (!$view) {
			$view = $('<div class="dex-view"></div>').css({
				position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 10000,
				display: "flex", flexDirection: "column", background: "#1b1b1b"
			});
			var $bar = $('<div></div>').css({display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 10px"}).appendTo($view);
			$('<button type="button" class="dex-back">Back to calculator</button>')
				.css({color: "#000"}).on("click", closeDex).appendTo($bar);
			// Fallback in case the dex can't be shown inside this page
			$link = $('<a target="_blank" rel="noopener">Open dex in a new tab</a>').css({color: "#63aed1"}).appendTo($bar);
			$frame = $('<iframe title="Pok\u00e9dex"></iframe>').css({flex: 1, width: "100%", border: 0, background: "#fff"}).appendTo($view);
			$view.appendTo("body");
			$(document).on("keydown", function (e) { if (e.key === "Escape") closeDex(); });
		}
		if ($frame.attr("src") !== url) $frame.attr("src", url);
		$link.attr("href", url);
		$view.css("display", "flex");
		$("body").css("overflow", "hidden");
	}

	$(".poke-info").each(function () {
		var $info = $(this);
		var $sel = $info.find("input.set-selector").first();
		if (!$sel.length || $info.find(".dex-btn").length) return;

		var $btn = $('<button type="button" class="dex-btn" title="Open this Pok\u00e9mon in the Pok\u00e9dex">Pok\u00e9dex</button>');
		$btn.css({display: "block", margin: "2px 0"}).on("click", function () {
			var species = speciesOf($info);
			if (species) openDex(DEX_URL + dexId(species));
		});

		// Sits where the checkbox was: inside the imported-sets block once it shows, under the dropdown before that
		var $imp = $sel.next("span");
		function place() {
			var inside = $imp.length && $imp.css("display") !== "none" && $imp.children("button").not($btn).length;
			var wantParent = inside ? $imp[0] : $sel.parent()[0];
			if ($btn[0].parentNode === wantParent) return;
			if (inside) $imp.children("button").not($btn).first().before($btn);
			else if ($imp.length) $imp.before($btn);
			else $sel.after($btn);
		}
		place();
		setInterval(place, 400);
	});
});
