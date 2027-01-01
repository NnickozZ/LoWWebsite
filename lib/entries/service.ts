import { and, desc, eq, exists, inArray, sql } from 'drizzle-orm';
import { canEdit, canView, grantFor, viewableCondition, viewerCanEdit } from '@/lib/access';
import type { Author } from '@/lib/auth/author';
import { db, schema, sqlite } from '@/lib/db';
import type { AccessMode, FieldDef, Visibility } from '@/lib/db/schema';
import { normaliseCrops, type CoverCrops } from '@/lib/images/shapes';
import { resolveBlocks, type PageBlock, type TypeText } from '@/lib/pageBlocks';
import { newId } from '@/lib/ids';
import { sideCondition } from '@/lib/keeper/side';
import { uniqueSlug } from '@/lib/slug';
import { cleanDoc, docToText, EMPTY_DOC } from './doc';
import { linkedEntryIds } from './docRefs';
import { cleanDocRefs, cleanShort, indexShort, isShortFieldKind } from './shortRefs';
import { checkFieldPatch, cleanFieldPatch, listBlockKeys, type StoredEntryRef } from './fieldValues';
// §66: the pure half of the mirror — what should be written on the other page.
import { inverseOf, mirrorPlan, refIdsOf } from '@/lib/families/mirror';
import { recomputeFieldMentions } from './mentions';
import { visibleEntryCondition, type Viewer } from './visibility';
import { visibleCaseCondition } from '@/lib/cases/visibility';
import { visibleMapCondition } from '@/lib/maps/visibility';
import { publishSaved, resetFieldsInRoom, resetRoom } from '@/lib/live/docs';
import { entryFieldsRoomKey } from '@/lib/live/keys';
import { syncEventsFromEntryDate } from '@/lib/timelines/moment';
import { livePinCondition } from '@/lib/maps/service';
import { getWords } from '@/lib/admin/words';
import { CHARACTER_TYPE_SLUG } from '@/lib/newEntryType';
import { fill } from '@/lib/words';

export type EntryTypeRow = {
  id: string;
  slug: string;
  label: string;
  icon: string;
  colour: string;
  border: string;
  fields: FieldDef[];
  /** Raw; run it through `resolveBlocks` before rendering anything. */
  blocks: PageBlock[];
  pageText: TypeText;
  sortOrder: number;
  /** §24, kept and unread: this soort used to be made only inside a dossier. */
  caseOnly: boolean;
  /** §49: whether a new artikel of this soort starts with the dossier prefix on. */
  prefixDefault: boolean;
  /** §80: only a Keeper makes new artikelen of this soort. Not §44's `keeper_only`. */
  keeperMade: boolean;
  /** §80: one in the world (a voorwerp), or a listing several people may own (huisraad). */
  oneOfAKind: boolean;
};

export type EntrySummary = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  typeSlug: string;
  typeLabel: string;
  typeIcon: string;
  typeColour: string;
  typeBorder: string;
  coverAssetId: string | null;
  coverCrop: CoverCrops | null;
  tags: string[];
  visibility: Visibility;
  isLocked: boolean;
  /** §17: so a list card can show a lock for something not everyone sees. */
  viewMode: AccessMode;
  /** §24: the dossier this artikel was made in, if it was made in one. */
  originCaseId: string | null;
  /**
   * §49: does this artikel wear that dossier's name in front of its own? One
   * tickbox per artikel, carried on the summary because a list has to be able
   * to ask "is this one adrift?" (`isAdrift`) without a second query per row —
   * an artikel told to wear a dossier and filed in none is a loose end.
   */
  casePrefix: boolean;
  /**
   * §24, deprecated by §49 and optional for that reason: the soort's old
   * "alleen in een dossier" flag. `lib/search/service.ts` still selects it;
   * nothing reads it any more.
   */
  typeCaseOnly?: boolean;
  /**
   * The name of that dossier, for this viewer — filled in by `nameTheirCases`,
   * absent otherwise. Never read straight off the row: a dossier's name is not
   * public, so it is resolved behind `visibleCaseCondition` like every other
   * read of one. §49: and only for an artikel whose prefix is actually on.
   */
  originCaseName?: string | null;
  createdBy: string | null;
  createdAt: number;
  updatedAt: number;
};

/** Exported so `derived.ts` builds its lists out of exactly the same columns. */
export const SUMMARY_COLUMNS = {
  id: schema.entries.id,
  slug: schema.entries.slug,
  name: schema.entries.name,
  shortDescription: schema.entries.shortDescription,
  typeSlug: schema.entryTypes.slug,
  typeLabel: schema.entryTypes.label,
  typeIcon: schema.entryTypes.icon,
  typeColour: schema.entryTypes.colour,
  typeBorder: schema.entryTypes.border,
  coverAssetId: schema.entries.coverAssetId,
  coverCrop: schema.entries.coverCrop,
  tags: schema.entries.tags,
  visibility: schema.entries.visibility,
  isLocked: schema.entries.isLocked,
  viewMode: schema.entries.viewMode,
  originCaseId: schema.entries.originCaseId,
  // §49: the tickbox, not the soort's old flag.
  casePrefix: schema.entries.casePrefix,
  createdBy: schema.entries.createdBy,
  createdAt: schema.entries.createdAt,
  updatedAt: schema.entries.updatedAt,
} as const;

/* ------------------------------------------------------------------ types */

export function listEntryTypes(): EntryTypeRow[] {
  return db
    .select()
    .from(schema.entryTypes)
    .orderBy(schema.entryTypes.sortOrder)
    .all() as EntryTypeRow[];
}

export function getEntryType(slug: string): EntryTypeRow | undefined {
  return db.select().from(schema.entryTypes).where(eq(schema.entryTypes.slug, slug)).get() as
    | EntryTypeRow
    | undefined;
}

/**
 * §38: the two lists that together say which keys an artikel of this soort may
 * have a value under — the Keeper's fields, and the hand-filled list blocks on
 * its page. Both, always: a list block's chosen artikelen live in
 * `entries.fields` under the block's own key, so a gate that only knew about
 * `entry_types.fields` would quietly empty every one of them.
 */
export function typeFieldSpec(typeId: string): { defs: FieldDef[]; listKeys: string[] } {
  const row = db
    .select({ fields: schema.entryTypes.fields, blocks: schema.entryTypes.blocks })
    .from(schema.entryTypes)
    .where(eq(schema.entryTypes.id, typeId))
    .get();
  return {
    defs: (row?.fields as FieldDef[] | null) ?? [],
    listKeys: listBlockKeys(resolveBlocks(row?.blocks)),
  };
}

/* --------------------------------------------------------------- indexing */

const deleteFts = sqlite.prepare('DELETE FROM entries_fts WHERE entry_id = ?');
const insertFts = sqlite.prepare(
  'INSERT INTO entries_fts (entry_id, name, short_description, body_text, tags) VALUES (?, ?, ?, ?, ?)',
);

export function reindexEntry(entryId: string) {
  const row = db
    .select({
      name: schema.entries.name,
      shortDescription: schema.entries.shortDescription,
      bodyText: schema.entries.bodyText,
      tags: schema.entries.tags,
      deletedAt: schema.entries.deletedAt,
    })
    .from(schema.entries)
    .where(eq(schema.entries.id, entryId))
    .get();

  deleteFts.run(entryId);
  if (!row || row.deletedAt) return;
  insertFts.run(
    entryId,
    row.name,
    // §95/§97: the words, not the handles — and not the names behind them.
    indexShort(row.shortDescription),
    indexShort(row.bodyText),
    (row.tags ?? []).join(' '),
  );
}

/**
 * Recomputes `entry_links` from the body document. Called on every body save,
 * so backlinks can never drift from what the text actually says.
 */
export function recomputeLinks(entryId: string, doc: unknown) {
  // §97: the handles of the document, through `mention_handles`.
  const targets = linkedEntryIds(doc).filter((id) => id !== entryId);
  db.delete(schema.entryLinks)
    .where(and(eq(schema.entryLinks.fromEntryId, entryId), eq(schema.entryLinks.kind, 'mention')))
    .run();
  if (!targets.length) return;

  const existing = new Set(
    db
      .select({ id: schema.entries.id })
      .from(schema.entries)
      .where(inArray(schema.entries.id, targets))
      .all()
      .map((r) => r.id),
  );

  const rows = targets
    .filter((id) => existing.has(id))
    .map((toEntryId) => ({ fromEntryId: entryId, toEntryId, kind: 'mention' as const, label: '' }));
  if (rows.length) db.insert(schema.entryLinks).values(rows).onConflictDoNothing().run();
}

/* -------------------------------------------------------------- revisions */

const REVISION_COALESCE_SECONDS = 5 * 60;

/**
 * Snapshots the entry. Consecutive edits by the same person inside five minutes
 * replace the previous snapshot rather than piling up — autosave would otherwise
 * write a revision every keystroke pause.
 *
 * §18b: "the same person" means the same account *and* the same onderzoeker.
 * One account holding two investigators is two writers as far as the history is
 * concerned, and coalescing on the account alone would quietly merge them into
 * whichever name happened to be first.
 */
