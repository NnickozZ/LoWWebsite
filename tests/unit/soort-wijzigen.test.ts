import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/** Another soort for an artikel that exists (Nick, 1 januari 2027). */

const dir = mkdtempSync(join(tmpdir(), 'zcf-soort-'));
process.env.DATA_DIR = dir;

let sqlite: typeof import('@/lib/db').sqlite;
let service: typeof import('@/lib/entries/service');
const KEEPER = { id: 'keeper-1', isKeeper: true };
const BRAM = { id: 'bram', isKeeper: false };
const ref = (id: string, name: string) => ({ id, name, slug: name.toLowerCase() });
const make = (typeSlug: string, name: string, by = KEEPER) =>
  service.createEntry({ typeSlug, name, createdBy: by.id, actorIsKeeper: by.isKeeper });
const row = (id: string) => {
  const r = sqlite.prepare('SELECT type_id, fields FROM entries WHERE id = ?').get(id) as { type_id: string; fields: string };
  return { type: r.type_id, fields: JSON.parse(r.fields) as Record<string, unknown> };
};
const ids = (value: unknown) => (Array.isArray(value) ? value : value ? [value] : []).map((item) => (item as { id: string }).id);
const typeId = (slug: string) => (sqlite.prepare('SELECT id FROM entry_types WHERE slug = ?').get(slug) as { id: string }).id;

beforeAll(async () => {
  sqlite = (await import('@/lib/db')).sqlite;
  service = await import('@/lib/entries/service');
  const user = sqlite.prepare(`INSERT INTO users (id, username, username_lower, password_hash, is_keeper) VALUES (?, ?, ?, 'x', ?)`);
  user.run('keeper-1', 'Keeper', 'keeper', 1);
  user.run('bram', 'Bram', 'bram', 0);
});
afterAll(() => {
  sqlite?.close();
  rmSync(dir, { recursive: true, force: true });
});

describe('updateEntry({ typeSlug })', () => {
  it('wisselt de soort en bewaart wat de nieuwe soort niet kent', () => {
    const jan = make('character', 'Jan');
    service.updateEntry(jan.id, { fields: { occupation: 'Visser' } }, KEEPER);
    service.updateEntry(jan.id, { typeSlug: 'location' }, KEEPER);
    expect(row(jan.id)).toMatchObject({ type: typeId('location'), fields: { occupation: 'Visser' } });
    service.updateEntry(jan.id, { typeSlug: 'character' }, KEEPER);
    expect(row(jan.id)).toMatchObject({ type: typeId('character'), fields: { occupation: 'Visser' } });
  });

  it('laat de andere kant staan, en vult hem na terugwisselen alleen aan', () => {
    const god = make('aardse-goden', 'Zeegod');
    const piet = make('character', 'Piet');
    service.updateEntry(piet.id, { fields: { vereert: [ref(god.id, 'Zeegod')] } }, KEEPER);
    expect(ids(row(god.id).fields.vereerd_door)).toEqual([piet.id]);
    service.updateEntry(piet.id, { typeSlug: 'location' }, KEEPER);
    expect(ids(row(god.id).fields.vereerd_door)).toEqual([piet.id]);
    service.updateEntry(god.id, { fields: { vereerd_door: [] } }, KEEPER);
    service.updateEntry(piet.id, { typeSlug: 'character' }, KEEPER);
    expect(ids(row(god.id).fields.vereerd_door)).toEqual([piet.id]);
  });

  it('schrijft na een wissel nooit over een vakje van één heen', () => {
    const [a, b] = [make('faction', 'Oude factie'), make('faction', 'Nieuwe factie')];
    const lid = make('character', 'Lid');
    service.updateEntry(a.id, { fields: { leden: [ref(lid.id, 'Lid')] } }, KEEPER);
    expect(ids(row(lid.id).fields.faction)).toEqual([a.id]);
    service.updateEntry(a.id, { typeSlug: 'location' }, KEEPER);
    service.updateEntry(lid.id, { fields: { faction: ref(b.id, 'Nieuwe factie') } }, KEEPER);
    service.updateEntry(a.id, { typeSlug: 'faction' }, KEEPER);
    expect(ids(row(lid.id).fields.faction)).toEqual([b.id]);
  });

  it('weigert een onbekende soort, en de soort van de Keeper voor een speler', () => {
    const ding = make('object', 'Lantaarn', BRAM);
    expect(() => service.updateEntry(ding.id, { typeSlug: 'bestaat-niet' }, BRAM)).toThrow(/Onbekende soort/);
    expect(() => service.updateEntry(ding.id, { typeSlug: 'huisraad' }, BRAM)).toThrow(/Alleen de/);
    expect(service.updateEntry(ding.id, { typeSlug: 'location' }, BRAM).status).toBe('saved');
    expect(row(ding.id).type).toBe(typeId('location'));
  });

  it('een gedragen karakter kan alleen Onderzoeker worden', () => {
    const held = make('character', 'Held', BRAM);
    sqlite.prepare(`INSERT INTO user_characters (user_id, entry_id, sort_order) VALUES ('bram', ?, 0)`).run(held.id);
    expect(() => service.updateEntry(held.id, { typeSlug: 'location' }, KEEPER)).toThrow(/kamer/);
    service.updateEntry(held.id, { typeSlug: 'investigator' }, KEEPER);
    expect(row(held.id).type).toBe(typeId('investigator'));
    expect(() => service.updateEntry(held.id, { typeSlug: 'character' }, KEEPER)).toThrow(/kamer/);
  });

  it('wat in een lade of op een plek ligt, moet er eerst uit', () => {
    const kast = make('huisraad', 'Kast');
    sqlite.prepare(`INSERT INTO room_drawer (id, room_id, entry_id) VALUES ('d1', 'r1', ?)`).run(kast.id);
    expect(() => service.updateEntry(kast.id, { typeSlug: 'object' }, KEEPER)).toThrow(/lade/);
    sqlite.prepare('DELETE FROM room_drawer').run();
    expect(service.updateEntry(kast.id, { typeSlug: 'object' }, KEEPER).status).toBe('saved');
  });
});
