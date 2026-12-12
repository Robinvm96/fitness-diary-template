// Fitness-Tagebuch: baut aus window.BUCH (deine Daten) oder window.BUCH_BEISPIEL
// (Beispieldaten) ein Buch mit Doppelseiten. Alles laeuft lokal im Browser.

const daten = window.BUCH || window.BUCH_BEISPIEL;
const e = daten.einstellungen;
const wochen = [...daten.wochen].sort((a, b) => a.datum.localeCompare(b.datum));
const letzte = wochen[wochen.length - 1];
const punkteName = e.training_punkte_name || "Punkte";

// ---------- Hilfen ----------

const esc = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[z]);

const absaetze = (text) =>
  esc(text)
    .split(/\n\s*\n/)
    .map((teil) => `<p>${teil.replace(/\n/g, "<br />")}</p>`)
    .join("");

const zahl = (wert, stellen = 0) =>
  wert === null || wert === undefined
    ? "-"
    : wert.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

const tagMonat = (iso) => {
  const [j, m, t] = iso.split("-");
  return `${t}.${m}.`;
};
const datumLang = (iso) => `${tagMonat(iso)}${iso.slice(0, 4)}`;
const plusTage = (iso, tage) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + tage);
  return d.toISOString().slice(0, 10);
};

// Gewicht als kg oder als Index (Start = 100), z. B. fuer Screenshots ohne echte Werte.
const alsIndex = e.gewicht_anzeige === "index";
const gewichtWert = (kg) => (kg == null ? null : alsIndex ? (kg / e.start_gewicht_kg) * 100 : kg);
const gewicht = (kg) => (kg == null ? "-" : alsIndex ? zahl(gewichtWert(kg), 1) : `${zahl(kg, 1)} kg`);
const gewichtDifferenz = (kg) => (alsIndex ? `${zahl(gewichtWert(kg) - 100, 1)} Punkte` : `${zahl(kg - e.start_gewicht_kg, 1)} kg`);

const kalorien = (wert) =>
  wert == null ? "-" : wert >= 0 ? `${zahl(wert)} kcal unter Ziel` : `${zahl(-wert)} kcal über Ziel`;

const bild = (pfad, alt, klasse = "photo") =>
  pfad ? `<img class="${klasse}" src="${esc(pfad)}" alt="${esc(alt)}" />` : `<div class="photo-missing">${esc(alt)} fehlt noch</div>`;

const metrik = (titel, wert) => `<div class="metric"><strong>${esc(titel)}</strong><span>${esc(wert)}</span></div>`;
const karte = (titel, text) => (text ? `<div><strong>${esc(titel)}</strong>${absaetze(text)}</div>` : "");

const banner = daten.beispiel ? `<p class="beispiel-banner">Beispieldaten, keine echte Person</p>` : "";

// ---------- Seiten ----------

const pages = [];

// Start
const erfasst = wochen.length ? letzte.nummer : 0;
pages.push({
  left: `
    <div class="stack start-page">
      ${banner}
      <p class="kicker">Start ${e.start_datum ? datumLang(e.start_datum) : ""}</p>
      <h1>${esc(e.titel || "Mein Fitness-Tagebuch")}</h1>
      <p class="commitment">${esc(e.entschluss)}</p>
      <div class="entry-list">
        ${karte("Warum", e.warum)}
        ${karte("Regel", e.regel)}
      </div>
      <div class="fortschritt">
        <strong class="kicker">Woche ${erfasst} von ${e.wochen_geplant}</strong>
        <div class="fortschritt-balken"><span style="width:${Math.min(100, (erfasst / e.wochen_geplant) * 100)}%"></span></div>
      </div>
    </div>`,
  right: `
    <div class="stack start-page">
      ${bild(daten.start.foto || daten.start.front, "Startfoto", "photo start")}
      <p class="note">Der Moment, an dem die Richtung gewechselt hat.</p>
    </div>`,
});

