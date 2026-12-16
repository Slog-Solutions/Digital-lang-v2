/**
 * Package-specific completion adapters for static Language Games packages.
 *
 * The sandboxed game iframe can only talk to the portal through the verified
 * `{source:'lab-language-game', type:'session-complete'}` envelope produced by
 * `window.LabLanguageGame.reportProgress` (see `buildRuntimeBridgeScript`). Static third-party
 * games do not know about that envelope, so for packages whose metadata declares a supported
 * adapter we hook the game's *own* completion event and translate its genuine values.
 * Nothing is reported unless the game itself signals that a round finished.
 */

export type RuntimeProgressAdapterName = 'match-save-score' | 'whichone-save-score' | 'arcade-game-over';

export interface RuntimeProgressAdapterConfig {
  adapter: RuntimeProgressAdapterName;
  /** Arcade-only: completion detection hints confirmed by per-game runtime inspection. */
  signal?: {
    completeModalIds: string[];
    timeUpModalIds?: string[];
    scoreSelector?: string;
    timeUpScoreSelector?: string;
    /**
     * Some games reuse one modal for both outcomes. When set, the "complete" modal counts as a
     * finished round only if the text of `completeTextSelector` equals `completeText`; otherwise the
     * round is reported as ended early / timed out.
     */
    completeTextSelector?: string;
    completeText?: string;
    /** Element holding the game's own elapsed-time text (seconds or mm:ss); used for durationSec when present. */
    durationSelector?: string;
    /** Declares what the reported score means (recorded in submission metadata), e.g. 'accuracy-percent'. */
    scoreKind?: string;
    /**
     * Selector of the game's own "End Game" button. A round that ends because the player pressed it was
     * abandoned (not completed and not timed out), so it is NOT reported.
     */
    endButtonSelector?: string;
  };
}

export type RuntimeCompatFlag = 'sandbox-service-worker-stub' | 'bootstrap-late-binding';
const COMPAT_FLAGS = new Set<string>(['sandbox-service-worker-stub', 'bootstrap-late-binding']);

/** Package-level sandbox compatibility shims declared in `package.metadata.runtimeCompat`. */
export function parseRuntimeCompat(packageMetadata: unknown): RuntimeCompatFlag[] {
  if (!packageMetadata || typeof packageMetadata !== 'object' || Array.isArray(packageMetadata)) return [];
  const raw = (packageMetadata as Record<string, unknown>).runtimeCompat;
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is RuntimeCompatFlag => typeof v === 'string' && COMPAT_FLAGS.has(v));
}

/**
 * Sandboxed (opaque-origin) frames throw SecurityError on `navigator.serviceWorker`; PWA bootstrap
 * code in some static packages then aborts its script. Offer an inert stub instead (only when the
 * real property is inaccessible), so no service worker is ever registered.
 */
export function buildCompatScript(flags: readonly RuntimeCompatFlag[]): string {
  const parts: string[] = [];
  if (flags.includes('sandbox-service-worker-stub')) {
    parts.push(
      `<script>(function(){try{void navigator.serviceWorker;}catch(e){try{Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{controller:null,ready:new Promise(function(){}),register:function(){return Promise.reject(new Error('Service workers are disabled in the sandboxed game viewer'));},getRegistration:function(){return Promise.resolve(undefined);},getRegistrations:function(){return Promise.resolve([]);},addEventListener:function(){},removeEventListener:function(){}}});}catch(_){}}})();</script>`,
    );
  }
  if (flags.includes('bootstrap-late-binding')) {
    // Some Drupal-aggregated bundles invoke `(function($,Drupal,bootstrap,once){...})(jQuery,Drupal,bootstrap,once)`
    // BEFORE the Bootstrap 5 build later in the very same file assigns `window.bootstrap`, which throws a
    // ReferenceError. The package already contains that build (no CDN involved). This stand-in is read at the
    // call site, forwards every property access to the real object once the bundle has defined it, and is
    // replaced by the real object as soon as it exists.
    parts.push(
      `<script>(function(){try{if(typeof window.bootstrap!=='undefined')return;var real;var stub=new Proxy(function(){},{get:function(_,k){return real?real[k]:undefined;},has:function(_,k){return !!real&&k in real;},apply:function(_,t,a){return real?Reflect.apply(real,t,a):undefined;},construct:function(_,a){return real?Reflect.construct(real,a):{};}});Object.defineProperty(window,'bootstrap',{configurable:true,enumerable:true,get:function(){return real||stub;},set:function(v){real=v;}});}catch(_){}})();</script>`,
    );
  }
  return parts.join('');
}

