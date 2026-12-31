/*
 * DomHouse Database Card
 * Card Lovelace per il custom component "Centro Controllo Database"
 * Salvatore Lentini · DomHouse.it  —  https://www.domhouse.it
 */
const CARD_VERSION = "1.0.1";
const DOMAIN = "centro_controllo_database";
const WEEKDAYS = ["lunedi", "martedi", "mercoledi", "giovedi", "venerdi", "sabato", "domenica"];

const I18N = {
  it: {
    title: "Database",
    standby: "Standby",
    running: "Repack in corso",
    size: "Dimensione",
    per_day: "/giorno",
    of_limit: "del limite",
    no_limit: "nessun limite",
    last: "Ultimo repack",
    next: "Prossimo",
    to_limit: "Al limite",
    never: "Mai",
    off: "Off",
    days_short: "g",
    days: "giorni",
    p_repack: "Repack",
    p_stats: "Statistiche",
    p_sched: "Programma",
    p_settings: "Impostazioni",
    before: "Prima",
    after: "Dopo",
    recovered: "Recuperati",
    duration: "Durata",
    result: "Esito",
    results: { ok: "Completato", timeout: "Timeout", errore: "Errore", interrotto: "Interrotto" },
    repack_now: "Repack adesso",
    confirm: "Tocca ancora per confermare",
    started: "Repack avviato",
    mean7: "Media 7 giorni",
    growth: "Crescita media",
    count: "Repack eseguiti",
    chart_empty: "Lo storico si riempie ogni giorno alle 23:59",
    sw_time: "Repack a orario",
    at: "Ora",
    weekdays: ["L", "M", "M", "G", "V", "S", "D"],
    interval: "Intervallo minimo",
    sw_size: "Repack a dimensione massima",
    max_size: "Dimensione massima",
    keep: "Giorni da mantenere",
    keep_help: "Dati conservati nel database dopo il purge",
    sw_notify: "Notifiche push",
    reset: "Reset statistiche",
    reset_confirm: "Tocca ancora per azzerare",
    not_found: "Entità di Centro Controllo Database non trovate. Installa e configura il custom component.",
  },
  en: {
    title: "Database",
    standby: "Standby",
    running: "Repack running",
    size: "Size",
    per_day: "/day",
    of_limit: "of limit",
    no_limit: "no limit",
    last: "Last repack",
    next: "Next",
    to_limit: "To limit",
    never: "Never",
    off: "Off",
    days_short: "d",
    days: "days",
    p_repack: "Repack",
    p_stats: "Statistics",
    p_sched: "Schedule",
    p_settings: "Settings",
    before: "Before",
    after: "After",
    recovered: "Recovered",
    duration: "Duration",
    result: "Result",
    results: { ok: "Completed", timeout: "Timeout", errore: "Error", interrotto: "Interrupted" },
    repack_now: "Repack now",
    confirm: "Tap again to confirm",
    started: "Repack started",
    mean7: "7-day average",
    growth: "Avg growth",
    count: "Repacks",
    chart_empty: "History fills up every day at 23:59",
    sw_time: "Scheduled repack",
    at: "Time",
    weekdays: ["M", "T", "W", "T", "F", "S", "S"],
    interval: "Minimum interval",
    sw_size: "Repack on max size",
    max_size: "Maximum size",
    keep: "Days to keep",
    keep_help: "Data kept in the database after purge",
    sw_notify: "Push notifications",
    reset: "Reset statistics",
    reset_confirm: "Tap again to reset",
    not_found: "Centro Controllo Database entities not found. Install and configure the custom component.",
  },
};

// nome interno -> translation_key del component
const KEYS = {
  size: "dimensione_db",
  status: "stato",
  result: "esito_ultimo_repack",
  last: "ultimo_repack",
  next: "prossimo_repack",
  before: "dimensione_prima_repack",
  recovered: "spazio_recuperato",
  duration: "durata_repack",
  avgGrowth: "crescita_media",
  mean7: "media_7_giorni",
  toLimit: "giorni_al_limite",
  count: "totale_repack",
  running: "repack_in_corso",
  swTime: "repack_orario",
  swSize: "repack_dimensione",
  swNotify: "notifiche",
  maxSize: "dimensione_massima",
  keepDays: "giorni_da_mantenere",
  interval: "intervallo_minimo",
  time: "ora_repack",
  btnRepack: "repack_ora",
  btnReset: "reset_statistiche",
};
WEEKDAYS.forEach((d) => (KEYS[`day_${d}`] = `giorno_${d}`));

