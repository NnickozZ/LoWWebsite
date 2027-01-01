'use server';

import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { hashPassword, passwordProblem } from '@/lib/auth/password.mjs';
import { destroyAllSessions, requireKeeper } from '@/lib/auth/session';
import { logAudit } from '@/lib/entries/service';
import { approvePendingEdit, rejectPendingEdit } from '@/lib/entries/review';
import {
  destroyFromTrash,
  listTrash,
  restoreBoardRevision,
  restoreCaseRevision,
  restoreFromTrash,
} from '@/lib/admin/trash';
import { clearPlayerSide } from '@/lib/admin/clearPlayers';
import { confirmsBin } from '@/lib/entries/binConfirm';
import { KEEPER_KINDS } from '@/lib/keeper/kinds';
import { fill } from '@/lib/words';
import { saveSchemes, schemesFromForm } from '@/lib/admin/schemes';
import { createType, deleteType, purgeOrphanField, updateType } from '@/lib/admin/types';
import { getWords, saveWords } from '@/lib/admin/words';
import { makeInviteCode } from '@/lib/db/seed.mjs';

export type AdminState = {
  error?: string;
  ok?: string;
  /** §96: the id of what was just made, so the screen can open it (a new soort). */
  created?: string;
};

export async function setPasswordAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const keeper = await requireKeeper();
  const userId = String(formData.get('userId') ?? '');
  const password = String(formData.get('password') ?? '');

  const problem = passwordProblem(password);
  if (problem) return { error: problem };

  const target = db
    .select({ id: schema.users.id, isKeeper: schema.users.isKeeper, username: schema.users.username })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .get();
  if (!target) return { error: 'Die gebruiker bestaat niet.' };
  /*
   * §89: Keepers are equals. Setting another Keeper's password is taking over
   * their account, and "every Keeper may" meant any one of them could. To
   * recover a lost Keeper account: demote it first (`toggleKeeperAction`,
   * audited), then set a password on the speler it has become.
   */
  if (target.isKeeper && target.id !== keeper.id) {
    return { error: 'Een Keeper zet het wachtwoord van een andere Keeper niet. Zet hem eerst af als Keeper.' };
  }

  db.update(schema.users)
    .set({ passwordHash: await hashPassword(password) })
    .where(eq(schema.users.id, userId))
    .run();
  // §89: the whole point of a new password is that the old key stops working —
  // including in a browser that is still signed in with it.
  await destroyAllSessions(userId);

  logAudit({
    actorId: keeper.id,
    action: 'password.set_by_keeper',
    targetType: 'user',
    targetId: userId,
    // §89: named, so the Logboek says whose — the line the reveal used to write.
    meta: { username: target.username },
  });
  revalidatePath('/admin');
  return { ok: 'Nieuw wachtwoord ingesteld.' };
}

export async function toggleKeeperAction(formData: FormData) {
  const keeper = await requireKeeper();
  const userId = String(formData.get('userId') ?? '');
  const row = db.select().from(schema.users).where(eq(schema.users.id, userId)).get();
  if (!row) return;

  // Never leave the archive without a Keeper.
  if (row.isKeeper) {
    const keepers = db.select().from(schema.users).where(eq(schema.users.isKeeper, true)).all();
    if (keepers.length <= 1) return;
  }

  db.update(schema.users).set({ isKeeper: !row.isKeeper }).where(eq(schema.users.id, userId)).run();
  logAudit({
    actorId: keeper.id,
    action: row.isKeeper ? 'user.demoted' : 'user.promoted',
    targetType: 'user',
    targetId: userId,
  });
  revalidatePath('/admin');
}

export async function toggleDisabledAction(formData: FormData) {
  const keeper = await requireKeeper();
  const userId = String(formData.get('userId') ?? '');
  const row = db
    .select({ id: schema.users.id, isKeeper: schema.users.isKeeper, isDisabled: schema.users.isDisabled })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .get();
  if (!row || row.id === keeper.id) return;
  // §89: nor does one Keeper switch another off. Demote first, like above.
  if (row.isKeeper) return;

  db.update(schema.users)
    .set({ isDisabled: !row.isDisabled })
    .where(eq(schema.users.id, userId))
    .run();
  if (!row.isDisabled) db.delete(schema.sessions).where(eq(schema.sessions.userId, userId)).run();

  logAudit({
    actorId: keeper.id,
    action: row.isDisabled ? 'user.enabled' : 'user.disabled',
    targetType: 'user',
    targetId: userId,
  });
  revalidatePath('/admin');
}

