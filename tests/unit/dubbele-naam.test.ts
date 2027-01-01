import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';

/**
 * 1 januari 2027, Nick: "Eerste Wereldoorlog" stond na een herstart dubbel als
 * titel. Een kamer werd uit het archief gevuld zonder die vulling te bewaren;
 * na de herstart kreeg hij een tweede vulling met andere Yjs-id's, en een tab
 * die nog open stond voegde de zijne daarbij.
 */

const dir = mkdtempSync(join(tmpdir(), 'zcf-dubbel-'));
process.env.DATA_DIR = dir;

let docs: typeof import('@/lib/live/docs');
let rooms: typeof import('@/lib/live/rooms');
let service: typeof import('@/lib/entries/service');
let sqlite: typeof import('@/lib/db').sqlite;

const KEEPER = { id: 'keeper-1', isKeeper: true };
const FIELDS = 'entry:oorlog:fields';
const BODY = 'entry:oorlog:body';
const para = (text: string) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] });
const spec = (key: string) => rooms.admit(key, KEEPER)!.spec;
const row = () => sqlite.prepare(`SELECT name, body_text, fields FROM entries WHERE id = 'oorlog'`).get() as { name: string; body_text: string; fields: string };

/** Wat `useLiveDoc` doet: bij `sync` samenvoegen en het verschil terugsturen. */
function openTab(key: string) {
  const doc = new Y.Doc();
  const sync = () => {
    const snap = docs.snapshot(spec(key));
    Y.applyUpdate(doc, Buffer.from(snap.state, 'base64'), 'remote');
    const diff = Y.encodeStateAsUpdate(doc, Buffer.from(snap.sv, 'base64'));
    if (diff.byteLength > 2) docs.applyClientUpdate(key, 'tab', Buffer.from(diff).toString('base64'), KEEPER);
    docs.persistAll();
  };
  sync();
  return { doc, sync, name: () => doc.getText('name').toString(), body: () => doc.getXmlFragment('default').toString() };
}

beforeAll(async () => {
  sqlite = (await import('@/lib/db')).sqlite;
  docs = await import('@/lib/live/docs');
  rooms = await import('@/lib/live/rooms');
  service = await import('@/lib/entries/service');
  sqlite.prepare(`INSERT INTO users (id, username, username_lower, password_hash, is_keeper) VALUES ('keeper-1', 'Keeper', 'keeper', 'x', 1)`).run();
});

beforeEach(() => {
  docs.resetDocHub();
  sqlite.prepare('DELETE FROM live_docs').run();
  sqlite.prepare('DELETE FROM entries').run();
  sqlite
    .prepare(
      `INSERT INTO entries (id, type_id, name, slug, fields, body, body_text, visibility, created_by)
       VALUES ('oorlog', 'character', 'Eerste Wereldoorlog', 'eerste-wereldoorlog', '{"beroep":"Soldaat"}', ?, 'Het begon', 'all', 'keeper-1')`,
    )
    .run(JSON.stringify(para('Het begon')));
});

afterAll(() => {
  docs.resetDocHub();
  rmSync(dir, { recursive: true, force: true });
});

describe('een tab die terugkomt in een opnieuw geopende kamer', () => {
  it('na een herstart staat de naam er één keer, op de pagina en in het archief', () => {
    const tab = openTab(FIELDS);
    docs.resetDocHub(); // de herstart
    tab.sync();
    expect(tab.name()).toBe('Eerste Wereldoorlog');
    expect(row().name).toBe('Eerste Wereldoorlog');
  });

  it('en de lopende tekst ook', () => {
    const tab = openTab(BODY);
    docs.resetDocHub();
    tab.sync();
    expect(tab.body()).toBe('<paragraph>Het begon</paragraph>');
    expect(row().body_text).toBe('Het begon');
  });

  it('een naam die intussen elders veranderde, wint', () => {
    const tab = openTab(FIELDS);
    const text = openTab(BODY);
    docs.resetDocHub();
    service.updateEntry('oorlog', { name: 'De Grote Oorlog', body: para('Het eindigde') }, KEEPER);
    tab.sync();
    text.sync();
    expect(tab.name()).toBe('De Grote Oorlog');
    expect(row().name).toBe('De Grote Oorlog');
    expect(text.body()).toBe('<paragraph>Het eindigde</paragraph>');
  });

  it('wat de tab zonder lijn typte, blijft', () => {
    const tab = openTab(FIELDS);
    docs.resetDocHub();
    tab.doc.getText('name').insert(0, 'De ');
    tab.sync();
    expect(row().name).toBe('De Eerste Wereldoorlog');
  });

  it('een infoboxveld dat uit het archief verdween, komt niet terug uit de kamer', () => {
    openTab(FIELDS);
    docs.resetDocHub();
    sqlite.prepare(`UPDATE entries SET fields = '{}' WHERE id = 'oorlog'`).run();
    expect(openTab(FIELDS).doc.getText('field.beroep').toString()).toBe('');
  });
});