// Wochen
for (const w of wochen) {
  const v = w.werte;
  const metriken = [
    metrik("Gewicht", gewicht(w.gewicht_kg)),
    w.koerperfett_prozent != null ? metrik("Körperfett", `${zahl(w.koerperfett_prozent, 1)} %`) : "",
    metrik("Schritte", `${zahl(v.schritte_schnitt)} im Schnitt`),
    metrik(e.kalorien_app || "Kalorien", kalorien(v.kalorien_uebrig_gesamt)),
    metrik("Training", `${v.trainingseinheiten} Einheiten / ${v.trainingsminuten} min`),
    v.punkte_gesamt != null ? metrik(punkteName, zahl(v.punkte_gesamt)) : "",
    w.energie != null ? metrik("Energie", `${zahl(w.energie)}/10`) : "",
    w.zufriedenheit != null ? metrik("Zufriedenheit", `${zahl(w.zufriedenheit)}/10`) : "",
  ].join("");

  const challenge = w.challenge
    ? `<div class="challenge"><strong>Challenge ${/^ja/i.test(w.challenge_geschafft || "") ? "geschafft" : "der Woche"}</strong>${esc(w.challenge)}</div>`
    : "";

  pages.push({
    left: `
      <div class="week-page">
        <div class="photo-grid week-photos">
          <figure>${bild(w.fotos.front, "Frontfoto")}<figcaption>Vorne</figcaption></figure>
          <figure>${bild(w.fotos.seite, "Seitenfoto")}<figcaption>Seite</figcaption></figure>
        </div>
        <div class="week-heading">
          <p class="kicker">Woche ${w.nummer}</p>
          <h2>${tagMonat(plusTage(w.datum, -7))} bis ${datumLang(plusTage(w.datum, -1))}</h2>
        </div>
        <div class="metrics">${metriken}</div>
        <p class="note">Check-in vom ${datumLang(w.datum)}.</p>
      </div>`,
    right: `
      <div class="week-page document-page">
        <p class="kicker">Dokumentation</p>
        <h2>${esc(w.motto || `Woche ${w.nummer}`)}</h2>
        ${challenge}
        <div class="journal-text">
          ${w.gut_lief ? `<p><strong>Gut lief:</strong> ${esc(w.gut_lief)}</p>` : ""}
          ${w.schwierig_war ? `<p><strong>Schwierig war:</strong> ${esc(w.schwierig_war)}</p>` : ""}
        </div>
        <div class="entry-list">
          ${karte("Learning", w.learning)}
          ${karte("Fokus", w.fokus)}
          ${karte("Beschwerden", w.beschwerden)}
        </div>
      </div>`,
  });
}

