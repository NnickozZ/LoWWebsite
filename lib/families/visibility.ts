import { and, inArray, isNull, or } from 'drizzle-orm';
import { viewableCondition } from '@/lib/access';
import { visibleCaseCondition } from '@/lib/cases/visibility';
import { db, schema } from '@/lib/db';
import type { Viewer } from '@/lib/entries/visibility';

export type TreeRef = { id: string; name: string; slug: string };

/**
 * Which of these stambomen may this viewer open, and what are they called now?
 * The same two rules as `loadTree` in `service.ts`: the tree's own dials, and
 * those of the dossier it hangs in (§17). A file of its own because
 * `lib/entries` asks it, and `service.ts` here imports `lib/entries`.
 */
export function visibleTreeRefs(ids: string[], viewer: Viewer): Map<string, TreeRef> {
  if (!ids.length) return new Map();
  const rows = db
    .select({ id: schema.familyTrees.id, name: schema.familyTrees.name, slug: schema.familyTrees.slug })
    .from(schema.familyTrees)
    .where(
      and(
        inArray(schema.familyTrees.id, ids),
        isNull(schema.familyTrees.deletedAt),
        viewableCondition('family_tree', viewer),
        or(
          isNull(schema.familyTrees.caseId),
          inArray(
            schema.familyTrees.caseId,
            db.select({ id: schema.cases.id }).from(schema.cases).where(visibleCaseCondition(viewer)),
          ),
        ),
      ),
    )
    .all();
  return new Map(rows.map((row) => [row.id, row]));
}

/** The one id a `family_tree_link` holds: `{ id, … }`, or a bare id from an older hand. */
export function treeIdIn(value: unknown): string {
  if (typeof value === 'string') return value;
  const id = value && typeof value === 'object' ? (value as { id?: unknown }).id : undefined;
  return typeof id === 'string' ? id : '';
}
