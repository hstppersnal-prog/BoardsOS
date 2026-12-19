/* BoardTopper OS — dependency-free, mobile-first interface */
:root {
  --bg: #080d18;
  --bg-soft: #0d1424;
  --surface: #111b2e;
  --surface-2: #172238;
  --surface-3: #1d2a42;
  --text: #f3f6fc;
  --muted: #a9b5c9;
  --faint: #77849a;
  --line: #28364e;
  --primary: #8ca8ff;
  --primary-strong: #6f8ff5;
  --primary-ink: #07101f;
  --teal: #63d7b5;
  --amber: #f4c76c;
  --red: #ff8f98;
  --red-bg: #3a1c28;
  --green: #75d9a4;
  --green-bg: #13332d;
  --shadow: 0 16px 45px rgb(0 0 0 / 24%);
  --radius: 18px;
  --radius-sm: 11px;
  --max: 1180px;
}

html[data-theme="light"] {
  --bg: #f3f5f9;
  --bg-soft: #eaf0f7;
  --surface: #ffffff;
  --surface-2: #f4f7fb;
  --surface-3: #e8eef6;
  --text: #152037;
  --muted: #526079;
  --faint: #6f7c91;
  --line: #d5deea;
  --primary: #405fd0;
  --primary-strong: #304bb5;
  --primary-ink: #ffffff;
  --teal: #087f68;
  --amber: #8a5a00;
  --red: #b4233c;
  --red-bg: #fff0f2;
  --green: #187448;
  --green-bg: #e9f8f0;
  --shadow: 0 14px 38px rgb(30 50 80 / 10%);
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; background: var(--bg); }
body {
  margin: 0;
  min-width: 320px;
  background:
    radial-gradient(circle at 85% -10%, rgb(111 143 245 / 10%), transparent 32rem),
    var(--bg);
  color: var(--text);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 16px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}
button, input, select, textarea { font: inherit; }
button, a, input, select, textarea { -webkit-tap-highlight-color: transparent; }
button { color: inherit; }
a { color: var(--primary); text-underline-offset: 3px; }
img, svg { max-width: 100%; }
h1, h2, h3, h4, p { margin-top: 0; }
h1 { font-size: clamp(1.75rem, 5vw, 2.65rem); line-height: 1.12; letter-spacing: -.04em; margin-bottom: .65rem; }
h2 { font-size: clamp(1.25rem, 3vw, 1.55rem); line-height: 1.25; letter-spacing: -.02em; }
h3 { font-size: 1.05rem; line-height: 1.35; }
h4 { font-size: .96rem; }
p { color: var(--muted); }
small { color: var(--muted); }
strong { color: var(--text); }
[hidden] { display: none !important; }

:focus-visible {
  outline: 3px solid var(--amber);
  outline-offset: 3px;
}
.skip-link {
  position: fixed;
  left: 1rem;
  top: -5rem;
  z-index: 200;
  padding: .7rem 1rem;
  background: var(--text);
  color: var(--bg);
  border-radius: 8px;
}
.skip-link:focus { top: 1rem; }
.app-shell { min-height: 100vh; }
.topbar {
  position: sticky;
  top: 0;
  z-index: 45;
  min-height: 68px;
  padding: .7rem max(1rem, env(safe-area-inset-right)) .7rem max(1rem, env(safe-area-inset-left));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .75rem;
  background: var(--bg);
  background: color-mix(in srgb, var(--bg) 90%, transparent);
  border-bottom: 1px solid var(--line);
  border-bottom-color: color-mix(in srgb, var(--line) 75%, transparent);
  backdrop-filter: blur(16px);
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: .6rem;
  padding: 0;
  border: 0;
  background: transparent;
  font-weight: 750;
  letter-spacing: -.025em;
  cursor: pointer;
  white-space: nowrap;
}
.brand strong { color: var(--primary); }
.brand-mark {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: 0 0 auto;
  border: 1px solid color-mix(in srgb, var(--primary) 55%, var(--line));
  border-radius: 11px;
  background: var(--surface-2);
  color: var(--primary);
  font-size: .76rem;
  font-weight: 850;
  letter-spacing: -.04em;
}
.brand-mark.large { width: 64px; height: 64px; font-size: 1.2rem; border-radius: 18px; }
.topbar-actions { display: flex; align-items: center; justify-content: flex-end; gap: .45rem; min-width: 0; }
.days-pill, .offline-badge {
  display: inline-flex;
  align-items: center;
  min-height: 34px;
  padding: .35rem .65rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text);
  font-size: .76rem;
  font-weight: 750;
  white-space: nowrap;
}
.offline-badge { color: var(--green); }
.icon-button {
  min-width: 42px;
  min-height: 42px;
  padding: .45rem .65rem;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  cursor: pointer;
}
.install-button { font-size: .78rem; font-weight: 750; }
#app {
  width: min(100%, var(--max));
  min-height: calc(100vh - 160px);
  margin: 0 auto;
  padding: 1.25rem 1rem calc(9rem + env(safe-area-inset-bottom));
}
#app:focus { outline: none; }
.loading-card, .empty {
  padding: 2.2rem 1.3rem;
  text-align: center;
  border: 1px dashed var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}
