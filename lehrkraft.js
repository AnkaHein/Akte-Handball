"use strict";

/* Versteckte Lehrkraft-Ansicht: zeigt, was auf diesem Gerät gelöst wurde. */
(function () {
  const root = () => document.getElementById("lehrkraft-root");
  const pad = n => String(n).padStart(2, "0");
  const datum = t => { const d = new Date(t); return pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear(); };
  const zeit = t => { const d = new Date(t); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };

  function alleAuftraege() {
    const out = [];
    const namen = { deutsch: "Deutsch", englisch: "Englisch", mathe: "Mathe" };
    Object.keys(window.AUFTRAEGE).forEach(f => {
      window.AUFTRAEGE[f].forEach(a => out.push({ id: a.id, fach: namen[f], titel: a.titel }));
    });
    return out;
  }

  function statusText(e) {
    if (!e.geloest) return "✗ Lösung gezeigt";
    if (e.fehler === 0) return "✓ 1. Versuch";
    if (e.fehler === 1) return "✓ 2. Versuch";
    return "✓ 3. Versuch (mit Tipp)";
  }

  function zaehle(eintraege) {
    return {
      gesamt: eintraege.length,
      erst: eintraege.filter(e => e.geloest && e.fehler === 0).length,
      spaeter: eintraege.filter(e => e.geloest && e.fehler > 0).length,
      loesung: eintraege.filter(e => !e.geloest).length
    };
  }

  function zusammenfassungText(log) {
    const z = zaehle(log);
    let t = "Akte Handball – Übersicht (Stand " + datum(Date.now()) + ", " + zeit(Date.now()) + " Uhr)\n";
    t += "Aufgaben bearbeitet: " + z.gesamt + " | beim 1. Versuch richtig: " + z.erst +
         " | später richtig: " + z.spaeter + " | Lösung gezeigt: " + z.loesung + "\n\n";
    alleAuftraege().forEach(a => {
      const zz = zaehle(log.filter(e => e.id === a.id));
      if (zz.gesamt) t += a.fach + " – " + a.titel + ": " + zz.gesamt + " Aufgaben (1. Versuch: " + zz.erst +
        ", später: " + zz.spaeter + ", Lösung gezeigt: " + zz.loesung + ")\n";
    });
    const tage = {};
    log.forEach(e => { const d = datum(e.t); (tage[d] = tage[d] || []).push(e); });
    t += "\nNach Tagen:\n";
    Object.keys(tage).forEach(d => {
      const zz = zaehle(tage[d]);
      t += d + ": " + zz.gesamt + " Aufgaben, davon " + zz.erst + " beim 1. Versuch richtig\n";
    });
    return t;
  }

  function kopiere(text, knopf) {
    const fertig = () => { knopf.textContent = "Kopiert ✓"; setTimeout(() => { knopf.textContent = "Übersicht kopieren"; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(fertig).catch(() => fallback(text, fertig));
    } else fallback(text, fertig);
  }
  function fallback(text, fertig) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); fertig(); } catch (e) { /* nicht möglich */ }
    document.body.removeChild(ta);
  }

  function zeichne() {
    const log = App.leseLog();
    const z = zaehle(log);
    let h = "";

    h += '<div class="lk-karten">' +
      '<div class="lk-karte"><b>' + z.gesamt + '</b><span>Aufgaben bearbeitet</span></div>' +
      '<div class="lk-karte"><b>' + z.erst + '</b><span>beim 1. Versuch richtig</span></div>' +
      '<div class="lk-karte"><b>' + z.spaeter + '</b><span>später richtig</span></div>' +
      '<div class="lk-karte"><b>' + z.loesung + '</b><span>Lösung gezeigt</span></div>' +
      '</div>';

    if (!log.length) {
      h += '<div class="lk-leer">Noch keine Aufgaben bearbeitet.</div>';
    } else {
      // pro Auftrag
      h += '<h3>Pro Auftrag</h3><table class="lk-tabelle"><tr><th>Auftrag</th><th class="z">Aufgaben</th><th class="z">1. Versuch</th><th class="z">später</th><th class="z">Lösung gezeigt</th><th class="z">Stern</th></tr>';
      alleAuftraege().forEach(a => {
        const zz = zaehle(log.filter(e => e.id === a.id));
        if (zz.gesamt || App.istErledigt(a.id)) {
          h += '<tr><td>' + a.fach + ' · ' + a.titel + '</td><td class="z">' + zz.gesamt + '</td><td class="z">' + zz.erst +
               '</td><td class="z">' + zz.spaeter + '</td><td class="z">' + zz.loesung + '</td><td class="z">' + (App.istErledigt(a.id) ? "★" : "–") + '</td></tr>';
        }
      });
      h += '</table>';

      // pro Tag (neueste zuerst)
      const tage = {};
      log.forEach(e => { const d = datum(e.t); (tage[d] = tage[d] || []).push(e); });
      h += '<h3>Pro Tag</h3><table class="lk-tabelle"><tr><th>Datum</th><th class="z">Aufgaben</th><th class="z">1. Versuch</th><th class="z">später</th><th class="z">Lösung gezeigt</th></tr>';
      Object.keys(tage).reverse().slice(0, 21).forEach(d => {
        const zz = zaehle(tage[d]);
        h += '<tr><td>' + d + '</td><td class="z">' + zz.gesamt + '</td><td class="z">' + zz.erst + '</td><td class="z">' + zz.spaeter + '</td><td class="z">' + zz.loesung + '</td></tr>';
      });
      h += '</table>';

      // letzte Aufgaben
      const namen = {};
      alleAuftraege().forEach(a => { namen[a.id] = a.titel; });
      h += '<h3>Zuletzt bearbeitet</h3><table class="lk-tabelle"><tr><th>Zeit</th><th>Auftrag</th><th>Aufgabe</th><th>Ergebnis</th></tr>';
      log.slice(-25).reverse().forEach(e => {
        h += '<tr><td>' + datum(e.t) + ' ' + zeit(e.t) + '</td><td>' + (namen[e.id] || e.id) + '</td><td>' + e.aufgabe + ' = ' + e.ergebnis + '</td><td>' + statusText(e) + '</td></tr>';
      });
      h += '</table>';
    }

    h += '<div class="lk-aktionen">' +
         (typeof navigator.share === "function" ? '<button class="lk-btn lk-teilen" id="lk-teilen">Teilen (Nachricht, Mail …)</button>' : '') +
         '<button class="lk-btn" id="lk-kopieren">Übersicht kopieren</button>' +
         '<button class="lk-btn gefahr" id="lk-reset">Alles zurücksetzen</button></div>' +
         '<p class="lk-hinweis">Die Daten liegen nur auf diesem Gerät, in der App, in der Ben arbeitet. ' +
         'Wenn du sie sehen willst, öffne diese Ansicht dort.</p>';

    root().innerHTML = h;

    document.getElementById("lk-kopieren").addEventListener("click", e => kopiere(zusammenfassungText(log), e.currentTarget));
    const teilen = document.getElementById("lk-teilen");
    if (teilen) {
      teilen.addEventListener("click", () => {
        navigator.share({ title: "Akte Handball – Übersicht", text: zusammenfassungText(log) })
          .catch(() => { /* abgebrochen oder nicht möglich */ });
      });
    }
    const reset = document.getElementById("lk-reset");
    let scharf = false, timer = null;
    reset.addEventListener("click", () => {
      if (!scharf) {
        scharf = true;
        reset.textContent = "Wirklich alles löschen? Nochmal tippen";
        timer = setTimeout(() => { scharf = false; reset.textContent = "Alles zurücksetzen"; }, 4000);
      } else {
        clearTimeout(timer);
        App.loescheAlles();
        zeichne();
      }
    });
  }

  document.getElementById("back-lehrkraft").addEventListener("click", () => App.zeige("view-akte"));

  // Öffnen: Knopf 2 Sekunden gedrückt halten
  const btn = document.getElementById("lehrkraft-btn");
  let halte = null;
  const start = e => {
    e.preventDefault();
    clearTimeout(halte);
    halte = setTimeout(() => { zeichne(); App.zeige("view-lehrkraft"); }, 2000);
  };
  const stopp = () => clearTimeout(halte);
  btn.addEventListener("pointerdown", start);
  ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, stopp));
  btn.addEventListener("contextmenu", e => e.preventDefault());
})();
