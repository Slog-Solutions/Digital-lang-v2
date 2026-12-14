import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import {
  buildCompatScript,
  buildProgressAdapterScript,
  parseLaunchQuery,
  parseRuntimeCompat,
  parseRuntimeProgressConfig,
  type RuntimeProgressAdapterConfig,
} from './language-games.progress-adapters';
import { adaptGameHtmlForRuntime } from './language-games.storage';
import { CHINESE_ARCADE_SIGNALS } from '../../../prisma/language-games/chinese-games-adapter';

function scriptBody(html: string): string {
  const m = /^<script>([\s\S]*)<\/script>$/.exec(html);
  if (!m) throw new Error('not a single inline script');
  return m[1]!;
}

/** Run the injected adapter script against a minimal fake browser; returns reported payloads. */
function runAdapter(config: RuntimeProgressAdapterConfig, setup?: (ctx: FakeEnv) => void) {
  const reported: Array<Record<string, unknown>> = [];
  const listeners: Record<string, Array<() => void>> = {};
  const ajaxCalls: unknown[][] = [];
  const modals = new Map<string, { classList: Set<string>; style: Record<string, string> }>();
  const observers: Array<{ el: unknown; cb: () => void }> = [];
  const texts = new Map<string, string>();
  const docListeners: Record<string, Array<(e: unknown) => void>> = {};

  const env: FakeEnv = { modals, texts, observers, ajaxCalls, reported, docListeners };
  const $ = { ajax: (...args: unknown[]) => { ajaxCalls.push(args); return 'orig'; } } as {
    ajax: (...a: unknown[]) => unknown;
    __lgProgressWrapped?: boolean;
  };
  const doc = {
    readyState: 'complete',
    addEventListener: (ev: string, cb: (e: unknown) => void) => {
      (docListeners[ev] ||= []).push(cb);
    },
    getElementById: (id: string) => {
      const m = modals.get(id);
      if (!m) return null;
      return {
        classList: { contains: (c: string) => m.classList.has(c) },
        style: m.style,
        __id: id,
      };
    },
    querySelector: (sel: string) => (texts.has(sel) ? { textContent: texts.get(sel) } : null),
  };
  class FakeObserver {
    cb: () => void;
    constructor(cb: () => void) {
      this.cb = cb;
    }
    observe(el: unknown) {
      observers.push({ el, cb: this.cb });
    }
  }
  const win: Record<string, unknown> = {
    jQuery: $,
    $,
    addEventListener: (ev: string, cb: () => void) => {
      (listeners[ev] ||= []).push(cb);
    },
    LabLanguageGame: { reportProgress: (p: Record<string, unknown>) => reported.push(p) },
  };
  setup?.(env);
  const sandbox = { window: win, document: doc, MutationObserver: FakeObserver, Date, Math, JSON, String, parseInt, isFinite, Object };
  vm.runInNewContext(scriptBody(buildProgressAdapterScript(config)), sandbox);
  return { env, $, reported, ajaxCalls, observers };
}

interface FakeEnv {
  modals: Map<string, { classList: Set<string>; style: Record<string, string> }>;
  texts: Map<string, string>;
  observers: Array<{ el: unknown; cb: () => void }>;
  ajaxCalls: unknown[][];
  reported: Array<Record<string, unknown>>;
  docListeners: Record<string, Array<(e: unknown) => void>>;
}

describe('parseLaunchQuery', () => {
  it('returns the stored verbatim query only when it is strictly safe', () => {
    expect(parseLaunchQuery({ launch: { query: 'list_id=123&x=%E4%B8%A4' } })).toBe('list_id=123&x=%E4%B8%A4');
    expect(parseLaunchQuery({ launch: { query: '' } })).toBe('');
    expect(parseLaunchQuery({})).toBe('');
    expect(parseLaunchQuery(null)).toBe('');
    expect(parseLaunchQuery({ launch: { query: '../etc/passwd' } })).toBe('');
    expect(parseLaunchQuery({ launch: { query: 'a=1/../b' } })).toBe('');
    expect(parseLaunchQuery({ launch: { query: 'a=1#frag' } })).toBe('');
    expect(parseLaunchQuery({ launch: { query: 'a=<script>' } })).toBe('');
    expect(parseLaunchQuery({ launch: { query: 'a b' } })).toBe('');
    expect(parseLaunchQuery({ launch: { query: 'a'.repeat(301) } })).toBe('');
    expect(parseLaunchQuery({ launch: { query: 42 } })).toBe('');
  });
});