.loading-card { max-width: 440px; margin: 12vh auto; }
.loading-card .brand-mark { margin-bottom: 1rem; }
.empty p:last-child { margin-bottom: 0; }

.bottom-nav {
  position: fixed;
  z-index: 50;
  left: 50%;
  bottom: max(.65rem, env(safe-area-inset-bottom));
  transform: translateX(-50%);
  width: min(calc(100% - 1.25rem), 600px);
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  padding: .35rem;
  border: 1px solid var(--line);
  border-radius: 19px;
  background: var(--surface);
  background: color-mix(in srgb, var(--surface) 94%, transparent);
  box-shadow: var(--shadow);
  backdrop-filter: blur(18px);
}
.nav-button {
  min-height: 58px;
  padding: .35rem .15rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: .15rem;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: var(--muted);
  font-size: .67rem;
  font-weight: 700;
  cursor: pointer;
}
.nav-button svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.nav-button.active { background: var(--surface-3); color: var(--primary); }
.global-timer {
  position: fixed;
  z-index: 44;
  left: 50%;
  bottom: calc(5.7rem + env(safe-area-inset-bottom));
  transform: translateX(-50%);
  width: min(calc(100% - 1.5rem), 560px);
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: .7rem;
  padding: .65rem .75rem;
  border: 1px solid color-mix(in srgb, var(--primary) 50%, var(--line));
  border-radius: 15px;
  background: var(--surface-2);
  box-shadow: var(--shadow);
  font-size: .78rem;
}
.global-timer > div { min-width: 0; }
.global-timer #globalTimerSubject { display: block; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.global-timer output { font-size: 1.15rem; font-variant-numeric: tabular-nums; font-weight: 800; }
.global-timer button { min-height: 40px; border: 1px solid var(--line); border-radius: 9px; background: var(--surface-3); cursor: pointer; }
.status-dot { display: inline-block; width: 8px; height: 8px; margin-right: .35rem; border-radius: 50%; background: var(--green); box-shadow: 0 0 0 4px color-mix(in srgb, var(--green) 15%, transparent); }

