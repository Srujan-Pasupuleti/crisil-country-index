"use client";
import { useId, useRef } from "react";
import { dashRanges } from "@/lib/bands";
import { Close, FadersHorizontal } from "@/components/ui/icons";

export type ScaleStep = { score: number; label: string; text: string };

/** An indicator's scoring scale behind a "Scoring scale" button (user request 2026-11-27):
 *  a side sheet with one card per score, one below the other (5 High, 4, 3 Moderate, 2,
 *  1 Low), each with its score chip, its level name where it has one, and what it means ("—"
 *  where the workbook defines no anchor). A reference to the scale only: it says nothing
 *  about this country's score or routes. The same modal <dialog> as the score drawer: focus
 *  stays inside, Escape or a click outside closes it, and focus returns to the button. */
export function ScoringScaleSheet({ name, steps }: { name: string; steps: ScaleStep[] }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button ref={trigger} type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}
        className="scale-cta mt-3 inline-flex h-9 items-center gap-2 border border-line-strong bg-bg px-3 text-small font-semibold text-ink transition-colors hover:bg-sunken">
        <FadersHorizontal size={16} className="shrink-0 text-muted" />Scoring scale<span className="sr-only">: {name}</span>
      </button>
      <dialog ref={dialog} aria-labelledby={`${id}-t`} onClose={() => trigger.current?.focus({ preventScroll: true })}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="drawer m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-[var(--scrim)] sm:max-w-[480px]">
        <div className="drawer-panel flex h-full flex-col border-l border-line bg-bg text-ink shadow-lift">
          <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-5 sm:px-7">
            <div className="min-w-0">
              <p className="text-small text-muted">{name}</p>
              <h2 id={`${id}-t`} className="mt-1 text-heading-m font-bold leading-tight tracking-[-0.02em] text-ink">Scoring scale</h2>
              <p className="mt-2 text-small leading-relaxed text-muted">What each score means for this indicator.</p>
            </div>
            <button type="button" onClick={close} className="grid size-10 shrink-0 place-items-center text-muted transition-colors hover:bg-sunken hover:text-ink" aria-label="Close scoring scale"><Close /></button>
          </div>
          <div className="drawer-body flex-1 overflow-y-auto px-6 pb-8 sm:px-7">
            <ul className="kpi-scale">
              {steps.map((st) => (
                <li key={st.score}>
                  <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-ink">
                    <span className={`lvl lvl-${st.score}`}>{st.score}</span>{st.label}{!st.label && <span className="sr-only">: between the named levels</span>}
                  </span>
                  <span className="mt-4 block text-caption leading-relaxed text-ink-2 first-letter:uppercase">{dashRanges(st.text) || "—"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </dialog>
    </>
  );
}
