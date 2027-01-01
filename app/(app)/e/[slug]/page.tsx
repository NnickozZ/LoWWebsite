import type { ReactNode } from 'react';
import { entryFieldsRoomKey, entryKey } from '@/lib/live/keys';
import { LivePage } from '@/components/live/LivePage';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { EntryView } from '@/components/entry/EntryView';
import { KeeperPanelServer } from '@/components/keeper/KeeperPanelServer';
import { KeeperStamp } from '@/components/keeper/KeeperStamp';
import { sideOf } from '@/lib/keeper/kinds';
import { queryTail, sideDetour } from '@/lib/keeper/side';
import { twinOf } from '@/lib/keeper/ties';
import { PreferredCases } from '@/components/entry/PreferredCases';
import { EntryTreesProvider } from '@/components/families/InTreeDoor';
import { caseIdsInFields } from '@/lib/entries/caseFields';
import { EntryCard } from '@/components/EntryCard';
import { Icon } from '@/components/Icon';
import { accessSettings, canEdit, canManageAccess, grantFor } from '@/lib/access';
import { requireViewer } from '@/lib/auth/session';
import { activeCharacter, attributed, listCharacters, playersOf, windowPresenceName } from '@/lib/characters';
import { mayHoldRoom, roomIdFor, roomSummary } from '@/lib/kamers/service';
import { canReview, listPendingEdits } from '@/lib/entries/review';
import { diffLines, relativeTime } from '@/lib/diff';
import { docToText } from '@/lib/entries/doc';
import { listCasesForEntry, resolveCaseRefs } from '@/lib/cases/service';
import {
  listCasesWithMembers,
  listEntryReveals,
  listRevealableUsers,
} from '@/lib/entries/secrets';
// §70: a sectie belongs to a thing — an artikel or a dossier — and this is the
// one road to one.
import { listSections } from '@/lib/sections/service';
import { listDerivedEntries, listLinkedEntries, resolveFieldRefs, scrubUnseenRefs } from '@/lib/entries/derived';
import { plainShort, shortChipsFor } from '@/lib/entries/shortRefs';
import { ShortChips } from '@/components/ui/ShortChips';
// §67: broers en zussen die uit de ouders volgen, per lezer op de server.
import { siblingsOf } from '@/lib/families/service';
import { refIdsIn } from '@/lib/families/roles';
import { SIBLING_WORDS } from '@/lib/families/siblings';
import { allowedFieldKeys, listBlockKeys } from '@/lib/entries/fieldValues';
import { entryIdsIn, groupMentions, listMentions, mentionKey } from '@/lib/entries/mentions';
// §104 (ronde 67): Genoemd in met de zin, en de regel onder de lead.
import { MentionedIn } from '@/components/entry/MentionedIn';
import { mentionSentences } from '@/lib/wiki/genoemd';
import { fill } from '@/lib/words';
import {
  getBacklinks,
  getEntryBySlug,
  getEntryType,
  getRevision,
  listAllTags,
  listEntryTypes,
  listRevisions,
  REVISION_PAGE,
} from '@/lib/entries/service';
import {
  changeSummary,
  describeRevision,
  revisionFacts,
  revisionFactsFromRow,
  type BodyLines,
  type Change,
} from '@/lib/entries/revisionDiff';
import { getWords } from '@/lib/admin/words';
// Golf K: the omslag's own size, so the whole picture keeps its place from the first paint.
import { assetSize } from '@/lib/assets';
import { presenceColour } from '@/lib/boards/live';
import { snapshot } from '@/lib/live/docs';
import { admit, entryRoomKey, sectionRoomKey } from '@/lib/live/rooms';
import { listMaps, listMapsOfEntry, listPinsForEntry } from '@/lib/maps/service';
import { listEventsForEntry, listTimelines } from '@/lib/timelines/service';
import { formatWhen } from '@/lib/timelines/time';
import { viewerCanEdit } from '@/lib/access';
import { cleanTypeText, defaultBlockTitle, resolveBlocks, twinFieldOf } from '@/lib/pageBlocks';
import { deleteEntryAction, restoreRevisionAction } from './actions';
import { DeleteEntryForm } from '@/components/entry/DeleteEntryForm';

export const dynamic = 'force-dynamic';

/**
 * §65: how many changes one row in the geschiedenis spells out before it starts
 * counting instead. A save that fills in a whole infobox is a real thing that
 * happens, and twenty lines under one row would bury the ten rows beneath it.
 */
const HISTORY_DETAIL_LIMIT = 8;

/**
 * §68: de regels die één bewerking aan de lopende tekst toevoegde en eraf haalde.
 *
 * Eraf boven erbij, zoals een diff het al veertig jaar zet, en allebei met hun
 * teken ervoor — een kleur alleen zegt het niet tegen wie hem niet ziet. Wat
 * hier staat is door `describeRevision` al langs regel 2 van §65 gehaald: is er
 * niets te citeren, dan is `lines` er niet en wordt dit niet getekend.
 */
function RevisionLines({ lines }: { lines: BodyLines }) {
  return (
    <div className="rev-lines">
      {lines.removed.map((line, i) => (
        <div key={`off-${i}`} className="rev-line-off">
          − {line}
        </div>
      ))}
      {lines.added.map((line, i) => (
        <div key={`on-${i}`} className="rev-line-on">
          + {line}
        </div>
      ))}
      {lines.clipped && <div className="muted">… de rest staat onder Bekijken</div>}
    </div>
  );
}

