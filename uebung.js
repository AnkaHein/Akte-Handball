"use strict";

/* Übungen für Englisch und Deutsch.
   Zwei Aufgabenarten:
   - "choice": eine Antwort antippen (Wort, Bild, Farbe oder Zahl)
   - "bauen":  Buchstaben oder Silben der Reihe nach antippen
   Fehler: 1. "Nochmal", 2. Tipp (richtige Antwort leuchtet), 3. Lösung wird gezeigt. */
(function () {
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const pick = (a, n) => shuffle(a).slice(0, n);

  // Strenges Hin-und-Her (ABAB…) vermeiden: die Reihenfolge soll unregelmäßig sein.
  function isAbab(t) {
    if (t.length < 4) return false;
    for (let i = 0; i < t.length; i++) {
      if (i + 1 < t.length && t[i] === t[i + 1]) return false;
      if (i + 2 < t.length && t[i] !== t[i + 2]) return false;
    }
    return true;
  }
  function mischeTypen(t) {
    let x, n = 0;
    do { x = shuffle(t); n++; } while (isAbab(x) && n < 100);
    return x;
  }

  const EN = "en-GB";
  const DE = "de-DE";

  /* ================= ENGLISCH ================= */
  const FARBEN = [
    { en: "red", css: "#E53935" }, { en: "blue", css: "#1E88E5" },
    { en: "yellow", css: "#FDD835" }, { en: "green", css: "#43A047" },
    { en: "orange", css: "#FB8C00" }, { en: "purple", css: "#8E24AA" },
    { en: "brown", css: "#6D4C41" }, { en: "black", css: "#212121" }
  ];
  const ZAHL_EN = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  const TIERE = [
    { en: "dog", e: "🐶" }, { en: "cat", e: "🐱" }, { en: "bird", e: "🐦" }, { en: "fish", e: "🐟" },
    { en: "horse", e: "🐴" }, { en: "cow", e: "🐮" }, { en: "pig", e: "🐷" }, { en: "rabbit", e: "🐰" }
  ];

  function farbenAufgaben() {
    const typen = mischeTypen(["hoer", "hoer", "hoer", "hoer", "wort", "wort", "wort", "wort"]);
    return shuffle(FARBEN).map((f, i) => {
      const andere = shuffle(FARBEN.filter(x => x !== f));
      if (typen[i] === "hoer") {
        return {
          art: "choice", frage: "Hör zu. Tippe auf die richtige Farbe.",
          anzeige: { k: "laut" }, laut: { text: f.en, lang: EN }, auto: true,
          opts: shuffle([f, ...andere.slice(0, 3)]).map(x => ({ k: "farbe", t: x.css, richtig: x === f })),
          log: "Farbe hören: " + f.en
        };
      }
      return {
        art: "choice", frage: "Welche Farbe ist das?",
        anzeige: { k: "farbe", t: f.css },
        opts: shuffle([f, ...andere.slice(0, 2)]).map(x => ({ k: "wort", t: x.en, richtig: x === f })),
        best: { text: f.en, lang: EN }, log: "Farbe sehen: " + f.en
      };
    });
  }

  function zahlOptionen(n, min, max, anzahl) {
    const kand = [];
    for (let d = min; d <= max; d++) if (Math.abs(d - n) >= 2 && d % 10 !== n % 10) kand.push(d);
    return shuffle([n, ...pick(kand, anzahl - 1)]);
  }

  function zahlenAufgaben() {
    const klein = [5, ...pick([1, 2, 3, 4, 6, 7, 8, 9, 10], 3)];
    const gross = pick([11, 12, 13, 14, 15, 16, 17, 18, 19, 20], 4);
    const typK = shuffle(["hoer", "ziffer", "zaehle", "hoer"]);
    const typG = mischeTypen(["hoer", "hoer", "ziffer", "ziffer"]);
    const liste = klein.map((n, i) => ({ n, typ: typK[i], max: 10, min: 1 }))
      .concat(gross.map((n, i) => ({ n, typ: typG[i], max: 20, min: 11 })));
    return liste.map(({ n, typ, min, max }) => {
      const w = ZAHL_EN[n];
      if (typ === "hoer") {
        return {
          art: "choice", frage: "Hör zu. Tippe auf die richtige Zahl.",
          anzeige: { k: "laut" }, laut: { text: w, lang: EN }, auto: true,
          opts: zahlOptionen(n, min, max, 3).map(x => ({ k: "zahl", t: String(x), richtig: x === n })),
          log: "Zahl hören: " + w + " (" + n + ")"
        };
      }
      if (typ === "ziffer") {
        const andere = zahlOptionen(n, min, max, 3);
        return {
          art: "choice", frage: "Welches Wort passt zur Zahl?",
          anzeige: { k: "zahl", t: String(n) },
          opts: shuffle(andere).map(x => ({ k: "wort", t: ZAHL_EN[x], richtig: x === n })),
          best: { text: w, lang: EN }, log: "Zahl sehen: " + n + " (" + w + ")"
        };
      }
      return {
        art: "choice", frage: "Wie viele Bälle siehst du?",
        anzeige: { k: "baelle", t: n },
        opts: zahlOptionen(n, 1, 10, 3).map(x => ({ k: "zahl", t: String(x), richtig: x === n })),
        best: { text: w, lang: EN }, log: "Bälle zählen: " + n + " (" + w + ")"
      };
    });
  }

  function tiereAufgaben() {
    const typen = mischeTypen(["bild", "bild", "bild", "bild", "hoer", "hoer", "hoer", "hoer"]);
    return shuffle(TIERE).map((t, i) => {
      const andere = shuffle(TIERE.filter(x => x !== t));
      if (typen[i] === "hoer") {
        return {
          art: "choice", frage: "Hör zu. Tippe auf das richtige Tier.",
          anzeige: { k: "laut" }, laut: { text: t.en, lang: EN }, auto: true,
          opts: shuffle([t, ...andere.slice(0, 3)]).map(x => ({ k: "emoji", t: x.e, richtig: x === t })),
          log: "Tier hören: " + t.en
        };
      }
      return {
        art: "choice", frage: "Welches Tier ist das?",
        anzeige: { k: "emoji", t: t.e },
        opts: shuffle([t, ...andere.slice(0, 2)]).map(x => ({ k: "wort", t: x.en, richtig: x === t })),
        best: { text: t.en, lang: EN }, log: "Tier sehen: " + t.en
      };
    });
  }

  /* ================= DEUTSCH ================= */
  const WOERTER = [
    { w: "Ball", e: "⚽" }, { w: "Tor", e: "🥅" }, { w: "Schuh", e: "👟" }, { w: "Trikot", e: "👕" },
    { w: "Pokal", e: "🏆" }, { w: "Medaille", e: "🏅" }, { w: "Uhr", e: "⏰" }, { w: "Tasche", e: "👜" },
    { w: "Brille", e: "👓" }, { w: "Hand", e: "✋" }, { w: "Spieler", e: "🤾" }
  ];

  function woerterAufgaben() {
    const typen = mischeTypen(["wort", "wort", "wort", "bild", "bild", "bild"]);
    return pick(WOERTER, 6).map((f, i) => {
      const andere = shuffle(WOERTER.filter(x => x !== f && x.w[0] !== f.w[0]));
      if (typen[i] === "bild") {
        return {
          art: "choice", frage: "Welches Bild passt zum Wort?",
          anzeige: { k: "wort", t: f.w }, laut: { text: f.w, lang: DE }, auto: true,
          opts: shuffle([f, ...andere.slice(0, 3)]).map(x => ({ k: "emoji", t: x.e, richtig: x === f })),
          log: "Wort zu Bild: " + f.w
        };
      }
      return {
        art: "choice", frage: "Welches Wort passt zum Bild?",
        anzeige: { k: "emoji", t: f.e },
        opts: shuffle([f, ...andere.slice(0, 2)]).map(x => ({ k: "wort", t: x.w, richtig: x === f })),
        best: { text: f.w, lang: DE }, log: "Bild zu Wort: " + f.w
      };
    });
  }

  const SILBEN = [
    { w: "Ball", s: ["Ball"], e: "⚽" }, { w: "Tor", s: ["Tor"], e: "🥅" },
    { w: "Schuh", s: ["Schuh"], e: "👟" }, { w: "Hand", s: ["Hand"], e: "✋" },
    { w: "Trikot", s: ["Tri", "kot"], e: "👕" }, { w: "Pokal", s: ["Po", "kal"], e: "🏆" },
    { w: "Spieler", s: ["Spie", "ler"], e: "🤾" }, { w: "Tasche", s: ["Ta", "sche"], e: "👜" },
    { w: "Brille", s: ["Bril", "le"], e: "👓" }, { w: "Torwart", s: ["Tor", "wart"], e: "🧤" },
    { w: "Mannschaft", s: ["Mann", "schaft"], e: "👥" },
    { w: "Medaille", s: ["Me", "dail", "le"], e: "🏅" },
    { w: "Turnschuhe", s: ["Turn", "schu", "he"], e: "👟" },
    { w: "Schiedsrichter", s: ["Schieds", "rich", "ter"], e: "🧑‍⚖️" }
  ];

  function silbenAufgaben() {
    const ein = SILBEN.filter(x => x.s.length === 1);
    const zwei = SILBEN.filter(x => x.s.length === 2);
    const drei = SILBEN.filter(x => x.s.length === 3);
    // Zählen: je ein Wort mit 1, 2 und 3 Silben
    const zaehlen = [pick(ein, 1)[0], pick(zwei, 1)[0], pick(drei, 1)[0]];
    // Bauen: zwei- und dreisilbige Wörter, die nicht schon beim Zählen vorkommen
    const rest = shuffle(SILBEN.filter(x => x.s.length >= 2 && !zaehlen.includes(x)));
    const bauen = rest.slice(0, 3);
    const typen = mischeTypen(["zaehle", "zaehle", "zaehle", "bauen", "bauen", "bauen"]);
    let zi = 0, bi = 0;
    const zReihe = shuffle(zaehlen);
    return typen.map(t => {
      if (t === "zaehle") {
        const x = zReihe[zi++];
        return {
          art: "choice", frage: "Wie viele Silben hat das Wort?",
          anzeige: { k: "emojiwort", e: x.e, t: x.w }, laut: { text: x.w, lang: DE }, auto: true,
          opts: [1, 2, 3].map(n => ({ k: "zahl", t: String(n), richtig: n === x.s.length })),
          log: "Silben zählen: " + x.w + " (" + x.s.length + ")"
        };
      }
      const x = bauen[bi++];
      return {
        art: "bauen", frage: "Setze das Wort aus den Silben zusammen.",
        anzeige: { k: "emoji", t: x.e }, laut: { text: x.w, lang: DE }, auto: true,
        ziel: x.s, tokens: mischeToken(x.s), best: { text: x.w, lang: DE },
        log: "Silben legen: " + x.w
      };
    });
  }

  function mischeToken(ziel) {
    let t, n = 0;
    do { t = shuffle(ziel); n++; } while (ziel.length > 1 && t.join("|") === ziel.join("|") && n < 50);
    return t;
  }

  const LEGEN = {
    leicht: [{ w: "Tor", e: "🥅" }, { w: "Uhr", e: "⏰" }, { w: "Ball", e: "⚽" }, { w: "Hand", e: "✋" }],
    mittel: [{ w: "Pokal", e: "🏆" }, { w: "Brille", e: "👓" }, { w: "Tasche", e: "👜" }, { w: "Schuh", e: "👟" }],
    schwer: [{ w: "Trikot", e: "👕" }, { w: "Spieler", e: "🤾" }, { w: "Medaille", e: "🏅" }, { w: "Torwart", e: "🧤" }]
  };

  function legenAufgaben() {
    const w = [...pick(LEGEN.leicht, 2), ...pick(LEGEN.mittel, 2), ...pick(LEGEN.schwer, 2)];
    return w.map(x => {
      const ziel = x.w.split("");
      return {
        art: "bauen", frage: "Lege das Wort mit den Buchstaben.",
        anzeige: { k: "emoji", t: x.e }, laut: { text: x.w, lang: DE }, auto: true,
        ziel, tokens: mischeToken(ziel), best: { text: x.w, lang: DE },
        log: "Wort legen: " + x.w
      };
    });
  }

  const TEXTE = [
    {
      text: "Ben spielt Handball. Heute ist Training. Ben hat seinen Ball dabei.",
      fragen: [
        { q: "Was spielt Ben?", r: "Handball", f: ["Klavier", "Schach"] },
        { q: "Was hat Ben dabei?", r: "Seinen Ball", f: ["Einen Hund", "Ein Auto"] }
      ]
    },
    {
      text: "Der Trainer pfeift. Die Mannschaft läuft in die Halle. Alle haben Spaß.",
      fragen: [
        { q: "Wer pfeift?", r: "Der Trainer", f: ["Der Mond", "Die Banane"] },
        { q: "Wohin läuft die Mannschaft?", r: "In die Halle", f: ["Ins Meer", "Auf den Berg"] }
      ]
    },
    {
      text: "Ben wirft den Ball ins Tor. Tor! Alle jubeln. Ben ist stolz.",
      fragen: [
        { q: "Wohin wirft Ben den Ball?", r: "Ins Tor", f: ["Ins Bett", "In den Schrank"] },
        { q: "Wer jubelt?", r: "Alle", f: ["Der Tisch", "Das Auto"] }
      ]
    }
  ];

  function lesenAufgaben() {
    const out = [];
    TEXTE.forEach((t, ti) => {
      t.fragen.forEach(f => {
        out.push({
          art: "choice", kontext: t.text, frage: f.q, textLesen: true,
          opts: shuffle([f.r, ...f.f]).map(x => ({ k: "wort", t: x, richtig: x === f.r })),
          log: "Text " + (ti + 1) + ": " + f.q + " → " + f.r
        });
      });
    });
    return out;
  }

  /* ================= Ablauf ================= */
  let st = null;
  const root = () => document.getElementById("aufgabe-root");
  const el = id => document.getElementById(id);

  function start(def) {
    st = { def, aufgaben: def.erzeuge(), idx: 0 };
    baueGeruest();
    laden();
    App.zeige("view-aufgabe");
  }

  function baueGeruest() {
    root().innerHTML =
      '<header class="akte-head">' +
        '<button class="btn-back" id="u-zurueck" aria-label="Zurück">←</button>' +
        '<div class="akte-title">' +
          '<span class="akte-label">' + st.def.fachName + ' · ' + st.def.titel + '</span>' +
          '<h2>' + st.def.kopf + '</h2>' +
        '</div>' +
        '<button class="btn-speak" id="u-sprich" aria-label="Vorlesen">🔊</button>' +
      '</header>' +
      '<div class="punkte" id="u-punkte"></div>' +
      '<div class="uebung">' +
        '<div id="u-body"></div>' +
        '<div class="meldung" id="u-meldung"></div>' +
        '<button class="btn btn-weiter" id="u-weiter" hidden>Weiter →</button>' +
      '</div>';
    el("u-zurueck").addEventListener("click", () => App.zeigeFach(st.def.fach));
    el("u-sprich").addEventListener("click", () => {
      const t = st.aufgaben[st.idx];
      App.sprich((t.kontext ? t.kontext + " " : "") + t.frage, DE);
    });
    el("u-weiter").addEventListener("click", weiter);
  }

  function anzeigeHtml(t) {
    const a = t.anzeige;
    if (!a) return "";
    switch (a.k) {
      case "laut": return '<button class="laut" id="u-laut" aria-label="Anhören">🔊</button>';
      case "farbe": return '<div class="farbkreis" style="background:' + a.t + '"></div>';
      case "emoji": return '<div class="gross-emoji">' + a.t + '</div>' + (t.laut ? '<button class="laut klein" id="u-laut" aria-label="Anhören">🔊</button>' : "");
      case "emojiwort": return '<div class="gross-emoji">' + a.e + '</div><div class="gross-wort">' + a.t + '</div><button class="laut klein" id="u-laut" aria-label="Anhören">🔊</button>';
      case "zahl": return '<div class="gross-zahl">' + a.t + '</div>';
      case "baelle": return '<div class="baelle">' + "⚽".repeat(a.t) + '</div>';
      case "wort": return '<div class="gross-wort">' + a.t + '</div><button class="laut klein" id="u-laut" aria-label="Anhören">🔊</button>';
    }
    return "";
  }

  function optHtml(o, i) {
    let inner;
    if (o.k === "farbe") inner = '<span class="opt-kreis" style="background:' + o.t + '"></span>';
    else inner = o.t;
    return '<button class="opt opt-' + o.k + '" data-i="' + i + '">' + inner + '</button>';
  }

  function laden() {
    const t = st.aufgaben[st.idx];
    st.fehler = 0; st.gesperrt = false; st.gesperrtOpts = new Set();
    st.pos = 0; st.benutzt = new Set();

    let pk = "";
    for (let i = 0; i < st.aufgaben.length; i++) {
      pk += '<span class="punkt' + (i < st.idx ? " ok" : i === st.idx ? " jetzt" : "") + '"></span>';
    }
    el("u-punkte").innerHTML = pk;

    let h = "";
    if (t.kontext) h += '<div class="kontext">' + t.kontext + '</div>';
    h += '<div class="frage">' + t.frage + '</div>';
    h += anzeigeHtml(t);
    if (t.art === "choice") {
      h += '<div class="optionen n' + t.opts.length + '">' + t.opts.map(optHtml).join("") + '</div>';
    } else {
      h += '<div class="slots">' + t.ziel.map((_, i) => '<span class="slot" data-s="' + i + '"></span>').join("") + '</div>';
      h += '<div class="tokens">' + t.tokens.map((x, i) => '<button class="token' + (x.length > 1 ? " lang" : "") + '" data-i="' + i + '">' + x + '</button>').join("") + '</div>';
    }
    el("u-body").innerHTML = h;
    el("u-meldung").textContent = ""; el("u-meldung").className = "meldung";
    el("u-weiter").hidden = true;

    const laut = el("u-laut");
    if (laut && t.laut) laut.addEventListener("click", () => App.sprich(t.laut.text, t.laut.lang));
    if (t.art === "choice") {
      el("u-body").querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => waehle(Number(b.dataset.i))));
    } else {
      el("u-body").querySelectorAll(".token").forEach(b => b.addEventListener("click", () => tippeToken(Number(b.dataset.i))));
    }
    if (t.auto && t.laut) App.sprich(t.laut.text, t.laut.lang);
  }

  function meldung(text, art, sprechen) {
    const m = el("u-meldung");
    m.textContent = text;
    m.className = "meldung" + (art ? " " + art : "");
    if (sprechen) App.sprich(sprechen === true ? text : sprechen, DE);
  }

  function wackel(node) {
    node.classList.remove("wackeln");
    void node.offsetWidth;
    node.classList.add("wackeln");
  }

  function protokoll(t, geloest) {
    App.logAufgabe({ id: st.def.id, aufgabe: t.log, ergebnis: "", fehler: geloest ? st.fehler : 3, geloest });
  }

  function fertigeAufgabe(t, geloest) {
    protokoll(t, geloest);
    st.gesperrt = true;
    el("u-weiter").hidden = false;
    if (geloest) {
      meldung("Richtig! 🎉", "gut");
      if (t.best) App.sprich(t.best.text, t.best.lang); else App.sprich("Richtig!", DE);
    } else {
      meldung("So ist es richtig. Weiter geht's!", "info", true);
    }
  }

  /* ----- Auswahl ----- */
  function waehle(i) {
    const t = st.aufgaben[st.idx];
    if (st.gesperrt || st.gesperrtOpts.has(i)) return;
    const btns = el("u-body").querySelectorAll(".opt");
    const b = btns[i];
    if (t.opts[i].richtig) {
      b.classList.add("richtig");
      fertigeAufgabe(t, true);
      return;
    }
    st.fehler++;
    st.gesperrtOpts.add(i);
    b.classList.add("falsch");
    b.disabled = true;
    wackel(b);
    if (st.fehler >= 3) {
      btns.forEach((x, k) => { if (t.opts[k].richtig) x.classList.add("richtig"); });
      fertigeAufgabe(t, false);
    } else if (st.fehler === 2) {
      btns.forEach((x, k) => { if (t.opts[k].richtig) x.classList.add("tipp"); });
      meldung("Tipp: Probier es hier!", "tipp", "Tipp: Probier es hier!");
    } else {
      meldung("Nochmal! Du schaffst das. 💪", "nochmal", "Nochmal! Du schaffst das.");
    }
  }

  /* ----- Bauen (Buchstaben oder Silben der Reihe nach) ----- */
  function setzeSlot(pos, text, klasse) {
    const s = el("u-body").querySelector('.slot[data-s="' + pos + '"]');
    s.textContent = text;
    s.classList.add("gefuellt");
    if (klasse) s.classList.add(klasse);
  }

  function tippeToken(i) {
    const t = st.aufgaben[st.idx];
    if (st.gesperrt || st.benutzt.has(i)) return;
    const toks = el("u-body").querySelectorAll(".token");
    const b = toks[i];
    if (t.tokens[i] === t.ziel[st.pos]) {
      st.benutzt.add(i);
      b.classList.add("benutzt");
      b.disabled = true;
      setzeSlot(st.pos, t.tokens[i]);
      st.pos++;
      toks.forEach(x => x.classList.remove("tipp"));
      meldung("", "");
      if (st.pos >= t.ziel.length) {
        el("u-body").querySelectorAll(".slot").forEach(s => s.classList.add("richtig"));
        fertigeAufgabe(t, true);
      }
      return;
    }
    st.fehler++;
    wackel(b);
    if (st.fehler >= 3) {
      for (; st.pos < t.ziel.length; st.pos++) setzeSlot(st.pos, t.ziel[st.pos], "loesung");
      toks.forEach(x => { x.disabled = true; });
      fertigeAufgabe(t, false);
    } else if (st.fehler === 2) {
      const richtig = [...toks].findIndex((x, k) => !st.benutzt.has(k) && t.tokens[k] === t.ziel[st.pos]);
      if (richtig >= 0) toks[richtig].classList.add("tipp");
      meldung("Tipp: Nimm das leuchtende Teil!", "tipp", "Tipp: Nimm das leuchtende Teil!");
    } else {
      meldung("Nochmal! Du schaffst das. 💪", "nochmal", "Nochmal! Du schaffst das.");
    }
  }

  function weiter() {
    st.idx++;
    if (st.idx >= st.aufgaben.length) { fertig(); return; }
    laden();
  }

  function fertig() {
    App.markiereErledigt(st.def.id);
    root().innerHTML =
      '<div class="fertig">' +
        '<div class="fertig-stern">⭐</div>' +
        '<h2>Super, Detektiv Ben!</h2>' +
        '<p>Beweisstück gesichert.</p>' +
        '<button class="btn btn-big" id="u-fertig-ok">Weiter</button>' +
      '</div>';
    el("u-fertig-ok").addEventListener("click", () => App.zeigeFach(st.def.fach));
    App.sprich("Super gemacht, Ben! Beweisstück gesichert.", DE);
  }

  /* ================= Aufträge registrieren ================= */
  const englisch = [
    { id: "englisch-1", icon: "🎨", titel: "Colours", untertitel: "Farben", kopf: "Hör zu und schau hin", erzeuge: farbenAufgaben },
    { id: "englisch-2", icon: "🔢", titel: "Numbers", untertitel: "Zahlen von 1 bis 20", kopf: "Hör zu und schau hin", erzeuge: zahlenAufgaben },
    { id: "englisch-3", icon: "🐾", titel: "Animals", untertitel: "Tiere", kopf: "Hör zu und schau hin", erzeuge: tiereAufgaben }
  ].map(d => Object.assign(d, { fach: "englisch", fachName: "Englisch" }));

  const deutsch = [
    { id: "deutsch-1", icon: "🖼️", titel: "Wörter und Bilder", untertitel: "Was passt zusammen?", kopf: "Schau genau hin", erzeuge: woerterAufgaben },
    { id: "deutsch-2", icon: "👏", titel: "Silben", untertitel: "Wörter in Silben", kopf: "Hör genau hin", erzeuge: silbenAufgaben },
    { id: "deutsch-3", icon: "🔤", titel: "Wörter legen", untertitel: "Mit Buchstaben", kopf: "Lege das Wort", erzeuge: legenAufgaben },
    { id: "deutsch-4", icon: "📰", titel: "Lesen und verstehen", untertitel: "Kurze Texte", kopf: "Lies den Text", erzeuge: lesenAufgaben }
  ].map(d => Object.assign(d, { fach: "deutsch", fachName: "Deutsch" }));

  window.AUFTRAEGE.englisch = englisch.map(d => Object.assign({}, d, { start: () => start(d) }));
  window.AUFTRAEGE.deutsch = deutsch.map(d => Object.assign({}, d, { start: () => start(d) }));

  // Für Tests im Browser
  window.__uebung = { aktuell: () => st && st.aufgaben[st.idx], defs: englisch.concat(deutsch) };
})();
