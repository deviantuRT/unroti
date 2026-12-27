(function () {
  "use strict";
  var S = window.INSTALLNINGAR, P = window.PRODUKTER, A = window.ADAPTER, ROT = document.body.dataset.rot || "";
  var $ = function (s, e) { return (e || document).querySelector(s); };
  var $$ = function (s, e) { return Array.prototype.slice.call((e || document).querySelectorAll(s)); };
  var esc = function (t) {
    return String(t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; });
  };
  var kr = function (n) { return n.toLocaleString("sv-SE") + " kr"; };
  var hitta = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };
  var namn = function (p) { return p.namn + (p.farg ? " (" + p.farg + ")" : ""); };
  var medAdapter = function (r) { return !!A && A.storlekar.indexOf(r.a) >= 0; };
  var radpris = function (r) { return hitta(r.id).varianter[r.v].pris + (medAdapter(r) ? A.pris : 0); };
  var adapterText = function (r) { return !A ? "" : medAdapter(r) ? "Med adapter " + r.a : "Utan adapter"; };
  var lank = function (p) { return ROT + "products/" + p.id + ".html"; };

  // ---------- Varukorg ----------
  var NYCKEL = "unroti-varukorg";
  function las() {
    var rader;
    try { rader = JSON.parse(localStorage.getItem(NYCKEL)); } catch (e) { rader = null; }
    if (!Array.isArray(rader)) return [];
    // Släng rader vars produkt eller storlek inte längre går att köpa.
    return rader.filter(function (r) {
      var p = hitta(r.id), v = p && p.varianter[r.v];
      return v && !v.slut && r.antal > 0;
    });
  }
  function spara(rader) {
    try { localStorage.setItem(NYCKEL, JSON.stringify(rader)); } catch (e) { /* privat läge */ }
    visaAntal(rader);
  }
  function laggTill(id, v, a, antal) {
    var rader = las(), rad = rader.filter(function (r) { return r.id === id && r.v === v && r.a === a; })[0];
    if (rad) rad.antal = Math.min(99, rad.antal + antal); else rader.push({ id: id, v: v, a: a, antal: antal });
    spara(rader);
  }
  function visaAntal(rader) {
    var n = rader.reduce(function (a, r) { return a + r.antal; }, 0);
    $$("[data-antal]").forEach(function (e) { e.textContent = n; e.hidden = !n; });
  }
  function rakna(rader) {
    var varor = rader.reduce(function (a, r) { return a + radpris(r) * r.antal; }, 0);
    var procent = S.rabatter.reduce(function (h, r) { return varor >= r.fran ? Math.max(h, r.procent) : h; }, 0);
    var rabatt = Math.round(varor * procent / 100), efter = varor - rabatt;
    var antal = rader.reduce(function (a, r) { return a + r.antal; }, 0);
    var fri = !!S.friFraktAntal && antal >= S.friFraktAntal;
    var frakt = fri ? 0 : S.frakt;
    return { varor: varor, procent: procent, rabatt: rabatt, efter: efter, frakt: frakt, total: frakt === null ? null : efter + frakt };
  }

  // ---------- Tänd och släck lampan i bilderna ----------
  var ROTEL = document.documentElement;
  function visaLjus() {
    var tand = ROTEL.dataset.tand === "ja";
    $$("[data-lampa]").forEach(function (k) { $("b", k).textContent = tand ? "Släck lampan" : "Tänd lampan"; });
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-lampa]")) return;
    ROTEL.dataset.tand = ROTEL.dataset.tand === "ja" ? "nej" : "ja";
    visaLjus();
  });
  function par(p) {
    return '<img src="' + ROT + p.dag + '" alt="' + esc(namn(p)) + '">' +
      (p.kvall ? '<img class="tand" src="' + ROT + p.kvall + '" alt="">' : "");
  }

  // ---------- Köpruta (startsidan och produktsidorna) ----------
  var sida = $("#produkt");
  if (sida) visaProdukt(hitta(sida.dataset.id) || P[0], sida.dataset.byt === "ja");
  function visaProdukt(p, bytHar) {
    var syskon = P.filter(function (x) { return x.namn === p.namn; });
    var gammal = $("#kop"), minns = gammal && { adapter: gammal.adapter && gammal.adapter.value, antal: gammal.antal.value };
    var valbar = p.varianter.findIndex(function (v) { return !v.slut; }), valt = Math.max(0, valbar);
    $("#galleri").innerHTML = '<div class="par-bild" id="stor">' + par(p) + "</div>" +
      (p.bilder.length ? '<div class="tummar"><button type="button" data-bild="" aria-label="Visa lampan" aria-current="true"><span class="par-bild">' + par(p) + "</span></button>" +
        p.bilder.map(function (b, i) {
          return '<button type="button" data-bild="' + b + '" aria-label="Visa bild ' + (i + 2) + '"><img src="' + ROT + b + '" alt=""></button>';
        }).join("") + "</div>" : "");
    $("#kopyta").innerHTML = '<p class="pris stor" id="pris"></p><form id="kop">' +
      (syskon.length > 1 ? '<p class="etikett">Färg: <strong>' + esc(p.farg) + '</strong></p><div class="farger">' + syskon.map(function (x) {
        return '<a href="' + lank(x) + '" data-farg="' + x.id + '" aria-label="' + esc(x.farg) + '" title="' + esc(x.farg) + '"' +
          (x === p ? ' aria-current="true"' : "") + '><span style="background:' + x.prov + '"></span></a>';
      }).join("") + "</div>" : "") +
      (p.varianter.length > 1 ? "<fieldset><legend>" + esc(p.valNamn) + '</legend><div class="val">' + p.varianter.map(function (v, i) {
        return '<label><input type="radio" name="v" value="' + i + '"' + (i === valt ? " checked" : "") +
          (v.slut ? " disabled" : "") + "><span>" + esc(v.namn) + (v.slut ? " – slut" : "") + "</span></label>";
      }).join("") + "</div></fieldset>" : "") +
      '<div class="rad">' + (A ? '<label class="falt">Adapter<select name="adapter" required><option value="">Välj storlek</option>' +
        A.storlekar.map(function (st) {
          return '<option value="' + esc(st) + '">' + esc(st) + " (+" + kr(A.pris) + ")</option>";
        }).join("") + '<option value="har">Jag har redan en adapter</option></select></label>' : "") +
      '<label class="falt antal">Antal<input name="antal" type="number" min="1" max="99" value="1" required></label></div>' +
      (A ? '<p class="hjalp">Adaptern håller fast skärmen på spotlighten. <a href="' + ROT + 'index.html#montering">Så mäter du</a></p>' : "") +
      '<button class="knapp" ' + (valbar < 0 ? "disabled>Slut i lager" : ">Lägg i beställningen") + '</button><p id="lagd" role="status"></p></form>';
    var visaPris = function () {
      $("#pris").innerHTML = kr(p.varianter[valt].pris) + (p.ordPris ? " <s>" + kr(p.ordPris) + "</s>" : "");
    };
    visaPris();
    var kop = $("#kop");
    if (minns) { if (minns.adapter && kop.adapter) kop.adapter.value = minns.adapter; kop.antal.value = minns.antal; }
    $$("[data-bild]").forEach(function (b) {
      b.onclick = function () {
        $("#stor").innerHTML = b.dataset.bild ? '<img src="' + ROT + b.dataset.bild + '" alt="' + esc(namn(p)) + '">' : par(p);
        $$("[data-bild]").forEach(function (x) { x.removeAttribute("aria-current"); });
        b.setAttribute("aria-current", "true");
      };
    });
    if (bytHar) $$("[data-farg]").forEach(function (l) {
      l.onclick = function (e) {
        e.preventDefault();
        visaProdukt(hitta(l.dataset.farg), true);
        $('[data-farg="' + l.dataset.farg + '"]').focus();
      };
    });
    kop.onchange = function (e) { if (e.target.name === "v") { valt = +e.target.value; visaPris(); } };
    kop.onsubmit = function (e) {
      e.preventDefault();
      var n = parseInt(kop.antal.value, 10) || 1;
      laggTill(p.id, valt, kop.adapter ? kop.adapter.value : "", n);
      $("#lagd").innerHTML = 'Tillagd. <a href="' + ROT + 'bestall.html">Gå till beställningen</a>';
    };
  }
  visaLjus();
  $$("[data-pris]").forEach(function (e) { var p = hitta(e.dataset.pris); if (p) e.textContent = kr(p.varianter[0].pris); });
  $$("[data-adapterpris]").forEach(function (e) { if (A) e.textContent = kr(A.pris); });

  // ---------- Beställning ----------
  var korg = $("#korg");
  if (korg) {
    var form = $("#bestallning");
    var ritaKorg = function () {
      var rader = las(), s = rakna(rader);
      $("#tom").hidden = rader.length > 0;
      $("#fylld").hidden = !rader.length;
      korg.innerHTML = rader.map(function (r, i) {
        var p = hitta(r.id), v = p.varianter[r.v];
        return '<li><img src="' + ROT + p.dag + '" alt=""><div><a href="' + lank(p) + '">' + esc(namn(p)) + "</a>" +
          (p.varianter.length > 1 ? "<small>" + esc(p.valNamn + ": " + v.namn) + "</small>" : "") +
          (A ? "<small>" + esc(adapterText(r)) + "</small>" : "") +
          '<span class="rad-val"><input type="number" min="1" max="99" value="' + r.antal + '" data-rad="' + i +
          '" aria-label="Antal ' + esc(namn(p)) + '"><button type="button" class="lank" data-bort="' + i +
          '">Ta bort</button></span></div><strong>' + kr(radpris(r) * r.antal) + "</strong></li>";
      }).join("");
      $("#summa").innerHTML = "<div><dt>Varor</dt><dd>" + kr(s.varor) + "</dd></div>" +
        (s.rabatt ? "<div><dt>Rabatt " + s.procent + " %</dt><dd>−" + kr(s.rabatt) + "</dd></div>" : "") + "<div><dt>Frakt</dt><dd>" +
        (s.frakt === null ? "Meddelas i vårt svar" : s.frakt ? kr(s.frakt) : "Fri frakt") + '</dd></div><div class="total"><dt>' +
        (s.total === null ? "Summa exkl. frakt" : "Att betala") + "</dt><dd>" + kr(s.total === null ? s.efter : s.total) + "</dd></div>";
      visaAntal(rader);
    };
    korg.onchange = function (e) {
      if (!e.target.dataset.rad) return;
      var rader = las();
      rader[+e.target.dataset.rad].antal = Math.max(1, Math.min(99, parseInt(e.target.value, 10) || 1));
      spara(rader); ritaKorg();
    };
    korg.onclick = function (e) {
      if (!e.target.dataset.bort) return;
      var rader = las(); rader.splice(+e.target.dataset.bort, 1); spara(rader); ritaKorg();
    };
    ritaKorg();

    form.onsubmit = function (e) {
      e.preventDefault();
      var rader = las();
      if (!rader.length) { ritaKorg(); return; }
      var s = rakna(rader), nr = ordernummer(), f = form.elements;
      var betalaNu = !!S.swishNummer && s.total !== null;
      var t = ["Beställning " + nr, ""].concat(rader.map(function (r) {
        var p = hitta(r.id), v = p.varianter[r.v];
        return r.antal + " st " + namn(p) + (p.varianter.length > 1 ? ", " + v.namn : "") + (A ? ", " + adapterText(r).toLowerCase() : "") + " – " + kr(radpris(r) * r.antal);
      }), ["", "Varor: " + kr(s.varor),
        s.rabatt ? "Rabatt " + s.procent + " %: -" + kr(s.rabatt) : null,
        "Frakt: " + (s.frakt === null ? "meddelas" : kr(s.frakt)),
        s.total === null ? "Summa exkl. frakt: " + kr(s.efter) : "Att betala: " + kr(s.total),
        betalaNu ? "Betalas med Swish till " + S.swishNummer + ", märkt " + nr : "Betalas efter bekräftelse",
        "", "Leverans till:", f.namn.value, f.adress.value, f.postnr.value + " " + f.ort.value,
        "E-post: " + f.epost.value, "Telefon: " + f.telefon.value],
        f.meddelande.value.trim() ? ["", "Meddelande:", f.meddelande.value.trim()] : [])
        .filter(function (x) { return x !== null; }).join("\n");
      var order = { nr: nr, text: t, total: s.total, betalaNu: betalaNu, epost: f.epost.value };
      if (!S.formularAdress) { klar(order, false); location.href = mailto(order); return; }
      var knapp = $("#skicka"); knapp.disabled = true; $("#fel").textContent = "";
      fetch(S.formularAdress, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ subject: "Beställning " + nr, email: order.epost, message: t })
      }).then(function (r) { if (!r.ok) throw 0; klar(order, true); }).catch(function () {
        $("#fel").innerHTML = 'Det gick inte att skicka. <a href="' + esc(mailto(order)) + '">Skicka med ditt mailprogram i stället</a>.';
      }).then(function () { knapp.disabled = false; });
    };
  }
  function ordernummer() {
    var d = new Date(), tva = function (n) { return ("0" + n).slice(-2); }, tecken = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
    for (var i = 0; i < 4; i++) s += tecken[Math.floor(Math.random() * tecken.length)];
    return "U" + String(d.getFullYear()).slice(-2) + tva(d.getMonth() + 1) + tva(d.getDate()) + s;
  }
  function mailto(o) {
    return "mailto:" + S.epost + "?subject=" + encodeURIComponent("Beställning " + o.nr) +
      "&body=" + encodeURIComponent(o.text.replace(/\n/g, "\r\n"));
  }
  function klar(o, skickad) {
    $("#steg1").hidden = true;
    var k = $("#klar"), siffror = S.swishNummer.replace(/\D/g, "");
    var swish = o.betalaNu && "https://app.swish.nu/1/p/sw/?sw=" + siffror + "&amt=" + o.total + "&cur=SEK&msg=" + o.nr + "&src=qr";
    k.innerHTML = "<h1>" + (skickad ? "Tack för din beställning" : "Skicka mailet för att slutföra") + "</h1>" +
      '<ol class="steg">' + (skickad ? "" :
        "<li><h2>Skicka mailet</h2><p>Ditt mailprogram öppnas med beställningen ifylld. Tryck på skicka där. Beställningen når oss först när mailet är skickat.</p>" +
        '<p class="knappar"><a class="knapp" href="' + esc(mailto(o)) + '">Öppna mailet igen</a>' +
        '<button type="button" class="knapp ljus" data-kopiera="' + esc(o.text) + '">Kopiera beställningen</button></p>' +
        "<p>Öppnades inget? Kopiera beställningen och maila den till <strong>" + esc(S.epost) + "</strong>.</p></li>") +
      (o.betalaNu ? '<li><h2>Betala med Swish</h2><div class="swish"><div class="qr" id="qr"></div><dl>' +
        rad("Nummer", S.swishNummer, siffror) + rad("Mottagare", S.swishMottagare) + rad("Belopp", kr(o.total), String(o.total)) +
        rad("Meddelande", o.nr, o.nr) + '</dl></div><p><a class="knapp" href="' + esc(swish) + '">Öppna Swish</a></p>' +
        "<p>På datorn: skanna koden med mobilen. Kontrollera nummer och belopp innan du godkänner.</p></li>"
        : "<li><h2>Vänta på vårt svar</h2><p>Vi bekräftar beställningen via mail med totalsumma och betalningsuppgifter. Betala inget innan dess.</p></li>") +
      "</ol><details><summary>Visa beställning " + o.nr + "</summary><pre>" + esc(o.text) + "</pre></details>" +
      '<p class="knappar"><button type="button" class="lank" id="tillbaka">Ändra beställningen</button><button type="button" class="lank" id="tom-korg">Jag är klar, töm varukorgen</button></p>';
    k.hidden = false;
    if (swish) { var q = qrcode(0, "M"); q.addData(swish); q.make(); $("#qr").innerHTML = q.createSvgTag({ scalable: true, margin: 2 }); }
    $("#tillbaka").onclick = function () { k.hidden = true; $("#steg1").hidden = false; };
    $("#tom-korg").onclick = function () { spara([]); location.href = ROT + "index.html"; };
    k.tabIndex = -1; k.focus(); scrollTo(0, 0);
  }
  function rad(etikett, visa, kopia) {
    return "<div><dt>" + etikett + "</dt><dd>" + esc(visa) + (kopia ? ' <button type="button" class="lank" data-kopiera="' + esc(kopia) + '">Kopiera</button>' : "") + "</dd></div>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-kopiera]");
    if (!b) return;
    var text = b.textContent, svar = function (s) { b.textContent = s; setTimeout(function () { b.textContent = text; }, 1800); };
    if (!navigator.clipboard) { svar("Markera och kopiera själv"); return; }
    navigator.clipboard.writeText(b.dataset.kopiera).then(function () { svar("Kopierat"); }, function () { svar("Gick inte att kopiera"); });
  });

  // ---------- Ångra köp ----------
  var angra = $("#angra");
  if (angra) angra.onsubmit = function (e) {
    e.preventDefault();
    var f = angra.elements, text = "Jag ångrar mitt köp.\n\nBeställning: " + f.nr.value + "\nNamn: " + f.namn.value +
      "\nE-post: " + f.epost.value + (f.varor.value.trim() ? "\nGäller: " + f.varor.value.trim() : "\nGäller: hela beställningen");
    location.href = "mailto:" + S.epost + "?subject=" + encodeURIComponent("Ångrat köp " + f.nr.value) + "&body=" + encodeURIComponent(text.replace(/\n/g, "\r\n"));
    $("#angra-svar").textContent = "Ditt mailprogram öppnas. Tryck på skicka där, eller maila själv till " + S.epost + ".";
  };

  var topp = $("#rabattrad");
  var erbjudanden = S.rabatter.map(function (r) { return r.procent + " % rabatt från " + kr(r.fran); });
  if (S.friFraktAntal) erbjudanden.unshift("Fri frakt från " + S.friFraktAntal + " lampor");
  topp.hidden = !erbjudanden.length;
  if (erbjudanden.length) topp.firstElementChild.textContent = erbjudanden.join(", ");
  $$("[data-epost]").forEach(function (a) { a.textContent = S.epost; a.href = "mailto:" + S.epost; });
  var meny = $("#menyknapp");
  if (meny) meny.onclick = function () {
    meny.setAttribute("aria-expanded", String($("#meny").classList.toggle("oppen")));
  };
  visaAntal(las());
})();