if (wochen.length) {
  // Challenges und Summen
  const mitChallenge = wochen.filter((w) => w.challenge);
  const summe = (feld) => wochen.reduce((s, w) => s + (w.werte[feld] || 0), 0);
  pages.push({
    left: `
      <div class="week-page document-page">
        <p class="kicker">Challenges</p>
        <h2>Kleine Wetten mit mir selbst</h2>
        ${
          mitChallenge.length
            ? `<ul class="compact-list challenge-list">${mitChallenge
                .map(
                  (w) =>
                    `<li><strong>Woche ${w.nummer}</strong><div>${esc(w.challenge)} <span class="${
                      /^ja/i.test(w.challenge_geschafft || "") ? "ok\">geschafft" : "offen\">nicht geschafft"
                    }</span></div></li>`,
                )
                .join("")}</ul>`
            : `<p class="leer">Noch keine Challenge eingetragen.</p>`
        }
      </div>`,
    right: `
      <div class="week-page document-page">
        <p class="kicker">Bisher</p>
        <h2>${wochen.length} Check-ins</h2>
        <div class="metrics">
          ${metrik("Schritte gesamt", zahl(summe("schritte_gesamt")))}
          ${metrik("Kalorien", kalorien(summe("kalorien_uebrig_gesamt")))}
          ${metrik("Trainingseinheiten", zahl(summe("trainingseinheiten")))}
          ${metrik("Trainingszeit", `${zahl(summe("trainingsminuten") / 60, 1)} h`)}
        </div>
      </div>`,
  });

  // Galerien
  const galerie = (feld, titel) => `
    <div class="week-page">
      <p class="kicker">Galerie</p>
      <h2>${titel}</h2>
      <div class="comparison-grid">
        ${wochen
          .filter((w) => w.fotos[feld])
          .map((w) => `<figure>${bild(w.fotos[feld], `${titel} ${datumLang(w.datum)}`, "comparison-photo")}<figcaption>${tagMonat(w.datum)}</figcaption></figure>`)
          .join("")}
      </div>
    </div>`;
  pages.push({ left: galerie("front", "Vorne"), right: galerie("seite", "Seite") });

  // Direktvergleich
  const ersteFront = daten.start.front || wochen.find((w) => w.fotos.front)?.fotos.front;
  const ersteSeite = daten.start.seite || wochen.find((w) => w.fotos.seite)?.fotos.seite;
  const neusteFront = [...wochen].reverse().find((w) => w.fotos.front)?.fotos.front;
  const neusteSeite = [...wochen].reverse().find((w) => w.fotos.seite)?.fotos.seite;
  pages.push({
    left: `
      <div class="week-page">
        <p class="kicker">Direktvergleich</p>
        <h2>Start und jetzt</h2>
        <div class="before-after-grid">
          <figure>${bild(ersteFront, "Frontfoto Start", "comparison-photo")}<figcaption>Vorne Start</figcaption></figure>
          <figure>${bild(neusteFront, "Frontfoto aktuell", "comparison-photo")}<figcaption>Vorne jetzt</figcaption></figure>
          <figure>${bild(ersteSeite, "Seitenfoto Start", "comparison-photo")}<figcaption>Seite Start</figcaption></figure>
          <figure>${bild(neusteSeite, "Seitenfoto aktuell", "comparison-photo")}<figcaption>Seite jetzt</figcaption></figure>
        </div>
      </div>`,
    right: `
      <div class="week-page document-page">
        <p class="kicker">Einordnung</p>
        <h2>${gewichtDifferenz(letzte.gewicht_kg)}</h2>
        <div class="journal-text"><p>Nicht jede Woche, nur der Abstand zwischen Anfang und heute.</p></div>
        <div class="metrics">
          ${metrik("Start", gewicht(e.start_gewicht_kg))}
          ${metrik("Aktuell", gewicht(letzte.gewicht_kg))}
          ${metrik("Ziel", gewicht(e.ziel_gewicht_kg))}
          ${metrik("Bis zum Ziel", alsIndex ? zahl(gewichtWert(letzte.gewicht_kg) - gewichtWert(e.ziel_gewicht_kg), 1) : `${zahl(letzte.gewicht_kg - e.ziel_gewicht_kg, 1)} kg`)}
        </div>
      </div>`,
  });

  // Gewichtsverlauf
  pages.push({
    left: `
      <div class="week-page">
        <p class="kicker">Verlauf</p>
        <h2>Gewicht${alsIndex ? " (Index, Start = 100)" : ""}</h2>
        <div class="chart-card"><canvas id="weightChart" width="720" height="420" aria-label="Gewichtsverlauf mit Zielpfad"></canvas></div>
      </div>`,
    right: `
      <div class="week-page document-page">
        <p class="kicker">Zielpfad</p>
        <h2>${e.ziel_datum ? datumLang(e.ziel_datum) : "Ziel"}</h2>
        <div class="journal-text">
          <p>Die graue gestrichelte Linie ist der gerade Weg vom Start zum Ziel. Die grüne Linie ist der echte Verlauf.</p>
          <p>Einzelne Wochen schwanken. Wichtig ist, wohin die Linie über mehrere Wochen zeigt.</p>
        </div>
      </div>`,
  });

  // Training
  if (wochen.some((w) => w.werte.punkte_je_einheit != null)) {
    pages.push({
      left: `
        <div class="week-page">
          <p class="kicker">Training</p>
          <h2>${esc(punkteName)} pro Einheit</h2>
          <div class="chart-card"><canvas id="trainingChart" width="720" height="420" aria-label="${esc(punkteName)} pro Trainingseinheit je Woche"></canvas></div>
        </div>`,
      right: `
        <div class="week-page document-page">
          <p class="kicker">Einordnung</p>
          <h2>Wird es mehr?</h2>
          <div class="journal-text"><p>Durchschnitt pro Trainingseinheit in jeder abgeschlossenen Woche. Eine steigende Linie heißt: mehr Leistung in der gleichen Zeit.</p></div>
        </div>`,
    });
  }

  // Koerperreise
  const figuren = [
    daten.start.seite_freigestellt ? { pfad: daten.start.seite_freigestellt, datum: e.start_datum } : null,
    ...wochen.filter((w) => w.fotos.seite_freigestellt).map((w) => ({ pfad: w.fotos.seite_freigestellt, datum: w.datum })),
  ].filter(Boolean);
  if (figuren.length) {
    const mitte = Math.ceil(figuren.length / 2);
    const reihe = (liste, klasse) => `
      <div class="body-walk ${klasse}" aria-label="Freigestellte Seitenansichten">
        ${liste
          .map((f, i) => {
            const links = liste.length > 1 ? (i * 78) / (liste.length - 1) : 39;
            return `<figure style="--step:${i}; left:${links}%"><img src="${esc(f.pfad)}" alt="Seitenansicht ${datumLang(f.datum)}" /></figure>`;
          })
          .join("")}
      </div>
      <div class="body-progress-axis"><span>${tagMonat(liste[0].datum)}</span><span>${tagMonat(liste[liste.length - 1].datum)}</span></div>`;
    pages.push({
      left: `<div class="week-page body-progress-page"><div><p class="kicker">Körperreise</p><h2>Vom Start ...</h2></div>${reihe(figuren.slice(0, mitte), "")}</div>`,
      right: `<div class="week-page body-progress-page"><div><p class="kicker">${gewichtDifferenz(letzte.gewicht_kg)}</p><h2>... bis heute</h2></div>${reihe(figuren.slice(mitte).length ? figuren.slice(mitte) : figuren.slice(-1), "")}</div>`,
    });
  }
}