describe('parseRuntimeProgressConfig', () => {
  it('only enables declared, supported adapters', () => {
    expect(parseRuntimeProgressConfig({ progress: { supported: true, adapter: 'match-save-score' } })).toEqual({
      adapter: 'match-save-score',
    });
    expect(parseRuntimeProgressConfig({ progress: { supported: true, adapter: 'whichone-save-score' } })).toEqual({
      adapter: 'whichone-save-score',
    });
    expect(parseRuntimeProgressConfig({ progress: { supported: false, adapter: 'match-save-score' } })).toBeNull();
    expect(parseRuntimeProgressConfig({ progress: { supported: true, adapter: 'evil' } })).toBeNull();
    expect(parseRuntimeProgressConfig({ progress: { supported: true } })).toBeNull();
    expect(parseRuntimeProgressConfig({})).toBeNull();
    expect(parseRuntimeProgressConfig(undefined)).toBeNull();
    expect(parseRuntimeProgressConfig([])).toBeNull();
  });

  it('requires a well-formed signal for arcade games', () => {
    expect(parseRuntimeProgressConfig({ progress: { supported: true, adapter: 'arcade-game-over' } })).toBeNull();
    expect(
      parseRuntimeProgressConfig({
        progress: { supported: true, adapter: 'arcade-game-over', signal: { completeModalIds: [] } },
      }),
    ).toBeNull();
    expect(
      parseRuntimeProgressConfig({
        progress: { supported: true, adapter: 'arcade-game-over', signal: { completeModalIds: ['x"><script>'] } },
      }),
    ).toBeNull();
    expect(
      parseRuntimeProgressConfig({
        progress: {
          supported: true,
          adapter: 'arcade-game-over',
          signal: { completeModalIds: ['gameOverModal'], scoreSelector: '#go-score; alert(1)' },
        },
      }),
    ).toBeNull();
    const ok = parseRuntimeProgressConfig({
      progress: {
        supported: true,
        adapter: 'arcade-game-over',
        signal: {
          completeModalIds: ['gameOverModal'],
          timeUpModalIds: ['timeUpModal'],
          scoreSelector: '#go-score',
          timeUpScoreSelector: '#tu-score',
        },
      },
    });
    expect(ok?.signal?.completeModalIds).toEqual(['gameOverModal']);
    expect(ok?.signal?.timeUpScoreSelector).toBe('#tu-score');
  });
});

describe('parseRuntimeCompat / buildCompatScript', () => {
  it('accepts only known flags', () => {
    expect(parseRuntimeCompat({ runtimeCompat: ['sandbox-service-worker-stub', 'bootstrap-late-binding', 'other'] })).toEqual([
      'sandbox-service-worker-stub',
      'bootstrap-late-binding',
    ]);
    expect(parseRuntimeCompat({})).toEqual([]);
    expect(parseRuntimeCompat(null)).toEqual([]);
    expect(parseRuntimeCompat({ runtimeCompat: 'sandbox-service-worker-stub' })).toEqual([]);
  });

  it('emits the stub only when requested, and the stub only replaces a throwing property', () => {
    expect(buildCompatScript([])).toBe('');
    const script = scriptBody(buildCompatScript(['sandbox-service-worker-stub']));

    const throwing: Record<string, unknown> = {};
    Object.defineProperty(throwing, 'serviceWorker', {
      configurable: true,
      get() {
        throw new Error('SecurityError');
      },
    });
    vm.runInNewContext(script, { navigator: throwing, Object, Promise, Error });
    const sw = throwing.serviceWorker as { register: () => Promise<unknown>; controller: unknown };
    expect(sw.controller).toBeNull();
    return expect(sw.register()).rejects.toThrow(/disabled/);
  });

  it('leaves a working navigator.serviceWorker alone', () => {
    const script = scriptBody(buildCompatScript(['sandbox-service-worker-stub']));
    const real = { register: () => 'real' };
    const nav: Record<string, unknown> = { serviceWorker: real };
    vm.runInNewContext(script, { navigator: nav, Object, Promise, Error });
    expect(nav.serviceWorker).toBe(real);
  });
});