export function writeRevision(
  entryId: string,
  editedBy: string | null,
  note = '',
  characterId: string | null = null,
) {
  const entry = db.select().from(schema.entries).where(eq(schema.entries.id, entryId)).get();
  if (!entry) return;

  const nowSeconds = Math.floor(Date.now() / 1000);
  /*
   * §65: `createdAt` is whole seconds, and a restore now writes two revisions in
   * the same one, so "the latest" needs a tiebreak or SQLite is free to answer
   * with either. `rowid` is insertion order, which is exactly the question being
   * asked. The same tiebreak is on `listRevisions`, where the history's whole
   * reading — each row as the step from the row below it — depends on the order
   * being the order things were written in.
   *
   * Honest about what `rowid` is worth: this table's primary key is `TEXT`, so
   * SQLite promises nothing about the rowid surviving a `VACUUM` — only an
   * `INTEGER PRIMARY KEY` is an alias for it. In practice a VACUUM copies rows
   * out in rowid order and the order comes back the same, and `scripts/restore.mjs`
   * replays the file rather than the rows. If that ever stops being true the fix
   * is a column with sub-second time in it, not a stronger claim here.
   */
  const latest = db
    .select()
    .from(schema.entryRevisions)
    .where(eq(schema.entryRevisions.entryId, entryId))
    .orderBy(desc(schema.entryRevisions.createdAt), sql`${schema.entryRevisions}.rowid DESC`)
    .limit(1)
    .get();

  const snapshot = {
    name: entry.name,
    shortDescription: entry.shortDescription,
    body: entry.body,
    bodyText: entry.bodyText,
    fields: entry.fields,
    tags: entry.tags,
    typeId: entry.typeId,
    coverAssetId: entry.coverAssetId,
    coverCrop: entry.coverCrop,
    visibility: entry.visibility,
    keeperNotes: entry.keeperNotes,
  };

  /*
   * §65: `!latest.note` is the fourth condition, and it was missing.
   *
   * Coalescing tests the *incoming* call's note, which keeps a landmark from
   * being created on top of an ordinary save — but it never asked what the row
   * it is about to overwrite says. So a Keeper who restored a version and then
   * fixed a typo thirty seconds later had the "teruggezet" row's snapshot
   * quietly replaced by the post-typo state: the note still said teruggezet, and
   * "Bekijken" on it showed something else entirely. Same for "aangemaakt",
   * which for years has been holding whatever the artikel looked like five
   * minutes after it was made rather than what it was made as.
   *
   * A row with a note records an *event*. Overwriting its snapshot makes the note
   * a lie, so it is left alone and the save gets a row of its own.
   */
  if (
    latest &&
    latest.editedBy === editedBy &&
    (latest.characterId ?? null) === characterId &&
    nowSeconds - latest.createdAt < REVISION_COALESCE_SECONDS &&
    !note &&
    !latest.note
  ) {
    db.update(schema.entryRevisions)
      .set({ snapshot, createdAt: nowSeconds })
      .where(eq(schema.entryRevisions.id, latest.id))
      .run();
    return;
  }

  db.insert(schema.entryRevisions)
    .values({ id: newId(), entryId, snapshot, editedBy, characterId, note })
    .run();
}

/* ----------------------------------------------------------------- create */

export type CreateEntryInput = {
  typeSlug: string;
  name: string;
  shortDescription?: string;
  body?: unknown;
  fields?: Record<string, unknown>;
  tags?: string[];
  createdBy: string | null;
  /**
   * §80: whether the hand making this is a Keeper's.
   *
   * It matters for one thing only: a soort marked `keeper_made` (huisraad, and
   * whatever the Keeper marks later) may not be made by anybody else. It
   * defaults to *not* a Keeper on purpose — a caller that forgets is refused
   * rather than let through, and since no ordinary soort carries the flag,
   * forgetting costs nothing anywhere else.
   */
  actorIsKeeper?: boolean;
  /** §18b: the onderzoeker it is being made as. */
  characterId?: string | null;
  /**
   * §24: the dossier this is being made in, when it is being made in one. The
   * caller checks that this person may write in that dossier.
   *
   * §49: no soort *needs* one any more. Made in a dossier it is filed there and
   * that is the end of it; made in the wiki it simply has no origin, and an
   * artikel whose prefix is on with no dossier to print is the loose end
   * `isAdrift` has always described.
   */
  originCaseId?: string | null;
  /**
   * §49: does it wear the dossier's name in front of its own? Absent means "the
   * soort's own habit" (`prefixDefault`), which is what the sheet's tickbox
   * starts on — so a Clue made in a dossier still reads "Zaak Vlissingen: de
   * brief" and a persoon still does not.
   */
  casePrefix?: boolean;
};

export function createEntry(input: CreateEntryInput): EntrySummary {
  const type = getEntryType(input.typeSlug);
  if (!type) throw new Error(`Onbekende soort artikel: ${input.typeSlug}`);

  /*
   * §80: a soort the Keeper keeps to himself.
   *
   * The sheet already leaves these out of a player's list, and that is the
   * slot on the outside of the door. This is the lock: "readers use the SQL
   * condition, writers use the boolean" (§17's rule 4), and a POST is a
   * writer.
   */
  if (type.keeperMade && !input.actorIsKeeper) {
    throw new Error('Alleen de Keeper maakt deze soort.');
  }

  const name = input.name.trim();
  if (!name) throw new Error('Een artikel heeft een naam nodig.');

  const slug = uniqueSlug(name, (candidate) =>
    Boolean(db.select({ id: schema.entries.id }).from(schema.entries).where(eq(schema.entries.slug, candidate)).get()),
  );

  const id = newId();
  // §89: a document is cleaned where it comes in (`cleanDoc`).
  // §95: a short text is cleaned where it comes in, exactly as a document is.
  const actor = input.createdBy ? { id: input.createdBy, isKeeper: Boolean(input.actorIsKeeper) } : ('system' as const);
  // §97: and a link in it is a handle, one this hand may name.
  const body = cleanDocRefs(cleanDoc(input.body ?? EMPTY_DOC), { actor });

  // §38: an artikel is made with the soort's own infobox, or with none. The
  // same gate `updateEntry` puts on a save, so the first write cannot smuggle
  // in a key the Keeper never asked for.
  const fields = cleanFieldPatch(
    type.fields ?? [],
    listBlockKeys(resolveBlocks(type.blocks)),
    input.fields ?? {},
  );
  for (const def of type.fields ?? []) {
    if (isShortFieldKind(def.kind) && typeof fields[def.key] === 'string') {
      fields[def.key] = cleanShort(fields[def.key], { actor, multiline: def.kind === 'longtext' });
    }
  }

  db.insert(schema.entries)
    .values({
      id,
      typeId: type.id,
      name,
      slug,
      shortDescription: cleanShort((input.shortDescription ?? '').trim(), { actor }),
      body,
      bodyText: docToText(body),
      fields,
      tags: normaliseTags(input.tags ?? []),
      originCaseId: input.originCaseId ?? null,
      // §49: the artikel's own answer, or the soort's habit when nobody said.
      casePrefix: input.casePrefix ?? Boolean(type.prefixDefault),
      createdBy: input.createdBy,
      updatedBy: input.createdBy,
    })
    .run();

  reindexEntry(id);
  recomputeLinks(id, body);
  // §27: made with its infobox already filled in — the mentions come with it.
  // §98: and with its korte beschrijving, whose chips count too.
  if (input.fields || input.shortDescription) recomputeFieldMentions(id);
  writeRevision(id, input.createdBy, 'aangemaakt', input.characterId ?? null);
  logActivity({
    actorId: input.createdBy,
    characterId: input.characterId ?? null,
    verb: 'entry.created',
    entryId: id,
  });

  return getEntrySummaryById(id)!;
}

export function normaliseTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    const tag = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    out.push(tag);
  }
  return out.slice(0, 30);
}

/* ------------------------------------------------------------------ reads */

export function getEntrySummaryById(id: string): EntrySummary | undefined {
  return db
    .select(SUMMARY_COLUMNS)
    .from(schema.entries)
    .innerJoin(schema.entryTypes, eq(schema.entryTypes.id, schema.entries.typeId))
    .where(eq(schema.entries.id, id))
    .get() as EntrySummary | undefined;
}

/**
 * §20: the rest of the record — everything but the shared text — for a page
 * catching up after someone else saved. Same gate as every read.
 */
export function getEntryFieldsForViewer(id: string, viewer: Viewer) {
  const row = db
    .select({
      id: schema.entries.id,
      name: schema.entries.name,
      shortDescription: schema.entries.shortDescription,
      tags: schema.entries.tags,
      fields: schema.entries.fields,
      coverAssetId: schema.entries.coverAssetId,
      coverCrop: schema.entries.coverCrop,
      isLocked: schema.entries.isLocked,
      visibility: schema.entries.visibility,
      updatedAt: schema.entries.updatedAt,
    })
    .from(schema.entries)
    .where(and(eq(schema.entries.id, id), visibleEntryCondition(viewer)))
    .get();
  return row ?? undefined;
}

