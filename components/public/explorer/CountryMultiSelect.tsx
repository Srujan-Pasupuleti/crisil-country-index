"use client";
import { useId, useRef, useState } from "react";
import { Check, Close, Search } from "@/components/ui/icons";

type Option = { country_id: string; name: string; iso_code: string };
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** The rankings' country search, multi-select (user request 2026-11-27). Typing lists the
 *  countries whose name or ISO code matches, each with a checkbox; checking narrows the table
 *  to the checked countries. Away from the field it shows the one country's name, or
 *  "x selected". Focused with nothing typed, the list shows the current selection, so a
 *  country can be unchecked without typing it again. The list stays open while checking, so
 *  several matches can be picked in one go.
 *  ARIA 1.2 combobox with a multi-selectable listbox: arrows move, Enter checks or unchecks,
 *  Escape closes. The menu uses the Band / Rank by menus' styles (sel-menu, sel-option). */
export function CountryMultiSelect({ countries, selected, onChange, className = "" }: {
  countries: Option[]; selected: string[]; onChange: (ids: string[]) => void; className?: string;
}) {
  const id = useId();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  // the selection when the field was focused: an unchecked country stays in the list, unchecked
  const [shownSel, setShownSel] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);

  const chosen = countries.filter((c) => selected.includes(c.country_id));
  const summary = chosen.length === 0 ? "" : chosen.length === 1 ? chosen[0].name : `${chosen.length} selected`;
  const n = norm(q.trim());
  // names starting with the text first, then names containing it; an ISO code matches from its start
  const starts = n ? countries.filter((c) => norm(c.name).startsWith(n) || norm(c.iso_code).startsWith(n)) : [];
  const items = n ? [...starts, ...countries.filter((c) => !starts.includes(c) && norm(c.name).includes(n))]
    : countries.filter((c) => selected.includes(c.country_id) || shownSel.includes(c.country_id));
  const showList = open && (n.length > 0 || items.length > 0);

  const toggle = (c: Option) => onChange(selected.includes(c.country_id) ? selected.filter((x) => x !== c.country_id) : [...selected, c.country_id]);

  return (
    <div className={`relative ${className}`}>
      <label className="field flex h-11 min-w-0 items-center gap-2.5 bg-raised px-3">
        <Search size={16} className="shrink-0 text-muted" /><span className="sr-only">Search countries</span>
        <input
          ref={input} role="combobox" aria-label="Search countries" aria-expanded={showList} aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={showList && items[active] ? `${id}-o${active}` : undefined} aria-describedby={`${id}-sel`}
          autoComplete="off" spellCheck={false}
          // the typed text while editing; otherwise what is selected
          value={focused ? q : summary} placeholder={focused && summary ? summary : "Search countries…"}
          className="min-w-0 flex-1 bg-transparent text-ui text-ink placeholder:text-muted outline-none"
          onFocus={() => { setFocused(true); setOpen(true); setActive(0); setShownSel(selected); }}
          onBlur={() => { setFocused(false); setOpen(false); setQ(""); }}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); if (!open) setOpen(true); else setActive((a) => Math.min(a + 1, items.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            else if (e.key === "Enter" && showList && items[active]) { e.preventDefault(); toggle(items[active]); }
            else if (e.key === "Escape" && (showList || q)) { e.stopPropagation(); if (showList) setOpen(false); else setQ(""); }
          }}
        />
        {selected.length > 0 && (
          <button type="button" onClick={() => { onChange([]); setQ(""); setShownSel([]); }} aria-label="Clear selected countries"
            className="grid size-6 shrink-0 place-items-center text-muted hover:text-ink"><Close size={14} /></button>
        )}
      </label>
      <span id={`${id}-sel`} className="sr-only">{chosen.length ? `Selected: ${chosen.map((c) => c.name).join(", ")}` : ""}</span>
      {showList && (
        <ul id={`${id}-list`} role="listbox" aria-multiselectable="true" aria-label="Countries"
          // as wide as the field, at least 220px, growing leftwards (the field ends at the page edge on phones)
          className="sel-menu absolute right-0 top-full z-30 mt-1 max-h-80 w-full min-w-[220px] overflow-auto py-1">
          {items.length === 0 && <li className="px-3 py-2.5 text-ui text-muted">No country matches “{q.trim()}”. Try another spelling or the ISO code.</li>}
          {items.map((c, i) => (
            <li key={c.country_id} id={`${id}-o${i}`} role="option" aria-selected={selected.includes(c.country_id)}
              // keep focus in the field, so the list stays open for the next pick
              onMouseDown={(e) => { e.preventDefault(); setActive(i); toggle(c); }} onMouseEnter={() => setActive(i)}
              className={`sel-option flex min-h-10 cursor-pointer items-center gap-2.5 px-3 ${i === active ? "is-hi" : ""}`}>
              <span aria-hidden className="ms-check"><Check size={12} /></span>
              <span className="min-w-0 flex-1 truncate text-ui text-ink">{c.name}</span>
              <span className="shrink-0 text-caption font-semibold tracking-wider text-muted">{c.iso_code}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
