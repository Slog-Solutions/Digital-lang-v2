import { describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { extractLoadingRefs, scanChineseGamesSource } from '../../../prisma/language-games/chinese-games-adapter';
import { buildChinesePackage as buildPackage } from './language-games.chinese-fixture';

describe('scanChineseGamesSource', () => {
  it('builds a namespaced, DB-ready manifest from a synthetic package', () => {
    const manifest = scanChineseGamesSource({ sourceDir: buildPackage() });
    expect(manifest.errors).toEqual([]);

    expect(manifest.package.key).toBe('chinese-games-suite');
    expect(manifest.package.languageCode).toBe('zh');
    expect((manifest.package.metadata as { runtimeCompat?: string[] }).runtimeCompat).toEqual([
      'sandbox-service-worker-stub',
      'bootstrap-late-binding',
    ]);
    expect(manifest.games.map((g) => g.slug)).toEqual(['zh-arcade-pinyin-pop', 'zh-match-colors', 'zh-whichone-colors']);

    const arcade = manifest.games[0]!;
    expect(arcade.title).toBe('Pinyin Pop');
    expect(arcade.cefrLevel).toBeNull();
    expect(arcade.categories).toEqual(['zh-arcade', 'zh-pinyin-sounds']);
    expect((arcade.metadata.progress as { supported: boolean }).supported).toBe(false);

    const match = manifest.games[1]!;
    expect(match.title).toBe('Colors: Match Game');
    expect(match.entryHtmlPath).toBe('matchgame/colors.html');
    expect((match.metadata.launch as { query: string }).query).toBe('list_id=10&x=%E4%B8%A4');
    expect(match.metadata.progress).toEqual({ supported: true, adapter: 'match-save-score' });
    expect(match.thumbnailAssetPath).toBe('pt-content/game_thumb/colors.png');
    expect(match.categories).toEqual(['zh-match', 'zh-vocabulary']);

    const which = manifest.games[2]!;
    expect(which.title).toBe('Colors: Which One');
    expect(which.thumbnailAssetPath).toBeNull();
    expect(which.metadata.progress).toEqual({ supported: true, adapter: 'whichone-save-score' });

    // Categories are namespaced so they can never collide with the German category rows.
    expect(manifest.categories.every((c) => c.key.startsWith('zh-'))).toBe(true);
    expect(manifest.package.metadata?.rightsVerification).toBe('UNVERIFIED');
  });

  it('excludes navigation pages, launchers and the tracker script, and never stores them as assets', () => {
    const manifest = scanChineseGamesSource({ sourceDir: buildPackage() });
    const assetPaths = manifest.assets.map((a) => a.relativePath);
    for (const banned of ['index.html', 'arcade-games.html', 'mandarin-topics.html', 'serve.py', 'start.bat', 'Open_CG.vbs']) {
      expect(assetPaths).not.toContain(banned);
    }
    expect(assetPaths.some((p) => p.startsWith('other/'))).toBe(false);
    const excluded = manifest.excluded.map((e) => e.relativePath.toLowerCase());
    expect(excluded).toEqual(expect.arrayContaining(['serve.py', 'start.bat', 'open_cg.vbs', 'index.html']));
    expect(excluded.some((p) => p.startsWith('other/'))).toBe(true);
  });

  it('classifies audio/font assets and keeps names with spaces and parentheses', () => {
    const manifest = scanChineseGamesSource({ sourceDir: buildPackage() });
    const m4a = manifest.assets.find((a) => a.relativePath === 'pt-content/audio/word.m4a');
    expect(m4a?.mimeType).toBe('audio/mp4');
    expect(manifest.assets.some((a) => a.relativePath === 'pt-content/img/a b(1).png')).toBe(true);
  });

  it('records external dependencies only from loading contexts and ignores JS string fragments', () => {
    const manifest = scanChineseGamesSource({ sourceDir: buildPackage() });
    expect(manifest.games[0]!.externalDependencies).toEqual([]); // plain <a href> is not a dependency
    const refs = extractLoadingRefs(
      '<img src="http://cdn.invalid/x.png"><script>var s = \'<img src="dir/\' + n + \'">\'</script><style>a{background:url(\'p/\' + n)}</style>',
    );
    expect(refs.external).toEqual(['http://cdn.invalid/x.png']);
    expect(refs.local).toEqual([]);
  });

  it('rejects an entry path whose case does not match the real file', () => {
    const manifest = scanChineseGamesSource({ sourceDir: buildPackage({ matchEntry: 'matchgame/Colors.html' }) });
    expect(manifest.errors.some((e) => /exact case required/.test(e))).toBe(true);
  });

  it('rejects an unsafe launch query', () => {
    const manifest = scanChineseGamesSource({ sourceDir: buildPackage({ matchQuery: '?a=1<script>' }) });
    expect(manifest.errors.some((e) => /unsafe characters/.test(e))).toBe(true);
    expect(manifest.games.map((g) => g.slug)).not.toContain('zh-match-colors');
  });

  it('errors when a topic has no deck data', () => {
    const manifest = scanChineseGamesSource({ sourceDir: buildPackage({ omitDeck: true }) });
    expect(manifest.errors.some((e) => /no deck data/.test(e))).toBe(true);
  });

  it('warns about zero-byte assets instead of failing', () => {
    const manifest = scanChineseGamesSource({ sourceDir: buildPackage({ zeroByteAudio: true }) });
    expect(manifest.errors).toEqual([]);
    expect(manifest.warnings.some((w) => /Zero-byte/.test(w) && w.includes('word.m4a'))).toBe(true);
  });

  it('is deterministic: identical input gives identical content hashes', () => {
    const dir = buildPackage();
    const a = scanChineseGamesSource({ sourceDir: dir });
    const b = scanChineseGamesSource({ sourceDir: dir });
    expect(a.games.map((g) => g.contentHash)).toEqual(b.games.map((g) => g.contentHash));
    expect(a.package.checksum).toBe(b.package.checksum);
  });

  it('only marks an arcade game as progress-supported when a verified signal is supplied', () => {
    const manifest = scanChineseGamesSource({
      sourceDir: buildPackage(),
      arcadeSignals: {
        'zh-arcade-pinyin-pop': { completeModalIds: ['gameOverModal'], scoreSelector: '#go-score' },
      },
    });
    expect(manifest.games[0]!.metadata.progress).toMatchObject({ supported: true, adapter: 'arcade-game-over' });
  });
  it('uses derived overlay files for scan and hash without touching the source package', () => {
    const dir = buildPackage();
    const rel = 'pt-content/game_thumb/colors.png';
    const before = readFileSync(path.join(dir, rel));
    const overlay = mkdtempSync(path.join(os.tmpdir(), 'zh-overlay-'));
    mkdirSync(path.join(overlay, 'pt-content', 'game_thumb'), { recursive: true });
    const replacement = Buffer.from('derived-replacement-bytes');
    writeFileSync(path.join(overlay, rel), replacement);

    const plain = scanChineseGamesSource({ sourceDir: dir });
    const withOverlay = scanChineseGamesSource({ sourceDir: dir, assetOverlayDir: overlay });
    expect(withOverlay.errors).toEqual([]);
    const a = plain.assets.find((x) => x.relativePath === rel)!;
    const b = withOverlay.assets.find((x) => x.relativePath === rel)!;
    expect(b.sizeBytes).toBe(replacement.length);
    expect(b.sha256).not.toBe(a.sha256);
    expect(withOverlay.warnings.some((w) => w.startsWith(`asset-overlay: ${rel}`))).toBe(true);
    expect((withOverlay.package.metadata as { assetOverlays?: Array<{ relativePath: string }> }).assetOverlays?.[0]?.relativePath).toBe(rel);
    expect((plain.package.metadata as { assetOverlays?: unknown }).assetOverlays).toBeUndefined();
    // Source untouched; overlay files that match nothing in the package are ignored.
    expect(readFileSync(path.join(dir, rel)).equals(before)).toBe(true);
    writeFileSync(path.join(overlay, 'not-in-package.txt'), 'x');
    expect(scanChineseGamesSource({ sourceDir: dir, assetOverlayDir: overlay }).assets.some((x) => x.relativePath === 'not-in-package.txt')).toBe(false);
  });
});