export function getEntryBySlug(slug: string, viewer: Viewer) {
  const row = db
    .select({
      ...SUMMARY_COLUMNS,
      typeId: schema.entries.typeId,
      typeFields: schema.entryTypes.fields,
      typeBlocks: schema.entryTypes.blocks,
      typePageText: schema.entryTypes.pageText,
      body: schema.entries.body,
      bodyText: schema.entries.bodyText,
      fields: schema.entries.fields,
      /** §24: whether a person chose the herkomst-dossier, or it follows. */
      originPinned: schema.entries.originPinned,
      keeperNotes: schema.entries.keeperNotes,
      status: schema.entries.status,
      viewMode: schema.entries.viewMode,
      editMode: schema.entries.editMode,
      accessLocked: schema.entries.accessLocked,
      createdBy: schema.entries.createdBy,
      updatedBy: schema.entries.updatedBy,
      createdAt: schema.entries.createdAt,
      deletedAt: schema.entries.deletedAt,
    })
    .from(schema.entries)
    .innerJoin(schema.entryTypes, eq(schema.entryTypes.id, schema.entries.typeId))
    .where(and(eq(schema.entries.slug, slug), visibleEntryCondition(viewer)))
    .get();

  if (!row) return undefined;
  // Never hand a player the Keeper's notes, not even in a prop they don't render.
  if (!viewer?.isKeeper) return { ...row, keeperNotes: '' };
  return row;
}

export type BrowseOptions = {
  typeSlug?: string;
  tag?: string;
  sort?: 'recent' | 'name' | 'created';
  /** §14: only what this account made. */
  mine?: string;
  /** §14, Keeper only: one §9 secrecy level. Ignored for a player. */
  visibility?: Visibility;
  /** §14: only fiches whose §17 view dial is not "everyone". */
  restricted?: boolean;
  /** §14: only fiches that are pinned on a map. */
  onMap?: boolean;
  /**
   * §46: read this list from *both* sides of the archive instead of the one
   * the viewer is standing on. For a picker, an autocomplete or a record
   * page's own sub-list — never for a browsable list. See `sideCondition`.
   */
  bothSides?: boolean;
  limit?: number;
  offset?: number;
};

export function browseEntries(viewer: Viewer, options: BrowseOptions = {}): EntrySummary[] {
  const conditions = [visibleEntryCondition(viewer)];
  // §46: a list is read from one side of the archive. AND-ed *after* the
  // visibility rule, never instead of it.
  if (!options.bothSides) conditions.push(sideCondition('entry', viewer));
  if (options.typeSlug) conditions.push(eq(schema.entryTypes.slug, options.typeSlug));
  if (options.tag) {
    conditions.push(sql`EXISTS (SELECT 1 FROM json_each(${schema.entries.tags}) WHERE value = ${options.tag})`);
  }
  if (options.mine) conditions.push(eq(schema.entries.createdBy, options.mine));
  if (options.visibility && viewer?.isKeeper) conditions.push(eq(schema.entries.visibility, options.visibility));
  if (options.restricted) conditions.push(sql`${schema.entries.viewMode} <> 'all'`);
  if (options.onMap) {
    /*
     * §40, §44: only landkaarten this viewer may open. The subquery used to ask
     * nothing but `deleted_at IS NULL`, so "op de kaart" listed an artikel
     * because it is pinned on a map whose dial shuts this reader out — or, since
     * §44, on one the Keeper has taken to their own side. The artikel is theirs
     * to see either way; that it is pinned somewhere they cannot go is not, and
     * the filter was the one road that said so.
     */
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(schema.mapPins)
          .innerJoin(schema.maps, eq(schema.maps.id, schema.mapPins.mapId))
          // §69: a buried speld does not put this artikel on a landkaart.
          .where(
            and(livePinCondition(), eq(schema.mapPins.entryId, schema.entries.id), visibleMapCondition(viewer)),
          ),
      ),
    );
  }

  return db
    .select(SUMMARY_COLUMNS)
    .from(schema.entries)
    .innerJoin(schema.entryTypes, eq(schema.entryTypes.id, schema.entries.typeId))
    .where(and(...conditions))
    .orderBy(
      options.sort === 'name'
        ? sql`${schema.entries.name} COLLATE NOCASE ASC`
        : options.sort === 'created'
          ? desc(schema.entries.createdAt)
          : desc(schema.entries.updatedAt),
    )
    .limit(options.limit ?? 120)
    .offset(options.offset ?? 0)
    .all() as EntrySummary[];
}

/**
 * §24: fills in the name of the dossier each artikel was made in, for this
 * viewer, in one query for the whole list.
 *
 * Deliberately a second pass rather than a join in `SUMMARY_COLUMNS`: that
 * shape is shared by a dozen readers (`derived.ts`, backlinks, the feed) and
 * only two or three of them list anything that has an origin dossier at all.
 * A dossier this viewer may not open resolves to nothing, and
 * `entryDisplayName` then prints the plain name — the label on a clue must not
 * give away an investigation nobody told them about.
 */
export function nameTheirCases<
  T extends { id: string; originCaseId: string | null; casePrefix?: boolean | null },
>(rows: T[], viewer: Viewer): (T & { originCaseName: string | null; casePrefix: boolean })[] {
  /*
   * §49: this is the one place that decides *whether* an artikel wears a
   * dossier's name. Filling in the name is what makes a list print the prefix
   * (`entryDisplayName` prints what it is given), so an artikel with the
   * tickbox off is handed no name at all — exactly like one whose dossier this
   * reader may not open. One rule, one query, and every list, search result and
   * autocomplete in the archive follows it without knowing it exists.
   *
   * A row that arrives without the column (a caller whose own SELECT predates
   * this round) is looked up rather than guessed at: silently treating an
   * unknown as "no prefix" would drop the dossier off half the archive.
   */
  const missing = rows.filter((row) => row.casePrefix === undefined || row.casePrefix === null);
  const looked = new Map<string, boolean>();
  if (missing.length) {
    for (const row of db
      .select({ id: schema.entries.id, casePrefix: schema.entries.casePrefix })
      .from(schema.entries)
      .where(inArray(schema.entries.id, [...new Set(missing.map((row) => row.id))]))
      .all()) {
      looked.set(row.id, Boolean(row.casePrefix));
    }
  }
  const prefixed = (row: T) => row.casePrefix ?? looked.get(row.id) ?? false;

  const ids = [
    ...new Set(rows.flatMap((row) => (prefixed(row) && row.originCaseId ? [row.originCaseId] : []))),
  ];
  if (!ids.length) {
    return rows.map((row) => ({ ...row, casePrefix: prefixed(row), originCaseName: null }));
  }

  const names = new Map(
    db
      .select({ id: schema.cases.id, name: schema.cases.name })
      .from(schema.cases)
      .where(and(inArray(schema.cases.id, ids), visibleCaseCondition(viewer)))
      .all()
      .map((row) => [row.id, row.name] as const),
  );

  return rows.map((row) => ({
    ...row,
    casePrefix: prefixed(row),
    originCaseName: (prefixed(row) && row.originCaseId && names.get(row.originCaseId)) || null,
  }));
}

/**
 * Tag chips for the browse pages. Counted in JS over the visible rows — a
 * campaign wiki is small, and this keeps the visibility rule in exactly one place.
 */
