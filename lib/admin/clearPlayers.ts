import { and, eq, inArray, isNull, ne } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { logAudit, reindexEntry } from '@/lib/entries/service';
import { KEEPER_KINDS, type KeeperKind } from '@/lib/keeper/kinds';

/**
 * Beheer → Prullenbak: de hele spelerskant in één keer naar de prullenbak.
 *
 * "The player side" is §46's: an artikel whose `visibility` is not 'keeper',
 * and every other kind without `keeper_only`. Three limits:
 *
 *  - **Into the bin, never out of it.** Rule §11 stands: destroying is a second
 *    decision, per thing, with its name typed back. This is only the first one.
 *  - **The Keeperkant stays openable.** A Keeper's prikbord, tijdlijn or
 *    stamboom may hang in a dossier of the players, and a thing whose dossier
 *    is in the bin cannot be opened by anyone (`getBoard`). So those are taken
 *    out of the dossier first, as `destroyFromTrash` does.
 *  - **The wiki's front page stays** (§75): it is the address `/wiki` resolves to.
 *
 * Accounts, soorten, words, colours and pictures are not things on a side.
 */
export type PlayerSideCounts = Record<KeeperKind, number>;

/** What is on the players' side now, per kind, leaving out what is already in the bin. */
function playerSideIds(): Record<KeeperKind, string[]> {
  const { entries, cases, boards, maps, timelines, familyTrees, overzichten } = schema;
  const ids = (rows: { id: string }[]) => rows.map((row) => row.id);
  return {
    entry: ids(
      db.select({ id: entries.id }).from(entries).where(and(isNull(entries.deletedAt), ne(entries.visibility, 'keeper'))).all(),
    ),
    case: ids(db.select({ id: cases.id }).from(cases).where(and(isNull(cases.deletedAt), eq(cases.keeperOnly, false))).all()),
    board: ids(db.select({ id: boards.id }).from(boards).where(and(isNull(boards.deletedAt), eq(boards.keeperOnly, false))).all()),
    map: ids(db.select({ id: maps.id }).from(maps).where(and(isNull(maps.deletedAt), eq(maps.keeperOnly, false))).all()),
    timeline: ids(
      db.select({ id: timelines.id }).from(timelines).where(and(isNull(timelines.deletedAt), eq(timelines.keeperOnly, false))).all(),
    ),
    family_tree: ids(
      db
        .select({ id: familyTrees.id })
        .from(familyTrees)
        .where(and(isNull(familyTrees.deletedAt), eq(familyTrees.keeperOnly, false)))
        .all(),
    ),
    overzicht: ids(
      db
        .select({ id: overzichten.id })
        .from(overzichten)
        .where(and(isNull(overzichten.deletedAt), eq(overzichten.keeperOnly, false), eq(overzichten.isHome, false)))
        .all(),
    ),
  };
}

function countsOf(ids: Record<KeeperKind, string[]>): PlayerSideCounts {
  return Object.fromEntries(KEEPER_KINDS.map((kind) => [kind, ids[kind].length])) as PlayerSideCounts;
}

export function playerSideCounts(): PlayerSideCounts {
  return countsOf(playerSideIds());
}

/**
 * Does it, all or nothing, and says how many of each went. Keeper-only: the
 * caller has been through `requireKeeper` and has checked the typed sentence.
 *
 * One UPDATE per row, each naming its id, because that is how an open page
 * hears that it has gone (rule 16, `lib/live/changes.ts`). One audit row and
 * no activity: hundreds of "verwijderd" lines would be all the feed says.
 */
export function clearPlayerSide(keeperId: string): PlayerSideCounts {
  return db.transaction(() => {
    const ids = playerSideIds();
    const counts = countsOf(ids);
    const total = KEEPER_KINDS.reduce((sum, kind) => sum + counts[kind], 0);
    if (!total) return counts;

    const deletedAt = Math.floor(Date.now() / 1000);
    for (const caseId of ids.case) {
      for (const table of [schema.boards, schema.timelines, schema.familyTrees]) {
        const hanging = db
          .select({ id: table.id })
          .from(table)
          .where(and(eq(table.caseId, caseId), eq(table.keeperOnly, true)))
          .all()
          .map((row) => row.id);
        if (hanging.length) db.update(table).set({ caseId: null }).where(inArray(table.id, hanging)).run();
      }
    }

    for (const id of ids.entry) {
      db.update(schema.entries).set({ deletedAt, updatedBy: keeperId }).where(eq(schema.entries.id, id)).run();
      // A binned artikel leaves the search index, as in `softDeleteEntry`.
      reindexEntry(id);
    }
    for (const id of ids.case) db.update(schema.cases).set({ deletedAt }).where(eq(schema.cases.id, id)).run();
    for (const id of ids.board) db.update(schema.boards).set({ deletedAt }).where(eq(schema.boards.id, id)).run();
    for (const id of ids.map) db.update(schema.maps).set({ deletedAt }).where(eq(schema.maps.id, id)).run();
    for (const id of ids.timeline) db.update(schema.timelines).set({ deletedAt }).where(eq(schema.timelines.id, id)).run();
    for (const id of ids.family_tree) {
      db.update(schema.familyTrees).set({ deletedAt }).where(eq(schema.familyTrees.id, id)).run();
    }
    for (const id of ids.overzicht) {
      db.update(schema.overzichten).set({ deletedAt }).where(eq(schema.overzichten.id, id)).run();
    }

    logAudit({ actorId: keeperId, action: 'players.cleared', meta: { name: `${total} dingen`, counts } });
    return counts;
  });
}
