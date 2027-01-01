import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

/**
 * §67 — `GET /api/entries/[id]` geeft geen naam die de pagina verzwijgt.
 *
 * The page cuts a stored `{ id, name, slug }` ref down to what its reader may
 * see. The road an open artikel catches up through (§20) handed out the stored
 * object, so a hidden artikel's name was one request away. Asked through the
 * route itself: the answer's whole text may not hold the name.
 */

const dir = mkdtempSync(join(tmpdir(), 'zcf-entry-api-'));
process.env.DATA_DIR = dir;

const KEEPER = { id: 'keeper-1', isKeeper: true };
const BRAM = { id: 'bram', isKeeper: false };
let reader: typeof KEEPER = BRAM;
vi.mock('@/lib/auth/session', () => ({ requireUser: async () => reader }));

let sqlite: typeof import('@/lib/db').sqlite;
let GET: typeof import('@/app/api/entries/[id]/route').GET;

const SECRET = 'De ware vader';
const ref = (id: string, name: string) => ({ id, name, slug: id });

async function ask(id: string, as: typeof KEEPER) {
  reader = as;
  const response = await GET(new Request(`http://x/api/entries/${id}`), { params: Promise.resolve({ id }) });
  const text = await response.text();
  return { status: response.status, text, fields: (JSON.parse(text).fields ?? {}) as Record<string, unknown> };
}

beforeAll(async () => {
  ({ sqlite } = await import('@/lib/db'));
  ({ GET } = await import('@/app/api/entries/[id]/route'));
  sqlite
    .prepare("INSERT INTO users (id, username, username_lower, password_hash, is_keeper) VALUES ('keeper-1', 'Keeper', 'keeper', 'x', 1), ('bram', 'Bram', 'bram', 'x', 0)")
    .run();
  const typeRow = sqlite.prepare("SELECT fields FROM entry_types WHERE slug = 'character'").get() as { fields: string };
  const defs = JSON.parse(typeRow.fields) as { key: string; kind: string }[];
  const many = defs.find((d) => d.kind === 'entry_links')!.key;
  const one = { key: 'een_vakje', label: 'Eén vakje', kind: 'entry_link' };
  sqlite
    .prepare("UPDATE entry_types SET fields = ?, blocks = ? WHERE slug = 'character'")
    .run(
      JSON.stringify([...defs, one]),
      JSON.stringify([{ id: 'b1', kind: 'links', key: 'met_de_hand', label: 'Met de hand', visible: true }]),
    );
  const insert = sqlite.prepare(
    `INSERT INTO entries (id, type_id, name, slug, fields, tags, visibility, created_by, view_mode, edit_mode)
     VALUES (?, 'character', ?, ?, ?, '[]', ?, 'keeper-1', 'all', 'all')`,
  );
  insert.run('e-open', 'Neeltje Boone', 'e-open', '{}', 'all');
  insert.run('e-geheim', SECRET, 'e-geheim', '{}', 'keeper');
  const both = [ref('e-open', 'Neeltje Boone'), ref('e-geheim', SECRET)];
  insert.run(
    'e-jan',
    'Jan Vermeer',
    'e-jan',
    JSON.stringify({ [many]: both, een_vakje: ref('e-geheim', SECRET), met_de_hand: both, van_de_oude_soort: both }),
    'all',
  );
  manyKey = many;
});
let manyKey = '';

afterAll(() => {
  sqlite?.close();
  rmSync(dir, { recursive: true, force: true });
});

describe('§67 GET /api/entries/[id]', () => {
  it('geeft een speler geen naam of id van een artikel dat hij niet mag zien', async () => {
    const { status, text, fields } = await ask('e-jan', BRAM);
    expect(status).toBe(200);
    expect(text).not.toContain(SECRET);
    expect(text).not.toContain('e-geheim');
    // What he may see still comes through.
    expect(fields[manyKey]).toEqual([ref('e-open', 'Neeltje Boone')]);
    expect(fields.met_de_hand).toEqual([ref('e-open', 'Neeltje Boone')]);
  });

  it('en geen waarden waar de soort geen veld voor heeft', async () => {
    expect((await ask('e-jan', KEEPER)).fields).not.toHaveProperty('van_de_oude_soort');
  });

  it('geeft de Keeper alles, en een verborgen artikel zelf blijft voor een speler 404', async () => {
    const { fields } = await ask('e-jan', KEEPER);
    expect((fields[manyKey] as unknown[]).length).toBe(2);
    expect(fields.een_vakje).toEqual(ref('e-geheim', SECRET));
    expect((fields.met_de_hand as unknown[]).length).toBe(2);
    expect((await ask('e-geheim', BRAM)).status).toBe(404);
  });
});