export default async function EntryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ new?: string; rev?: string }>;
}) {
  const user = await requireViewer();
  const { slug } = await params;
  const query = await searchParams;

  const entry = getEntryBySlug(slug, user);
  if (!entry) notFound();

  /*
   * §50: the page decides where you stand. A Keeper who arrives on an artikel
   * from the other side is turned over *before* anything renders, through the
   * one writer of the side cookie — so the shell, the palette and every picker
   * below are built for the side this artikel is actually on. The query rides
   * along, because `?new=1` and `?rev=` are the address, not decoration.
   */
  const detour = sideDetour(user, entry.visibility === 'keeper', `/e/${entry.slug}${queryTail(query)}`);
  if (detour) redirect(detour);

  // §17: what this viewer may do here. The dials themselves only travel to the
  // owner or a Keeper; everyone else gets the one bit they need — may I edit.
  const grant = user ? grantFor('entry', entry.id, user.id) : null;
  const mayEdit = canEdit(entry, user, grant);
  const mayManage = canManageAccess(entry, user);
  const access = {
    settings: mayManage || (entry.accessLocked && entry.createdBy === user?.id)
      ? accessSettings(entry, 'entry', entry.id)
      : {
          ownerId: null,
          viewMode: entry.viewMode,
          editMode: entry.editMode,
          locked: entry.accessLocked,
          viewers: [],
          editors: [],
        },
    canManage: mayManage,
    canEdit: mayEdit,
    viewerId: user?.id ?? '',
  };
  const proposals = user && canReview(entry.id, user) ? listPendingEdits(entry.id, user) : [];

  const backlinks = getBacklinks(entry.id, user);
  /*
   * §27: everything else that names this artikel — a dossier's notes, another
   * artikel's infobox or one of its sections, a card on a prikbord, a speld on
   * a landkaart. Read here, on the server, behind each source's own visibility
   * rule (rule 7): a dossier this reader may not open is not in the list and
   * not in their HTML, because "an investigation you cannot see mentions you"
   * gives the investigation away just as loudly as naming it would.
   */
  const mentions = listMentions(entry.id, user);
  const mentionGroups = groupMentions(mentions);
  /*
   * §94 (C20): the stambomen this artikel stands in, for the door beside
   * *Verbindingen* — the same rows as *Genoemd in*, so the same reader's rules.
   */
  const inTrees = [
    ...new Map(
      mentions
        .filter((mention) => mention.kind === 'family_tree')
        .map((mention) => [mention.id, { id: mention.id, name: mention.name, href: mention.href }] as const),
    ).values(),
  ];
  const revisionRows = listRevisions(entry.id, Boolean(user?.isKeeper));
  const knownTags = listAllTags(user);
  const cases = listCasesForEntry(entry.id, user);
  const isKeeper = Boolean(user?.isKeeper);

  /*
   * §24: where this artikel came from, resolved here rather than in the
   * browser. `resolveCaseRefs` is the same lookup an infobox uses — behind
   * `visibleCaseCondition` — so a herkomst-dossier this reader may not open
   * simply has no name to print, and the eyebrow is not there at all. The
   * control is offered where the question means something: a soort that only
   * exists inside a dossier, or an artikel that already has one.
   */
  const originRef = entry.originCaseId
    ? resolveCaseRefs([entry.originCaseId], user)[entry.originCaseId]
    : undefined;
  const origin = {
    case: originRef ? { id: originRef.id, slug: originRef.slug, name: originRef.name } : null,
    pinned: Boolean(entry.originPinned),
    /*
     * §49: the tickbox, and the shelves it can point at. `offer` is what makes
     * the eyebrow appear at all: an artikel with a dossier, or one that could
     * have one, or one already wearing the name of a dossier it has lost.
     * `canEdit` is per dossier (§17) — taking an artikel off a shelf is editing
     * *that* dossier, not this artikel, and the API says so too.
     */
    prefix: Boolean(entry.casePrefix),
    offer: Boolean(entry.originCaseId) || Boolean(entry.casePrefix) || cases.length > 0,
    cases: cases.map((item) => ({
      id: item.id,
      slug: item.slug,
      name: item.name,
      canEdit: viewerCanEdit('case', item.id, user),
    })),
  };

  // §11: what this soort's page is made of, and the words it uses.
  const words = getWords();

  /*
   * §18b: a history row says which onderzoeker wrote it, and the page prints
   * *that* — not whoever the account is wearing now. `attributed` reads the
   * recorded id and falls back to the live lookup for rows written before the
   * archive asked, so one account can stand in this list twice under two names.
   */
  const revisions = attributed(
    // `REVISION_PAGE` of them: the row `listRevisions` reads past the page is
    // there to describe the last one by, not to be shown (§65).
    revisionRows.slice(0, REVISION_PAGE).map((r) => ({
      ...r,
      actorId: r.editedBy,
      actorName: r.username,
      actorIsKeeper: Boolean(r.isKeeper),
    })),
  );

  // §18: is this fiche one of the viewer's characters, and who else plays it?
  const mine = user && !user.isKeeper ? listCharacters(user.id) : [];
  const wornId = user && !user.isKeeper ? (activeCharacter(user.id)?.entryId ?? null) : null;
  // §18c: koppelen is the Keeper's, and Beheer is where they do it — except
  // for the first onderzoeker of a speler who holds nobody, which is the door
  // §18b leaves open. `mine` is `listCharacters`, so a fiche in the prullenbak
  // does not go on counting as one held.
  const character = user && !user.isKeeper
    ? {
        linked: mine.some((c) => c.entryId === entry.id),
        active: wornId === entry.id,
        mayTie: mine.length === 0,
      }
    : null;
  const playedBy = playersOf(entry.id)
    .filter((p) => p.id !== user?.id)
    .map((p) => p.username);

  /*
   * §85: de kamer van deze onderzoeker, als er een is.
   *
   * `roomSummary` beantwoordt de hele vraag in één keer en is de enige lezer
   * hier: hij geeft null voor een artikel dat niemand draagt (`ownerOf`, dus
   * er wordt ook geen kamer aangemaakt door ernaar te kíjken) en null voor een
   * kamer die deze ogen niet mogen openen (`canSeeRoom`). §80: de deur is
   * absent voor wie er niet door mag, en de pagina erachter blijft de 404 die
   * hij is.
   */
  const roomDoor = roomSummary(entry.id, user);
  /*
   * §86: en als er nog geen kamer is, mag de Keeper er een openen.
   *
   * `roomIdFor` leest en maakt niets — dat onderscheid is de hele zaak. De
   * vraag "is er een kamer" wordt op élk artikel gesteld sinds §85, dus als
   * hij hem zou máken had elk artikel in het archief er een zodra iemand het
   * opensloeg. De knop is een handeling, en die staat achter een POST.
   */
  // §90 (E3): en alleen op een artikel dat een onderzoeker kán zijn — niet op
  // huisraad, een locatie of een Persoon. `openRoomFor` vraagt het nog een keer.
  const canOpenRoom = Boolean(user?.isKeeper) && roomIdFor(entry.id) === null && mayHoldRoom(entry.id);

  // §19: where this fiche is on the maps, and which maps it could still go on.
  // §17: all three reads are per viewer now — a landkaart whose dial shuts this
  // reader out must not be named here, on the page of an artikel pinned to it.
  const entryPins = listPinsForEntry(entry.id, user);
  const onMaps = entryPins.map((pin) => ({ pinId: pin.pinId, mapSlug: pin.mapSlug, mapName: pin.mapName }));
  const pinnedMapIds = new Set(entryPins.map((pin) => pin.mapId));
  /*
   * §50 (reverses §46's `bothSides` here): a picker offers this side only.
   * Since the wissel above, the browser's side is always the side of the page
   * you are standing on — so "the viewer's side" and "this artikel's side" are
   * one and the same question, and a sided list is exactly the landkaarten this
   * artikel may be pinned to.
   */
  /*
   * §93 (E24): huisraad is een ding voor in een kamer, geen plaats in de
   * wereld. "Zet op de landkaart" en "Zet op de tijdlijn" stonden er vijf keer
   * op en lazen als ruis; wat er al op een kaart staat, blijft wel staan.
   */
  const furnishing = Boolean(getEntryType(entry.typeSlug)?.keeperMade);
  const mapsToPlace = furnishing
    ? []
    : listMaps(user)
        .filter((map) => !pinnedMapIds.has(map.id))
        .map((map) => ({ slug: map.slug, name: map.name }));
  // §23: and the landkaarten that are a drawing *of* this artikel.
  const mapsOfThis = listMapsOfEntry(entry.id, user).map((map) => ({ slug: map.slug, name: map.name }));
  // §32: where this artikel is on the tijdlijnen, and which it could still go on.
  const entryEvents = listEventsForEntry(entry.id, user);
  const onTimelines = entryEvents.map((row) => ({
    eventId: row.eventId,
    timelineSlug: row.timelineSlug,
    timelineName: row.timelineName,
    when: formatWhen(row.at, row.precision),
  }));
  const onTimelineIds = new Set(entryEvents.map((row) => row.timelineId));
  // §50: sided, for the same reason as the landkaarten above.
  const timelinesToPlace = furnishing
    ? []
    : listTimelines(user)
        .filter((timeline) => !onTimelineIds.has(timeline.id) && viewerCanEdit('timeline', timeline.id, user))
        .map((timeline) => ({ slug: timeline.slug, name: timeline.name }));
  // §21: the dossiers this artikel's own fields point at. Only ids are stored;
  // the names are looked up here, behind the same visibility rule as every
  // other read, so a dossier the reader may not open is not named in their HTML.
  const caseLinks = resolveCaseRefs(
    caseIdsInFields(entry.typeFields, (entry.fields ?? {}) as Record<string, unknown>),
    user,
  );

  // §9: a player is handed only the sections they may read, and neither the
  // reveal lists nor the pickers — none of it reaches their HTML.
  const sections = listSections('entry', entry.id, user);
  const revealUsers = isKeeper ? listRevealableUsers() : [];
  const revealCases = isKeeper ? listCasesWithMembers() : [];

  // §20: the shared text. The document is handed over in the page so the
  // editor has it before the line is open; the gate here is the same one the
  // line will apply, so a viewer never gets a room the line would refuse.
  const liveUser = user
    ? {
        // §21: a caret says who is here, so a Keeper is their account name.
        name: windowPresenceName(user, words.keeper),
        colour: presenceColour(user.id),
      }
    : null;
  const bodyAdmission = admit(entryRoomKey(entry.id), user);
  const liveBody =
    bodyAdmission && liveUser
      ? { room: bodyAdmission.spec.key, ...snapshot(bodyAdmission.spec), canEdit: bodyAdmission.canEdit, user: liveUser }
      : null;
  const liveSections = new Map<string, { room: string; state: string; canEdit: boolean }>();
  for (const section of sections) {
    const admission = admit(sectionRoomKey(section.id), user);
    if (admission) liveSections.set(section.id, { room: admission.spec.key, state: snapshot(admission.spec).state, canEdit: admission.canEdit });
  }

  const blocks = resolveBlocks(entry.typeBlocks);
  /*
   * §67: the artikelen this infobox names, looked up afresh for this viewer.
   * The stored `entry_link(s)` value is a `{ id, name, slug }` copy of the
   * moment it was picked; this is who that is *now*. One query for the whole
   * page, through `visibleEntryCondition` like every other read — so a
   * destroyed artikel, a renamed one and one this reader may not see are all
   * answered here rather than by the chip. The hand-filled lists go through the
   * same map, which is why the block keys are handed over with the fields.
   */
  const refSpec = {
    typeFields: entry.typeFields ?? [],
    fields: (entry.fields ?? {}) as Record<string, unknown>,
    listKeys: listBlockKeys(blocks),
  };
  const resolvedRefs = resolveFieldRefs(refSpec, user);
  /*
   * §67: and the same answer applied to the values themselves, because the page
   * hands `fields` down to the client component whole. A stored ref carries the
   * *name* it was picked under, so an unresolved one is a leak in the payload
   * even where no chip is drawn (rule 1). `scrubUnseenRefs` says the rest.
   */
  // And only what this soort has a place for: an artikel that changed soort
  // keeps its old values in the row, and `scrubUnseenRefs` does not know them.
  const ownKeys = allowedFieldKeys(refSpec.typeFields, refSpec.listKeys);
  const shownFields = Object.fromEntries(
    Object.entries(scrubUnseenRefs(refSpec, resolvedRefs)).filter(([key]) => ownKeys.has(key)),
  );
  /*
   * §95: the chips of the short texts on this page — the korte beschrijving and
   * the infobox's Tekst and Lange tekst — resolved for *this* reader, so the
   * first paint has them. A handle this reader may not follow is `null` here:
   * nothing to draw, with no name and no id next to it (rule 1).
   */
  const shortChips = shortChipsFor(user, [
    entry.shortDescription,
    // §97: and the links in the running text and its sections — the same
    // handles, the same answer. `bodyText` carries them as tokens.
    entry.bodyText,
    ...sections.map((section) => section.bodyText),
    ...Object.values((entry.fields ?? {}) as Record<string, unknown>).filter((value): value is string => typeof value === 'string'),
  ]);
  /*
   * §67: en de broers en zussen die niemand hoefde te typen.
   *
   * A sibling is not a fact of its own: two people with the same parents are
   * brother and sister whether or not anybody wrote it down, so the archive
   * works it out (`siblingsOf`, `lib/families/siblings.ts`) instead of asking
   * for it four times. It runs here, on the server, behind
   * `visibleEntryCondition` like every other read — a half-sibling through a
   * parent this reader may not see is simply absent, and the two then read as
   * full siblings, which is rule 1 rather than a mistake.
   *
   * It is printed *under* the `sibling`-role field, so it is only asked for
   * when the soort has one; the explicit chips in that field are left out here,
   * or the same person would stand under their own name twice.
   */
  const siblingField = (entry.typeFields ?? []).find(
    (field) =>
      (field.kind === 'entry_link' || field.kind === 'entry_links') && field.role === 'sibling',
  );
  const derivedFields: Record<string, ReactNode> = {};
  if (siblingField) {
    const typed = new Set(
      refIdsIn(((entry.fields ?? {}) as Record<string, unknown>)[siblingField.key]),
    );
    const derivedSiblings = siblingsOf(entry.id, user).filter((one) => !typed.has(one.id));
    if (derivedSiblings.length) {
      derivedFields[siblingField.key] = (
        <div className="stack" data-testid="derived-siblings" style={{ gap: '0.25rem', marginTop: '0.35rem' }}>
          <span className="tiny muted">Volgens de ouders</span>
          <span className="row-wrap" style={{ gap: '0.25rem' }}>
            {derivedSiblings.map((one) => (
              <span key={one.id} className="row" style={{ gap: '0.2rem' }}>
                <a
                  className="entry-chip"
                  href={`/e/${one.slug}`}
                  data-entry-id={one.id}
                  data-sibling-kind={one.kind}
                  style={
                    one.colour
                      ? ({ ['--chip-colour' as string]: one.colour } as React.CSSProperties)
                      : undefined
                  }
                >
                  {one.name}
                </a>
                <span className="tiny muted">{SIBLING_WORDS[one.kind]}</span>
              </span>
            ))}
          </span>
        </div>
      );
    }
  }

  const typeText = cleanTypeText(entry.typePageText);
  const openHistory = Boolean(query.rev);

  // §89: a Keeper-epoch version is not there for a speler, not even by id.
  const selectedRevision = query.rev ? getRevision(query.rev, isKeeper) : undefined;
  const selectedFacts =
    selectedRevision && selectedRevision.entryId === entry.id
      ? revisionFacts(selectedRevision.snapshot)
      : null;

  /*
   * §65: a version written while the artikel stood on the Keeperkant is not
   * read out loud to a speler.
   *
   * This is a hole the round found rather than made: the comparison panel has
   * always printed the prose of whatever revision `?rev=` named, to anybody who
   * may read the artikel — including a version written where they could not look
   * and emptied again before the artikel was opened up. An artikel is allowed to
   * have a past that is not everybody's (rule 7, §9), so such a version now says
   * that instead. A Keeper sees all of it, as a Keeper sees the page.
   */
  const shutEpoch = Boolean(selectedFacts && !isKeeper && selectedFacts.visibility === 'keeper');
  const diff =
    selectedRevision && selectedFacts && !shutEpoch
      ? diffLines(
          // §97: a link in the text is a token; this reader reads the name they may see, or nothing.
          plainShort(user, docToText((selectedRevision.snapshot as { body?: unknown }).body ?? null)),
          plainShort(user, entry.bodyText),
        )
      : null;

  /*
   * §65: the artikel as it stands, in the same shape a snapshot has, so the one
   * subtraction in `lib/entries/revisionDiff.ts` serves both readings: what a
   * revision *did* (its snapshot against the one before it) and what an opened
   * revision would *undo* (its snapshot against now). `keeperNotes` is already
   * blanked by `getEntryBySlug` for anyone but a Keeper, and `showKeeper` below
   * keeps it out of the sentences as well.
   */
  const nowFacts = revisionFacts({
    name: entry.name,
    shortDescription: entry.shortDescription,
    bodyText: entry.bodyText,
    fields: entry.fields,
    tags: entry.tags,
    typeId: entry.typeId,
    coverAssetId: entry.coverAssetId,
    coverCrop: entry.coverCrop,
    visibility: entry.visibility,
    keeperNotes: entry.keeperNotes,
  });

  /*
   * §65: what each revision did.
   *
   * The rows arrive newest first, so the state *before* row `i` is the snapshot
   * of row `i + 1`, and the step between the two is the revision's work. Three
   * things are deliberate here:
   *
   *   - The soort list is only read when some revision actually changed soort,
   *     which is close to never. A label for a soort nobody left is a query for
   *     nothing, on the busiest read in the archive.
   *   - The oldest row the page *shows* gets `null` for its "before" only when
   *     there is genuinely nothing behind it. `listRevisions` reads one row past
   *     the page for exactly this: with the extra row there, the bottom of the
   *     list is described by it; without it, the bottom of the list is where the
   *     artikel began and "Aangelegd" is the truth.
   */
  const revisionChanges: (Change[] | null)[] = (() => {
    const facts = revisionRows.map((row) => revisionFactsFromRow(row));
    const soortMoved = facts.some((fact, i) => i + 1 < facts.length && fact.typeId !== facts[i + 1].typeId);
    const typeLabels = soortMoved
      ? new Map(listEntryTypes().map((type) => [type.id, type.label]))
      : undefined;
    const options = {
      fields: entry.typeFields ?? [],
      typeLabels,
      showKeeper: isKeeper,
      // §95: a chip in a quoted short text is the name *this reader* may see.
      shortText: (text: string) => plainShort(user, text),
    };
    /*
     * `listRevisions` reads one row past the page. So the last row the page
     * *shows* still has a row behind it to be described by — unless that extra
     * row is not there, in which case the bottom of the list really is where the
     * artikel began.
     */
    return facts.slice(0, REVISION_PAGE).map((after, i) => {
      if (i + 1 < facts.length) return describeRevision(facts[i + 1], after, options);
      return describeRevision(null, after, options);
    });
  })();

  /** §65: and what the opened revision would put back, beside the prose diff. */
  const selectedChanges =
    selectedFacts && !shutEpoch
      ? describeRevision(selectedFacts, nowFacts, {
          fields: entry.typeFields ?? [],
          showKeeper: isKeeper,
          shortText: (text: string) => plainShort(user, text),
        })
      : null;

  /**
   * §11. Every block that is a *read* of the archive is rendered here, on the
   * server, and handed to `EntryView` by block id. That is not tidiness: a
   * self-filling list is a query over entries, so it must run behind
   * `visibleEntryCondition` and its results must never travel to a player's
   * browser as props. `EntryView` only decides where each one lands.
   */
  const slots: Record<string, ReactNode> = {};

  /*
   * §104 (ronde 67, L4) → golf O: who wrote the newest version this reader is
   * given, and when. It stood under the lead as "Bijgewerkt door … · … ·
   * n versies"; Nick: "Who last edited it, move that to the history openable
   * menu, not up there right at the top". So it is the tail of that menu's
   * own summary now, where the count already was. From the newest row of the
   * history this reader is given — the onderzoeker the revision recorded, not
   * the account (§11/§18b), and for a speler no Keeper-epoch version (§89/§65).
   * Worded here, on the server, so nothing rewords it during hydration.
   */
  const newest = revisions[0];
  const historyLast = newest ? (
    <span className="geschiedenis-laatst" data-testid="entry-bijgewerkt" title={newest.actorAccount ?? undefined}>
      {newest.actorLabel
        ? fill(words.historyLast, { naam: newest.actorLabel, wanneer: relativeTime(newest.createdAt) })
        : fill(words.historyLastWhen, { wanneer: relativeTime(newest.createdAt) })}
    </span>
  ) : null;
  /** §104 (ronde 67·herstel, #13): the read blocks that are empty for this reader. */
  const emptyBlocks: string[] = [];

  /*
   * Each slot carries `key={block.id}` from birth. `EntryView` also wraps every
   * block in a keyed Fragment, so this looks redundant — it is not. These nodes
   * cross the server/client boundary as finished elements and are then placed
   * into an array by a file that is not this one; a key set here travels with
   * the node and holds wherever it lands, which is the only version of the
   * invariant that cannot be broken from a distance.
   */

  for (const block of blocks) {
    if (block.hidden) continue;

    if (block.kind === 'derived') {
      const derivedRows = listDerivedEntries(entry.id, block, user);
      /*
       * §104 (L9): a derived list headed like one of this soort's
       * koppelingsvelden ("Leden") takes what that field holds too — the two
       * halves of one answer (§51), each behind `visibleEntryCondition`.
       */
      const twin = twinFieldOf(block, entry.typeFields ?? []);
      const typedRows = twin
        ? listLinkedEntries(
            entryIdsIn(((entry.fields ?? {}) as Record<string, unknown>)[twin.key]).map((id) => ({ id })),
            user,
          ).filter((row) => row.id !== entry.id && !derivedRows.some((other) => other.id === row.id))
        : [];
      const rows = typedRows.length
        ? [...derivedRows, ...typedRows].sort((a, b) =>
            block.sort === 'recent' ? b.updatedAt - a.updatedAt : a.name.localeCompare(b.name, 'nl', { sensitivity: 'base' }),
          )
        : derivedRows;
      const heading = block.title || 'Lijst';
      // §104 (ronde 67·herstel, #13): a list that fills itself and has nothing in
      // it yet is one quiet line, like an empty *Genoemd in* — not a fold.
      if (!rows.length) {
        emptyBlocks.push(block.id);
        slots[block.id] = (
          <p key={block.id} className="blok-leeg" data-leeg="ja">
            <span className="blok-leeg-kop">{heading}</span>
            <span className="blok-leeg-zin">{words.listNone}</span>
          </p>
        );
        continue;
      }
      slots[block.id] = (
        <details key={block.id} className="section" open={block.open}>
          <summary>
            {heading} <span className="muted">({rows.length})</span>
          </summary>
          <div style={{ padding: '0.6rem 0 1rem' }}>
            {block.note && (
              <p className="tiny muted" style={{ margin: '0 0 0.5rem' }}>
                {block.note}
              </p>
            )}
            {twin && (
              <p className="tiny muted" style={{ margin: '0 0 0.5rem' }} data-testid="derived-twin">
                {fill(words.derivedTwinNote, { veld: twin.label })}
              </p>
            )}
            {rows.length ? (
              // §104 (golf H, T1): one line per artikel on a phone (`.rijen`).
              <div className="card-grid rijen">
                {rows.map((item) => (
                  <EntryCard key={item.id} entry={item} />
                ))}
              </div>
            ) : (
              <p className="muted small" style={{ margin: 0 }}>
                Nog niets. Deze lijst vult zichzelf zodra een {words.entry} hiernaar wijst.
              </p>
            )}
          </div>
        </details>
      );
      continue;
    }

    if (block.kind === 'backlinks') {
      /*
       * §27 → §104 (ronde 67, L3): the same rows as ever — `getBacklinks` and
       * `listMentions`, each behind its own rule — and now the sentence each
       * source says the name in, cut for this reader (`mentionSentences`): the
       * name of this artikel bold, any other name the one this reader may see,
       * or nothing. Rendered here, on the server, like every read (rule 7).
       */
      // §104 (ronde 67·herstel, #13): nothing mentions it — the slot is one quiet line.
      if (!backlinks.length && !mentions.length) emptyBlocks.push(block.id);
      const sentences = mentionSentences(user, entry, backlinks.map((item) => item.id), mentions);
      slots[block.id] = (
        <MentionedIn
          key={block.id}
          heading={block.title || defaultBlockTitle('backlinks', words)}
          note={block.note}
          open={Boolean(block.open || openHistory)}
          backlinks={backlinks.map((item) => ({ entry: item, sentence: sentences.backlinks.get(item.id) ?? null }))}
          groups={mentionGroups.map((group) => ({
            ...group,
            items: group.items.map((mention) => ({
              mention,
              sentence: sentences.mentions.get(mentionKey(mention)) ?? null,
            })),
          }))}
          words={words}
          /* §104 (ronde 67·herstel, #13): one quiet line, so a short one —
             unless the Keeper wrote his own for this soort. */
          empty={typeText.noBacklinks ?? words.mentionedNone}
        />
      );
      continue;
    }

    if (block.kind === 'history') {
      // §104 (ronde 67·herstel, #13): no version this reader may read — one
      // quiet line, not a fold that opens onto nothing.
      if (!revisions.length && !diff && !shutEpoch) {
        emptyBlocks.push(block.id);
        slots[block.id] = (
          <p key={block.id} className="blok-leeg" data-leeg="ja">
            <span className="blok-leeg-kop">{block.title || defaultBlockTitle('history', words)}</span>
            <span className="blok-leeg-zin">{words.historyNone}</span>
          </p>
        );
        continue;
      }
      slots[block.id] = (
        <details key={block.id} className="section" open={block.open || openHistory}>
          <summary>
            {block.title || defaultBlockTitle('history', words)}{' '}
            <span className="muted">({revisions.length})</span>
            {historyLast}
          </summary>
          <div style={{ padding: '0.6rem 0 1rem' }}>
            {shutEpoch && (
              <p className="small muted" style={{ marginBottom: '0.8rem' }}>
                <Icon name="lock" size={13} /> Deze versie is geschreven toen dit {words.entry} op
                de {words.keeperSide} stond. Wat er toen in stond, staat er niet meer en is niet
                van jou om terug te lezen.{' '}
                <Link href={`/e/${entry.slug}`}>Sluiten</Link>
              </p>
            )}
            {diff && selectedRevision && (
              <div
                style={{
                  border: '1px solid var(--rule)',
                  background: 'var(--paper-raised)',
                  padding: '0.7rem',
                  marginBottom: '0.8rem',
                }}
              >
                <div className="row-wrap" style={{ marginBottom: '0.5rem' }}>
                  <strong className="small">
                    {relativeTime(selectedRevision.createdAt)} vergeleken met nu
                  </strong>
                  <div className="spacer" />
                  <form action={restoreRevisionAction}>
                    <input type="hidden" name="revisionId" value={selectedRevision.id} />
                    <button className="btn btn-small" type="submit">
                      Deze versie terugzetten
                    </button>
                  </form>
                  <Link className="btn btn-small btn-ghost" href={`/e/${entry.slug}`}>
                    Sluiten
                  </Link>
                </div>
                {/* §65: the prose is the <pre> below, and it was the only thing
                    this panel ever showed. Everything else a revision holds —
                    the naam, the infobox, the tags, the omslag — stands here,
                    so "terugzetten" says what it is about to do. */}
                {selectedChanges && selectedChanges.length > 0 && (
                  <ul className="rev-changes" style={{ marginBottom: '0.6rem' }}>
                    {selectedChanges.map((change, index) => (
                      <li key={index}>
                        <strong>{change.label}</strong>
                        {change.detail ? <> — {change.detail}</> : null}
                      </li>
                    ))}
                  </ul>
                )}
                <pre
                  style={{
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'var(--sans)',
                    fontSize: '0.9rem',
                  }}
                >
                  {diff.length === 0 && <span className="muted">Geen wijzigingen in de tekst.</span>}
                  {diff.map((line, index) => (
                    <div
                      key={index}
                      style={{
                        color:
                          line.kind === 'added'
                            ? 'var(--link)'
                            : line.kind === 'removed'
                              ? 'var(--stamp-red)'
                              : 'inherit',
                        textDecoration: line.kind === 'removed' ? 'line-through' : undefined,
                      }}
                    >
                      {line.kind === 'added' ? '+ ' : line.kind === 'removed' ? '− ' : '  '}
                      {line.text}
                    </div>
                  ))}
                </pre>
              </div>
            )}

            {/*
              * §65: a row says who, *what*, and when — in that order, because
              * "what" is the column a reader scans. The nouns are on the first
              * line and the details under it; `HISTORY_DETAIL_LIMIT` keeps a
              * save that filled in twenty fields from turning one row into a
              * page of its own.
              */}
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {revisions.map((revision, index) => {
                const changes = revisionChanges[index] ?? null;
                const details = changes && changes[0]?.kind !== 'created' ? changes : [];
                const shown = details.slice(0, HISTORY_DETAIL_LIMIT);
                const hidden = details.length - shown.length;
                return (
                  <li
                    key={revision.id}
                    style={{ borderBottom: '1px solid var(--rule)', padding: '0.45rem 0' }}
                  >
                    <div className="row">
                      <Icon name="clock" size={15} style={{ color: 'var(--ink-muted)' }} />
                      <span className="small" style={{ flex: 1, minWidth: 0 }}>
                        <span title={revision.actorAccount ?? undefined}>
                          {revision.actorLabel ?? 'Iemand'}
                        </span>
                        {changes && changeSummary(changes) ? (
                          <span className="muted"> — {changeSummary(changes)}</span>
                        ) : null}
                        {revision.note ? <span className="muted"> · {revision.note}</span> : null}
                      </span>
                      <span className="tiny muted">{relativeTime(revision.createdAt)}</span>
                      <Link
                        className="btn btn-small btn-ghost"
                        href={`/e/${entry.slug}?rev=${revision.id}`}
                      >
                        Bekijken
                      </Link>
                    </div>
                    {shown.length > 0 && (
                      <ul className="rev-changes">
                        {shown.map((change, i) => (
                          <li key={i}>
                            <strong>{change.label}</strong>
                            {change.detail ? <> — {change.detail}</> : null}
                          </li>
                        ))}
                        {hidden > 0 && (
                          <li className="muted">en nog {hidden} {hidden === 1 ? 'ding' : 'dingen'}</li>
                        )}
                      </ul>
                    )}
                    {/*
                      * §68: en eronder, dichtgevouwen, de hele bewerking.
                      *
                      * De regel erboven zegt *waaraan* gewerkt is; dit zegt wát
                      * er kwam te staan — de lijst onafgekapt, en onder "Tekst"
                      * de zinnen zelf. Het staat er voor elke versie en het is
                      * dicht: honderd open blokken is geen geschiedenis meer.
                      * Een `<details>` en geen knop, want dit is een pagina die
                      * op de server gemaakt wordt en dit hoeft geen javascript
                      * te kosten.
                      */}
                    {details.length > 0 && (
                      <details className="rev-more">
                        <summary>Wat er veranderde</summary>
                        <ul className="rev-changes rev-changes-open">
                          {details.map((change, i) => (
                            <li key={i}>
                              <strong>{change.label}</strong>
                              {change.detail ? <> — {change.detail}</> : null}
                              {change.lines ? <RevisionLines lines={change.lines} /> : null}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </li>
                );
              })}
              {!revisions.length && <li className="muted small">Nog geen versies vastgelegd.</li>}
            </ul>
          </div>
        </details>
      );
    }
  }

  /*
   * §44: the Keeper's corner — the switch to the other face, the "this page is
   * mine" toggle, the touwtjes and the shared notes. A slot for the same reason
   * every other one is: it is a read of the archive (`keeperRef`, `tiesFor`,
   * the notes room), so it is done on the server and never travels to a
   * player's browser as props. It stands under "Beheer van dit artikel", where
   * the keeper-notes box used to be.
   */
  if (isKeeper) {
    slots.keeper = <KeeperPanelServer key="keeper" kind="entry" id={entry.id} user={user} />;
  }

  // The bin: a server action, so it is made here and handed over as a slot
  // like the other reads — EntryView files it under "Beheer van dit artikel".
  if (mayEdit) {
    slots.delete = (
      <details key="delete" className="section">
        <summary>{words.deleteEntry}</summary>
        <div style={{ padding: '0.6rem 0 1.5rem' }}>
          <p className="small muted">
            Niets wordt echt gewist — een {words.keeper} kan dit terughalen uit de prullenbak.
          </p>
          <DeleteEntryForm entryId={entry.id} action={deleteEntryAction} />
        </div>
      </details>
    );
  }


  // §21: the name, the one-liner and the infobox texts as shared fields.
  const fieldsAdmission = admit(entryFieldsRoomKey(entry.id), user);
  const liveFields =
    fieldsAdmission && liveUser
      ? { room: fieldsAdmission.spec.key, state: snapshot(fieldsAdmission.spec).state, canEdit: fieldsAdmission.canEdit, user: liveUser }
      : null;

  return (
    <>
      <LivePage place={entryKey(entry.id)} watch={['cases', 'maps', 'types']} />
      {/* §44/§45/§46: which side this artikel is on — for every reader, not
          only a Keeper. The stamp says it in a word and the marker paints the
          page in that side's colours. §57: the marker also carries where the
          toggle goes from here — the tweeling when there is one, and otherwise
          the wiki, said as a fallback rather than as an address so the landing
          can explain itself. Who is told about a wissel is the shell's
          business now (`SideSwitched`), not this page's. */}
      <KeeperStamp
        side={sideOf(entry.visibility === 'keeper')}
        flipTo={twinOf('entry', entry.id, user)?.href}
        /* §75: de lijst met artikelen, die één adres opgeschoven is. */
        flipList="/wiki/alles"
      />
      {/*
        §31: the dossiers this artikel is filed in — already behind
        `visibleCaseCondition`, because `listCasesForEntry` took this viewer.
        Every reference box under here offers what is in them first. A ranking
        and nothing more: rule 1 is untouched, and the boost is thrown away on
        the server for any dossier this viewer may not open.
      */}
      <PreferredCases ids={cases.map((item) => item.id)}>
      <EntryTreesProvider entryId={entry.id} trees={inTrees}>
      <ShortChips map={shortChips}>
      <EntryView
        entry={{
          id: entry.id,
          slug: entry.slug,
          name: entry.name,
          shortDescription: entry.shortDescription,
          body: entry.body,
          // §67: what this reader may be told, not what is stored.
          fields: shownFields,
          tags: entry.tags ?? [],
          coverAssetId: entry.coverAssetId,
          coverCrop: entry.coverCrop,
          coverSize: assetSize(entry.coverAssetId),
          typeLabel: entry.typeLabel,
          typeIcon: entry.typeIcon,
          typeColour: entry.typeColour,
          // §90: where the tag chips go.
          typeSlug: entry.typeSlug,
          typeFields: entry.typeFields ?? [],
          soorten: access.canEdit
            ? listEntryTypes()
                // §80: what only the Keeper makes, only the Keeper turns into or out of.
                .filter((type) => isKeeper || (!type.keeperMade && !furnishing))
                .map((type) => ({
                  slug: type.slug,
                  label: type.label,
                  icon: type.icon,
                  keys: [...allowedFieldKeys(type.fields ?? [], listBlockKeys(resolveBlocks(type.blocks)))],
                }))
            : [],
          typeBlocks: blocks,
          typeText,
          visibility: entry.visibility,
          isLocked: entry.isLocked,
          revealedTo: isKeeper ? listEntryReveals(entry.id) : [],
        }}
        knownTags={knownTags}
        isKeeper={isKeeper}
        slots={slots}
        sections={sections.map((section) => ({
          id: section.id,
          title: section.title,
          body: section.body,
          visibility: section.visibility,
          revealedTo: section.revealedTo,
          live: liveSections.get(section.id) ?? null,
        }))}
        live={liveBody}
        liveFields={liveFields}
        revealUsers={revealUsers}
        revealCases={revealCases}
        access={access}
        proposals={proposals}
        character={character}
        playedBy={playedBy}
        roomDoor={
          roomDoor
            ? // §90 (S22): `own` — is dit dezelfde beurs als die in de hoek?
              { href: roomDoor.href, balance: roomDoor.balance, own: wornId === entry.id }
            : null
        }
        canOpenRoom={canOpenRoom}
        onMaps={onMaps}
        mapsToPlace={mapsToPlace}
        mapsOfThis={mapsOfThis}
        onTimelines={onTimelines}
        timelinesToPlace={timelinesToPlace}
        origin={origin}
        caseLinks={caseLinks}
        resolvedRefs={resolvedRefs}
        derivedFields={derivedFields}
        /*
         * §22: everybody lands on the reading face, a Keeper included, and the
         * toggle crosses over. The only artikel that opens in Bewerken is one
         * made this second — `?new=1`, which is how the sheet lands you here.
         */
        openAddMore={query.new === '1'}
        emptyBlocks={emptyBlocks}
        cases={cases.map((item) => ({
          id: item.id,
          slug: item.slug,
          name: item.name,
          confidential: item.viewMode !== 'all',
        }))}
      />
      </ShortChips>
      </EntryTreesProvider>
      </PreferredCases>
    </>
  );
}