const PANELS = [
  { id: "repack", icon: "mdi:database-refresh", label: "p_repack" },
  { id: "stats", icon: "mdi:chart-line", label: "p_stats" },
  { id: "sched", icon: "mdi:calendar-clock", label: "p_sched" },
  { id: "settings", icon: "mdi:cog", label: "p_settings" },
];

const DEFAULTS = { chart_days: 14, pannello_aperto: "nessuno" };

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function fmtSize(mb) {
  if (mb === null || mb === undefined) return "—";
  if (Math.abs(mb) >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb.toFixed(Math.abs(mb) >= 100 ? 0 : 1)} MB`;
}
function fmtDur(s) {
  if (s === null) return "—";
  const m = Math.floor(s / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : m ? `${m} min ${Math.round(s % 60)} s` : `${Math.round(s)} s`;
}

class DomHouseDatabaseCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._panel = null;
    this._confirm = null;
    this._sig = "";
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    this.shadowRoot.addEventListener("change", (ev) => this._onChange(ev));
  }

  static getConfigElement() {
    return document.createElement("domhouse-database-card-editor");
  }
  static getStubConfig() {
    return { title: "Database" };
  }

  setConfig(config) {
    this._config = { ...DEFAULTS, ...(config || {}) };
    const p = this._config.pannello_aperto;
    this._panel = PANELS.some((x) => x.id === p) ? p : null;
    this._sig = "";
    if (this._hass) this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._map = this._resolve(hass);
    const sig =
      Object.values(this._map)
        .map((id) => {
          const s = hass.states[id];
          return s ? `${s.state}|${s.last_updated}` : "";
        })
        .join(";") + `|${hass.language}|${this._confirm}|${this._panel}`;
    if (sig === this._sig) return;
    this._sig = sig;
    this._render();
  }

  getCardSize() {
    return 5;
  }
  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  get _t() {
    return I18N[(this._hass?.language || "it").slice(0, 2)] || I18N.en;
  }

  _resolve(hass) {
    const reg = hass.entities || {};
    let deviceId = null;
    if (this._config?.entity && reg[this._config.entity]) deviceId = reg[this._config.entity].device_id;
    const byKey = {};
    for (const [id, e] of Object.entries(reg)) {
      if (e.platform !== DOMAIN || !e.translation_key) continue;
      if (deviceId && e.device_id !== deviceId) continue;
      byKey[e.translation_key] = id;
    }
    if (this._config?.entity) byKey[KEYS.size] = this._config.entity;
    const map = {};
    for (const [name, key] of Object.entries(KEYS)) if (byKey[key]) map[name] = byKey[key];
    return map;
  }

  _st(n) {
    const id = this._map?.[n];
    return id ? this._hass.states[id] : undefined;
  }
  _val(n) {
    const s = this._st(n);
    return !s || s.state === "unknown" || s.state === "unavailable" ? null : s.state;
  }
  _on(n) {
    return this._val(n) === "on";
  }

  _rel(iso, short = false) {
    if (!iso) return null;
    const d = new Date(iso);
    if (isNaN(d)) return null;
    const diff = (d - Date.now()) / 1000;
    if (short) {
      const days = Math.round(Math.abs(diff) / 86400);
      if (days === 0) return diff < 0 ? (this._hass.language?.startsWith("en") ? "today" : "oggi") : `${Math.max(1, Math.round(Math.abs(diff) / 3600))}h`;
      return `${days} ${this._t.days_short}`;
    }
    const rtf = new Intl.RelativeTimeFormat(this._hass.language || "it", { numeric: "auto" });
    const a = Math.abs(diff);
    if (a < 3600) return rtf.format(Math.round(diff / 60), "minute");
    if (a < 86400) return rtf.format(Math.round(diff / 3600), "hour");
    return rtf.format(Math.round(diff / 86400), "day");
  }
  _dt(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleString(this._hass.language || "it", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  }

  _fire(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }

  _setConfirm(key) {
    clearTimeout(this._confirmTimer);
    this._confirm = key;
    if (key)
      this._confirmTimer = setTimeout(() => {
        this._confirm = null;
        this._sig = "";
        this.hass = this._hass;
      }, 3500);
    this._sig = "";
    this.hass = this._hass;
  }

  _onClick(ev) {
    const el = ev.target.closest("[data-action]");
    if (!el || !this._hass) return;
    const { action, target } = el.dataset;
    const id = this._map[target];
    switch (action) {
      case "panel":
        this._panel = this._panel === target ? null : target;
        this._sig = "";
        this.hass = this._hass;
        break;
      case "more":
        if (id) this._fire("hass-more-info", { entityId: id });
        break;
      case "toggle":
        if (id) this._hass.callService("switch", "toggle", { entity_id: id });
        break;
      case "press":
        if (!id) return;
        if (this._confirm !== target) return this._setConfirm(target);
        this._hass.callService("button", "press", { entity_id: id });
        if (target === "btnRepack") this._fire("hass-notification", { message: this._t.started });
        this._setConfirm(null);
        break;
    }
  }

  _onChange(ev) {
    const el = ev.target.closest("[data-set]");
    if (!el || !this._hass) return;
    const id = this._map[el.dataset.set];
    if (!id) return;
    if (el.type === "time") {
      if (el.value) this._hass.callService("time", "set_value", { entity_id: id, time: `${el.value}:00`.slice(0, 8) });
    } else {
      const v = num(el.value);
      if (v !== null) this._hass.callService("number", "set_value", { entity_id: id, value: v });
    }
  }

  /* ----------------------------------------------------------- pezzi UI */

  _dbSvg(running, lvl) {
    // cilindro database animato: 3 dischi con LED, frecce di sync quando gira
    const disk = (y, i) => `
      <g class="disk" style="--i:${i}">
        <path d="M18 ${y} v14 a30 9 0 0 0 60 0 v-14" class="body"/>
        <ellipse cx="48" cy="${y}" rx="30" ry="9" class="top"/>
        <circle cx="66" cy="${y + 14}" r="2.2" class="led"/>
        <rect x="26" y="${y + 12}" width="22" height="2.4" rx="1.2" class="slot"/>
      </g>`;
    return `
      <svg class="db ${running ? "run" : ""} lvl-${lvl}" viewBox="0 0 96 96">
        ${running ? `<g class="sync"><path d="M48 6 a42 42 0 0 1 40 30" /><path d="M48 90 a42 42 0 0 1 -40 -30"/><path d="M84 28 l4 8 l-9 -1" class="tip"/><path d="M12 68 l-4 -8 l9 1" class="tip"/></g>` : ""}
        ${disk(56, 2)}${disk(40, 1)}${disk(24, 0)}
      </svg>`;
  }

  _ring(pct, lvl, running, t) {
    const r = 30, c = 2 * Math.PI * r;
    const p = pct === null ? 0 : pct;
    return `
      <div class="ring lvl-${lvl} ${running ? "run" : ""}" data-action="more" data-target="maxSize">
        <svg viewBox="0 0 76 76">
          <circle cx="38" cy="38" r="${r}" class="trk"/>
          <circle cx="38" cy="38" r="${r}" class="val" stroke-dasharray="${((p / 100) * c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 38 38)"/>
        </svg>
        <div class="rt"><b>${pct === null ? "—" : `${pct.toFixed(0)}%`}</b><span>${esc(pct === null ? t.no_limit : t.of_limit)}</span></div>
      </div>`;
  }

  _switchRow(target, label, extra = "") {
    if (!this._map[target]) return "";
    const on = this._on(target);
    return `
      <div class="row">
        <span class="rl">${esc(label)}</span>
        ${extra}
        <button class="tg ${on ? "on" : ""}" data-action="toggle" data-target="${target}" aria-pressed="${on}"><i></i></button>
      </div>`;
  }

  _numRow(target, label, unit, help = "") {
    if (!this._map[target]) return "";
    const s = this._st(target);
    const a = s?.attributes || {};
    return `
      <div class="row">
        <span class="rl">${esc(label)}${help ? `<small>${esc(help)}</small>` : ""}</span>
        <label class="inp"><input type="number" inputmode="numeric" data-set="${target}" value="${esc(num(s?.state) ?? "")}"
          min="${a.min ?? 0}" max="${a.max ?? 999999}" step="${a.step ?? 1}"><em>${esc(unit)}</em></label>
      </div>`;
  }

  _chart(t) {
    const hist = this._st("mean7")?.attributes?.storico || {};
    const n = Math.max(7, Math.min(30, parseInt(this._config.chart_days, 10) || 14));
    const pts = Object.entries(hist)
      .map(([d, v]) => [d, num(v)])
      .filter(([, v]) => v !== null)
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .slice(-n);
    if (pts.length < 2) return `<div class="chart empty">${esc(t.chart_empty)}</div>`;
    const W = 300, H = 64, P = 4;
    const vals = pts.map((p) => p[1]);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const max = num(this._val("maxSize"));
    const showMax = max > 0 && max <= hi * 1.3;
    if (showMax) hi = Math.max(hi, max);
    const pad = (hi - lo) * 0.12 || 1;
    lo -= pad;
    hi += pad;
    const x = (i) => P + (i * (W - 2 * P)) / (pts.length - 1);
    const y = (v) => H - P - ((v - lo) / (hi - lo)) * (H - 2 * P);
    const line = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p[1]).toFixed(1)}`).join(" ");
    const last = pts[pts.length - 1];
    const fd = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
    return `
      <div class="chart">
        <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
          <defs><linearGradient id="dhg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="var(--dh-brand)" stop-opacity=".32"/><stop offset="1" stop-color="var(--dh-brand)" stop-opacity="0"/>
          </linearGradient></defs>
          ${showMax ? `<line x1="0" x2="${W}" y1="${y(max).toFixed(1)}" y2="${y(max).toFixed(1)}" class="mx"/>` : ""}
          <path d="${line} L${x(pts.length - 1)},${H} L${x(0)},${H} Z" fill="url(#dhg)"/>
          <path d="${line}" class="ln"/>
        </svg>
        <span class="dot" style="left:${((x(pts.length - 1) / W) * 100).toFixed(2)}%;top:${y(last[1]).toFixed(1)}px"></span>
        <div class="ax"><span>${fd(pts[0][0])}</span><span>${esc(fmtSize(Math.min(...vals)))} – ${esc(fmtSize(Math.max(...vals)))}</span><span>${fd(last[0])}</span></div>
      </div>`;
  }

  _panelHtml(t, running) {
    const tile = (target, label, value, cls = "") =>
      `<div class="tile ${cls}" data-action="more" data-target="${target}"><span>${esc(label)}</span><b>${value}</b></div>`;

    if (this._panel === "repack") {
      const result = this._val("result");
      const before = num(this._val("before"));
      const recovered = num(this._val("recovered"));
      const after = before !== null && recovered !== null ? before - recovered : null;
      const conf = this._confirm === "btnRepack";
      return `
        <div class="tiles t4">
          ${tile("before", t.before, esc(fmtSize(before)))}
          ${tile("recovered", t.after, esc(fmtSize(after)))}
          ${tile("recovered", t.recovered, esc(fmtSize(recovered)), "good")}
          ${tile("duration", t.duration, esc(fmtDur(num(this._val("duration")))))}
        </div>
        <div class="meta" data-action="more" data-target="result">
          <span>${esc(t.result)}: <b class="${result === "ok" ? "okc" : result ? "badc" : ""}">${esc(result ? t.results[result] || result : "—")}</b></span>
          <span>${esc(this._dt(this._val("last")))}</span>
        </div>
        ${this._map.btnRepack ? `
        <button class="act ${conf ? "warn" : ""}" data-action="press" data-target="btnRepack" ${running ? "disabled" : ""}>
          <ha-icon icon="${running ? "mdi:database-sync" : conf ? "mdi:alert-circle-outline" : "mdi:database-refresh"}"></ha-icon>
          <span>${esc(running ? `${t.running}…` : conf ? t.confirm : t.repack_now)}</span>
        </button>` : ""}`;
    }

    if (this._panel === "stats") {
      const avg = num(this._val("avgGrowth"));
      return `
        ${this._chart(t)}
        <div class="tiles t3">
          ${tile("mean7", t.mean7, esc(fmtSize(num(this._val("mean7")))))}
          ${tile("avgGrowth", t.growth, avg === null ? "—" : `+${esc(fmtSize(avg))}`)}
          ${tile("count", t.count, esc(this._val("count") ?? "—"))}
        </div>`;
    }

    if (this._panel === "sched") {
      const tv = (this._val("time") || "").slice(0, 5);
      const days = WEEKDAYS.map((d, i) => {
        const k = `day_${d}`;
        if (!this._map[k]) return "";
        return `<button class="wd ${this._on(k) ? "on" : ""}" data-action="toggle" data-target="${k}">${esc(t.weekdays[i])}</button>`;
      }).join("");
      return `
        <div class="grp">
          ${this._switchRow("swTime", t.sw_time, this._map.time ? `<label class="inp tm"><input type="time" data-set="time" value="${esc(tv)}"></label>` : "")}
          ${days ? `<div class="wds">${days}</div>` : ""}
          ${this._numRow("interval", t.interval, t.days)}
        </div>
        <div class="grp">
          ${this._switchRow("swSize", t.sw_size)}
          ${this._numRow("maxSize", t.max_size, "MB")}
        </div>`;
    }

    if (this._panel === "settings") {
      const conf = this._confirm === "btnReset";
      return `
        <div class="grp">
          ${this._numRow("keepDays", t.keep, t.days, t.keep_help)}
          ${this._switchRow("swNotify", t.sw_notify)}
        </div>
        ${this._map.btnReset ? `
        <button class="act ghost ${conf ? "warn" : ""}" data-action="press" data-target="btnReset">
          <ha-icon icon="${conf ? "mdi:alert-circle-outline" : "mdi:restore"}"></ha-icon>
          <span>${esc(conf ? t.reset_confirm : t.reset)}</span>
        </button>` : ""}`;
    }
    return "";
  }

  _render() {
    if (!this._config || !this._hass) return;
    const t = this._t;
    if (!this._map.size) {
      this.shadowRoot.innerHTML = `${STYLE}<ha-card><div class="wrap nf"><ha-icon icon="mdi:database-alert"></ha-icon><span>${esc(t.not_found)}</span></div></ha-card>`;
      return;
    }

    const size = num(this._val("size"));
    const max = num(this._val("maxSize"));
    const running = this._on("running") || this._val("status") === "in_corso";
    const avg = num(this._val("avgGrowth"));
    const toLimit = num(this._val("toLimit"));
    const pct = size !== null && max > 0 ? Math.min(100, (size / max) * 100) : null;
    const lvl = running ? "run" : pct === null ? "ok" : pct >= 90 ? "bad" : pct >= 70 ? "mid" : "ok";
    const nextIso = this._val("next");

    const buttons = PANELS.map(
      (p) => `<button class="nb" type="button" data-action="panel" data-target="${p.id}" aria-expanded="${this._panel === p.id}" title="${esc(t[p.label])}" aria-label="${esc(t[p.label])}">
          <ha-icon icon="${p.icon}"></ha-icon></button>`
    ).join("");

    this.shadowRoot.innerHTML = `${STYLE}
      <ha-card>
        <div class="wrap">
          <div class="hd">
            <div class="nm">${esc(this._config.title || t.title)}</div>
            <div class="st ${running ? "run" : ""}" data-action="more" data-target="status"><i></i>${esc(running ? t.running : t.standby)}</div>
          </div>

          <div class="hero">
            <div class="hl" data-action="more" data-target="size">
              <span class="lb">${esc(t.size)}</span>
              <b class="big">${esc(fmtSize(size))}</b>
              <span class="sm">${avg === null ? "&nbsp;" : `+${esc(fmtSize(avg))}${esc(t.per_day)}`}</span>
            </div>
            <div class="hc">${this._dbSvg(running, lvl)}</div>
            <div class="hr">${this._ring(pct, lvl, running, t)}</div>
          </div>

          <div class="strip">
            <div data-action="more" data-target="last"><span>${esc(t.last)}</span><b>${esc(this._rel(this._val("last")) || t.never)}</b></div>
            <div data-action="more" data-target="next"><span>${esc(t.next)}</span><b>${esc(this._rel(nextIso) || t.off)}</b></div>
            <div data-action="more" data-target="toLimit"><span>${esc(t.to_limit)}</span><b>${toLimit === null ? "—" : `${toLimit} ${esc(t.days_short)}`}</b></div>
          </div>

          <div class="nbs">${buttons}</div>
          ${this._panel ? `<div class="pn"><div class="pt">${esc(t[PANELS.find((p) => p.id === this._panel).label])}</div>${this._panelHtml(t, running)}</div>` : ""}
        </div>
      </ha-card>`;
  }
}