export async function regenerateInviteAction() {
  const keeper = await requireKeeper();
  const code = makeInviteCode();
  db.update(schema.siteSettings).set({ inviteCode: code }).where(eq(schema.siteSettings.id, 1)).run();
  logAudit({ actorId: keeper.id, action: 'invite.regenerated' });
  revalidatePath('/admin');
}

/* ------------------------------------------------------- review queue (§10) */

export async function approveEditAction(formData: FormData) {
  const keeper = await requireKeeper();
  approvePendingEdit(
    String(formData.get('pendingId') ?? ''),
    keeper,
    String(formData.get('note') ?? ''),
  );
  revalidatePath('/admin');
}

export async function rejectEditAction(formData: FormData) {
  const keeper = await requireKeeper();
  rejectPendingEdit(
    String(formData.get('pendingId') ?? ''),
    keeper,
    String(formData.get('note') ?? ''),
  );
  revalidatePath('/admin');
}

/* ------------------------------------------------------------- trash (§11) */

/**
 * The kinds the bin holds — one list, so a sixth one (§66's stamboom) is a
 * word here rather than a fifth `&&` in two `if`s that could drift apart.
 */
const TRASH_KINDS = ['entry', 'case', 'board', 'map', 'timeline', 'family_tree', 'overzicht'] as const;

function isTrashKind(value: string): value is (typeof TRASH_KINDS)[number] {
  return (TRASH_KINDS as readonly string[]).includes(value);
}

export async function restoreAction(formData: FormData) {
  const keeper = await requireKeeper();
  const kind = String(formData.get('kind') ?? '');
  const id = String(formData.get('id') ?? '');
  if (!isTrashKind(kind)) return;
  restoreFromTrash(kind, id, keeper.id);
  revalidatePath('/admin');
  revalidatePath('/');
}

/**
 * §11: the bottom of the bin. Only a Keeper, only for something already in the
 * bin, and only when the name has been typed back exactly — the same guard
 * GitHub puts on deleting a repository, for the same reason: this is the one
 * button in the archive with nothing behind it.
 *
 * The comparison is done here rather than in the browser, because a disabled
 * button is a courtesy and a server check is a rule.
 */
export async function destroyAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const keeper = await requireKeeper();
  const kind = String(formData.get('kind') ?? '');
  const id = String(formData.get('id') ?? '');
  const typed = String(formData.get('confirmName') ?? '').trim();

  if (!isTrashKind(kind)) {
    return { error: 'Onbekend soort.' };
  }
  /*
   * §89: the name to type back is the archive's, not the form's. It used to be
   * read from a hidden `name` field in the same post, so a hand-built request
   * could send any name twice and pass the guard. It is a guard against acting
   * without thinking rather than a lock (a Keeper may destroy anyway), but a
   * guard that the thing it guards supplies is no guard.
   */
  const expected = (listTrash(1000).find((row) => row.kind === kind && row.id === id)?.name ?? '').trim();
  if (!expected) return { error: 'Dit staat niet (meer) in de prullenbak.' };
  // Case-insensitive, whitespace-collapsed: this is a guard against acting
  // without thinking, not a spelling test.
  const same = (value: string) => value.replace(/\s+/g, ' ').toLocaleLowerCase('nl');
  if (!typed || same(typed) !== same(expected)) {
    return { error: 'De naam klopt nog niet. Typ hem precies over om dit definitief te wissen.' };
  }

  try {
    const name = destroyFromTrash(kind, id, keeper.id);
    revalidatePath('/admin');
    revalidatePath('/');
    return { ok: `${name} is definitief gewist.` };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Wissen is niet gelukt.' };
  }
}

/**
 * De hele spelerskant naar de prullenbak. The sentence is checked here as well
 * as in the browser: a disabled button is a courtesy, this is the rule.
 */
export async function clearPlayerSideAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const keeper = await requireKeeper();
  const words = getWords();
  if (!confirmsBin(String(formData.get('confirmWord') ?? ''), words.clearPlayersWord)) {
    return { error: fill(words.deleteConfirmWrong, { woord: words.clearPlayersWord }) };
  }
  try {
    const counts = clearPlayerSide(keeper.id);
    const total = KEEPER_KINDS.reduce((sum, kind) => sum + counts[kind], 0);
    revalidatePath('/', 'layout');
    return { ok: fill(words.clearPlayersDone, { n: String(total) }) };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Leegmaken is niet gelukt.' };
  }
}

export async function restoreCaseRevisionAction(formData: FormData) {
  const keeper = await requireKeeper();
  restoreCaseRevision(String(formData.get('revisionId') ?? ''), keeper.id);
  revalidatePath('/admin');
}

