'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { useUi } from '@/components/ui/UiProvider';
import { confirmsBin } from '@/lib/entries/binConfirm';
import { KEEPER_KINDS, KIND_WORD, KIND_WORD_PLURAL, type KeeperKind } from '@/lib/keeper/kinds';
import { fill } from '@/lib/words';
import { clearPlayerSideAction, type AdminState } from './actions';

/**
 * Beheer → Prullenbak: de hele spelerskant naar de prullenbak. Folded, then a
 * sentence to type over; what will go is counted on the server and stands
 * above the box. The button is shut until the sentence is right, and
 * `clearPlayerSideAction` asks again.
 */
export function ClearPlayerSide({ counts }: { counts: Record<KeeperKind, number> }) {
  const { words } = useUi();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [state, clear, pending] = useActionState<AdminState, FormData>(clearPlayerSideAction, {});
  const inputRef = useRef<HTMLInputElement>(null);
  const present = KEEPER_KINDS.filter((kind) => counts[kind] > 0);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!state.ok) return;
    setOpen(false);
    setTyped('');
  }, [state]);

  return (
    <section className="section" style={{ marginTop: '1.6rem' }} data-testid="clear-players">
      <h3 style={{ marginTop: 0 }}>{words.clearPlayersTitle}</h3>
      <p className="small muted" style={{ maxWidth: '46rem' }}>
        {words.clearPlayersIntro}
      </p>
      {state.ok && (
        <p className="small" role="status">
          {state.ok}
        </p>
      )}

      {!present.length ? (
        <p className="small muted" style={{ margin: 0 }}>
          {words.clearPlayersEmpty}
        </p>
      ) : !open ? (
        <button type="button" className="btn btn-small btn-danger" onClick={() => setOpen(true)}>
          <Icon name="trash" size={14} />
          {words.clearPlayersOpen}
        </button>
      ) : (
        <form
          action={clear}
          className="stack"
          style={{ gap: '0.5rem', border: '1px solid var(--stamp-red)', padding: '0.7rem' }}
        >
          <ul className="small" style={{ margin: 0, paddingLeft: '1.1rem' }}>
            {present.map((kind) => (
              <li key={kind}>
                {counts[kind]} {words[counts[kind] === 1 ? KIND_WORD[kind] : KIND_WORD_PLURAL[kind]]}
              </li>
            ))}
          </ul>
          <p className="small muted" style={{ margin: 0 }}>
            {words.clearPlayersStays}
          </p>
          <label className="label" htmlFor="clear-players-confirm">
            {fill(words.clearPlayersLabel, { woord: words.clearPlayersWord })}
          </label>
          <input
            id="clear-players-confirm"
            ref={inputRef}
            className="input"
            name="confirmWord"
            value={typed}
            autoComplete="off"
            onChange={(event) => setTyped(event.target.value)}
          />
          {state.error && <p className="error-note">{state.error}</p>}
          <div className="row-wrap">
            <button
              className="btn btn-small btn-danger"
              type="submit"
              disabled={pending || !confirmsBin(typed, words.clearPlayersWord)}
            >
              {pending ? 'Bezig…' : words.clearPlayersGo}
            </button>
            <button
              className="btn btn-small btn-ghost"
              type="button"
              onClick={() => {
                setOpen(false);
                setTyped('');
              }}
            >
              Annuleren
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