const ELEMENT_ID_RE = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;
const SELECTOR_RE = /^[#.A-Za-z0-9_\- >]{1,100}$/;
const COMPLETE_TEXT_RE = /^[A-Za-z0-9 !.,'/\u4e00-\u9fff-]{1,80}$/;
const ADAPTERS = new Set<string>(['match-save-score', 'whichone-save-score', 'arcade-game-over']);

/**
 * Read `metadata.progress` from a game row. Returns null unless the game explicitly declares a
 * supported, well-formed adapter, so unsupported games never receive reporting code.
 */
export function parseRuntimeProgressConfig(metadata: unknown): RuntimeProgressAdapterConfig | null {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) return null;
  const progress = (metadata as Record<string, unknown>).progress;
  if (!progress || typeof progress !== 'object' || Array.isArray(progress)) return null;
  const p = progress as Record<string, unknown>;
  if (p.supported !== true || typeof p.adapter !== 'string' || !ADAPTERS.has(p.adapter)) return null;

  const adapter = p.adapter as RuntimeProgressAdapterName;
  if (adapter !== 'arcade-game-over') return { adapter };

  const signal = p.signal;
  if (!signal || typeof signal !== 'object' || Array.isArray(signal)) return null;
  const s = signal as Record<string, unknown>;
  const ids = (value: unknown): string[] | null => {
    if (value === undefined) return [];
    if (!Array.isArray(value) || value.length > 8) return null;
    return value.every((v) => typeof v === 'string' && ELEMENT_ID_RE.test(v)) ? (value as string[]) : null;
  };
  const completeModalIds = ids(s.completeModalIds);
  const timeUpModalIds = ids(s.timeUpModalIds);
  if (!completeModalIds || completeModalIds.length === 0 || !timeUpModalIds) return null;
  const selector = (value: unknown): string | undefined | null => {
    if (value === undefined) return undefined;
    return typeof value === 'string' && SELECTOR_RE.test(value) ? value : null;
  };
  const scoreSelector = selector(s.scoreSelector);
  const timeUpScoreSelector = selector(s.timeUpScoreSelector);
  const completeTextSelector = selector(s.completeTextSelector);
  const durationSelector = selector(s.durationSelector);
  const endButtonSelector = selector(s.endButtonSelector);
  if (scoreSelector === null || timeUpScoreSelector === null || completeTextSelector === null || durationSelector === null || endButtonSelector === null) return null;
  let scoreKind: string | undefined;
  if (s.scoreKind !== undefined) {
    if (typeof s.scoreKind !== 'string' || !/^[a-z][a-z-]{0,39}$/.test(s.scoreKind)) return null;
    scoreKind = s.scoreKind;
  }
  let completeText: string | undefined;
  if (s.completeText !== undefined) {
    if (typeof s.completeText !== 'string' || !COMPLETE_TEXT_RE.test(s.completeText)) return null;
    completeText = s.completeText;
  }
  if ((completeText === undefined) !== (completeTextSelector === undefined)) return null;
  return {
    adapter,
    signal: { completeModalIds, timeUpModalIds, scoreSelector, timeUpScoreSelector, completeTextSelector, completeText, durationSelector, scoreKind, endButtonSelector },
  };
}

/** Validate and normalise the launch query (never a path) stored in `metadata.launch.query`. */
export function parseLaunchQuery(metadata: unknown): string {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) return '';
  const launch = (metadata as Record<string, unknown>).launch;
  if (!launch || typeof launch !== 'object' || Array.isArray(launch)) return '';
  const query = (launch as Record<string, unknown>).query;
  if (typeof query !== 'string' || query.length === 0) return '';
  // Verbatim source query (already %-encoded). Strict charset: no path, no fragment, no whitespace.
  if (!/^[A-Za-z0-9_.~%+()=&-]{1,300}$/.test(query)) return '';
  if (query.includes('..')) return '';
  return query;
}