export function listTagsWithCounts(
  viewer: Viewer,
  typeSlug?: string,
): { tag: string; count: number }[] {
  const rows = db
    .select({ tags: schema.entries.tags })
    .from(schema.entries)
    .innerJoin(schema.entryTypes, eq(schema.entryTypes.id, schema.entries.typeId))
    .where(
      and(
        visibleEntryCondition(viewer),
        // §46: the wiki's tag chips count the side you are standing on.
        sideCondition('entry', viewer),
        ...(typeSlug ? [eq(schema.entryTypes.slug, typeSlug)] : []),
      ),
    )
    .all();

  const counts = new Map<string, number>();
  for (const row of rows) {
    for (const tag of row.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, 40);
}

/**
 * How many entries this viewer may see, per soort — the numbers on the wiki's
 * tabs. Behind `visibleEntryCondition`, like every count: a tab that said
 * "Aanwijzingen 12" to a player who may see 9 would be a leak by arithmetic.
 */
export function countEntriesPerType(viewer: Viewer): Map<string, number> {
  const rows = db
    .select({ typeId: schema.entries.typeId, n: sql<number>`count(*)` })
    .from(schema.entries)
    // §46: and by the side, so the badge agrees with the list under it.
    .where(and(visibleEntryCondition(viewer), sideCondition('entry', viewer)))
    .groupBy(schema.entries.typeId)
    .all();
  return new Map(rows.map((row) => [row.typeId, Number(row.n)]));
}

/** All tags in use, for the tag autocomplete on the entry page. */
export function listAllTags(viewer: Viewer): string[] {
  return listTagsWithCounts(viewer).map((t) => t.tag);
}

/** Everything that mentions this entry, filtered by what the viewer may see. */
export function getBacklinks(entryId: string, viewer: Viewer): EntrySummary[] {
  return db
    .select(SUMMARY_COLUMNS)
    .from(schema.entryLinks)
    .innerJoin(schema.entries, eq(schema.entries.id, schema.entryLinks.fromEntryId))
    .innerJoin(schema.entryTypes, eq(schema.entryTypes.id, schema.entries.typeId))
    .where(
      and(
        eq(schema.entryLinks.toEntryId, entryId),
        visibleEntryCondition(viewer),
        // §50: the last read that crossed the border. "Verwijst hierheen" named
        // an artikel from the other side to a Keeper — no leak (§9 still stood
        // in front of it), but the two sides are apart now, and since the
        // wissel the browser always stands on the side of the page it is on.
        sideCondition('entry', viewer),
      ),
    )
    .orderBy(desc(schema.entries.updatedAt))
    .all() as EntrySummary[];
}

/* ---------------------------------------------------------------- updates */

export type EntryPatch = Partial<{
  name: string;
  shortDescription: string;
  body: unknown;
  fields: Record<string, unknown>;
  tags: string[];
  typeSlug: string;
  coverAssetId: string | null;
  coverCrop: CoverCrops | null;
  visibility: Visibility;
  keeperNotes: string;
  isLocked: boolean;
}>;

export type SaveResult =
  | {
      status: 'saved';
      entry: EntrySummary;
      updatedBy: string | null;
      /**
       * §38: the infobox keys this save refused — a key the soort does not
       * have, or a value that is not of that field's kind. Present only on a
       * plain save. A live room's write leaves this empty on purpose: a CRDT
       * that were told "no" would put the same keystroke back and be told "no"
       * again, for ever, so the room drops what it may not store in silence.
       */
      rejectedFields?: string[];
    }
  | { status: 'pending' };

/**
 * §66: "de server spiegelt" — carry out the plan `mirrorPlan` drew up.
 *
 * Writing "Kinderen: B" on A is the same fact as "Ouders: A" on B, so the
 * archive writes the other side itself rather than asking a person to walk to
 * the other page. What may be written is decided by the pure half
 * (`lib/families/mirror.ts`): a role field's inverse (parent↔child,
 * partner↔partner; `kin` never), and the target soort's *first* field carrying
 * it.
 *
 * Three things this deliberately does, and they are the whole of it:
 *
 *   - It writes `entries.fields` on the target with a **direct `db.update`**,
 *     never a second `updateEntry`. A recursive call would mirror straight back
 *     onto the source, which mirrors forward again — an infinite ping-pong
 *     between two rows — and it would file a *voorstel* whenever the person who
 *     edited A happens not to be allowed to edit B, which is a proposal nobody
 *     made. The §38 gate is not skipped so much as not applicable: what is
 *     written here is a `StoredEntryRef` this function built, into a field this
 *     soort declares, not a value off the wire.
 *   - It bumps the target's `updatedAt`, so `entry:{id}` fires and the other
 *     page redraws. `updatedBy` is left alone: the last person to *edit* B is
 *     still whoever that was.
 *   - It never touches an artikel in the trash.
 */
function applyMirror(
  sourceId: string,
  sourceDefs: FieldDef[],
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  /** `onlyEmpty`: a one-box field that already holds somebody keeps them. */
  options: { onlyEmpty?: boolean } = {},
) {
  const defsOf = (targetId: string): FieldDef[] | null => {
    const row = db
      .select({ typeId: schema.entries.typeId, deletedAt: schema.entries.deletedAt })
      .from(schema.entries)
      .where(eq(schema.entries.id, targetId))
      .get();
    if (!row || row.deletedAt) return null;
    return typeFieldSpec(row.typeId).defs;
  };

  const steps = mirrorPlan(sourceId, sourceDefs, before, after, defsOf);
  if (!steps.length) return;

  // The chip the other page will print: this artikel, in the one shape
  // `asEntryRef` keeps (`lib/entries/fieldValues.ts`). The icon and the colour
  // are the soort's, exactly as `EntryPicker` writes them.
  const self = db
    .select({
      id: schema.entries.id,
      name: schema.entries.name,
      slug: schema.entries.slug,
      icon: schema.entryTypes.icon,
      colour: schema.entryTypes.colour,
    })
    .from(schema.entries)
    .innerJoin(schema.entryTypes, eq(schema.entryTypes.id, schema.entries.typeId))
    .where(eq(schema.entries.id, sourceId))
    .get();
  if (!self) return;
  const selfRef: StoredEntryRef = {
    id: self.id,
    name: self.name,
    slug: self.slug,
    icon: self.icon,
    colour: self.colour,
  };
  const idOf = (item: unknown) => refIdsOf(item)[0] ?? null;
  const stamp = Math.floor(Date.now() / 1000);

  for (const step of steps) {
    const row = db
      .select({
        typeId: schema.entries.typeId,
        fields: schema.entries.fields,
        deletedAt: schema.entries.deletedAt,
      })
      .from(schema.entries)
      .where(eq(schema.entries.id, step.targetId))
      .get();
    if (!row || row.deletedAt) continue;
    const def = typeFieldSpec(row.typeId).defs.find((one) => one.key === step.fieldKey);
    if (!def) continue;

    const current = (row.fields ?? {}) as Record<string, unknown>;
    const held = current[step.fieldKey];
    let next: unknown;
    if (def.kind === 'entry_link') {
      // One box, one answer. Adding overwrites whoever was in it; removing only
      // empties it when it is *this* artikel standing there.
      const there = idOf(held) === sourceId;
      if (step.add === there) continue;
      if (options.onlyEmpty && idOf(held)) continue;
      next = step.add ? selfRef : null;
      /*
       * Golf O: and whoever was in that box loses this target on *their* page.
       * "Leden: C" on factie F puts F in C's one Factie box; if C stood in Z,
       * then Z's "Leden" must let C go, or Z keeps a member who left — the
       * one-way line this whole mirror exists to prevent.
       */
      const displaced = step.add ? idOf(held) : null;
      if (displaced && displaced !== sourceId) dropFromOtherSide(displaced, def, step.targetId);
    } else {
      const raw = Array.isArray(held) ? held : held === null || held === undefined || held === '' ? [] : [held];
      const without = raw.filter((item) => idOf(item) !== sourceId);
      const there = without.length !== raw.length;
      if (step.add === there) continue;
      next = step.add ? [...raw, selfRef] : without;
    }

    db.update(schema.entries)
      .set({ fields: { ...current, [step.fieldKey]: next }, updatedAt: stamp })
      .where(eq(schema.entries.id, step.targetId))
      .run();
    // §27: the other side is a mention of this artikel too.
    recomputeFieldMentions(step.targetId);
  }
}

/**
 * Golf O: take `refId` out of every field on `holderId` that is the other side
 * of `def` (the field on `refId`'s page that held `holderId`). The second
 * order of a one-box field: see `applyMirror`. A direct write like the mirror
 * itself, and it goes no further — the box on `refId` already says the new
 * answer.
 */
function dropFromOtherSide(holderId: string, def: FieldDef, refId: string) {
  const row = db
    .select({ typeId: schema.entries.typeId, fields: schema.entries.fields, deletedAt: schema.entries.deletedAt })
    .from(schema.entries)
    .where(eq(schema.entries.id, holderId))
    .get();
  if (!row || row.deletedAt) return;
  const inverseRole = def.role ? inverseOf(def.role) : null;
  const keys = typeFieldSpec(row.typeId)
    .defs.filter(
      (other) =>
        (other.kind === 'entry_link' || other.kind === 'entry_links') &&
        (inverseRole
          ? other.role === inverseRole
          : Boolean(def.inverse) && !other.role && other.key === def.inverse && other.inverse === def.key),
    )
    .map((other) => other.key);
  if (!keys.length) return;
  const current = (row.fields ?? {}) as Record<string, unknown>;
  const next = { ...current };
  let changed = false;
  for (const key of keys) {
    const held = current[key];
    const raw = Array.isArray(held) ? held : held === null || held === undefined || held === '' ? [] : [held];
    const without = raw.filter((item) => refIdsOf(item)[0] !== refId);
    if (without.length === raw.length) continue;
    next[key] = Array.isArray(held) ? without : null;
    changed = true;
  }
  if (!changed) return;
  db.update(schema.entries)
    .set({ fields: next, updatedAt: Math.floor(Date.now() / 1000) })
    .where(eq(schema.entries.id, holderId))
    .run();
  recomputeFieldMentions(holderId);
}

/**
 * §67 — **je kunt niet weghalen wat je niet ziet.**
 *
 * The infobox draws an `entry_link(s)` field from a fresh per-viewer lookup
 * (`resolveFieldRefs`), so an artikel this hand may not see is not a chip on
 * their screen. But the editor saves the *whole* array (§5's `mergeKeys` rule:
 * a list inside `fields` replaces, so a delta could never remove the last ref),
 * and an array built out of what they could see is an array with the secret
 * taken out of it. Save the page once and the Keeper's line is gone, with
 * nothing on either screen having said so.
 *
 * So the removal is measured against what the actor could actually see:
 *
 *   - an id in `before` that is still in `after` — untouched, nothing to do;
 *   - an id that is gone and **exists but is invisible to this actor** — put
 *     back. Soft-deleted counts as invisible on purpose: a row in the trash can
 *     be restored, and it should come back to the tie it had. For a Keeper that
 *     is the *only* case, because `visibleEntryCondition` shows them everything
 *     that is not in the trash;
 *   - an id that is gone and no longer has a row at all — really destroyed, and
 *     a ref to it is a dead chip. Let it drop; this is the one place a stale ref
 *     is cleaned up.
 *
 * One query per patched field at most, and none at all for the usual save,
 * where nothing was removed. A one-box `entry_link` cannot hold two answers, so
 * a hidden id is only put back when the box was *cleared*: choosing somebody
 * else is a deliberate answer to a question this hand could see was being
 * asked, and overwriting it is what that box does.
 *
 * `writeRelation` (§66) rides the same road — it calls `updateEntry` with the
 * field's whole array — so a stamboom handle obeys this without knowing it.
 * The §21 fields room does not: it sweeps `field.*` *strings* out of the Yjs
 * document and a ref is not one.
 *
 * Mutates `after` in place, which is `checkFieldPatch`'s own result and not the
 * caller's object.
 */
function keepUnseenRefs(
  spec: { defs: FieldDef[]; listKeys: string[] },
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  actor: Author,
) {
  const kindOf = (key: string): FieldDef['kind'] | null => {
    const def = spec.defs.find((one) => one?.key === key);
    if (def) return def.kind;
    // A hand-filled list block is an `entry_links` field in all but name — the
    // same synthetic def `checkFieldPatch` measured the value against.
    return spec.listKeys.includes(key) ? 'entry_links' : null;
  };
  const refsOf = (value: unknown): StoredEntryRef[] => {
    const list = Array.isArray(value) ? value : value === null || value === undefined ? [] : [value];
    return list.filter(
      (item): item is StoredEntryRef =>
        Boolean(item) && typeof item === 'object' && typeof (item as { id?: unknown }).id === 'string',
    );
  };

  const viewer: Viewer = { id: actor.id, isKeeper: actor.isKeeper };
  for (const [key, next] of Object.entries(after)) {
    const kind = kindOf(key);
    if (kind !== 'entry_link' && kind !== 'entry_links') continue;

    const held = refsOf(before[key]);
    if (!held.length) continue;
    const kept = new Set(refsOf(next).map((ref) => ref.id));
    const dropped = held.filter((ref) => !kept.has(ref.id));
    if (!dropped.length) continue;
    // For a single box, only a *clearing* can put anything back.
    if (kind === 'entry_link' && refsOf(next).length) continue;

    const ids = [...new Set(dropped.map((ref) => ref.id))];
    // Which of them this actor could see. Everything else that still has a row
    // is a removal they were never in a position to make.
    const seen = new Set(
      db
        .select({ id: schema.entries.id })
        .from(schema.entries)
        .where(and(inArray(schema.entries.id, ids), visibleEntryCondition(viewer)))
        .all()
        .map((row) => row.id),
    );
    const alive = new Set(
      db
        .select({ id: schema.entries.id })
        .from(schema.entries)
        .where(inArray(schema.entries.id, ids))
        .all()
        .map((row) => row.id),
    );
    const restore = dropped.filter((ref) => alive.has(ref.id) && !seen.has(ref.id));
    if (!restore.length) continue;

    if (kind === 'entry_link') {
      after[key] = restore[0];
    } else {
      after[key] = [...refsOf(next), ...restore];
    }
  }
}

/**
 * May this artikel become that soort? Three refusals, each a sentence:
 *
 *  - §80: a soort the Keeper keeps to himself is his to turn into *and* out of,
 *    the same lock `createEntry` has;
 *  - an artikel somebody wears, or that has a kamer, can only become an
 *    onderzoeker. `mayHoldRoom` calls a soort wearable when one artikel of it
 *    is worn, so a worn Locatie would let every Locatie have a kamer;
 *  - a ding on a plek or in a lade was judged by its soort when it got there
 *    (its plek, its price, whether it is unique). Take it out first.
 */
function assertMayRetype(entry: { id: string; typeId: string }, slug: string, actor: Author) {
  const next = getEntryType(slug);
  if (!next) throw new Error(`Onbekende soort artikel: ${slug}`);
  if (next.id === entry.typeId) return;
  const words = getWords();
  const now = db
    .select({ keeperMade: schema.entryTypes.keeperMade })
    .from(schema.entryTypes)
    .where(eq(schema.entryTypes.id, entry.typeId))
    .get();
  if (!actor.isKeeper && (next.keeperMade || now?.keeperMade)) {
    throw new Error(fill(words.retypeKeeperOnly, { keeper: words.keeper }));
  }
  if (next.slug !== CHARACTER_TYPE_SLUG) {
    const worn = db.select({ id: schema.userCharacters.entryId }).from(schema.userCharacters).where(eq(schema.userCharacters.entryId, entry.id)).get();
    const room = db.select({ id: schema.rooms.id }).from(schema.rooms).where(eq(schema.rooms.entryId, entry.id)).get();
    if (worn || room) {
      const label = getEntryType(CHARACTER_TYPE_SLUG)?.label ?? CHARACTER_TYPE_SLUG;
      throw new Error(fill(words.retypeWorn, { karakter: words.character, soort: label }));
    }
  }
  const placed = db.select({ id: schema.roomSlots.id }).from(schema.roomSlots).where(eq(schema.roomSlots.entryId, entry.id)).get();
  const stored = db.select({ id: schema.roomDrawer.id }).from(schema.roomDrawer).where(eq(schema.roomDrawer.entryId, entry.id)).get();
  if (placed || stored) throw new Error(words.retypePlaced);
}

/**
 * Applies a per-field patch. §6: last write wins per field, so only the keys
 * present in the patch are touched. A locked entry edited by a player becomes a
 * pending edit instead.
 */
export function updateEntry(
  entryId: string,
  patch: EntryPatch,
  user: Author,
  options: {
    /**
     * §20: the save is the shared document writing itself back. Anything else
     * that changes the body — a proposal approved, a plain PATCH — has to
     * rewrite the shared document to match, or the next keystroke in the
     * room would put the old text back.
     */
    live?: boolean;
  } = {},
): SaveResult {
  const entry = db.select().from(schema.entries).where(eq(schema.entries.id, entryId)).get();
  if (!entry) throw new Error('Artikel niet gevonden');
  // §89: the body is cleaned before anything reads it — the proposal a speler
  // files, the revision, the links and the shared document all see the same.
  if (patch.body !== undefined) patch = { ...patch, body: cleanDoc(patch.body) };
  /*
   * §97: and a link in it is a handle — one this hand may name, and none it
   * could not see taken away. Before the proposal road as well: a voorstel is
   * judged by somebody who may see what the proposer could not, and must not
   * read as the proposer deleting it.
   */
  let bodyFromRoom: unknown = undefined;
  if (patch.body !== undefined) {
    bodyFromRoom = patch.body;
    patch = { ...patch, body: cleanDocRefs(patch.body, { prev: entry.body, actor: user }) };
  }

  // §18b: the onderzoeker this window is writing as — recorded on everything
  // this call leaves behind: the revision, the feed row, the audit line, and a
  // proposal that has to wait for a Keeper.
  const writtenAs = user.characterId ?? null;

  // §17: someone who may see this fiche but not change it gets the same road
  // a locked fiche offers everyone — the edit becomes a proposal for the owner
  // or a Keeper to look at. Anyone who cannot see it gets nothing at all.
  if (!user.isKeeper) {
    const grant = grantFor('entry', entryId, user.id);
    if (!canView(entry, user, grant)) throw new Error('Artikel niet gevonden');
    if (patch.typeSlug !== undefined) assertMayRetype(entry, patch.typeSlug, user);
    if (!canEdit(entry, user, grant)) {
      db.insert(schema.pendingEdits)
        .values({
          id: newId(),
          entryId,
          proposedSnapshot: patch as Record<string, unknown>,
          proposedBy: user.id,
          characterId: writtenAs,
        })
        .run();
      return { status: 'pending' };
    }
  }

  if (user.isKeeper && patch.typeSlug !== undefined) assertMayRetype(entry, patch.typeSlug, user);

  if (entry.isLocked && !user.isKeeper) {
    db.insert(schema.pendingEdits)
      .values({
        id: newId(),
        entryId,
        proposedSnapshot: patch as Record<string, unknown>,
        proposedBy: user.id,
        characterId: writtenAs,
      })
      .run();
    return { status: 'pending' };
  }

  const keeperOnlyKeys: (keyof EntryPatch)[] = ['visibility', 'keeperNotes', 'isLocked'];
  const values: Record<string, unknown> = {};

  // §11: a visibility or lock change is an audited act, not an ordinary edit.
  if (user.isKeeper) {
    if (patch.visibility !== undefined && patch.visibility !== entry.visibility) {
      logAudit({
        actorId: user.id,
        characterId: writtenAs,
        action: 'entry.visibility_changed',
        targetType: 'entry',
        targetId: entryId,
        meta: { from: entry.visibility, to: patch.visibility, name: entry.name },
      });
    }
    if (patch.isLocked !== undefined && patch.isLocked !== entry.isLocked) {
      logAudit({
        actorId: user.id,
        characterId: writtenAs,
        action: patch.isLocked ? 'entry.locked' : 'entry.unlocked',
        targetType: 'entry',
        targetId: entryId,
        meta: { name: entry.name },
      });
    }
  }

  if (patch.name !== undefined) {
    const name = patch.name.trim();
    if (name) values.name = name;
  }
  /*
   * §95: a short text is cleaned on its way in (`cleanShort`, §89 for a
   * string). What the room sent and what the archive keeps can then differ —
   * a handle this hand may not add, one it could not see and left out — and
   * the room is brought into line below, exactly as `cleanDoc` does for prose.
   */
  const cleanedInRoom: Record<string, string> = {};
  if (patch.shortDescription !== undefined) {
    values.shortDescription = cleanShort(patch.shortDescription, { prev: entry.shortDescription, actor: user });
    if (values.shortDescription !== patch.shortDescription) cleanedInRoom.shortDescription = values.shortDescription as string;
  }
  if (patch.body !== undefined) {
    values.body = patch.body;
    values.bodyText = docToText(patch.body);
  }
  /*
   * §38: the infobox is the Keeper's list, and this is the one seam that says
   * so. Everything that changes `entries.fields` on purpose comes through here
   * — the artikel page's autosave (`PATCH /api/entries/[id]`), the §21 fields
   * room (`lib/live/rooms.ts` sweeps every `field.*` name out of the Yjs doc
   * and hands them to this function), an approved voorstel
   * (`approvePendingEdit`) and the roads that change a soort — so one check
   * here covers all of them.
   *
   * The *merge base* is deliberately not filtered. A value stored under a key
   * the soort no longer has stays exactly where it is: `TypeEditor` promises
   * that a field taken away and put back brings its value with it, and a
   * retype is not a coercion either. Only what arrives is measured.
   *
   * Two writers to this column are deliberately *not* gated, and must stay
   * that way:
   *   - `writeEntryDate` (`lib/timelines/moment.ts`) writes `fields.date` with
   *     plain drizzle. It must not come through `updateEntry` at all — that is
   *     the cycle note in that file, and routing a drag through here would turn
   *     it into a voorstel for someone who may drag but not edit. What it
   *     writes is `formatWhen` output, which `parseDutchDate` reads back.
   *   - `restoreRevision` puts an old `fields` blob back wholesale. Putting a
   *     version back is meant to be exact, not corrected.
   */
  let rejectedFields: string[] = [];
  if (patch.fields !== undefined) {
    // Measured against the soort the artikel will *be*: a save that changes the
    // soort and the infobox at once is filling in the new one's fields.
    const targetTypeId =
      (patch.typeSlug !== undefined ? getEntryType(patch.typeSlug)?.id : undefined) ?? entry.typeId;
    const spec = typeFieldSpec(targetTypeId);
    // §67: and measured against the artikel itself, so a role field that names
    // its own page is dropped rather than mirrored onto the row it came from.
    const checked = checkFieldPatch(spec.defs, spec.listKeys, patch.fields, entryId);
    if (!options.live) rejectedFields = checked.rejected;
    // §67: and what this hand could not see, it may not have removed.
    keepUnseenRefs(spec, (entry.fields ?? {}) as Record<string, unknown>, checked.fields, user);
    // §95: and a Tekst or Lange tekst is a short text, cleaned like one.
    const before = (entry.fields ?? {}) as Record<string, unknown>;
    for (const def of spec.defs) {
      const raw = checked.fields[def.key];
      if (!isShortFieldKind(def.kind) || typeof raw !== 'string') continue;
      const prev = before[def.key];
      const clean = cleanShort(raw, { prev: typeof prev === 'string' ? prev : '', actor: user, multiline: def.kind === 'longtext' });
      checked.fields[def.key] = clean;
      if (clean !== raw) cleanedInRoom[`field.${def.key}`] = clean;
    }
    // Nothing survived the gate: no write, no revision, no feed row. A patch of
    // pure rubbish is not an edit of this artikel.
    if (Object.keys(checked.fields).length) {
      values.fields = { ...(entry.fields ?? {}), ...checked.fields };
    }
  }
  if (patch.tags !== undefined) values.tags = normaliseTags(patch.tags);
  if (patch.coverAssetId !== undefined) values.coverAssetId = patch.coverAssetId;
  // Round 19: the bag of three, clamped; a legacy {x,y,zoom} off the wire reads as portrait.
  if (patch.coverCrop !== undefined) values.coverCrop = normaliseCrops(patch.coverCrop);
  if (patch.typeSlug !== undefined) {
    const type = getEntryType(patch.typeSlug);
    if (type && type.id !== entry.typeId) values.typeId = type.id;
  }
  for (const key of keeperOnlyKeys) {
    if (patch[key] !== undefined && user.isKeeper) values[key] = patch[key];
  }

  if (!Object.keys(values).length) {
    return {
      status: 'saved',
      entry: getEntrySummaryById(entryId)!,
      updatedBy: entry.updatedBy,
      ...(rejectedFields.length ? { rejectedFields } : {}),
    };
  }

  values.updatedAt = Math.floor(Date.now() / 1000);
  values.updatedBy = user.id;

  db.update(schema.entries).set(values).where(eq(schema.entries.id, entryId)).run();

  if (patch.body !== undefined) recomputeLinks(entryId, patch.body);
  // §27: an infobox that points at another artikel is a mention of it. Read
  // back off the merged row rather than off the patch, because §6 patches one
  // field at a time and the table has to hold what the infobox now says.
  // §98: a korte beschrijving's chips are counted by the same call.
  // And another soort reads other keys of the same row.
  const retyped = values.typeId !== undefined;
  if (values.fields !== undefined || values.shortDescription !== undefined || retyped) recomputeFieldMentions(entryId);
  /*
   * §66: and the kinship the infobox just changed is written on the other page.
   *
   * Here, and nowhere else: this is the one seam where a role field is really
   * *written* — a voorstel comes back through `approvePendingEdit`, which calls
   * this function, so it mirrors when it is approved and not before, and the
   * two roads above (`pending`) return long before this line. A mirror that
   * fails is a line missing on one page, never a lost edit on this one, so it
   * can only warn.
   */
  if (values.fields !== undefined) {
    try {
      const defs = typeFieldSpec((values.typeId as string | undefined) ?? entry.typeId).defs;
      applyMirror(
        entryId,
        defs,
        (entry.fields ?? {}) as Record<string, unknown>,
        values.fields as Record<string, unknown>,
      );
    } catch (error) {
      console.warn('[§66] de stamboom kon de andere kant niet bijschrijven', error);
    }
  }
  /*
   * Another soort: a koppeling that was waiting under a key the old soort did
   * not have is on the page again, so its other side is written again — added
   * only, and never over a box that has since been given another answer.
   * Nothing is taken off another page when the new soort *lacks* a field: that
   * page's own fact ("Bewoners: Jan") is not undone by Jan changing soort.
   */
  if (retyped) {
    try {
      applyMirror(
        entryId,
        typeFieldSpec(values.typeId as string).defs,
        {},
        ((values.fields ?? entry.fields) ?? {}) as Record<string, unknown>,
        { onlyEmpty: true },
      );
    } catch (error) {
      console.warn('[§66] de stamboom kon de andere kant niet bijschrijven', error);
    }
  }
  // §35: the infobox's date and this artikel's gebeurtenissen are one fact.
  // Editing the date here moves every tag of it on every tijdlijn, each
  // re-snapped to its own precision and re-anchored to its own axis; the
  // other direction (a tag dragged) writes this field back the same way.
  if (values.fields !== undefined) syncEventsFromEntryDate(entryId);
  if (
    patch.name !== undefined ||
    patch.shortDescription !== undefined ||
    patch.body !== undefined ||
    patch.tags !== undefined
  ) {
    reindexEntry(entryId);
  }
  writeRevision(entryId, user.id, '', writtenAs);
  logActivity({ actorId: user.id, characterId: writtenAs, verb: 'entry.edited', entryId });

  // §20: keep the room honest, and tell whoever has the page open.
  const room = `entry:${entryId}:body`;
  if (patch.body !== undefined && !options.live) resetRoom(room, patch.body);
  // §97: the room wrote a link the archive put back or took out — the room follows.
  else if (patch.body !== undefined && JSON.stringify(patch.body) !== JSON.stringify(bodyFromRoom)) resetRoom(room, patch.body);
  const changed = Object.keys(values).filter((key) => key !== 'updatedAt' && key !== 'updatedBy' && key !== 'bodyText');
  if (!options.live) {
    publishSaved(room, user.id, changed);
    // §21: the short texts are shared too; a plain write brings their room into line.
    const fields = liveFieldValues(
      { name: values.name as string | undefined, shortDescription: values.shortDescription as string | undefined },
      values.fields !== undefined ? (values.fields as Record<string, unknown>) : undefined,
    );
    if (Object.keys(fields).length) resetFieldsInRoom(entryFieldsRoomKey(entryId), fields);
  } else if (Object.keys(cleanedInRoom).length) {
    // §95: the room wrote something the archive cleaned — the room follows.
    resetFieldsInRoom(entryFieldsRoomKey(entryId), cleanedInRoom);
  }

  return {
    status: 'saved',
    entry: getEntrySummaryById(entryId)!,
    updatedBy: entry.updatedBy,
    ...(rejectedFields.length ? { rejectedFields } : {}),
  };
}

/**
 * §21: the texts of an artikel that live in its `fields` room, in the room's
 * names: `name`, `shortDescription`, and `field.<key>` for every string-valued
 * infobox field. Only strings travel; a link or a list is not a text.
 */
export function liveFieldValues(
  texts: { name?: string; shortDescription?: string },
  fields?: Record<string, unknown>,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof texts.name === 'string') out.name = texts.name;
  if (typeof texts.shortDescription === 'string') out.shortDescription = texts.shortDescription;
  for (const [key, value] of Object.entries(fields ?? {})) {
    if (typeof value === 'string') out[`field.${key}`] = value;
  }
  return out;
}