describe('progress adapter script (match / which-one)', () => {
  it('reports a genuine match completion with pair accuracy derived from clicks', () => {
    const { $, reported } = runAdapter({ adapter: 'match-save-score' });
    const result = $.ajax('matchgame/save_score', {
      data: 'clicks=22&time=01%3A05&correct=6&played_words=6&sub_type=1',
    });
    expect(result).toBe('orig'); // original behaviour preserved
    expect(reported).toHaveLength(1);
    const r = reported[0]!;
    // 22 clicks = 11 attempts for 6 pairs => 55 %
    expect(r.score).toBe(55);
    expect(r.totalQuestions).toBe(6);
    expect(r.correctAnswers).toBe(6);
    expect(r.wrongAnswers).toBe(5);
    expect(r.durationSec).toBe(65);
    expect(r.mode).toBe('match');
  });

  it('never reports a match score above 100 or below the matched pairs', () => {
    const { $, reported } = runAdapter({ adapter: 'match-save-score' });
    $.ajax({ url: 'https://x.invalid/matchgame/save_score', data: { clicks: 2, correct: 6, played_words: 6, time: '00:10' } });
    expect(reported[0]!.score).toBe(100);
    expect(reported[0]!.wrongAnswers).toBe(0);
  });

  it('reports which-one completion as correct answers out of questions', () => {
    const { $, reported } = runAdapter({ adapter: 'whichone-save-score' });
    $.ajax('/matchgame/save_score', { data: 'clicks=10&time=00%3A42&correct=9&played_words=10&sub_type=2' });
    expect(reported).toHaveLength(1);
    expect(reported[0]).toMatchObject({
      score: 9,
      totalQuestions: 10,
      correctAnswers: 9,
      wrongAnswers: 1,
      durationSec: 42,
      mode: 'whichone',
    });
  });

  it('ignores other ajax calls and never fabricates a report', () => {
    const { $, reported, ajaxCalls } = runAdapter({ adapter: 'match-save-score' });
    $.ajax('some/other/endpoint', { data: 'a=1' });
    expect(reported).toHaveLength(0);
    expect(ajaxCalls).toHaveLength(1);
  });

  it('is wrapped once even when install runs repeatedly', () => {
    const { $, reported } = runAdapter({ adapter: 'match-save-score' });
    expect($.__lgProgressWrapped).toBe(true);
    $.ajax('matchgame/save_score', { data: 'clicks=12&correct=6&played_words=6' });
    expect(reported).toHaveLength(1);
  });
});

describe('progress adapter script (arcade)', () => {
  const config: RuntimeProgressAdapterConfig = {
    adapter: 'arcade-game-over',
    signal: {
      completeModalIds: ['gameOverModal'],
      timeUpModalIds: ['timeUpModal'],
      scoreSelector: '#go-score',
      timeUpScoreSelector: '#tu-score',
    },
  };

  it('reports only when a watched modal becomes visible, with the on-screen score', () => {
    const { env, observers, reported } = runAdapter(config, (e) => {
      e.modals.set('gameOverModal', { classList: new Set(), style: {} });
      e.modals.set('timeUpModal', { classList: new Set(), style: {} });
      e.texts.set('#go-score', 'Score: 170');
      e.texts.set('#tu-score', '40');
    });
    expect(observers).toHaveLength(2);
    // No change yet -> nothing reported.
    observers.forEach((o) => o.cb());
    expect(reported).toHaveLength(0);

    env.modals.get('gameOverModal')!.classList.add('show');
    observers[0]!.cb();
    expect(reported).toHaveLength(1);
    expect(reported[0]).toMatchObject({ score: 170, mode: 'arcade' });
    expect((reported[0]!.metadata as Record<string, unknown>).completed).toBe(true);

    // Same visible state again must not double-report.
    observers[0]!.cb();
    expect(reported).toHaveLength(1);

    env.modals.get('timeUpModal')!.style.display = 'block';
    observers[1]!.cb();
    expect(reported).toHaveLength(2);
    expect(reported[1]).toMatchObject({ score: 40 });
    expect((reported[1]!.metadata as Record<string, unknown>).timeUp).toBe(true);
    expect((reported[1]!.metadata as Record<string, unknown>).completed).toBe(false);
  });

  it('skips watching modals that do not exist in the page', () => {
    const { observers } = runAdapter(config);
    expect(observers).toHaveLength(0);
  });
});