.card {
  min-width: 0;
  margin-bottom: 1rem;
  padding: 1.1rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: 0 1px 0 rgb(255 255 255 / 2%) inset;
}
.card.flat { box-shadow: none; }
.card.accent { border-color: color-mix(in srgb, var(--primary) 45%, var(--line)); background: color-mix(in srgb, var(--primary) 7%, var(--surface)); }
.card.danger { border-color: color-mix(in srgb, var(--red) 50%, var(--line)); background: color-mix(in srgb, var(--red) 6%, var(--surface)); }
.card.success { border-color: color-mix(in srgb, var(--green) 45%, var(--line)); background: color-mix(in srgb, var(--green) 6%, var(--surface)); }
.card h2:last-child, .card h3:last-child, .card p:last-child { margin-bottom: 0; }
.card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: .8rem; margin-bottom: .9rem; }
.card-head h2, .card-head h3 { margin-bottom: .2rem; }
.card-head p { margin-bottom: 0; }
.section-head { display: flex; align-items: end; justify-content: space-between; gap: 1rem; margin: 1.6rem 0 .8rem; }
.section-head h2 { margin: 0; }
.section-head p { margin: .2rem 0 0; }
.eyebrow { display: block; margin-bottom: .45rem; color: var(--primary); font-size: .7rem; font-weight: 850; letter-spacing: .12em; text-transform: uppercase; }
.muted { color: var(--muted); }
.faint { color: var(--faint); }
.small { font-size: .84rem; }
.tiny { font-size: .74rem; }
.mono, output, .timer-display { font-variant-numeric: tabular-nums; }
.nowrap { white-space: nowrap; }
.mt-1 { margin-top: .5rem; } .mt-2 { margin-top: 1rem; } .mt-3 { margin-top: 1.5rem; }
.mb-0 { margin-bottom: 0; } .mb-1 { margin-bottom: .5rem; } .mb-2 { margin-bottom: 1rem; }
.grid { display: grid; grid-template-columns: 1fr; gap: 1rem; }
.grid > .card { margin-bottom: 0; }
.span-2 { grid-column: span 1; }
.button-row { display: flex; flex-wrap: wrap; align-items: center; gap: .55rem; margin-top: .85rem; }
.button {
  min-height: 44px;
  padding: .65rem .95rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .4rem;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--surface-2);
  color: var(--text);
  font-weight: 750;
  font-size: .87rem;
  line-height: 1.25;
  text-decoration: none;
  cursor: pointer;
}
.button:hover { border-color: var(--primary); }
.button.primary { border-color: var(--primary-strong); background: var(--primary-strong); color: var(--primary-ink); }
.button.secondary { border-color: color-mix(in srgb, var(--teal) 50%, var(--line)); color: var(--teal); }
.button.ghost { background: transparent; }
.button.danger { border-color: color-mix(in srgb, var(--red) 50%, var(--line)); background: var(--red-bg); color: var(--red); }
.button.small { min-height: 38px; padding: .45rem .65rem; font-size: .78rem; }
.button.large { min-height: 52px; padding: .8rem 1.2rem; font-size: 1rem; }
.button:disabled, .button[aria-disabled="true"] { opacity: .45; cursor: not-allowed; border-color: var(--line); }
.button-row .button { flex: 0 1 auto; }
.link-button { padding: 0; border: 0; background: none; color: var(--primary); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }

.badge {
  display: inline-flex;
  align-items: center;
  gap: .25rem;
  max-width: 100%;
  padding: .25rem .5rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--muted);
  font-size: .69rem;
  font-weight: 800;
  line-height: 1.35;
}
.badge.primary { color: var(--primary); border-color: color-mix(in srgb, var(--primary) 40%, var(--line)); }
.badge.success { color: var(--green); border-color: color-mix(in srgb, var(--green) 40%, var(--line)); background: var(--green-bg); }
.badge.warning { color: var(--amber); border-color: color-mix(in srgb, var(--amber) 40%, var(--line)); }
.badge.danger { color: var(--red); border-color: color-mix(in srgb, var(--red) 40%, var(--line)); background: var(--red-bg); }
.badge-list { display: flex; flex-wrap: wrap; gap: .4rem; }