const STYLE = `<style>
  :host {
    --dh-text: var(--primary-text-color, #212121);
    --dh-sub: var(--secondary-text-color, #727272);
    --dh-brand: var(--primary-color, #03a9f4);
    --dh-tile: color-mix(in srgb, var(--dh-text) 6%, transparent);
    --dh-tile2: color-mix(in srgb, var(--dh-text) 11%, transparent);
    --dh-edge: color-mix(in srgb, var(--dh-text) 16%, transparent);
    --dh-ok: #43a047; --dh-mid: #fb8c00; --dh-bad: #e53935;
  }
  ha-card { overflow: hidden; }
  .wrap { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 10px; color: var(--dh-text); }
  .nf { flex-direction: row; align-items: center; color: var(--dh-sub); }
  [data-action] { cursor: pointer; }
  .lvl-ok { --dh-c: var(--dh-ok); } .lvl-mid { --dh-c: var(--dh-mid); } .lvl-bad { --dh-c: var(--dh-bad); } .lvl-run { --dh-c: var(--dh-brand); }

  .hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .nm { font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .st { display: flex; align-items: center; gap: 6px; font-size: 11px; padding: 3px 9px; border-radius: 99px;
        border: 1px solid var(--dh-edge); color: var(--dh-sub); white-space: nowrap; }
  .st i { width: 7px; height: 7px; border-radius: 50%; background: var(--dh-ok); }
  .st.run { color: var(--dh-brand); border-color: color-mix(in srgb, var(--dh-brand) 50%, transparent); }
  .st.run i { background: var(--dh-brand); animation: blink 1s ease-in-out infinite; }

  .hero { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 6px; }
  .hl { display: flex; flex-direction: column; min-width: 0; }
  .lb { font-size: 11px; color: var(--dh-sub); }
  .big { font-size: 22px; font-weight: 700; line-height: 1.15; white-space: nowrap; }
  .sm { font-size: 11px; color: var(--dh-sub); white-space: nowrap; }
  .hr { display: flex; justify-content: flex-end; }

  .db { width: 92px; height: 92px; display: block; overflow: visible; }
  .db .body { fill: color-mix(in srgb, var(--dh-c) 22%, transparent); stroke: var(--dh-c); stroke-width: 1.6; }
  .db .top { fill: color-mix(in srgb, var(--dh-c) 38%, transparent); stroke: var(--dh-c); stroke-width: 1.6; }
  .db .slot { fill: color-mix(in srgb, var(--dh-c) 55%, transparent); }
  .db .led { fill: var(--dh-c); animation: led 2.4s ease-in-out infinite; animation-delay: calc(var(--i) * .8s); }
  .db.run .led { animation-duration: .5s; animation-delay: calc(var(--i) * .17s); }
  .db.run .disk { animation: bob 1.2s ease-in-out infinite; animation-delay: calc(var(--i) * .15s); }
  .db .sync { fill: none; stroke: var(--dh-brand); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round;
              transform-origin: 48px 48px; animation: spin 2.2s linear infinite; opacity: .85; }
  @keyframes led { 0%,100% { opacity: .35; } 50% { opacity: 1; } }
  @keyframes bob { 50% { transform: translateY(-2px); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes blink { 50% { opacity: .25; } }

  .ring { position: relative; width: 76px; height: 76px; }
  .ring svg { width: 100%; height: 100%; }
  .ring .trk { fill: none; stroke: var(--dh-tile2); stroke-width: 7; }
  .ring .val { fill: none; stroke: var(--dh-c); stroke-width: 7; stroke-linecap: round; transition: stroke-dasharray .6s ease; }
  .ring.run .val { stroke-dasharray: 40 150.8 !important; animation: spin 1.4s linear infinite; transform-origin: 38px 38px; }
  .rt { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; }
  .rt b { font-size: 16px; font-weight: 700; }
  .rt span { font-size: 9px; color: var(--dh-sub); }

  .strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .strip > div { background: var(--dh-tile); border-radius: 9px; padding: 6px 8px; min-width: 0; }
  .strip span, .tile span { display: block; font-size: 10px; color: var(--dh-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .strip b { display: block; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  button { font: inherit; color: inherit; }
  .nbs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .nb { height: 32px; display: grid; place-items: center; padding: 0; cursor: pointer;
        background: transparent; color: var(--dh-text); border: 1px solid var(--dh-edge); border-radius: 9px; transition: all .15s; }
  .nb ha-icon { --mdc-icon-size: 17px; display: flex; }
  .nb:hover { border-color: color-mix(in srgb, var(--dh-brand) 55%, var(--dh-edge)); }
  .nb[aria-expanded="true"] { border-color: var(--dh-brand); color: var(--dh-brand); background: color-mix(in srgb, var(--dh-brand) 10%, transparent); }

  .pn { display: flex; flex-direction: column; gap: 8px; animation: fade .2s ease; }
  @keyframes fade { from { opacity: 0; transform: translateY(-4px); } }
  .pt { font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--dh-sub); }
  .tiles { display: grid; gap: 6px; }
  .t4 { grid-template-columns: repeat(4, 1fr); } .t3 { grid-template-columns: repeat(3, 1fr); }
  .tile { background: var(--dh-tile); border-radius: 9px; padding: 7px 8px; min-width: 0; }
  .tile b { display: block; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile.good b { color: var(--dh-ok); }
  .meta { display: flex; justify-content: space-between; font-size: 11px; color: var(--dh-sub); padding: 0 2px; }
  .okc { color: var(--dh-ok); } .badc { color: var(--dh-bad); }

  .act { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 9px; border-radius: 9px; cursor: pointer;
         border: 1px solid var(--dh-brand); background: var(--dh-brand); color: var(--text-primary-color, #fff); font-weight: 600; font-size: 13px; }
  .act ha-icon { --mdc-icon-size: 18px; }
  .act.ghost { background: transparent; color: var(--dh-text); border-color: var(--dh-edge); font-weight: 500; }
  .act.warn { background: var(--dh-mid); border-color: var(--dh-mid); color: #fff; }
  .act[disabled] { opacity: .55; cursor: default; }

  .chart { position: relative; }
  .chart svg { width: 100%; height: 64px; display: block; overflow: visible; }
  .chart .ln { fill: none; stroke: var(--dh-brand); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .chart .mx { stroke: var(--dh-bad); stroke-width: 1; stroke-dasharray: 4 3; opacity: .75; vector-effect: non-scaling-stroke; }
  .chart .dot { position: absolute; width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%; background: var(--dh-brand); }
  .chart .ax { display: flex; justify-content: space-between; font-size: 10px; color: var(--dh-sub); margin-top: 3px; }
  .chart.empty { padding: 12px; text-align: center; font-size: 11px; color: var(--dh-sub); border: 1px dashed var(--dh-edge); border-radius: 9px; }

  .grp { background: var(--dh-tile); border-radius: 9px; padding: 4px 10px; display: flex; flex-direction: column; }
  .row { display: flex; align-items: center; gap: 8px; min-height: 38px; }
  .row + .row, .wds + .row { border-top: 1px solid var(--dh-edge); }
  .rl { flex: 1; font-size: 13px; min-width: 0; }
  .rl small { display: block; font-size: 10px; color: var(--dh-sub); }
  .tg { width: 36px; height: 20px; border-radius: 99px; border: none; padding: 0; position: relative; cursor: pointer; flex: none;
        background: var(--dh-tile2); transition: background .2s; }
  .tg i { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff;
          box-shadow: 0 1px 2px rgba(0,0,0,.3); transition: left .2s; }
  .tg.on { background: var(--dh-brand); } .tg.on i { left: 18px; }
  .inp { display: flex; align-items: center; gap: 4px; border: 1px solid var(--dh-edge); border-radius: 7px; padding: 3px 7px; }
  .inp input { width: 62px; border: none; background: transparent; color: var(--dh-text); font: inherit; font-size: 13px; text-align: right; outline: none; }
  .inp.tm input { width: auto; text-align: left; color-scheme: light dark; }
  .inp em { font-style: normal; font-size: 11px; color: var(--dh-sub); }
  .wds { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; padding: 2px 0 8px; }
  .wd { aspect-ratio: 1; max-height: 32px; border-radius: 50%; border: 1px solid var(--dh-edge); background: transparent; cursor: pointer;
        font-size: 12px; font-weight: 600; color: var(--dh-sub); padding: 0; }
  .wd.on { background: var(--dh-brand); border-color: var(--dh-brand); color: var(--text-primary-color, #fff); }
  @media (max-width: 360px) { .t4 { grid-template-columns: repeat(2, 1fr); } .big { font-size: 19px; } .db { width: 78px; height: 78px; } }
</style>`;