describe('adaptGameHtmlForRuntime injection', () => {
  const html = '<!doctype html><html><head><title>t</title></head><body><p>hi</p></body></html>';

  it('injects base, compat and adapter scripts only when configured', () => {
    const plain = adaptGameHtmlForRuntime(html, '/api/language-games/runtime/tok/');
    expect(plain).not.toContain('__lgProgressWrapped');
    expect(plain).not.toContain('Service workers are disabled');

    const adapted = adaptGameHtmlForRuntime(
      html,
      '/api/language-games/runtime/tok/',
      'index.html',
      { adapter: 'match-save-score' },
      ['sandbox-service-worker-stub'],
    );
    expect(adapted).toContain('__lgProgressWrapped');
    expect(adapted).toContain('Service workers are disabled');
    expect(adapted).toContain('<base href');
    expect(adapted.indexOf('<base')).toBeLessThan(adapted.indexOf('__lgProgressWrapped'));
  });
});

describe('shared-modal arcade games and the shipped signal table', () => {
  const shared: RuntimeProgressAdapterConfig = {
    adapter: 'arcade-game-over',
    signal: {
      completeModalIds: ['ag-done-modal'],
      timeUpModalIds: [],
      scoreSelector: '#ag-done-score',
      completeTextSelector: '#ag-done-message',
      completeText: 'Great job!',
    },
  };

  function show(message: string) {
    const { env, observers, reported } = runAdapter(shared, (e) => {
      e.modals.set('ag-done-modal', { classList: new Set(), style: {} });
      e.texts.set('#ag-done-score', '60');
      e.texts.set('#ag-done-message', message);
    });
    env.modals.get('ag-done-modal')!.classList.add('show');
    observers[0]!.cb();
    return reported;
  }

  it('marks the round complete only when the game itself says so', () => {
    const done = show('Great job!');
    expect((done[0]!.metadata as Record<string, unknown>).completed).toBe(true);
    expect(done[0]!.score).toBe(60);
    const early = show('Time is up!');
    expect(early[0]!.score).toBe(60); // shared modal: the same score element is read for early end
    expect((early[0]!.metadata as Record<string, unknown>).completed).toBe(false);
    expect((early[0]!.metadata as Record<string, unknown>).timeUp).toBe(true);
  });

  it('requires completeText and completeTextSelector together', () => {
    const base = { supported: true, adapter: 'arcade-game-over' };
    expect(
      parseRuntimeProgressConfig({ progress: { ...base, signal: { completeModalIds: ['a'], completeText: 'x' } } }),
    ).toBeNull();
    expect(
      parseRuntimeProgressConfig({
        progress: { ...base, signal: { completeModalIds: ['a'], completeTextSelector: '#m', completeText: '<b>' } },
      }),
    ).toBeNull();
  });

  it('every shipped Chinese arcade signal is accepted by the runtime parser', () => {
    const entries = Object.entries(CHINESE_ARCADE_SIGNALS);
    expect(entries.length).toBe(19);
    for (const [slug, signal] of entries) {
      const cfg = parseRuntimeProgressConfig({ progress: { supported: true, adapter: 'arcade-game-over', signal } });
      expect(cfg, slug).not.toBeNull();
    }
    // Handwriting needs a server-side recognition endpoint that is not part of the package: never a signal.
    expect(CHINESE_ARCADE_SIGNALS['zh-arcade-handwriting-game']).toBeUndefined();
    for (const slug of ['whack-a-mole-game', 'balloon-match-game', 'bingo-game', 'memory-card', 'sentence-unscrambler', 'word-swipe-game']) {
      expect(CHINESE_ARCADE_SIGNALS[`zh-arcade-${slug}`], slug).toBeDefined();
    }
  });

  it('never lets a config value terminate the inline script element', () => {
    const script = buildProgressAdapterScript({
      adapter: 'arcade-game-over',
      signal: { completeModalIds: ['m'], completeTextSelector: '#x', completeText: 'a' },
    });
    expect(script.match(/<\/script>/g)).toHaveLength(1);
  });
});