.mission { position: relative; overflow: hidden; }
.mission::after { content: ""; position: absolute; width: 180px; height: 180px; right: -90px; top: -90px; border: 32px solid color-mix(in srgb, var(--primary) 8%, transparent); border-radius: 50%; pointer-events: none; }
.mission-head { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr auto; gap: 1rem; align-items: start; }
.mission h1 { max-width: 750px; }
.mission-copy { max-width: 760px; }
.score-ring { width: 108px; text-align: center; flex: 0 0 auto; }
.score-ring svg { display: block; width: 100%; transform: rotate(-90deg); }
.score-ring circle { fill: none; stroke-width: 8; }
.score-ring .ring-bg { stroke: var(--surface-3); }
.score-ring .ring-value { stroke: var(--teal); stroke-linecap: round; transition: stroke-dashoffset .3s ease; }
.score-ring output { display: block; margin-top: -64px; margin-bottom: 36px; position: relative; font-size: 1.25rem; font-weight: 850; }
.score-ring span { display: block; margin-top: .2rem; color: var(--muted); font-size: .68rem; }
.stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: .55rem; margin-top: 1rem; }
.stat { min-width: 0; padding: .75rem; border: 1px solid var(--line); border-radius: var(--radius-sm); background: var(--surface-2); }
.stat strong { display: block; font-size: 1.15rem; line-height: 1.25; }
.stat span { display: block; margin-top: .2rem; color: var(--muted); font-size: .7rem; }
.stat.wide { grid-column: span 2; }
.current-banner { border-left: 4px solid var(--teal); }
.next-banner { border-left: 4px solid var(--primary); }
.live-countdown { font-size: 1.35rem; font-weight: 850; color: var(--text); font-variant-numeric: tabular-nums; }

.slot-list { display: grid; gap: 1rem; }
.slot-card { position: relative; margin: 0; scroll-margin-top: 85px; }
.slot-card.current { border-color: var(--teal); box-shadow: 0 0 0 1px color-mix(in srgb, var(--teal) 25%, transparent); }
.slot-card.completed { border-color: color-mix(in srgb, var(--green) 45%, var(--line)); }
.slot-head { display: flex; justify-content: space-between; align-items: flex-start; gap: .75rem; }
.slot-head h3 { margin: .25rem 0; font-size: 1.12rem; }
.slot-time { color: var(--primary); font-size: .82rem; font-weight: 850; font-variant-numeric: tabular-nums; white-space: nowrap; }
.slot-meta { color: var(--muted); font-size: .75rem; }
.break-row { display: flex; align-items: center; gap: .8rem; padding: .75rem 1rem; border: 1px dashed var(--line); border-radius: 13px; color: var(--muted); background: color-mix(in srgb, var(--surface) 55%, transparent); }
.break-row.current { border-color: var(--amber); color: var(--amber); }
.break-row .slot-time { min-width: 104px; }
.break-row strong { color: inherit; font-size: .86rem; }
.topic-box { margin: .9rem 0; padding: .8rem; border-radius: 12px; background: var(--surface-2); }
.topic-box p { margin: .25rem 0 0; }
.topic-list { margin: .45rem 0 0; padding-left: 1.2rem; color: var(--muted); }
.topic-list li { margin: .2rem 0; }
.micro-list { list-style: none; margin: .7rem 0; padding: 0; display: grid; gap: .45rem; }
.task-item { display: flex; align-items: flex-start; gap: .55rem; padding: .6rem .65rem; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-2); }
.task-item.done { opacity: .62; }
.task-item.done .task-text { text-decoration: line-through; }
.task-item.backlog { border-color: color-mix(in srgb, var(--red) 55%, var(--line)); background: color-mix(in srgb, var(--red) 5%, var(--surface)); }
.task-item input { width: 20px; height: 20px; margin: .15rem 0 0; flex: 0 0 auto; accent-color: var(--primary-strong); }
.task-text { flex: 1; min-width: 0; font-size: .85rem; overflow-wrap: anywhere; }
.task-actions { display: flex; gap: .2rem; }
.task-actions button { width: 34px; min-height: 34px; padding: 0; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); cursor: pointer; }
details { margin-top: .75rem; }
details > summary { min-height: 42px; display: flex; align-items: center; gap: .4rem; color: var(--primary); font-size: .84rem; font-weight: 800; cursor: pointer; }
details[open] > summary { margin-bottom: .55rem; }
.watch { padding: .8rem; border: 1px solid color-mix(in srgb, var(--amber) 35%, var(--line)); border-radius: 12px; background: color-mix(in srgb, var(--amber) 5%, var(--surface)); }
.watch h4 { color: var(--amber); margin-bottom: .45rem; }
.watch ul { margin: 0; padding-left: 1.15rem; color: var(--muted); font-size: .82rem; }
.watch li { margin: .35rem 0; }
.step-tip { padding: .75rem .8rem; border-left: 3px solid var(--teal); background: var(--surface-2); color: var(--muted); font-size: .82rem; }
.step-tip strong { display: block; color: var(--teal); margin-bottom: .2rem; }
.restriction { display: flex; align-items: flex-start; gap: .55rem; margin-top: .85rem; padding: .65rem; border: 1px solid var(--line); border-radius: 10px; font-size: .8rem; cursor: pointer; }
.restriction input { width: 20px; height: 20px; flex: 0 0 auto; accent-color: var(--primary-strong); }
.timer-box { margin-top: .85rem; padding: .9rem; border: 1px solid color-mix(in srgb, var(--primary) 45%, var(--line)); border-radius: 13px; background: var(--surface-2); text-align: center; }
.timer-display { display: block; font-size: clamp(2rem, 9vw, 3.2rem); line-height: 1.1; font-weight: 850; letter-spacing: -.04em; }
.timer-phase { color: var(--primary); font-size: .75rem; font-weight: 800; text-transform: uppercase; letter-spacing: .08em; }
.timer-note { margin: .4rem 0 0; font-size: .75rem; }
.cutshort-box { margin-top: .7rem; padding: .75rem; border-radius: 11px; background: var(--red-bg); }
.cutshort-box label { display: block; margin-bottom: .4rem; color: var(--red); font-size: .8rem; font-weight: 750; }