/**
 * §18b: the `by` of the acts below takes either a bare account id — the old
 * shape, still what a script or a test hands it — or the session user, whose
 * onderzoeker is then recorded with the act. Nothing else changes.
 */
export type ActedBy = string | Author;
const actorId = (by: ActedBy) => (typeof by === 'string' ? by : by.id);
const actorCharacter = (by: ActedBy) => (typeof by === 'string' ? null : (by.characterId ?? null));

export function softDeleteEntry(entryId: string, by: ActedBy) {
  const userId = actorId(by);
  const characterId = actorCharacter(by);
  // §17: to the trash is an edit like any other.
  if (!viewerCanEdit('entry', entryId, viewerOf(userId))) {
    throw new Error('Je mag dit artikel niet bewerken.');
  }
  const name = db
    .select({ name: schema.entries.name })
    .from(schema.entries)
    .where(eq(schema.entries.id, entryId))
    .get()?.name;
  db.update(schema.entries)
    .set({ deletedAt: Math.floor(Date.now() / 1000), updatedBy: userId })
    .where(eq(schema.entries.id, entryId))
    .run();
  reindexEntry(entryId);
  logActivity({ actorId: userId, characterId, verb: 'entry.deleted', entryId });
  logAudit({
    actorId: userId,
    characterId,
    action: 'entry.deleted',
    targetType: 'entry',
    targetId: entryId,
    meta: { name },
  });
}