export async function restoreBoardRevisionAction(formData: FormData) {
  const keeper = await requireKeeper();
  restoreBoardRevision(String(formData.get('revisionId') ?? ''), keeper.id);
  revalidatePath('/admin');
}

/* ---------------------------------------------------- site settings (§11) */

export async function saveSiteAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const keeper = await requireKeeper();
  const name = String(formData.get('name') ?? '').trim();
  const tagline = String(formData.get('tagline') ?? '').trim();
  const accent = String(formData.get('accent') ?? '').trim();
  const intro = String(formData.get('intro') ?? '')
    .replace(/\r\n/g, '\n')
    .trim();

  if (!name) return { error: 'Het archief heeft een naam nodig.' };
  if (accent && !/^#[0-9a-fA-F]{6}$/.test(accent)) {
    return { error: 'Een kleur ziet eruit als #A8321E.' };
  }

  /*
   * §45: `theme` is a bag now, not one value. It held nothing but `accent`
   * until this round, so `theme: accent ? { accent } : {}` was harmless — and
   * from the day the Kleuren pane started writing `theme.schemes` beside it,
   * saving the site's name would have thrown all four palettes away. Read,
   * merge, write; and clearing the accent box removes that one key rather
   * than emptying the bag.
   */
  const row = db.select().from(schema.siteSettings).where(eq(schema.siteSettings.id, 1)).get();
  const theme = { ...(row?.theme ?? {}) };
  if (accent) theme.accent = accent;
  else delete theme.accent;

  db.update(schema.siteSettings)
    .set({
      name: name.slice(0, 80),
      tagline: tagline.slice(0, 120),
      theme,
      intro: intro.slice(0, 4000),
    })
    .where(eq(schema.siteSettings.id, 1))
    .run();

  logAudit({ actorId: keeper.id, action: 'site.settings_changed' });
  revalidatePath('/', 'layout');
  return { ok: 'Opgeslagen.' };
}

export async function setLogoAction(formData: FormData) {
  const keeper = await requireKeeper();
  const assetId = String(formData.get('assetId') ?? '') || null;
  db.update(schema.siteSettings)
    .set({ logoAssetId: assetId })
    .where(eq(schema.siteSettings.id, 1))
    .run();
  logAudit({ actorId: keeper.id, action: 'site.logo_changed' });
  revalidatePath('/', 'layout');
}

/**
 * §88: hetzelfde gebaar als hierboven, voor het icoontje in de browsertab.
 *
 * Bewust een kopie en geen gedeelde functie met een kolomnaam als argument:
 * een server action is een adres dat de browser aanroept, en een die zelf
 * kiest wélke kolom hij schrijft is een adres waar je een kolomnaam aan
 * meegeeft. Twee acties van acht regels zijn goedkoper dan die vraag.
 *
 * `revalidatePath('/', 'layout')` is hier geen nette bijkomstigheid maar de
 * hele reden dat je het ziet werken: de titel en het icoon komen uit
 * `generateMetadata` in de wortel-layout, en die wordt alleen opnieuw
 * gedraaid als de layout ongeldig verklaard wordt.
 */
export async function setFaviconAction(formData: FormData) {
  const keeper = await requireKeeper();
  const assetId = String(formData.get('assetId') ?? '') || null;
  db.update(schema.siteSettings)
    .set({ faviconAssetId: assetId })
    .where(eq(schema.siteSettings.id, 1))
    .run();
  logAudit({ actorId: keeper.id, action: 'site.favicon_changed' });
  revalidatePath('/', 'layout');
}

/* ------------------------------------------------- entry types (§11) */

/** The three JSON fields the type editor posts, each as its own hidden input. */
function readJson(formData: FormData, name: string): unknown {
  const raw = String(formData.get(name) ?? '');
  if (!raw) return undefined;
  return JSON.parse(raw) as unknown;
}