describe('bootstrap-late-binding compat (Whack-a-Mole bundle order)', () => {
  const script = () => scriptBody(buildCompatScript(['bootstrap-late-binding']));

  it('lets an IIFE capture `bootstrap` before the bundle defines it, then forwards to the real object', () => {
    const sandbox: Record<string, unknown> = { Object, Reflect, Proxy };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(script(), sandbox);
    // The game's `(function(b){...})(bootstrap)` runs first -> must not throw a ReferenceError.
    const captured = vm.runInContext('(function(b){ return b; })(bootstrap)', sandbox) as { Modal?: unknown };
    expect(captured.Modal).toBeUndefined(); // real library not loaded yet
    class RealModal {
      constructor(public el: string) {}
      static getInstance() {
        return 'inst';
      }
    }
    // The Bootstrap UMD later assigns the global.
    (sandbox as Record<string, unknown>).bootstrap = { Modal: RealModal };
    expect(captured.Modal).toBe(RealModal);
    const Ctor = captured.Modal as typeof RealModal;
    expect(new Ctor('x').el).toBe('x');
    expect((captured.Modal as typeof RealModal).getInstance()).toBe('inst');
    // Later reads of the global yield the real object.
    expect(vm.runInContext('bootstrap.Modal', sandbox)).toBe(RealModal);
  });

  it('does nothing when bootstrap already exists', () => {
    const real = { Modal: class {} };
    const sandbox: Record<string, unknown> = { Object, Reflect, Proxy, bootstrap: real };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(script(), sandbox);
    expect(sandbox.bootstrap).toBe(real);
  });
});

