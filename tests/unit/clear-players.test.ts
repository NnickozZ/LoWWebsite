import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/** Beheer → Prullenbak: de spelerskant leegmaken. Everything of the players' goes in the bin, nothing of the Keeper's. */

const dir = mkdtempSync(join(tmpdir(), 'zcf-clear-'));
process.env.DATA_DIR = dir;

let sqlite: typeof import('@/lib/db').sqlite;
let clear: typeof import('@/lib/admin/clearPlayers');
let trash: typeof import('@/lib/admin/trash');
let getBoard: typeof import('@/lib/boards/service').getBoard;

const KEEPER = 'keeper-1';
const TABLES = ['entries', 'cases', 'boards', 'maps', 'timelines', 'family_trees', 'overzichten'];
const deletedAt = (table: string, id: string) =>
  (sqlite.prepare(`SELECT deleted_at d FROM ${table} WHERE id = ?`).get(id) as { d: number | null }).d;
const n = (sql: string) => (sqlite.prepare(sql).get() as { n: number }).n;

beforeAll(async () => {
  ({ sqlite } = await import('@/lib/db'));
  clear = await import('@/lib/admin/clearPlayers');
  trash = await import('@/lib/admin/trash');
  ({ getBoard } = await import('@/lib/boards/service'));

  sqlite
    .prepare(`INSERT INTO users (id, username, username_lower, password_hash, is_keeper) VALUES (?, 'Keeper', 'keeper', 'x', 1)`)
    .run(KEEPER);

  const entry = sqlite.prepare(
    `INSERT INTO entries (id, type_id, name, slug, fields, tags, visibility, deleted_at) VALUES (?, 'character', ?, ?, '{}', '[]', ?, ?)`,
  );
  entry.run('e-all', 'Iedereen', 'e-all', 'all', null);
  entry.run('e-some', 'Enkele spelers', 'e-some', 'players', null);
  entry.run('e-keeper', 'Geheim', 'e-keeper', 'keeper', null);
  entry.run('e-bin', 'Al weg', 'e-bin', 'all', 500);
  const fts = sqlite.prepare(`INSERT INTO entries_fts (entry_id, name, short_description, body_text, tags) VALUES (?, ?, '', '', '')`);
  fts.run('e-all', 'Iedereen');
  fts.run('e-keeper', 'Geheim');

  for (const [side, keeperOnly] of [['p', 0], ['k', 1]] as const) {
    sqlite.prepare(`INSERT INTO cases (id, name, slug, keeper_only) VALUES (?, 'Zaak', ?, ?)`).run(`c-${side}`, `c-${side}`, keeperOnly);
    // The Keeper's wall, axis and tree hang in the players' dossier too.
    sqlite.prepare(`INSERT INTO boards (id, name, case_id, state, keeper_only) VALUES (?, 'Bord', 'c-p', '{}', ?)`).run(`b-${side}`, keeperOnly);
    sqlite.prepare(`INSERT INTO timelines (id, name, slug, case_id, keeper_only) VALUES (?, 'Lijn', ?, 'c-p', ?)`).run(`t-${side}`, `t-${side}`, keeperOnly);
    sqlite.prepare(`INSERT INTO family_trees (id, name, slug, case_id, keeper_only) VALUES (?, 'Boom', ?, 'c-p', ?)`).run(`f-${side}`, `f-${side}`, keeperOnly);
    sqlite.prepare(`INSERT INTO maps (id, name, slug, asset_id, keeper_only) VALUES (?, 'Kaart', ?, 'a', ?)`).run(`m-${side}`, `m-${side}`, keeperOnly);
    sqlite.prepare(`INSERT INTO overzichten (id, name, slug, keeper_only) VALUES (?, 'Overzicht', ?, ?)`).run(`o-${side}`, `o-${side}`, keeperOnly);
  }
});

afterAll(() => {
  sqlite?.close();
  rmSync(dir, { recursive: true, force: true });
});

describe('de spelerskant leegmaken', () => {
  it('moves every live player-side thing to the bin and nothing else', () => {
    const before = clear.playerSideCounts();
    expect(before.entry).toBeGreaterThanOrEqual(2);
    expect(before.map).toBe(1);
    const users = n('SELECT count(*) n FROM users');
    const types = n('SELECT count(*) n FROM entry_types');
    const rows = TABLES.map((table) => n(`SELECT count(*) n FROM ${table}`));

    expect(clear.clearPlayerSide(KEEPER)).toEqual(before);

    for (const [table, p] of [['entries', 'e-all'], ['entries', 'e-some'], ['cases', 'c-p'], ['boards', 'b-p'], ['maps', 'm-p'], ['timelines', 't-p'], ['family_trees', 'f-p'], ['overzichten', 'o-p']]) {
      expect(deletedAt(table, p), p).toBeGreaterThan(500);
    }
    for (const [table, k] of [['entries', 'e-keeper'], ['cases', 'c-k'], ['boards', 'b-k'], ['maps', 'm-k'], ['timelines', 't-k'], ['family_trees', 'f-k'], ['overzichten', 'o-k']]) {
      expect(deletedAt(table, k), k).toBeNull();
    }
    expect(Object.values(clear.playerSideCounts()).every((count) => count === 0)).toBe(true);
    // Nothing is destroyed: every row is still there, and so are the accounts and soorten.
    expect(TABLES.map((table) => n(`SELECT count(*) n FROM ${table}`))).toEqual(rows);
    expect(n('SELECT count(*) n FROM users')).toBe(users);
    expect(n('SELECT count(*) n FROM entry_types')).toBe(types);
  });

  it('leaves what was already in the bin at its own time, and the wiki its front page', () => {
    expect(deletedAt('entries', 'e-bin')).toBe(500);
    expect(n('SELECT count(*) n FROM overzichten WHERE is_home = 1 AND deleted_at IS NULL')).toBe(
      n('SELECT count(*) n FROM overzichten WHERE is_home = 1'),
    );
  });

  it("keeps a Keeper's prikbord openable when its dossier went", () => {
    expect(getBoard('b-k', { id: KEEPER, isKeeper: true })?.id).toBe('b-k');
    expect(n(`SELECT count(*) n FROM timelines WHERE id = 't-k' AND case_id IS NULL`)).toBe(1);
    expect(n(`SELECT count(*) n FROM family_trees WHERE id = 'f-k' AND case_id IS NULL`)).toBe(1);
  });

  it('takes the artikelen out of the search index, and writes one audit row', () => {
    expect(n(`SELECT count(*) n FROM entries_fts WHERE entry_id = 'e-all'`)).toBe(0);
    expect(n(`SELECT count(*) n FROM entries_fts WHERE entry_id = 'e-keeper'`)).toBe(1);
    clear.clearPlayerSide(KEEPER); // nothing left: no second row
    expect(n(`SELECT count(*) n FROM audit_log WHERE action = 'players.cleared'`)).toBe(1);
  });

  it('can be put back from the bin', () => {
    trash.restoreFromTrash('entry', 'e-all', KEEPER);
    expect(deletedAt('entries', 'e-all')).toBeNull();
    expect(n(`SELECT count(*) n FROM entries_fts WHERE entry_id = 'e-all'`)).toBe(1);
  });
});