export async function saveTypeAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const keeper = await requireKeeper();
  const typeId = String(formData.get('typeId') ?? '');

  let fields: unknown;
  let blocks: unknown;
  let pageText: unknown;
  try {
    fields = readJson(formData, 'fields');
    blocks = readJson(formData, 'blocks');
    pageText = readJson(formData, 'pageText');
  } catch {
    return { error: 'De opmaak van deze soort kon niet worden gelezen.' };
  }

  try {
    updateType(
      typeId,
      {
        label: String(formData.get('label') ?? ''),
        // §11: the address. Only sent when it actually changed, so an ordinary
        // save never runs the cascade — and the sheet has already asked.
        ...(formData.get('slug') === null ? {} : { slug: String(formData.get('slug')) }),
        icon: String(formData.get('icon') ?? ''),
        colour: String(formData.get('colour') ?? ''),
        border: String(formData.get('border') ?? ''),
        // §24/§49: a checkbox is absent from the body when it is off, so the
        // empty string is the "no" — not a missing value. What it says now is
        // the soort's habit ("standaard het dossier voor de naam"), not where
        // the soort may be made: nothing gates that any more.
        prefixDefault: Boolean(String(formData.get('prefixDefault') ?? '')),
        // §80: de twee vinkjes die van een soort huisraad maken. Een vinkje
        // dat uit staat komt niet mee in de body, dus de lege string is hier
        // net zo goed het "nee" als hierboven. `updateType` vraagt voor deze
        // twee apart of de hand van een Keeper is — zie `TypePatch`.
        keeperMade: Boolean(String(formData.get('keeperMade') ?? '')),
        oneOfAKind: Boolean(String(formData.get('oneOfAKind') ?? '')),
        fields,
        blocks,
        pageText,
      },
      keeper.id,
    );
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Opslaan is niet gelukt.' };
  }
  revalidatePath('/admin');
  revalidatePath('/', 'layout');
  return { ok: 'Opgeslagen.' };
}

/* ------------------------------------------------------------ words (§11) */

/**
 * Beheer → Woorden. The form posts every box; `saveWords` drops the ones that
 * still say what they said by default, so clearing a box is how you undo.
 */
export async function saveWordsAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const keeper = await requireKeeper();
  const overrides: Record<string, string> = {};
  for (const [name, value] of formData.entries()) {
    if (!name.startsWith('word:') || typeof value !== 'string') continue;
    overrides[name.slice(5)] = value;
  }

  const changed = saveWords(overrides, keeper.id);
  revalidatePath('/', 'layout');
  return {
    ok: changed
      ? `Opgeslagen. ${changed} ${changed === 1 ? 'woord wijkt' : 'woorden wijken'} af van de standaard.`
      : 'Opgeslagen. Alles staat weer op de standaardwoorden.',
  };
}

/* ----------------------------------------------------------- colours (§45) */

/**
 * Beheer → Kleuren. The form posts all four palettes, twenty-four colours each,
 * as `<schemeKey>.<tokenKey>`; `schemesFromForm` reads them back and
 * `cleanSchemes` throws away anything that is not six hex digits, so nothing a
 * Keeper can type reaches the stylesheet but a colour.
 *
 * `revalidatePath('/', 'layout')` and not `/admin`: the palettes are rendered
 * by the signed-in layout, which is every page in the archive.
 */
export async function saveSchemesAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const keeper = await requireKeeper();
  const schemes = schemesFromForm((name) => {
    const value = formData.get(name);
    return typeof value === 'string' ? value : null;
  });

  saveSchemes(schemes, keeper.id);
  revalidatePath('/', 'layout');
  return { ok: 'Opgeslagen. De nieuwe kleuren staan op elke pagina.' };
}

export async function createTypeAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const keeper = await requireKeeper();
  let created: string;
  try {
    created = createType({ label: String(formData.get('label') ?? '') }, keeper.id);
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Aanmaken is niet gelukt.' };
  }
  revalidatePath('/admin');
  revalidatePath('/', 'layout');
  // §96: the id travels back so the new editor opens itself and comes into view.
  return { ok: 'Soort aangemaakt.', created };
}

/**
 * §38: the escape hatch beside the orphan count. A field taken away keeps its
 * values, on purpose; this is the one button that actually throws them away,
 * one key at a time, and only a Keeper reaches it.
 */
export async function purgeFieldValuesAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const keeper = await requireKeeper();
  const key = String(formData.get('fieldKey') ?? '');
  let wiped = 0;
  try {
    wiped = purgeOrphanField(String(formData.get('typeId') ?? ''), key, keeper.id);
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Wissen is niet gelukt.' };
  }
  revalidatePath('/admin');
  return {
    ok: `‘${key}’ gewist bij ${wiped} ${wiped === 1 ? 'artikel' : 'artikelen'}.`,
  };
}

export async function deleteTypeAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const keeper = await requireKeeper();
  try {
    deleteType(String(formData.get('typeId') ?? ''), keeper.id);
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Verwijderen is niet gelukt.' };
  }
  revalidatePath('/admin');
  revalidatePath('/', 'layout');
  return { ok: 'Soort verwijderd.' };
}