export function restoreRevision(revisionId: string, user: Author) {
  const revision = db
    .select()
    .from(schema.entryRevisions)
    .where(eq(schema.entryRevisions.id, revisionId))
    .get();
  if (!revision) throw new Error('Versie niet gevonden');
  // §17: putting an old version back is an edit.
  if (!viewerCanEdit('entry', revision.entryId, user)) {
    throw new Error('Je mag dit artikel niet bewerken.');
  }
  /*
   * §89: a version written while the artikel stood on the Keeperkant does not
   * exist for anybody but a Keeper — not in the list, not under `?rev=`, and
   * not here. Rule 65 kept its *words* off a player's screen; restoring it
   * would have put every one of those words back on the artikel for the whole
   * table to read. The same sentence a made-up id gets.
   */
  if (!user.isKeeper && isKeeperEpoch(revision.snapshot)) {
    throw new Error('Versie niet gevonden');
  }

  /*
   * §38 gates a *patch* to `entries.fields`; this is not one. Putting an old
   * version back writes the whole blob it had, exactly as it was — including a
   * value under a key the soort has since dropped, and a value the soort has
   * since retyped. A restore that quietly corrected the version it restored
   * would not be a restore.
   */
  // §89: an old version is cleaned on its way back like any other document.
  const stored = revision.snapshot as Record<string, unknown>;
  // §97: its links are handles this hand may name, and what it could not see
  // on the artikel as it stands is not taken away by putting a version back.
  const standingBody = db.select({ body: schema.entries.body }).from(schema.entries).where(eq(schema.entries.id, revision.entryId)).get()?.body;
  const snapshot: Record<string, unknown> =
    stored.body !== undefined
      ? { ...stored, body: cleanDocRefs(cleanDoc(stored.body), { prev: standingBody, actor: user }) }
      : stored;
  // §66: what the infobox says *now*, read before it is overwritten, so the
  // kinship the restore undoes can be undone on the other pages too.
  const standing = db
    .select({ typeId: schema.entries.typeId, fields: schema.entries.fields })
    .from(schema.entries)
    .where(eq(schema.entries.id, revision.entryId))
    .get();
  writeRevision(revision.entryId, user.id, 'voor het terugzetten', user.characterId ?? null);
  db.update(schema.entries)
    .set({
      name: snapshot.name as string,
      shortDescription: snapshot.shortDescription as string,
      body: snapshot.body,
      bodyText: docToText(snapshot.body),
      fields: (snapshot.fields as Record<string, unknown>) ?? {},
      tags: (snapshot.tags as string[]) ?? [],
      coverAssetId: (snapshot.coverAssetId as string | null) ?? null,
      coverCrop: normaliseCrops(snapshot.coverCrop),
      updatedAt: Math.floor(Date.now() / 1000),
      updatedBy: user.id,
    })
    .where(eq(schema.entries.id, revision.entryId))
    .run();
  /*
   * §65: and a revision *of the restored state*, right after it lands.
   *
   * Until round 30 a restore wrote one revision — the state it was about to
   * replace, noted "voor het terugzetten" — and nothing after. That left the
   * newest row in the history holding a snapshot of a version the artikel no
   * longer had, so a history that describes each row as the step from the row
   * below it would describe the restore as whatever the *previous* edit did, and
   * never mention the restore at all. One more snapshot closes the chain: the
   * note keeps it out of `writeRevision`'s five-minute coalescing, and "Bekijken"
   * on it now shows the version the restore actually produced.
   */
  writeRevision(revision.entryId, user.id, 'teruggezet', user.characterId ?? null);
  recomputeLinks(revision.entryId, snapshot.body);
  // §27: an old version puts an old infobox back, so it puts its mentions back too.
  recomputeFieldMentions(revision.entryId);
  // §66: and its kinship, on the pages at the other end of every role field —
  // otherwise a restore that drops "Kinderen: B" leaves "Ouders: A" on B for
  // ever, and the stamboom draws a line that only one of the two pages says.
  if (standing) {
    try {
      applyMirror(
        revision.entryId,
        typeFieldSpec(standing.typeId).defs,
        (standing.fields ?? {}) as Record<string, unknown>,
        ((snapshot.fields as Record<string, unknown> | undefined) ?? {}),
      );
    } catch (error) {
      console.warn('[§66] de stamboom kon de andere kant niet bijschrijven', error);
    }
  }
  // §35: and its date, so the gebeurtenissen go back with it.
  syncEventsFromEntryDate(revision.entryId);
  reindexEntry(revision.entryId);
  logActivity({
    actorId: user.id,
    characterId: user.characterId ?? null,
    verb: 'entry.restored_revision',
    entryId: revision.entryId,
  });
  // §20: the shared document follows the archive, never the other way round.
  resetRoom(`entry:${revision.entryId}:body`, snapshot.body ?? null);
  resetFieldsInRoom(
    entryFieldsRoomKey(revision.entryId),
    liveFieldValues(
      { name: snapshot.name as string, shortDescription: snapshot.shortDescription as string },
      (snapshot.fields as Record<string, unknown>) ?? {},
    ),
  );
  publishSaved(`entry:${revision.entryId}:body`, user.id, ['name', 'shortDescription', 'body', 'fields', 'tags', 'coverAssetId', 'coverCrop']);
  return revision.entryId;
}