.field { display: grid; gap: .35rem; min-width: 0; margin-bottom: .8rem; }
.field > label, .field-label { color: var(--text); font-size: .8rem; font-weight: 750; }
.field small { font-size: .72rem; }
input, select, textarea {
  width: 100%;
  min-height: 44px;
  padding: .65rem .7rem;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-soft);
  color: var(--text);
}
textarea { min-height: 105px; resize: vertical; line-height: 1.5; }
input[type="checkbox"], input[type="radio"] { width: 20px; min-height: 20px; accent-color: var(--primary-strong); }
input[type="range"] { padding: 0; accent-color: var(--primary-strong); }
input::placeholder, textarea::placeholder { color: var(--faint); }
.form-grid { display: grid; grid-template-columns: 1fr; gap: 0 .8rem; }
.check { display: flex; align-items: flex-start; gap: .55rem; min-height: 44px; cursor: pointer; }
.check input { flex: 0 0 auto; margin-top: .15rem; }
.check span { font-size: .84rem; }
.check-list { display: grid; gap: .35rem; }
.inline-field { display: flex; align-items: end; gap: .5rem; }
.inline-field .field { flex: 1; }
.switch-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 52px; padding: .55rem 0; border-bottom: 1px solid var(--line); }
.switch-row:last-child { border-bottom: 0; }
.switch-row label { font-size: .86rem; font-weight: 700; }
.switch-row small { display: block; font-weight: 400; }
.switch-row input { width: 24px; height: 24px; flex: 0 0 auto; }

