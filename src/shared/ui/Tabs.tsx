"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";

interface TabOption<T extends string> {
  value: T;
  label: string;
  badge?: number;
}

interface TabsProps<T extends string> {
  tabs: ReadonlyArray<TabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  idPrefix: string;
  className?: string;
}

/**
 * Pestañas con subrayado, para separar secciones dentro de una pantalla.
 * Se navegan con las flechas del teclado (patrón ARIA de tabs).
 */
export function Tabs<T extends string>({ tabs, value, onChange, label, idPrefix, className }: TabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    const tab = tabs[next];
    if (!tab) return;
    onChange(tab.value);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className={cn("flex border-b border-line-soft", className)}>
      {tabs.map((tab, i) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.value}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-panel-${tab.value}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "-mb-px flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 border-b-2 text-[15px] font-semibold transition-colors",
              active ? "border-ink text-ink" : "border-transparent text-muted",
            )}
          >
            {tab.label}
            {tab.badge ? (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gym px-1.5 text-xs font-bold text-white">{tab.badge}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function TabPanel({ idPrefix, value, children }: { idPrefix: string; value: string; children: ReactNode }) {
  return (
    <div role="tabpanel" id={`${idPrefix}-panel-${value}`} aria-labelledby={`${idPrefix}-tab-${value}`} className="flex flex-col gap-2">
      {children}
    </div>
  );
}