// ---------- Diagramme ----------

function linienDiagramm(canvas, punkte, { ziel, einheit, beschriftung }) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  const pad = { top: 40, right: 30, bottom: 56, left: 70 };
  const werte = punkte.map((p) => p.y).concat(ziel ? [ziel.von, ziel.bis] : []);
  const min = Math.floor(Math.min(...werte) - 2);
  const max = Math.ceil(Math.max(...werte) + 2);
  const n = Math.max(punkte.length - 1, 1);
  const gesamtX = ziel ? Math.max(ziel.schritte, n) : n;
  const x = (i) => pad.left + (i / gesamtX) * (width - pad.left - pad.right);
  const y = (v) => pad.top + ((max - v) / (max - min)) * (height - pad.top - pad.bottom);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#fffdf7";
  ctx.fillRect(0, 0, width, height);
  ctx.font = "20px Segoe UI, Arial";
  ctx.strokeStyle = "#ded6c1";
  ctx.fillStyle = "#677067";
  for (let k = 0; k <= 4; k += 1) {
    const v = min + ((max - min) * k) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y(v));
    ctx.lineTo(width - pad.right, y(v));
    ctx.stroke();
    ctx.fillText(`${zahl(v)}${einheit}`, 6, y(v) + 7);
  }

  if (ziel) {
    ctx.strokeStyle = "#9a9a92";
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(x(0), y(ziel.von));
    ctx.lineTo(x(ziel.schritte), y(ziel.bis));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.strokeStyle = "#2d6450";
  ctx.lineWidth = 6;
  ctx.beginPath();
  punkte.forEach((p, i) => (i ? ctx.lineTo(x(p.x), y(p.y)) : ctx.moveTo(x(p.x), y(p.y))));
  ctx.stroke();
  let letztesLabel = -Infinity;
  punkte.forEach((p) => {
    ctx.fillStyle = "#2d6450";
    ctx.beginPath();
    ctx.arc(x(p.x), y(p.y), 7, 0, Math.PI * 2);
    ctx.fill();
    // Beschriftung nur, wenn genug Platz zur vorigen ist.
    if (x(p.x) - letztesLabel >= 56) {
      ctx.fillStyle = "#677067";
      ctx.fillText(p.label, x(p.x) - 14, height - 18);
      letztesLabel = x(p.x);
    }
  });
  ctx.fillStyle = "#934547";
  ctx.fillText(beschriftung, pad.left, 26);
}