.tabs { display: flex; gap: .4rem; margin: 0 0 1rem; padding: .3rem; overflow-x: auto; border: 1px solid var(--line); border-radius: 13px; background: var(--surface); scrollbar-width: thin; }
.tab { min-height: 42px; flex: 1 0 auto; padding: .5rem .75rem; border: 0; border-radius: 9px; background: transparent; color: var(--muted); font-size: .8rem; font-weight: 750; cursor: pointer; }
.tab.active { background: var(--surface-3); color: var(--primary); }
.bar { height: 9px; overflow: hidden; border-radius: 999px; background: var(--surface-3); }
.bar > span { display: block; height: 100%; border-radius: inherit; background: var(--primary-strong); transition: width .25s ease; }
.bar.teal > span { background: var(--teal); }
.bar.amber > span { background: var(--amber); }
.mastery-row { padding: .8rem 0; border-bottom: 1px solid var(--line); }
.mastery-row:last-child { border-bottom: 0; }
.mastery-label { display: flex; justify-content: space-between; gap: .75rem; margin-bottom: .4rem; font-size: .84rem; }
.mastery-label span:last-child { color: var(--muted); white-space: nowrap; }
.table-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--line); border-radius: 12px; }
table { width: 100%; border-collapse: collapse; font-size: .8rem; }
th, td { padding: .65rem .6rem; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
th { background: var(--surface-2); color: var(--muted); font-size: .7rem; text-transform: uppercase; letter-spacing: .05em; }
tr:last-child td { border-bottom: 0; }
.matrix { min-width: 680px; }
.matrix th:not(:first-child), .matrix td:not(:first-child) { text-align: center; }
.matrix input { margin: 0; }
.chapter-row-title { min-width: 220px; }
.chapter-row-title strong { display: block; }
.chapter-row-title small { display: block; }
.status-select { min-width: 135px; }
.chart { width: 100%; min-height: 190px; }
.chart svg { display: block; width: 100%; height: auto; overflow: visible; }
.chart text { fill: var(--muted); font-family: inherit; font-size: 10px; }
.chart .chart-grid { stroke: var(--line); stroke-width: 1; }
.chart .chart-bar { fill: var(--primary-strong); }
.chart .chart-bar.alt { fill: var(--teal); }
.chart .chart-line { fill: none; stroke: var(--primary); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.chart .chart-point { fill: var(--surface); stroke: var(--primary); stroke-width: 2; }
.legend { display: flex; flex-wrap: wrap; gap: .8rem; color: var(--muted); font-size: .75rem; }
.legend span::before { content: ""; display: inline-block; width: 9px; height: 9px; margin-right: .3rem; border-radius: 3px; background: var(--primary); }
.legend span:nth-child(2)::before { background: var(--teal); }
.metric-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: .6rem; }
.metric { padding: .75rem; border-radius: 11px; background: var(--surface-2); }
.metric strong { display: block; font-size: 1.2rem; }
.metric span { color: var(--muted); font-size: .72rem; }
.rank-list { margin: 0; padding-left: 1.3rem; color: var(--muted); }
.rank-list li { margin: .4rem 0; }

.mistake-card { border-left: 4px solid var(--red); }
.mistake-card.resolved { border-left-color: var(--green); }
.mistake-card h3 { margin-bottom: .45rem; }
.mistake-grid { display: grid; gap: .65rem; }
.mistake-grid > div { padding: .65rem; border-radius: 10px; background: var(--surface-2); }
.mistake-grid strong { display: block; margin-bottom: .2rem; font-size: .72rem; color: var(--muted); text-transform: uppercase; letter-spacing: .05em; }
.mistake-grid p { margin: 0; font-size: .83rem; white-space: pre-wrap; overflow-wrap: anywhere; }
.review-row { display: flex; flex-wrap: wrap; gap: .35rem; margin-top: .7rem; }
.flashcard { min-height: 230px; display: grid; place-items: center; padding: 1.5rem; border: 1px solid color-mix(in srgb, var(--primary) 45%, var(--line)); border-radius: var(--radius); background: var(--surface-2); text-align: center; white-space: pre-wrap; overflow-wrap: anywhere; }
.flashcard strong { font-size: 1.25rem; }
.flashcard p { margin: .7rem 0 0; white-space: pre-wrap; }
.word-counter { font-size: 1.35rem; font-weight: 850; color: var(--primary); }
.fixture-result { display: grid; grid-template-columns: repeat(3, 1fr); gap: .6rem; margin-top: .8rem; }
.quick-ref { display: grid; gap: .8rem; }
.quick-ref > div { padding: .8rem; border-radius: 11px; background: var(--surface-2); }
.quick-ref ul { margin: .4rem 0 0; padding-left: 1.2rem; color: var(--muted); font-size: .82rem; }

.onboarding { max-width: 960px; margin: 0 auto; }
.onboarding-hero { padding: 1.4rem; border: 1px solid color-mix(in srgb, var(--primary) 45%, var(--line)); border-radius: var(--radius); background: var(--surface); }
.onboarding-section { margin-top: 1rem; padding: 1.1rem; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
.onboarding-section h2 { margin-bottom: .35rem; }
.onboarding-actions { position: sticky; bottom: 5.8rem; z-index: 20; margin-top: 1rem; padding: .8rem; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); background: color-mix(in srgb, var(--surface) 95%, transparent); box-shadow: var(--shadow); backdrop-filter: blur(14px); }
.weak-grid { display: grid; grid-template-columns: 1fr; gap: .35rem; max-height: 340px; overflow: auto; padding: .5rem; border: 1px solid var(--line); border-radius: 12px; }
.lockdown-list { counter-reset: lockdown; display: grid; gap: .6rem; padding: 0; list-style: none; }
.lockdown-list li { counter-increment: lockdown; padding: .75rem .75rem .75rem 2.7rem; position: relative; border-radius: 11px; background: var(--surface-2); color: var(--muted); font-size: .83rem; }
.lockdown-list li::before { content: counter(lockdown); position: absolute; left: .75rem; top: .75rem; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--surface-3); color: var(--primary); font-weight: 800; }
.directive { padding: .9rem; border: 1px solid color-mix(in srgb, var(--red) 40%, var(--line)); border-radius: 12px; background: var(--red-bg); color: var(--text); }
.directive strong { color: var(--red); }

