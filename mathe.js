"use strict";

/* Mathe: schriftlich untereinander, Zahlenraum bis 1000 bzw. 10 000.
   Ben rechnet auf einem Blatt und gibt das Ergebnis ein.
   Stufe 1: ohne Übertrag / Entbündeln. Stufe 2+: mit Übertrag / Entbündeln. */
(function () {
  const ANZAHL = 6;
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const NAMEN = ["Einer", "Zehner", "Hunderter", "Tausender"];

  // Stufe 1 (ohne Übertrag): [Stellen erste Zahl, Stellen zweite Zahl]
  const STUFEN = [[2, 1], [2, 2], [3, 2], [3, 2], [3, 3], [3, 3]];
  // Stufe 2+ (mit Übertrag/Entbündeln): {na, nb, c = mindestens so viele Übertragsstellen}
  const SPEC3 = [{na:2,nb:1,c:1},{na:2,nb:2,c:1},{na:3,nb:2,c:1},{na:3,nb:2,c:2},{na:3,nb:3,c:1},{na:3,nb:3,c:2}];
  const SPEC4 = [{na:3,nb:2,c:1},{na:3,nb:3,c:1},{na:4,nb:2,c:1},{na:4,nb:3,c:1},{na:4,nb:3,c:2},{na:4,nb:4,c:2}];

  const wert = st => st[0] + st[1] * 10 + st[2] * 100 + (st[3] || 0) * 1000;
  const ziffern = (n, len) => { const r = []; for (let p = 0; p < len; p++) r.push(Math.floor(n / Math.pow(10, p)) % 10); return r; };

  // Anzahl der Übertragsstellen bei Plus
  function uebertraegePlus(a, b, N) {
    const x = ziffern(a, N), y = ziffern(b, N); let c = 0, n = 0;
    for (let p = 0; p < N; p++) { const s = x[p] + y[p] + c; c = s >= 10 ? 1 : 0; n += c; }
    return n;
  }
  // Anzahl der Entbündelungen bei Minus
  function entbuendelungen(a, b, N) {
    const x = ziffern(a, N), y = ziffern(b, N); let br = 0, n = 0;
    for (let p = 0; p < N; p++) { const d = x[p] - y[p] - br; br = d < 0 ? 1 : 0; n += br; }
    return n;
  }
  const zufallZahl = n => rnd(Math.pow(10, n - 1), Math.pow(10, n) - 1);

  function genPlus(i, auftrag) {
    const N = auftrag.stellen || 3;
    if (!auftrag.uebertrag) {
      const [na, nb] = STUFEN[i];
      const a = [0, 0, 0], b = [0, 0, 0];
      for (let p = na - 1; p >= 0; p--) {
        const hatB = p < nb, bF = hatB && p === nb - 1;
        a[p] = rnd(p === na - 1 ? 1 : 0, bF ? 8 : 9);
        if (hatB) b[p] = rnd(bF ? 1 : 0, 9 - a[p]);
      }
      const A = wert(a), B = wert(b);
      return { op: "+", a: A, b: B, ergebnis: A + B };
    }
    const sp = (N === 4 ? SPEC4 : SPEC3)[i];
    for (let k = 0; k < 5000; k++) {
      const A = zufallZahl(sp.na), B = zufallZahl(sp.nb);
      if (A + B >= Math.pow(10, N)) continue;
      if (uebertraegePlus(A, B, N) >= sp.c) return { op: "+", a: A, b: B, ergebnis: A + B };
    }
    return { op: "+", a: 58, b: 27, ergebnis: 85 };
  }

  function genMinus(i, auftrag) {
    const N = auftrag.stellen || 3;
    if (!auftrag.uebertrag) {
      const [na, nb] = STUFEN[i];
      const a = [0, 0, 0], b = [0, 0, 0];
      for (let p = na - 1; p >= 0; p--) {
        const hatB = p < nb, bF = hatB && p === nb - 1;
        let aMin = p === na - 1 ? 1 : 0;
        if (bF) aMin = Math.max(aMin, 1);
        a[p] = rnd(aMin, 9);
        if (hatB) b[p] = rnd(bF ? 1 : 0, a[p]);
      }
      const A = wert(a), B = wert(b);
      return { op: "-", a: A, b: B, ergebnis: A - B };
    }
    const sp = (N === 4 ? SPEC4 : SPEC3)[i];
    for (let k = 0; k < 8000; k++) {
      const A = zufallZahl(sp.na), B = zufallZahl(sp.nb);
      if (B >= A) continue;
      // keine Null in den inneren Stellen der ersten Zahl (kein Entbündeln über Null)
      const x = ziffern(A, sp.na);
      if (x.slice(1).some(d => d === 0)) continue;
      if (entbuendelungen(A, B, N) >= sp.c) return { op: "-", a: A, b: B, ergebnis: A - B };
    }
    return { op: "-", a: 82, b: 47, ergebnis: 35 };
  }

  // Reihenfolge von Plus und Minus: unregelmäßig, nicht streng abwechselnd
  function mischeOps() {
    let ops;
    do {
      ops = ["+", "+", "+", "-", "-", "-"];
      for (let i = ops.length - 1; i > 0; i--) {
        const j = rnd(0, i);
        [ops[i], ops[j]] = [ops[j], ops[i]];
      }
    } while (ops.every((o, i) => i === 0 || o !== ops[i - 1]));
    return ops;
  }

  function erzeugeAufgaben(modus, auftrag) {
    auftrag = auftrag || { stellen: 3, uebertrag: false };
    const ops = modus === "plus" ? Array(ANZAHL).fill("+")
              : modus === "minus" ? Array(ANZAHL).fill("-")
              : mischeOps();
    const gesehen = new Set();
    return ops.map((op, i) => {
      let t, versuche = 0;
      do {
        t = op === "+" ? genPlus(i, auftrag) : genMinus(i, auftrag);
        versuche++;
      } while ((t.ergebnis < 1 || gesehen.has(t.a + op + t.b)) && versuche < 50);
      gesehen.add(t.a + op + t.b);
      return t;
    });
  }

  /* ---------- Zustand ---------- */
  let st = null;

  function start(auftrag) {
    st = {
      auftrag,
      aufgaben: erzeugeAufgaben(auftrag.modus, auftrag),
      idx: 0,
      fehler: 0,
      eingaben: {},
      aktiv: 0,
      gesperrt: false,
      hilfe: false,
      hilfeCol: 0
    };
    baueGeruest();
    zeichne();
    App.zeige("view-aufgabe");
  }

  const root = () => document.getElementById("aufgabe-root");
  const el = id => document.getElementById(id);

  function baueGeruest() {
    root().innerHTML =
      '<header class="akte-head">' +
        '<button class="btn-back" id="m-zurueck" aria-label="Zurück">←</button>' +
        '<div class="akte-title">' +
          '<span class="akte-label">Mathe · ' + st.auftrag.titel + '</span>' +
          '<h2>Rechne auf deinem Blatt</h2>' +
        '</div>' +
        '<button class="btn-speak" id="m-sprich" aria-label="Vorlesen">🔊</button>' +
      '</header>' +
      '<div class="punkte" id="m-punkte"></div>' +
      '<div class="aufgabe-layout">' +
        '<section class="zettel" id="m-zettel"></section>' +
        '<section class="eingabe">' +
          '<div class="meldung" id="m-meldung"></div>' +
          '<div class="tastatur" id="m-tastatur"></div>' +
          '<button class="btn btn-weiter" id="m-weiter" hidden>Weiter →</button>' +
        '</section>' +
      '</div>';

    const tast = el("m-tastatur");
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "loeschen", "0", "pruefen"].forEach(k => {
      const b = document.createElement("button");
      b.className = "taste" + (k === "loeschen" ? " taste-loeschen" : k === "pruefen" ? " taste-ok" : "");
      b.textContent = k === "loeschen" ? "⌫" : k === "pruefen" ? "✓" : k;
      b.setAttribute("aria-label", k === "loeschen" ? "Löschen" : k === "pruefen" ? "Prüfen" : k);
      b.addEventListener("click", () => {
        if (k === "loeschen") loesche();
        else if (k === "pruefen") pruefe();
        else tippe(k);
      });
      tast.appendChild(b);
    });

    el("m-zurueck").addEventListener("click", () => App.zeigeFach("mathe"));
    el("m-sprich").addEventListener("click", () => App.sprich(aufgabenText()));
    el("m-weiter").addEventListener("click", weiter);
  }

  function aufgabenText() {
    const t = st.aufgaben[st.idx];
    return "Rechne " + t.a + (t.op === "+" ? " plus " : " minus ") + t.b +
           ". Schreibe auf dein Blatt und gib das Ergebnis ein.";
  }

  function aufgabeKurz(t) { return t.a + (t.op === "+" ? " + " : " − ") + t.b; }

  function laenge(n) { return String(n).length; }

  function ziffer(zahl, p) {
    const s = String(zahl);
    return p < s.length ? s[s.length - 1 - p] : "";
  }

  const spalten = () => st.auftrag.stellen || 3;

  function zeile(zahl, op, hl) {
    let h = '<div class="zeile"><span class="op">' + op + '</span>';
    for (let p = spalten() - 1; p >= 0; p--) {
      h += '<span class="zelle' + (hl && p === st.hilfeCol ? " hl" : "") + '">' + ziffer(zahl, p) + '</span>';
    }
    return h + '</div>';
  }

  function zeichne() {
    const t = st.aufgaben[st.idx];
    const len = laenge(t.ergebnis);

    // Fortschrittspunkte
    let pk = "";
    for (let i = 0; i < st.aufgaben.length; i++) {
      pk += '<span class="punkt' + (i < st.idx ? " ok" : i === st.idx ? " jetzt" : "") + '"></span>';
    }
    el("m-punkte").innerHTML = pk;

    // Rechenzettel
    const kopf = spalten() === 4 ? ["T", "H", "Z", "E"] : ["H", "Z", "E"];
    el("m-zettel").style.setProperty("--cols", spalten());
    let z = '<div class="stellen"><span></span>' + kopf.map(k => "<span>" + k + "</span>").join("") + '</div>';
    z += zeile(t.a, "", st.hilfe);
    z += zeile(t.b, t.op === "+" ? "+" : "−", st.hilfe);
    z += '<div class="strich"></div>';
    z += '<div class="zeile ergebnis"><span class="op">=</span>';
    for (let p = spalten() - 1; p >= 0; p--) {
      if (p < len) {
        const v = st.eingaben[p];
        const kl = "box" + (st.aktiv === p && !st.gesperrt ? " aktiv" : "") +
                   (st.gesperrt ? (st.gesperrt === "loesung" ? " loesung" : " richtig") : "");
        z += '<button class="' + kl + '" data-p="' + p + '">' + (v === undefined ? "" : v) + '</button>';
      } else {
        z += '<span class="zelle"></span>';
      }
    }
    z += '</div>';
    el("m-zettel").innerHTML = z;
    el("m-zettel").querySelectorAll(".box").forEach(b => {
      b.addEventListener("click", () => {
        if (st.gesperrt) return;
        st.aktiv = Number(b.dataset.p);
        zeichne();
      });
    });
  }

  function meldung(text, art, sprechen) {
    const m = el("m-meldung");
    m.textContent = text;
    m.className = "meldung" + (art ? " " + art : "");
    if (sprechen) App.sprich(sprechen === true ? text : sprechen);
  }

  function tippe(d) {
    if (st.gesperrt) return;
    const len = laenge(st.aufgaben[st.idx].ergebnis);
    st.eingaben[st.aktiv] = d;
    if (st.aktiv + 1 < len) st.aktiv++;
    meldung("", "");
    zeichne();
  }

  function loesche() {
    if (st.gesperrt) return;
    if (st.eingaben[st.aktiv] !== undefined) {
      delete st.eingaben[st.aktiv];
    } else if (st.aktiv > 0) {
      st.aktiv--;
      delete st.eingaben[st.aktiv];
    }
    zeichne();
  }

  // Tipp: die Spalte, in der es schwierig wird (Übertrag / Entbündeln), sonst die erste Spalte mit Zahl
  function tippFuer(t) {
    const N = spalten();
    const x = [], y = [];
    for (let p = 0; p < N; p++) { x.push(Math.floor(t.a / Math.pow(10, p)) % 10); y.push(Math.floor(t.b / Math.pow(10, p)) % 10); }
    let c = 0, wahl = -1, info = null;
    for (let p = 0; p < N; p++) {
      const v = t.op === "+" ? x[p] + y[p] + c : x[p] - y[p] - c;
      const schwer = t.op === "+" ? v >= 10 : v < 0;
      if (schwer && wahl < 0) { wahl = p; info = { v, c }; }
      c = schwer ? 1 : 0;
    }
    if (wahl < 0) {
      wahl = y.findIndex(d => d > 0);
      if (wahl < 0) wahl = 0;
      info = { v: t.op === "+" ? x[wahl] + y[wahl] : x[wahl] - y[wahl], c: 0 };
      // Übertrag aus Spalten davor kann es hier nicht geben (sonst wäre schwer)
    }
    // Übertrag in diese Spalte hinein (nur wenn die Spalte davor schwer war) – für den Text
    let cin = 0;
    if (wahl > 0) {
      const pv = wahl - 1; let cc = 0;
      for (let p = 0; p <= pv; p++) {
        const v = t.op === "+" ? x[p] + y[p] + cc : x[p] - y[p] - cc;
        cc = (t.op === "+" ? v >= 10 : v < 0) ? 1 : 0;
      }
      cin = cc;
    }
    const sym = t.op === "+" ? "+" : "−";
    const wort = t.op === "+" ? "plus" : "minus";
    const a = x[wahl], b = y[wahl];
    let text = "Fange bei den " + NAMEN[0] + " an: ", sprich;
    text = (wahl === 0 ? "Fange bei den Einern an: " : "Schau auf die " + NAMEN[wahl] + ": ");
    sprich = text;
    text += a + " " + sym + " " + b + (cin ? " " + sym + " 1" : "");
    sprich += a + " " + wort + " " + b + (cin ? " " + wort + " 1" : "");
    if (t.op === "+" && info.v >= 10) {
      text += " = " + info.v + ". Schreibe " + (info.v - 10) + ", merke dir 1.";
      sprich += " ergibt " + info.v + ". Schreibe " + (info.v - 10) + ", merke dir 1.";
    } else if (t.op === "-" && info.v < 0) {
      text += " geht nicht. Nimm 10 dazu: " + (a + 10) + " − " + (b + cin) + " = " + (info.v + 10) + ".";
      sprich += " geht nicht. Nimm zehn dazu. " + (a + 10) + " minus " + (b + cin) + " ergibt " + (info.v + 10) + ".";
    }
    return { col: wahl, text, sprich };
  }

  function pruefe() {
    if (st.gesperrt) return;
    const t = st.aufgaben[st.idx];
    const len = laenge(t.ergebnis);
    let eingabe = "";
    for (let p = len - 1; p >= 0; p--) {
      if (st.eingaben[p] === undefined) {
        meldung("Fülle alle Kästchen aus.", "info", true);
        return;
      }
      eingabe += st.eingaben[p];
    }

    if (Number(eingabe) === t.ergebnis) {
      App.logAufgabe({ id: st.auftrag.id, aufgabe: aufgabeKurz(t), ergebnis: t.ergebnis, fehler: st.fehler, geloest: true });
      st.gesperrt = "richtig";
      zeichne();
      zeigeWeiter();
      meldung("Richtig! 🎉", "gut", "Richtig! Super!");
      return;
    }

    st.fehler++;
    st.eingaben = {};
    st.aktiv = 0;

    if (st.fehler >= 3) {
      App.logAufgabe({ id: st.auftrag.id, aufgabe: aufgabeKurz(t), ergebnis: t.ergebnis, fehler: 3, geloest: false });
      // Lösung zeigen, ohne Druck
      const s = String(t.ergebnis);
      for (let p = 0; p < len; p++) st.eingaben[p] = s[s.length - 1 - p];
      st.gesperrt = "loesung";
      zeichne();
      zeigeWeiter();
      meldung("So ist es richtig. Weiter geht's!", "info", "So ist es richtig. Weiter geht's!");
      return;
    }

    if (st.fehler === 2) {
      st.hilfe = true;
      const h = tippFuer(t);
      st.hilfeCol = h.col;
      zeichne();
      meldung("Tipp: " + h.text, "tipp", "Tipp: " + h.sprich);
      return;
    }

    zeichne();
    el("m-zettel").classList.remove("wackeln");
    void el("m-zettel").offsetWidth;
    el("m-zettel").classList.add("wackeln");
    meldung("Nochmal! Du schaffst das. 💪", "nochmal", "Nochmal! Du schaffst das.");
  }

  function zeigeWeiter() {
    el("m-tastatur").hidden = true;
    el("m-weiter").hidden = false;
  }

  function weiter() {
    st.idx++;
    if (st.idx >= st.aufgaben.length) {
      fertig();
      return;
    }
    st.fehler = 0;
    st.eingaben = {};
    st.aktiv = 0;
    st.gesperrt = false;
    st.hilfe = false;
    st.hilfeCol = 0;
    el("m-tastatur").hidden = false;
    el("m-weiter").hidden = true;
    meldung("", "");
    zeichne();
  }

  function fertig() {
    App.markiereErledigt(st.auftrag.id);
    root().innerHTML =
      '<div class="fertig">' +
        '<div class="fertig-stern">⭐</div>' +
        '<h2>Super, Detektiv Ben!</h2>' +
        '<p>Beweisstück gesichert.</p>' +
        '<button class="btn btn-big" id="m-fertig-ok">Weiter</button>' +
      '</div>';
    el("m-fertig-ok").addEventListener("click", () => App.zeigeFach("mathe"));
    App.sprich("Super gemacht, Ben! Beweisstück gesichert.");
  }

  /* ---------- Aufträge registrieren ---------- */
  const defs = [
    { id: "mathe-1", modus: "plus",  icon: "➕", titel: "Tore zählen",   untertitel: "Plus rechnen" },
    { id: "mathe-2", modus: "minus", icon: "➖", titel: "Tore abziehen", untertitel: "Minus rechnen" },
    { id: "mathe-3", modus: "mix",   icon: "🎯", titel: "Torwand-Mix",   untertitel: "Plus und Minus gemischt" },
    { id: "mathe-4", modus: "plus",  icon: "🔟", titel: "Tore zählen 2",   untertitel: "Plus mit Übertrag", uebertrag: true, stellen: 3 },
    { id: "mathe-5", modus: "minus", icon: "🥅", titel: "Tore abziehen 2", untertitel: "Minus mit Entbündeln", uebertrag: true, stellen: 3 },
    { id: "mathe-6", modus: "mix",   icon: "🏆", titel: "Torwand-Mix 2",   untertitel: "Plus und Minus mit Übertrag", uebertrag: true, stellen: 3 },
    { id: "mathe-7", modus: "mix",   icon: "🏅", titel: "Große Torwand",   untertitel: "Bis 10 000, mit Übertrag", uebertrag: true, stellen: 4 }
  ];
  window.AUFTRAEGE.mathe = defs.map(d => Object.assign({}, d, { start: () => start(d) }));

  // Für Tests im Browser
  window.__mathe = { erzeugeAufgaben, defs };
})();