/**
 * §65: the history, with enough of each snapshot beside it to say what the
 * revision *did*.
 *
 * The ten `json_extract` columns are the point. A snapshot's biggest key by far
 * is `body`, the whole ProseMirror document, and describing a change needs none
 * of it — `bodyText` is the plain projection written beside it for exactly this
 * kind of reading. Pulling the blobs whole and picking in JavaScript would read
 * two to three times as much for a hundred rows, on a page that is already the
 * busiest read in the archive.
 *
 * `json_extract` of an object or an array hands back JSON *text*, so `fields`,
 * `tags` and `coverCrop` arrive as strings; `revisionFacts` in
 * `lib/entries/revisionDiff.ts` is the one reader that untangles that, and it
 * treats every key as missing until proven otherwise, because these rows were
 * written by a dozen rounds of this app.
 */
export const REVISION_PAGE = 100;

/** §89: was this snapshot taken while the artikel was the Keeper's alone? */
function isKeeperEpoch(snapshot: unknown): boolean {
  return Boolean(
    snapshot && typeof snapshot === 'object' && (snapshot as { visibility?: unknown }).visibility === 'keeper',
  );
}

/**
 * §89: the same fact in SQL. `IS NOT` rather than `<>`, so a snapshot from
 * before `visibility` was recorded (the key is absent, `json_extract` is NULL)
 * still counts as the table's.
 */
const notKeeperEpoch = sql`json_extract(${schema.entryRevisions.snapshot}, '$.visibility') IS NOT 'keeper'`;

/*
 * §89: for anybody but a Keeper, a Keeper-epoch version is not in this list at
 * all — no row, no id, no "Bekijken", nothing to hand `restoreRevision`. The
 * history then describes the step *over* that stretch (row i against the next
 * row the reader may see), and §65's `mayQuote` keeps the words of any step
 * that touches a Keeper epoch out of it either way.
 */