/** Inline script (ES5) placed after the base runtime bridge for games with a declared adapter. */
export function buildProgressAdapterScript(config: RuntimeProgressAdapterConfig): string {
  // '<' is escaped so a (validated) value can never terminate the inline script element.
  const cfg = JSON.stringify(config).replace(/</g, '\\u003c');
  return `<script>(function(){
  var CFG = ${cfg};
  var startedAt = Date.now();
  function elapsedSec() { return Math.max(0, Math.min(86400, Math.round((Date.now() - startedAt) / 1000))); }
  // The games print their own elapsed time as mm:ss; prefer it over our wall-clock estimate.
  function gameSeconds(raw) {
    var m = /^\\s*(\\d{1,2}):(\\d{2})\\s*$/.exec(String(raw == null ? '' : raw));
    return m ? Math.min(86400, parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) : elapsedSec();
  }
  function toInt(v) { var n = parseInt(String(v == null ? '' : v).replace(/[^0-9-]/g, ''), 10); return isFinite(n) && n > 0 ? n : 0; }
  function report(payload) {
    try { if (window.LabLanguageGame && typeof window.LabLanguageGame.reportProgress === 'function') window.LabLanguageGame.reportProgress(payload); } catch (_) {}
    startedAt = Date.now(); // next round in the same page load starts a fresh wall-clock baseline
  }
  function parseForm(data) {
    var out = {};
    if (!data) return out;
    if (typeof data === 'object') { for (var k in data) { if (Object.prototype.hasOwnProperty.call(data, k)) out[String(k).trim()] = data[k]; } return out; }
    String(data).split('&').forEach(function(pair) {
      if (!pair) return;
      var i = pair.indexOf('=');
      var key = i >= 0 ? pair.slice(0, i) : pair;
      var val = i >= 0 ? pair.slice(i + 1) : '';
      try { out[decodeURIComponent(key.replace(/\\+/g, ' ')).trim()] = decodeURIComponent(val.replace(/\\+/g, ' ')); } catch (_) { out[key.trim()] = val; }
    });
    return out;
  }

  // ---- match / which-one: the game's own end-of-round "save_score" call -------------------------------
  function onSaveScore(p) {
    var isWhichOne = CFG.adapter === 'whichone-save-score';
    var pairsOrQuestions = toInt(p.played_words);
    var moves = toInt(p.correct);
    var clicks = toInt(p.clicks);
    var payload;
    if (isWhichOne) {
      var correct = Math.min(toInt(p.correct), pairsOrQuestions);
      payload = {
        score: correct, totalQuestions: pairsOrQuestions, correctAnswers: correct,
        wrongAnswers: Math.max(0, pairsOrQuestions - correct), maxStreak: 0, durationSec: gameSeconds(p.time),
        mode: 'whichone', metadata: { scoreKind: 'correct-answers', clicks: clicks, time: String(p.time || '') }
      };
    } else {
      // Match game: finishing means every pair was matched. '#moves' ('correct') counts matched pairs;
      // each attempt flips two cards, so attempts = clicks / 2 (never fewer than the pairs matched).
      var turns = Math.max(Math.ceil(clicks / 2), pairsOrQuestions);
      var accuracy = turns > 0 ? Math.round((pairsOrQuestions / turns) * 100) : 0;
      payload = {
        score: accuracy, totalQuestions: pairsOrQuestions, correctAnswers: pairsOrQuestions,
        wrongAnswers: Math.max(0, turns - pairsOrQuestions), maxStreak: 0, durationSec: gameSeconds(p.time),
        mode: 'match', metadata: { scoreKind: 'pair-accuracy-percent', attempts: turns, matchedPairs: moves, clicks: clicks, time: String(p.time || '') }
      };
    }
    report(payload);
  }
  function wrapAjax($) {
    if (!$ || typeof $.ajax !== 'function' || $.__lgProgressWrapped) return;
    $.__lgProgressWrapped = true;
    var orig = $.ajax;
    $.ajax = function(url, options) {
      try {
        var s = (url && typeof url === 'object') ? url : { url: url, data: options && options.data };
        if (/matchgame\\/save_score/.test(String(s.url || ''))) onSaveScore(parseForm(s.data));
      } catch (_) {}
      return orig.apply(this, arguments);
    };
  }

  // ---- arcade: Bootstrap "game over" modal becoming visible ----------------------------------------------
  var endPressedAt = 0;
  function watchEndButton() {
    var sel = (CFG.signal || {}).endButtonSelector;
    if (!sel) return;
    document.addEventListener('click', function(e) {
      try { var t = e.target; if (t && t.closest && t.closest(sel)) endPressedAt = Date.now(); } catch (_) {}
    }, true);
  }
  function onArcadeModal(id, isTimeUp) {
    var sg = CFG.signal || {};
    // The player pressed the game's own End Game button: the round was abandoned -> nothing to report.
    if (endPressedAt && Date.now() - endPressedAt < 4000) { endPressedAt = 0; return; }
    if (!isTimeUp && sg.completeTextSelector) {
      var msg = '';
      try { var me = document.querySelector(sg.completeTextSelector); msg = me ? String(me.textContent || '').trim() : ''; } catch (_) {}
      if (msg !== sg.completeText) isTimeUp = true;
    }
    var sel = CFG.signal && (isTimeUp ? (CFG.signal.timeUpScoreSelector || CFG.signal.scoreSelector) : CFG.signal.scoreSelector);
    var raw = '';
    try { var el = sel ? document.querySelector(sel) : null; raw = el ? String(el.textContent || '') : ''; } catch (_) {}
    var score = toInt(raw);
    var durRaw = '';
    try { var de = sg.durationSelector ? document.querySelector(sg.durationSelector) : null; durRaw = de ? String(de.textContent || '').trim() : ''; } catch (_) {}
    var dm = /(\\d{1,2}):(\\d{2})/.exec(durRaw);
    var dn = /^\\D*(\\d{1,5})\\D*$/.exec(durRaw);
    var dur = dm ? Math.min(86400, parseInt(dm[1], 10) * 60 + parseInt(dm[2], 10)) : (dn ? Math.min(86400, parseInt(dn[1], 10)) : elapsedSec());
    report({
      score: score, totalQuestions: 0, correctAnswers: 0, wrongAnswers: 0, maxStreak: 0,
      durationSec: dur, mode: 'arcade',
      metadata: { scoreKind: sel ? (sg.scoreKind || 'on-screen-score') : 'completion-only', completed: !isTimeUp, timeUp: !!isTimeUp, modal: id, shown: raw.slice(0, 40), scoreSelector: sel || null }
    });
  }
  function watchModals() {
    var sig = CFG.signal || {};
    var targets = [];
    (sig.completeModalIds || []).forEach(function(id) { targets.push({ id: id, timeUp: false }); });
    (sig.timeUpModalIds || []).forEach(function(id) { targets.push({ id: id, timeUp: true }); });
    targets.forEach(function(t) {
      var el = document.getElementById(t.id);
      if (!el) return;
      var visible = function() { return el.classList.contains('show') || (el.style.display && el.style.display !== 'none'); };
      var wasVisible = visible();
      new MutationObserver(function() {
        var now = visible();
        if (now && !wasVisible) onArcadeModal(t.id, t.timeUp);
        wasVisible = now;
      }).observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
    });
  }

  function install() {
    if (CFG.adapter === 'arcade-game-over') { watchEndButton(); watchModals(); return; }
    try { wrapAjax(window.jQuery); wrapAjax(window.$); } catch (_) {}
  }
  // Must run after the game's own offline bridge wrapped $.ajax (it does so on DOMContentLoaded).
  if (document.readyState === 'complete') install(); else window.addEventListener('load', install);
  document.addEventListener('pointerdown', function() { if (CFG.adapter !== 'arcade-game-over') install(); }, true);
})();</script>`;
}