describe('arcade signal extensions: durationSelector, scoreKind, CJK completion text', () => {
  const sig = (extra: Record<string, unknown>) => ({
    progress: { supported: true, adapter: 'arcade-game-over', signal: { completeModalIds: ['m'], ...extra } },
  });

  it('validates the new fields', () => {
    expect(parseRuntimeProgressConfig(sig({ durationSelector: '#t', scoreKind: 'accuracy-percent' }))).not.toBeNull();
    expect(parseRuntimeProgressConfig(sig({ durationSelector: '<x>' }))).toBeNull();
    expect(parseRuntimeProgressConfig(sig({ scoreKind: 'Bad Kind!' }))).toBeNull();
    expect(
      parseRuntimeProgressConfig(sig({ completeTextSelector: '#m', completeText: '恭喜你赢了! / Congratulations you won!' })),
    ).not.toBeNull();
  });

  function finish(signal: Record<string, unknown>, texts: Record<string, string>) {
    const modalId = (signal.completeModalIds as string[])[0]!;
    const { env, observers, reported } = runAdapter({ adapter: 'arcade-game-over', signal: signal as never }, (e) => {
      e.modals.set(modalId, { classList: new Set(), style: {} });
      for (const [k, v] of Object.entries(texts)) e.texts.set(k, v);
    });
    env.modals.get(modalId)!.classList.add('show');
    observers[0]!.cb();
    return reported[0]!;
  }

  it('takes duration from the game own timer text (mm:ss, "Time: mm:ss" or plain seconds)', () => {
    const base = { completeModalIds: ['m'], durationSelector: '#t' };
    expect(finish(base, { '#t': 'Time: 01:05' }).durationSec).toBe(65);
    expect(finish(base, { '#t': '17' }).durationSec).toBe(17);
    const fallback = finish(base, { '#t': 'n/a' }).durationSec as number;
    expect(fallback).toBeGreaterThanOrEqual(0);
    expect(fallback).toBeLessThan(5);
  });

  it('records the declared scoreKind and completion-only when no score selector exists', () => {
    const acc = finish({ completeModalIds: ['m'], scoreSelector: '#a', scoreKind: 'accuracy-percent' }, { '#a': '100%' });
    expect(acc.score).toBe(100);
    expect((acc.metadata as Record<string, unknown>).scoreKind).toBe('accuracy-percent');
    const none = finish({ completeModalIds: ['m'] }, {});
    expect(none.score).toBe(0);
    expect((none.metadata as Record<string, unknown>).scoreKind).toBe('completion-only');
  });

  it('Whack-a-Mole: the win text completes the round, the time-up text does not', () => {
    const whack = CHINESE_ARCADE_SIGNALS['zh-arcade-whack-a-mole-game']!;
    const win = finish(whack as never, { '#final-score': '60', '#game-result-message': '恭喜你赢了! / Congratulations you won!' });
    expect(win.score).toBe(60);
    expect((win.metadata as Record<string, unknown>).completed).toBe(true);
    const lost = finish(whack as never, { '#final-score': '15', '#game-result-message': "时间到了! / Time's up!" });
    expect((lost.metadata as Record<string, unknown>).completed).toBe(false);
    expect((lost.metadata as Record<string, unknown>).timeUp).toBe(true);
  });

  it('a round that ends through the game own End Game button is abandoned and not reported', () => {
    const signal = { completeModalIds: ['m'], timeUpModalIds: ['t'], scoreSelector: '#s', endButtonSelector: '#end-game' };
    const make = () =>
      runAdapter({ adapter: 'arcade-game-over', signal }, (e) => {
        e.modals.set('m', { classList: new Set(), style: {} });
        e.modals.set('t', { classList: new Set(), style: {} });
        e.texts.set('#s', '5');
      });
    const clickEnd = (r: ReturnType<typeof make>, hit: boolean) =>
      r.env.docListeners.click!.forEach((cb) => cb({ target: { closest: (q: string) => (hit && q === '#end-game' ? {} : null) } }));

    const abandoned = make();
    clickEnd(abandoned, true);
    abandoned.env.modals.get('t')!.classList.add('show');
    abandoned.observers[1]!.cb();
    expect(abandoned.reported).toHaveLength(0);

    // A later natural end (the End press is consumed) is reported again.
    abandoned.env.modals.get('m')!.classList.add('show');
    abandoned.observers[0]!.cb();
    expect(abandoned.reported).toHaveLength(1);

    // Clicking some other element never suppresses anything.
    const normal = make();
    clickEnd(normal, false);
    normal.env.modals.get('t')!.classList.add('show');
    normal.observers[1]!.cb();
    expect(normal.reported).toHaveLength(1);
    expect((normal.reported[0]!.metadata as Record<string, unknown>).timeUp).toBe(true);
  });

  it('every prefix-engine game declares its End Game button', () => {
    for (const p of ['bp', 'fp', 'pr', 'ss', 'sb', 'tt', 'yw']) {
      const key = Object.keys(CHINESE_ARCADE_SIGNALS).find((k) => CHINESE_ARCADE_SIGNALS[k]!.completeModalIds[0] === `${p}-gameOverModal`)!;
      expect(CHINESE_ARCADE_SIGNALS[key]!.endButtonSelector).toBe(`#${p}-end-game`);
    }
    expect(CHINESE_ARCADE_SIGNALS['zh-arcade-sound-detective']!.endButtonSelector).toBe('#end-game');
    expect(CHINESE_ARCADE_SIGNALS['zh-arcade-antonym-match']!.endButtonSelector).toBe('#ag-end');
  });

  it('Bingo / Word Swipe: a lost round (no bingo / failed) is reported as not completed', () => {
    for (const slug of ['zh-arcade-bingo-game', 'zh-arcade-word-swipe-game']) {
      const signal = CHINESE_ARCADE_SIGNALS[slug]!;
      expect(signal.completeModalIds).toEqual(['successModal']);
      expect(signal.timeUpModalIds).toEqual(['gameOverModal']);
    }
  });
});
