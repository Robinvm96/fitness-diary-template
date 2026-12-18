// Fitness diary: builds a book of spreads from window.BOOK (your data) or
// window.BOOK_EXAMPLE (example data). Everything runs locally in your browser.

const data = window.BOOK || window.BOOK_EXAMPLE;
const s = data.settings;
const weeks = [...data.weeks].sort((a, b) => a.date.localeCompare(b.date));
const latest = weeks[weeks.length - 1];
const pointsName = s.training_points_name || "Points";
const unit = s.weight_unit || "kg";

// ---------- Helpers ----------

const esc = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const paragraphs = (text) =>
  esc(text)
    .split(/\n\s*\n/)
    .map((part) => `<p>${part.replace(/\n/g, "<br />")}</p>`)
    .join("");

const num = (value, digits = 0) =>
  value === null || value === undefined
    ? "-"
    : value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayMonth = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;
const longDate = (iso) => `${dayMonth(iso)}, ${iso.slice(0, 4)}`;
const addDays = (iso, days) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

// Weight in kg/lb or as an index (start = 100), e.g. for screenshots without real values.
const asIndex = s.weight_display === "index";
const weightValue = (w) => (w == null ? null : asIndex ? (w / s.start_weight) * 100 : w);
const weight = (w) => (w == null ? "-" : asIndex ? num(weightValue(w), 1) : `${num(w, 1)} ${unit}`);
const weightChange = (w) => (asIndex ? `${num(weightValue(w) - 100, 1)} points` : `${num(w - s.start_weight, 1)} ${unit}`);

const calories = (value) =>
  value == null ? "-" : value >= 0 ? `${num(value)} kcal under target` : `${num(-value)} kcal over target`;

const image = (path, alt, cls = "photo") =>
  path ? `<img class="${cls}" src="${esc(path)}" alt="${esc(alt)}" />` : `<div class="photo-missing">${esc(alt)} still missing</div>`;

const metric = (title, value) => `<div class="metric"><strong>${esc(title)}</strong><span>${esc(value)}</span></div>`;
const card = (title, text) => (text ? `<div><strong>${esc(title)}</strong>${paragraphs(text)}</div>` : "");
const done = (w) => /^(yes|y|done|ja)/i.test(w.challenge_done || "");

const banner = data.example ? `<p class="example-banner">Example data, not a real person</p>` : "";

// ---------- Pages ----------

const pages = [];

// Start
const logged = weeks.length ? latest.number : 0;
pages.push({
  left: `
    <div class="stack start-page">
      ${banner}
      <p class="kicker">Start ${s.start_date ? longDate(s.start_date) : ""}</p>
      <h1>${esc(s.title || "My fitness diary")}</h1>
      <p class="commitment">${esc(s.commitment)}</p>
      <div class="entry-list">
        ${card("Why", s.why)}
        ${card("Rule", s.rule)}
      </div>
      <div class="progress">
        <strong class="kicker">Week ${logged} of ${s.weeks_planned}</strong>
        <div class="progress-bar"><span style="width:${Math.min(100, (logged / s.weeks_planned) * 100)}%"></span></div>
      </div>
    </div>`,
  right: `
    <div class="stack start-page">
      ${image(data.start.photo || data.start.front, "Start photo", "photo start")}
      <p class="note">The moment the direction changed.</p>
    </div>`,
});