.focus-screen { position: fixed; inset: 0; z-index: 100; overflow-y: auto; padding: max(1rem, env(safe-area-inset-top)) 1rem 2rem; background: var(--bg); }
.focus-inner { width: min(100%, 720px); min-height: calc(100vh - 3rem); margin: 0 auto; display: flex; flex-direction: column; justify-content: center; }
.focus-top { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
.focus-task { margin: 2rem 0 1rem; text-align: center; }
.focus-task h1 { font-size: clamp(1.5rem, 5vw, 2.3rem); }
.focus-timer { padding: 1.5rem .5rem; text-align: center; }
.focus-timer .timer-display { font-size: clamp(4rem, 20vw, 8rem); }
.focus-distraction { margin-top: 1rem; padding: 1rem; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
.focus-footer { margin-top: 1rem; color: var(--faint); text-align: center; font-size: .75rem; }
body.focus-active { overflow: hidden; }
body.winddown-dim #app, body.winddown-dim .topbar, body.winddown-dim .bottom-nav { filter: brightness(.45); }
.winddown-screen { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 1.2rem; background: rgb(3 7 15 / 88%); backdrop-filter: blur(8px); }
.winddown-card { width: min(100%, 580px); padding: 1.5rem; border: 1px solid #36445c; border-radius: 22px; background: #111b2e; color: #f3f6fc; box-shadow: var(--shadow); }
.winddown-card p { color: #b7c2d4; }
.winddown-card strong { color: #f3f6fc; }
.toast { position: fixed; z-index: 150; left: 50%; top: 82px; transform: translateX(-50%); width: min(calc(100% - 2rem), 560px); padding: .8rem 1rem; border: 1px solid var(--primary); border-radius: 12px; background: var(--surface-3); color: var(--text); box-shadow: var(--shadow); font-size: .86rem; text-align: center; }
.toast.warning { border-color: var(--amber); }
.toast.error { border-color: var(--red); }
.recovery-banner { width: min(calc(100% - 2rem), var(--max)); margin: 1rem auto -0.25rem; padding: .8rem 1rem; border: 1px solid var(--amber); border-radius: 12px; background: color-mix(in srgb, var(--amber) 8%, var(--surface)); color: var(--text); font-size: .84rem; }
.notice { padding: .75rem .85rem; border-left: 3px solid var(--primary); border-radius: 8px; background: var(--surface-2); color: var(--muted); font-size: .8rem; }
.notice.warning { border-left-color: var(--amber); }
.notice.danger { border-left-color: var(--red); }
.audit-question { margin-bottom: 1rem; padding: 1rem; border: 1px solid var(--line); border-radius: 13px; background: var(--surface-2); }
.audit-question h3 { font-size: .95rem; }
.audit-question textarea { background: var(--bg-soft); }
.word-hint { text-align: right; font-size: .72rem; color: var(--muted); }
.closing-score { font-size: clamp(3rem, 14vw, 6rem); line-height: 1; font-weight: 850; color: var(--teal); }
.snapshot-banner { padding: .7rem 1rem; background: var(--surface-3); color: var(--text); text-align: center; font-size: .8rem; }
.share-card-preview { padding: 1.2rem; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface-2); text-align: center; }
.badge-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: .6rem; }
.achievement { padding: .8rem; border: 1px solid var(--line); border-radius: 12px; background: var(--surface-2); text-align: center; }
.achievement.earned { border-color: var(--amber); }
.achievement .medal { display: block; font-size: 1.6rem; }
.achievement strong { display: block; font-size: .8rem; }
.achievement small { font-size: .67rem; }
.xp-track { margin: .7rem 0; }
.noscript { position: fixed; inset: auto 1rem 1rem; z-index: 300; padding: 1rem; background: var(--red-bg); color: var(--text); border: 1px solid var(--red); border-radius: 12px; }

@media (min-width: 640px) {
  #app { padding: 1.7rem 1.5rem 9rem; }
  .card { padding: 1.3rem; }
  .grid.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .form-grid.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .form-grid.three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .weak-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .metric-list { grid-template-columns: repeat(4, 1fr); }
  .badge-grid { grid-template-columns: repeat(4, 1fr); }
  .mistake-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .stat-grid { grid-template-columns: repeat(5, 1fr); }
  .stat.wide { grid-column: span 1; }
}
@media (min-width: 960px) {
  .topbar { padding-left: max(2rem, calc((100vw - var(--max)) / 2)); padding-right: max(2rem, calc((100vw - var(--max)) / 2)); }
  .grid.three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .grid.two .span-2, .grid.three .span-2 { grid-column: span 2; }
  .mission { padding: 1.7rem; }
  .bottom-nav { bottom: 1rem; }
  .global-timer { bottom: 6.4rem; }
  .slot-list { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
  .slot-list .break-row { min-height: 70px; }
  .onboarding-actions { bottom: 6.5rem; }
}
@media (max-width: 520px) {
  .brand > span:last-child { font-size: .88rem; }
  .offline-badge { display: none; }
  .days-pill { font-size: .68rem; padding: .3rem .5rem; }
  .install-button { display: none; }
  .mission-head { grid-template-columns: 1fr; }
  .score-ring { display: grid; grid-template-columns: 90px 1fr; align-items: center; width: 100%; text-align: left; }
  .score-ring svg { width: 90px; grid-row: span 2; }
  .score-ring output { margin: 0; align-self: end; }
  .score-ring span { margin: 0; align-self: start; }
  .stat-grid { grid-template-columns: repeat(3, 1fr); }
  .stat { padding: .6rem .5rem; }
  .stat strong { font-size: 1rem; }
  .slot-head { display: grid; }
  .slot-time { white-space: normal; }
  .global-timer { grid-template-columns: 1fr auto; }
  .global-timer > button { display: none; }
  .fixture-result { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { scroll-behavior: auto !important; transition: none !important; animation: none !important; }
}
@media print {
  .topbar, .bottom-nav, .global-timer, .button, .tabs, .toast { display: none !important; }
  body { background: #fff; color: #111; }
  #app { padding: 0; max-width: none; }
  .card { break-inside: avoid; border-color: #bbb; background: #fff; box-shadow: none; }
  p, small, .muted { color: #333; }
}
