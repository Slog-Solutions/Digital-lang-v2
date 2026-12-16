import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function write(root: string, rel: string, content: string | Buffer): void {
  const abs = path.join(root, ...rel.split('/'));
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}

export interface BuildOptions {
  matchEntry?: string;
  matchQuery?: string;
  omitDeck?: boolean;
  zeroByteAudio?: boolean;
}

/** Tiny synthetic package with the same shape as the Chinese games source (no real content). */
export function buildChinesePackage(opts: BuildOptions = {}): string {
  const root = mkdtempSync(path.join(os.tmpdir(), 'lg-zh-src-'));
  write(
    root,
    'arcade-games.html',
    `<html><body><div class="card"><img src="./pt-content/arcade_thumbs/pin.png" class="card-img-top" alt="">
     <h2 class="card-title">Pinyin Pop</h2><p class="card-text">Pop the right pinyin.</p>
     <a href="./all-games/pinyin-pop.html">Play</a></div></body></html>`,
  );
  write(root, 'pt-content/arcade_thumbs/pin.png', Buffer.from([1, 2, 3]));
  write(
    root,
    'all-games/pinyin-pop.html',
    `<!doctype html><html><head><title>Pinyin Pop</title>
     <script type="application/ld+json">{"@type":"Game","name":"Pinyin Pop","description":"d","teaches":["Pinyin","Tones"]}</script>
     <link rel="stylesheet" href="../css/game.css"><script src="../js/game.js"></script></head>
     <body><img src="../pt-content/img/a b(1).png"><a href="https://example.invalid/page">link</a>
     <script>var t = '<img src="../pt-content/img/' + name + '">';</script></body></html>`,
  );
  write(root, 'css/game.css', 'body{background:url("../pt-content/img/a b(1).png")}');
  write(root, 'js/game.js', 'console.log(1)');
  write(root, 'pt-content/img/a b(1).png', Buffer.from([9]));
  write(root, 'pt-content/audio/word.m4a', opts.zeroByteAudio ? Buffer.alloc(0) : Buffer.from([4, 5]));

  const matchEntry = opts.matchEntry ?? 'matchgame/colors.html';
  write(root, 'matchgame/colors.html', '<html><body><script src="../js/game.js"></script></body></html>');
  write(root, 'whichone/colors.html', '<html><body><img src="../pt-content/img/a b(1).png"></body></html>');
  write(root, 'pt-content/game_thumb/colors.png', Buffer.from([7]));

  const rows = [
    {
      game_master_id: '1',
      game_url: `${matchEntry}${opts.matchQuery ?? '?list_id=10&x=%E4%B8%A4'}`,
      game_title: 'Colors',
      game_thumbnail: 'colors.png',
      game_type: '1',
      game_category: '3',
      game_description: 'Match colours',
      game_list_id: '10',
      is_active: '1',
    },
    {
      game_master_id: '2',
      game_url: 'whichone/colors.html?list_id=10',
      game_title: 'Colors',
      game_thumbnail: null,
      game_type: '2',
      game_category: '3',
      game_description: '',
      game_list_id: '10',
      is_active: '1',
    },
  ];
  write(
    root,
    'data/games_data.json',
    JSON.stringify({ catalogByListId: { '10': rows }, decks: opts.omitDeck ? {} : { '10': [{ w: 1 }, { w: 2 }] } }),
  );

  // Items that must never reach the manifest.
  write(root, 'index.html', '<html><a href="https://example.invalid">home</a></html>');
  write(root, 'mandarin-topics.html', '<html></html>');
  write(root, 'serve.py', 'print("host launcher")');
  write(root, 'start.bat', 'echo hi');
  write(root, 'Open_CG.vbs', 'WScript.Echo 1');
  write(root, 'other/amplify.outbrain.com/cp/obtp.js', '/* tracker */');
  return root;
}