/* ---------------------------------------------------------------- editor */

const EDITOR_SCHEMA = [
  { name: "title", selector: { text: {} } },
  { name: "entity", selector: { entity: { filter: { integration: DOMAIN, domain: "sensor" } } } },
  {
    name: "pannello_aperto",
    selector: {
      select: {
        mode: "dropdown",
        options: ["nessuno", "repack", "stats", "sched", "settings"].map((v) => ({ value: v, label: v })),
      },
    },
  },
  { name: "chart_days", selector: { number: { min: 7, max: 30, step: 1, mode: "slider" } } },
];

const EDITOR_LABELS = {
  it: {
    title: "Titolo",
    entity: "Sensore dimensione (opzionale, trovato in automatico)",
    pannello_aperto: "Pulsante aperto all'avvio",
    chart_days: "Giorni nel grafico",
    opts: { nessuno: "Nessuno", repack: "Repack", stats: "Statistiche", sched: "Programma", settings: "Impostazioni" },
  },
  en: {
    title: "Title",
    entity: "Size sensor (optional, auto-detected)",
    pannello_aperto: "Button open on load",
    chart_days: "Days in chart",
    opts: { nessuno: "None", repack: "Repack", stats: "Statistics", sched: "Schedule", settings: "Settings" },
  },
};

class DomHouseDatabaseCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...DEFAULTS, ...config };
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    else this._render();
  }
  _render() {
    if (!this._hass || !this._config) return;
    const L = EDITOR_LABELS[(this._hass.language || "it").slice(0, 2)] || EDITOR_LABELS.en;
    if (!this._form) {
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>
          .credit { text-align: center; font-size: 12px; color: var(--secondary-text-color); margin-top: 20px; padding-bottom: 4px; }
          .credit a { color: inherit; text-decoration: none; }
        </style>
        <div id="form"></div>
        <div class="credit"><a href="https://www.domhouse.it" target="_blank" rel="noopener">Salvatore Lentini · DomHouse.it</a> · v${CARD_VERSION}</div>`;
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._config = ev.detail.value;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
      });
      root.getElementById("form").appendChild(this._form);
    }
    const schema = JSON.parse(JSON.stringify(EDITOR_SCHEMA));
    schema[2].selector.select.options.forEach((o) => (o.label = L.opts[o.value] || o.value));
    this._form.hass = this._hass;
    this._form.schema = schema;
    this._form.data = this._config;
    this._form.computeLabel = (s) => L[s.name] || s.name;
  }
}

customElements.define("domhouse-database-card", DomHouseDatabaseCard);
customElements.define("domhouse-database-card-editor", DomHouseDatabaseCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "domhouse-database-card",
  name: "DomHouse Database Card",
  description: "Dimensione, storico e repack del database (Centro Controllo Database)",
  preview: true,
  documentationURL: "https://github.com/SalvatoreITA/domhouse-database-card",
});

console.info(
  `%c DOMHOUSE DATABASE CARD %c v${CARD_VERSION} `,
  "color:#fff;background:#03a9f4;font-weight:700;border-radius:4px 0 0 4px;padding:2px 4px",
  "color:#03a9f4;background:#fff;font-weight:700;border-radius:0 4px 4px 0;padding:2px 4px"
);