function zeichneDiagramme() {
  const gewichtCanvas = document.querySelector("#weightChart");
  if (gewichtCanvas) {
    const punkte = [{ x: 0, y: gewichtWert(e.start_gewicht_kg), label: "S" }].concat(
      wochen.filter((w) => w.gewicht_kg != null).map((w) => ({ x: w.nummer, y: gewichtWert(w.gewicht_kg), label: `W${w.nummer}` })),
    );
    const schritte = e.ziel_datum
      ? Math.round((new Date(e.ziel_datum) - new Date(e.start_datum)) / (7 * 864e5))
      : e.wochen_geplant;
    linienDiagramm(gewichtCanvas, punkte, {
      ziel: { von: gewichtWert(e.start_gewicht_kg), bis: gewichtWert(e.ziel_gewicht_kg), schritte },
      einheit: alsIndex ? "" : " kg",
      beschriftung: "Grün: Verlauf · Grau: Zielpfad",
    });
  }
  const trainingCanvas = document.querySelector("#trainingChart");
  if (trainingCanvas) {
    const punkte = wochen
      .filter((w) => w.werte.punkte_je_einheit != null)
      .map((w, i) => ({ x: i, y: w.werte.punkte_je_einheit, label: `W${w.nummer}` }));
    linienDiagramm(trainingCanvas, punkte, { einheit: "", beschriftung: `${punkteName} pro Einheit` });
  }
}

// ---------- Blaettern ----------

const leftPage = document.querySelector("#leftPage");
const rightPage = document.querySelector("#rightPage");
const prevPage = document.querySelector("#prevPage");
const nextPage = document.querySelector("#nextPage");
const endPage = document.querySelector("#endPage");
const pageCount = document.querySelector("#pageCount");
let currentPage = 0;

function renderPage(animate = false) {
  const page = pages[currentPage];
  leftPage.innerHTML = page.left;
  rightPage.innerHTML = page.right;
  pageCount.textContent = `${currentPage + 1} / ${pages.length}`;
  prevPage.disabled = currentPage === 0;
  nextPage.disabled = endPage.disabled = currentPage === pages.length - 1;
  if (animate) {
    rightPage.classList.remove("turning");
    void rightPage.offsetWidth; // Animation neu starten
    rightPage.classList.add("turning");
  }
  zeichneDiagramme();
}

const gehe = (ziel) => {
  if (ziel >= 0 && ziel < pages.length && ziel !== currentPage) {
    currentPage = ziel;
    renderPage(true);
  }
};
prevPage.addEventListener("click", () => gehe(currentPage - 1));
nextPage.addEventListener("click", () => gehe(currentPage + 1));
endPage.addEventListener("click", () => gehe(pages.length - 1));
document.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowLeft") gehe(currentPage - 1);
  if (ev.key === "ArrowRight") gehe(currentPage + 1);
  if (ev.key === "End") gehe(pages.length - 1);
});

renderPage();
