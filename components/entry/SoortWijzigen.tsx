'use client';

import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { useUi } from '@/components/ui/UiProvider';
import { fill } from '@/lib/words';

/** A soort this artikel could become, with every key it has a place for (§38). */
export type SoortOption = { slug: string; label: string; icon: string; keys: string[] };

/**
 * Another soort for an artikel that already exists (Nick, 1 januari 2027).
 *
 * Nothing is thrown away: a value the new soort has no field for stays in the
 * row, out of sight, and comes back with the soort. But it does leave the
 * page, so the sheet names those fields before the button is pressed.
 */
export function SoortWijzigen({
  current,
  soorten,
  filled,
  onChoose,
}: {
  current: string;
  soorten: SoortOption[];
  /** The fields that hold something now. */
  filled: { key: string; label: string }[];
  /** Saves it; answers with the archive's refusal, or null when it is done. */
  onChoose: (slug: string) => Promise<string | null>;
}) {
  const { words } = useUi();
  const [open, setOpen] = useState(false);
  const [slug, setSlug] = useState(current);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chosen = soorten.find((item) => item.slug === slug);
  const changed = Boolean(chosen) && slug !== current;
  const lost = chosen ? filled.filter((field) => !chosen.keys.includes(field.key)) : [];

  async function go() {
    setBusy(true);
    setError(null);
    const refusal = await onChoose(slug);
    setBusy(false);
    if (refusal) setError(refusal);
    else setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className="btn btn-small btn-ghost"
        data-testid="soort-wijzigen"
        onClick={() => {
          setSlug(current);
          setError(null);
          setOpen(true);
        }}
      >
        <Icon name="swap" size={13} />
        {words.retype}
      </button>

      {open && (
        <Sheet onClose={() => setOpen(false)} labelledBy="retype-title">
          <h2 id="retype-title" style={{ margin: '0 0 0.7rem', fontSize: '1.2rem' }}>
            {words.retype}
          </h2>
          <div className="row-wrap" role="radiogroup" aria-labelledby="retype-title">
            {soorten.map((item) => (
              <button
                key={item.slug}
                type="button"
                role="radio"
                aria-checked={item.slug === slug}
                className={`chip chip-selectable${item.slug === slug ? ' chip-active' : ''}`}
                onClick={() => {
                  setSlug(item.slug);
                  setError(null);
                }}
              >
                <Icon name={item.icon} size={15} />
                {item.label}
              </button>
            ))}
          </div>
          <p className="small" aria-live="polite" data-testid="retype-note" style={{ margin: '0.9rem 0' }}>
            {error ??
              (changed
                ? lost.length
                  ? fill(words.retypeLost, { soort: chosen!.label, velden: lost.map((field) => field.label).join(', ') })
                  : words.retypeKept
                : '')}
          </p>
          <button type="button" className="btn btn-primary" disabled={!changed || busy} onClick={() => void go()}>
            {words.retype}
          </button>
        </Sheet>
      )}
    </>
  );
}