export function listRevisions(entryId: string, keeper = false) {
  const snap = schema.entryRevisions.snapshot;
  return db
    .select({
      id: schema.entryRevisions.id,
      createdAt: schema.entryRevisions.createdAt,
      note: schema.entryRevisions.note,
      editedBy: schema.entryRevisions.editedBy,
      /** §18b: the onderzoeker who wrote it, as recorded. NULL falls back to the account's. */
      characterId: schema.entryRevisions.characterId,
      username: schema.users.username,
      isKeeper: schema.users.isKeeper,
      snapName: sql<string | null>`json_extract(${snap}, '$.name')`,
      snapShort: sql<string | null>`json_extract(${snap}, '$.shortDescription')`,
      snapBodyText: sql<string | null>`json_extract(${snap}, '$.bodyText')`,
      snapFields: sql<string | null>`json_extract(${snap}, '$.fields')`,
      snapTags: sql<string | null>`json_extract(${snap}, '$.tags')`,
      snapTypeId: sql<string | null>`json_extract(${snap}, '$.typeId')`,
      snapCoverAssetId: sql<string | null>`json_extract(${snap}, '$.coverAssetId')`,
      snapCoverCrop: sql<string | null>`json_extract(${snap}, '$.coverCrop')`,
      snapVisibility: sql<string | null>`json_extract(${snap}, '$.visibility')`,
      /*
       * §65: the Keeper's notes leave the database only for a Keeper.
       * `getEntryBySlug` blanks that column for everybody else, and a second
       * road that quietly hands the same words to the same page would undo the
       * one redaction the artikel page has. Nothing renders them — the history
       * only ever says *that* they moved — but the words do not need to travel
       * to say that, and a later `{...revision}` spread would not know.
       */
      snapKeeperNotes: keeper
        ? sql<string | null>`json_extract(${snap}, '$.keeperNotes')`
        : sql<string | null>`NULL`,
    })
    .from(schema.entryRevisions)
    .leftJoin(schema.users, eq(schema.users.id, schema.entryRevisions.editedBy))
    .where(
      keeper
        ? eq(schema.entryRevisions.entryId, entryId)
        : and(eq(schema.entryRevisions.entryId, entryId), notKeeperEpoch),
    )
    // §65: see `writeRevision` — whole seconds need a tiebreak, and insertion
    // order is the one the history reads by.
    .orderBy(desc(schema.entryRevisions.createdAt), sql`${schema.entryRevisions}.rowid DESC`)
    /*
     * §65: one row past the page on purpose. The history describes each row as
     * the step from the row below it, so the oldest row it *shows* needs a row
     * beneath it to be described at all — and whether that row exists is also
     * how the page knows the difference between "this is where the artikel
     * began" and "this is where we stopped reading".
     */
    .limit(REVISION_PAGE + 1)
    .all();
}

/**
 * One revision, as this reader may have it. §89: `keeper` false — the default,
 * so a forgotten argument fails closed — and a Keeper-epoch version answers
 * undefined, exactly like an id that never existed.
 */
export function getRevision(revisionId: string, keeper = false) {
  return db
    .select()
    .from(schema.entryRevisions)
    .where(
      keeper
        ? eq(schema.entryRevisions.id, revisionId)
        : and(eq(schema.entryRevisions.id, revisionId), notKeeperEpoch),
    )
    .get();
}

/* --------------------------------------------------------------- activity */

export function logActivity(input: {
  actorId: string | null;
  /** §18b: the onderzoeker the actor was writing as. Null for a Keeper, and for an account act. */
  characterId?: string | null;
  verb: string;
  entryId?: string | null;
  caseId?: string | null;
  boardId?: string | null;
  meta?: Record<string, unknown>;
}) {
  db.insert(schema.activity)
    .values({
      id: newId(),
      actorId: input.actorId,
      characterId: input.characterId ?? null,
      verb: input.verb,
      entryId: input.entryId ?? null,
      caseId: input.caseId ?? null,
      boardId: input.boardId ?? null,
      meta: input.meta ?? {},
    })
    .run();
}

export type FeedItem = {
  id: string;
  verb: string;
  createdAt: number;
  /** The account. §18: pages turn this into a character name with `attributed`. */
  actorId: string | null;
  actorName: string | null;
  actorIsKeeper: boolean;
  /** §18b: the onderzoeker it was written as, as recorded. NULL: before §18b. */
  characterId: string | null;
  entry: EntrySummary | null;
};

/**
 * §101: een `room.*`-regel alleen voor wie de kamer zelf mag zien.
 *
 * Een regel in het feed hangt aan zijn *ding* (`entry_id`), en dat is bij
 * neerzetten, kopen en weghalen het voorwerp — niet de kamer. Een privé-kamer
 * (§86: door de Keeper geopend voor een onderzoeker die niemand draagt, en
 * dicht geboren) liet dus elke handeling erin zien aan iedereen die het
 * voorwerp mocht zien: naamloos (`visibleNamesOf`), maar de handeling stond er.
 *
 * Dezelfde twee vragen als `canSeeRoom`, in SQL: de draaiknop van de kamer
 * (`viewableCondition('room')`) en de onderzoeker erachter
 * (`visibleEntryCondition`). De kamer komt uit de regel zelf: `meta.roomId`
 * (openen, de lade) of de plek in `meta.slotId` (neerzetten, kopen, weghalen).
 * Een regel waarvan de kamer niet te vinden is, valt weg — dicht, niet open.
 */
function roomRowCondition(viewer: Viewer) {
  if (viewer?.isKeeper) return sql`1 = 1`;
  return sql`(${schema.activity.verb} NOT LIKE 'room.%' OR EXISTS (
    SELECT 1 FROM rooms
    WHERE rooms.id = COALESCE(
      json_extract(${schema.activity.meta}, '$.roomId'),
      (SELECT rs.room_id FROM room_slots rs WHERE rs.id = json_extract(${schema.activity.meta}, '$.slotId'))
    )
      AND ${viewableCondition('room', viewer)}
      AND EXISTS (SELECT 1 FROM entries WHERE entries.id = rooms.entry_id AND ${visibleEntryCondition(viewer)})
  ))`;
}

/**
 * The home feed (§10). Only rows whose entry the viewer may see; entries that
 * were hidden or deleted since simply drop out.
 */
export function recentActivity(viewer: Viewer, limit = 40): FeedItem[] {
  const rows = db
    .select({
      ...SUMMARY_COLUMNS,
      activityId: schema.activity.id,
      verb: schema.activity.verb,
      happenedAt: schema.activity.createdAt,
      actorId: schema.users.id,
      actorName: schema.users.username,
      actorIsKeeper: schema.users.isKeeper,
      writtenAs: schema.activity.characterId,
    })
    .from(schema.activity)
    .innerJoin(schema.entries, eq(schema.entries.id, schema.activity.entryId))
    .innerJoin(schema.entryTypes, eq(schema.entryTypes.id, schema.entries.typeId))
    .leftJoin(schema.users, eq(schema.users.id, schema.activity.actorId))
    // §46: the feed is a list too — a row about an artikel on the other side
    // of the archive is not shown, because the artikel itself is not.
    .where(and(visibleEntryCondition(viewer), sideCondition('entry', viewer), roomRowCondition(viewer)))
    .orderBy(desc(schema.activity.createdAt))
    .limit(limit * 3)
    .all();

  // Collapse repeated edits of the same entry by the same person.
  const seen = new Set<string>();
  const out: FeedItem[] = [];
  for (const row of rows) {
    // §18b: one account wearing two names is two people in the feed.
    const key = `${row.actorName}:${row.writtenAs ?? ''}:${row.slug}:${row.verb}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      id: row.activityId,
      verb: row.verb,
      createdAt: row.happenedAt,
      actorId: row.actorId,
      actorName: row.actorName,
      actorIsKeeper: Boolean(row.actorIsKeeper),
      characterId: row.writtenAs,
      entry: {
        id: row.id,
        slug: row.slug,
        name: row.name,
        shortDescription: row.shortDescription,
        typeSlug: row.typeSlug,
        typeLabel: row.typeLabel,
        typeIcon: row.typeIcon,
        typeColour: row.typeColour,
        typeBorder: row.typeBorder,
        coverAssetId: row.coverAssetId,
        coverCrop: row.coverCrop,
        tags: row.tags,
        visibility: row.visibility,
        isLocked: row.isLocked,
        viewMode: row.viewMode,
        originCaseId: row.originCaseId,
        casePrefix: row.casePrefix,
        createdBy: row.createdBy,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      },
    });
    if (out.length >= limit) break;
  }
  return out;
}

export function logAudit(input: {
  actorId: string | null;
  /** §18b: the onderzoeker the actor was writing as. Null for a Keeper, and for an account act. */
  characterId?: string | null;
  action: string;
  targetType?: string;
  targetId?: string;
  meta?: Record<string, unknown>;
}) {
  db.insert(schema.auditLog)
    .values({
      id: newId(),
      actorId: input.actorId,
      characterId: input.characterId ?? null,
      action: input.action,
      targetType: input.targetType ?? '',
      targetId: input.targetId ?? '',
      meta: input.meta ?? {},
    })
    .run();
}

/** A user id as a `Viewer`, with their Keeper flag looked up. */
export function viewerOf(userId: string | null): Viewer {
  if (!userId) return null;
  const row = db
    .select({ id: schema.users.id, isKeeper: schema.users.isKeeper })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .get();
  return row ?? null;
}