// Weeks
for (const w of weeks) {
  const t = w.totals;
  const metrics = [
    metric("Weight", weight(w.weight)),
    w.body_fat_percent != null ? metric("Body fat", `${num(w.body_fat_percent, 1)} %`) : "",
    metric("Steps", `${num(t.steps_average)} on average`),
    metric(s.calorie_app || "Calories", calories(t.calories_left_total)),
    metric("Training", `${t.training_sessions} sessions / ${t.training_minutes} min`),
    t.points_total != null ? metric(pointsName, num(t.points_total)) : "",
    w.energy != null ? metric("Energy", `${num(w.energy)}/10`) : "",
    w.satisfaction != null ? metric("Satisfaction", `${num(w.satisfaction)}/10`) : "",
  ].join("");

  const challenge = w.challenge
    ? `<div class="challenge"><strong>${done(w) ? "Challenge done" : "Challenge of the week"}</strong>${esc(w.challenge)}</div>`
    : "";

  pages.push({
    left: `
      <div class="week-page">
        <div class="photo-grid week-photos">
          <figure>${image(w.photos.front, "Front photo")}<figcaption>Front</figcaption></figure>
          <figure>${image(w.photos.side, "Side photo")}<figcaption>Side</figcaption></figure>
        </div>
        <div class="week-heading">
          <p class="kicker">Week ${w.number}</p>
          <h2>${dayMonth(addDays(w.date, -7))} to ${longDate(addDays(w.date, -1))}</h2>
        </div>
        <div class="metrics">${metrics}</div>
        <p class="note">Check-in on ${longDate(w.date)}.</p>
      </div>`,
    right: `
      <div class="week-page document-page">
        <p class="kicker">Journal</p>
        <h2>${esc(w.headline || `Week ${w.number}`)}</h2>
        ${challenge}
        <div class="journal-text">
          ${w.went_well ? `<p><strong>Went well:</strong> ${esc(w.went_well)}</p>` : ""}
          ${w.was_hard ? `<p><strong>Was hard:</strong> ${esc(w.was_hard)}</p>` : ""}
        </div>
        <div class="entry-list">
          ${card("Learning", w.learning)}
          ${card("Focus", w.focus)}
          ${card("Aches", w.aches)}
        </div>
      </div>`,
  });
}

