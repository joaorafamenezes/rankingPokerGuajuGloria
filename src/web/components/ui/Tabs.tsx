import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { idAba, idPainel } from "./tabsIds";

export interface TabItem<T extends string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string> {
  label: string;
  tabs: ReadonlyArray<TabItem<T>>;
  active: T;
  onChange: (id: T) => void;
  aside?: ReactNode;
  idPrefix: string;
}

/** Abas horizontais do design, com navegação por setas, Home e End. */
export function Tabs<T extends string>({ label, tabs, active, onChange, aside, idPrefix }: TabsProps<T>) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function aoTeclar(evento: KeyboardEvent<HTMLButtonElement>, indice: number) {
    const ultimo = tabs.length - 1;
    const destino: Record<string, number> = {
      ArrowRight: indice === ultimo ? 0 : indice + 1,
      ArrowLeft: indice === 0 ? ultimo : indice - 1,
      Home: 0,
      End: ultimo,
    };
    const proximo = destino[evento.key];
    if (proximo === undefined) return;
    evento.preventDefault();
    onChange(tabs[proximo].id);
    refs.current[proximo]?.focus();
  }

  return (
    <div className="flex flex-col justify-between gap-gutter-md border-b border-dark-outline-variant md:flex-row md:items-center md:gap-gutter-lg">
      <div role="tablist" aria-label={label} className="flex items-center gap-gutter-lg sm:gap-gutter-xl">
        {tabs.map((tab, indice) => {
          const selecionada = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[indice] = el;
              }}
              type="button"
              role="tab"
              id={idAba(idPrefix, tab.id)}
              aria-selected={selecionada}
              aria-controls={idPainel(idPrefix, tab.id)}
              tabIndex={selecionada ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(evento) => aoTeclar(evento, indice)}
              className={`cursor-pointer border-b-2 pb-gutter-md font-body text-title-md transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-lime ${
                selecionada
                  ? "border-volt-lime text-dark-on-surface"
                  : "border-transparent text-dark-on-surface-variant hover:text-dark-on-surface"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {aside && <div className="pb-gutter-md text-body-sm text-dark-on-surface-variant tabular-nums">{aside}</div>}
    </div>
  );
}