if (weeks.length) {
  // Challenges and totals
  const withChallenge = weeks.filter((w) => w.challenge);
  const sum = (field) => weeks.reduce((acc, w) => acc + (w.totals[field] || 0), 0);
  pages.push({
    left: `
      <div class="week-page document-page">
        <p class="kicker">Challenges</p>
        <h2>Small bets with myself</h2>
        ${
          withChallenge.length
            ? `<ul class="compact-list challenge-list">${withChallenge
                .map(
                  (w) =>
                    `<li><strong>Week ${w.number}</strong><div>${esc(w.challenge)} <span class="${
                      done(w) ? "ok\">done" : "open\">not done"
                    }</span></div></li>`,
                )
                .join("")}</ul>`
            : `<p class="empty">No challenge yet.</p>`
        }
      </div>`,
    right: `
      <div class="week-page document-page">
        <p class="kicker">So far</p>
        <h2>${weeks.length} check-ins</h2>
        <div class="metrics">
          ${metric("Total steps", num(sum("steps_total")))}
          ${metric("Calories", calories(sum("calories_left_total")))}
          ${metric("Training sessions", num(sum("training_sessions")))}
          ${metric("Training time", `${num(sum("training_minutes") / 60, 1)} h`)}
        </div>
      </div>`,
  });

  // Galleries
  const gallery = (field, title) => `
    <div class="week-page">
      <p class="kicker">Gallery</p>
      <h2>${title}</h2>
      <div class="comparison-grid">
        ${weeks
          .filter((w) => w.photos[field])
          .map((w) => `<figure>${image(w.photos[field], `${title} ${longDate(w.date)}`, "comparison-photo")}<figcaption>${dayMonth(w.date)}</figcaption></figure>`)
          .join("")}
      </div>
    </div>`;
  pages.push({ left: gallery("front", "Front"), right: gallery("side", "Side") });

  // Before and after
  const firstFront = data.start.front || weeks.find((w) => w.photos.front)?.photos.front;
  const firstSide = data.start.side || weeks.find((w) => w.photos.side)?.photos.side;
  const newestFront = [...weeks].reverse().find((w) => w.photos.front)?.photos.front;
  const newestSide = [...weeks].reverse().find((w) => w.photos.side)?.photos.side;
  pages.push({
    left: `
      <div class="week-page">
        <p class="kicker">Side by side</p>
        <h2>Start and now</h2>
        <div class="before-after-grid">
          <figure>${image(firstFront, "Front photo start", "comparison-photo")}<figcaption>Front, start</figcaption></figure>
          <figure>${image(newestFront, "Front photo now", "comparison-photo")}<figcaption>Front, now</figcaption></figure>
          <figure>${image(firstSide, "Side photo start", "comparison-photo")}<figcaption>Side, start</figcaption></figure>
          <figure>${image(newestSide, "Side photo now", "comparison-photo")}<figcaption>Side, now</figcaption></figure>
        </div>
      </div>`,
    right: `
      <div class="week-page document-page">
        <p class="kicker">Where I stand</p>
        <h2>${weightChange(latest.weight)}</h2>
        <div class="journal-text"><p>Not every week, just the distance between the beginning and today.</p></div>
        <div class="metrics">
          ${metric("Start", weight(s.start_weight))}
          ${metric("Now", weight(latest.weight))}
          ${metric("Target", weight(s.target_weight))}
          ${metric("To go", asIndex ? num(weightValue(latest.weight) - weightValue(s.target_weight), 1) : `${num(latest.weight - s.target_weight, 1)} ${unit}`)}
        </div>
      </div>`,
  });

  // Weight trend
  pages.push({
    left: `
      <div class="week-page">
        <p class="kicker">Trend</p>
        <h2>Weight${asIndex ? " (index, start = 100)" : ""}</h2>
        <div class="chart-card"><canvas id="weightChart" width="720" height="420" aria-label="Weight trend with target path"></canvas></div>
      </div>`,
    right: `
      <div class="week-page document-page">
        <p class="kicker">Target path</p>
        <h2>${s.target_date ? longDate(s.target_date) : "Target"}</h2>
        <div class="journal-text">
          <p>The grey dashed line is the straight path from start to target. The green line is what really happened.</p>
          <p>Single weeks go up and down. What matters is where the line points over several weeks.</p>
        </div>
      </div>`,
  });

  // Training
  if (weeks.some((w) => w.totals.points_per_session != null)) {
    pages.push({
      left: `
        <div class="week-page">
          <p class="kicker">Training</p>
          <h2>${esc(pointsName)} per session</h2>
          <div class="chart-card"><canvas id="trainingChart" width="720" height="420" aria-label="${esc(pointsName)} per training session by week"></canvas></div>
        </div>`,
      right: `
        <div class="week-page document-page">
          <p class="kicker">Where I stand</p>
          <h2>Getting stronger?</h2>
          <div class="journal-text"><p>Average per training session in every finished week. A rising line means more output in the same time.</p></div>
        </div>`,
    });
  }

  // Body journey
  const figures = [
    data.start.side_cutout ? { path: data.start.side_cutout, date: s.start_date } : null,
    ...weeks.filter((w) => w.photos.side_cutout).map((w) => ({ path: w.photos.side_cutout, date: w.date })),
  ].filter(Boolean);
  if (figures.length) {
    const middle = Math.ceil(figures.length / 2);
    const row = (list) => `
      <div class="body-walk" aria-label="Cut-out side views">
        ${list
          .map((f, i) => {
            const left = list.length > 1 ? (i * 78) / (list.length - 1) : 39;
            return `<figure style="--step:${i}; left:${left}%"><img src="${esc(f.path)}" alt="Side view ${longDate(f.date)}" /></figure>`;
          })
          .join("")}
      </div>
      <div class="body-progress-axis"><span>${dayMonth(list[0].date)}</span><span>${dayMonth(list[list.length - 1].date)}</span></div>`;
    pages.push({
      left: `<div class="week-page body-progress-page"><div><p class="kicker">Body journey</p><h2>From the start ...</h2></div>${row(figures.slice(0, middle))}</div>`,
      right: `<div class="week-page body-progress-page"><div><p class="kicker">${weightChange(latest.weight)}</p><h2>... to today</h2></div>${row(figures.slice(middle).length ? figures.slice(middle) : figures.slice(-1))}</div>`,
    });
  }
}

// ---------- Charts ----------

function lineChart(canvas, points, { target, suffix, caption }) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  const pad = { top: 40, right: 30, bottom: 56, left: 70 };
  const values = points.map((p) => p.y).concat(target ? [target.from, target.to] : []);
  const min = Math.floor(Math.min(...values) - 2);
  const max = Math.ceil(Math.max(...values) + 2);
  const n = Math.max(points.length - 1, 1);
  const totalX = target ? Math.max(target.steps, n) : n;
  const x = (i) => pad.left + (i / totalX) * (width - pad.left - pad.right);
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
    ctx.fillText(`${num(v)}${suffix}`, 6, y(v) + 7);
  }

  if (target) {
    ctx.strokeStyle = "#9a9a92";
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(x(0), y(target.from));
    ctx.lineTo(x(target.steps), y(target.to));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.strokeStyle = "#2d6450";
  ctx.lineWidth = 6;
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(x(p.x), y(p.y)) : ctx.moveTo(x(p.x), y(p.y))));
  ctx.stroke();
  let lastLabel = -Infinity;
  points.forEach((p) => {
    ctx.fillStyle = "#2d6450";
    ctx.beginPath();
    ctx.arc(x(p.x), y(p.y), 7, 0, Math.PI * 2);
    ctx.fill();
    // Label only if there is enough room after the previous one.
    if (x(p.x) - lastLabel >= 56) {
      ctx.fillStyle = "#677067";
      ctx.fillText(p.label, x(p.x) - 14, height - 18);
      lastLabel = x(p.x);
    }
  });
  ctx.fillStyle = "#934547";
  ctx.fillText(caption, pad.left, 26);
}

function drawCharts() {
  const weightCanvas = document.querySelector("#weightChart");
  if (weightCanvas) {
    const points = [{ x: 0, y: weightValue(s.start_weight), label: "S" }].concat(
      weeks.filter((w) => w.weight != null).map((w) => ({ x: w.number, y: weightValue(w.weight), label: `W${w.number}` })),
    );
    const steps = s.target_date
      ? Math.round((new Date(s.target_date) - new Date(s.start_date)) / (7 * 864e5))
      : s.weeks_planned;
    lineChart(weightCanvas, points, {
      target: { from: weightValue(s.start_weight), to: weightValue(s.target_weight), steps },
      suffix: asIndex ? "" : ` ${unit}`,
      caption: "Green: trend · Grey: target path",
    });
  }
  const trainingCanvas = document.querySelector("#trainingChart");
  if (trainingCanvas) {
    const points = weeks
      .filter((w) => w.totals.points_per_session != null)
      .map((w, i) => ({ x: i, y: w.totals.points_per_session, label: `W${w.number}` }));
    lineChart(trainingCanvas, points, { suffix: "", caption: `${pointsName} per session` });
  }
}

// ---------- Turning pages ----------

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
    void rightPage.offsetWidth; // restart the animation
    rightPage.classList.add("turning");
  }
  drawCharts();
}

const goTo = (target) => {
  if (target >= 0 && target < pages.length && target !== currentPage) {
    currentPage = target;
    renderPage(true);
  }
};
prevPage.addEventListener("click", () => goTo(currentPage - 1));
nextPage.addEventListener("click", () => goTo(currentPage + 1));
endPage.addEventListener("click", () => goTo(pages.length - 1));
document.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowLeft") goTo(currentPage - 1);
  if (ev.key === "ArrowRight") goTo(currentPage + 1);
  if (ev.key === "End") goTo(pages.length - 1);
});

renderPage();
