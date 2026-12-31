const TOTAL_SEGMENTOS = 14;

interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
}

/** Barra de progresso segmentada do design (14 blocos). */
export function ProgressBar({ value, max, label }: ProgressBarProps) {
  const preenchidos = Math.floor((Math.min(Math.max(value, 0), max) / max) * TOTAL_SEGMENTOS);
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label}
      className="flex flex-wrap items-center gap-gutter-xs"
    >
      {Array.from({ length: TOTAL_SEGMENTOS }, (_, indice) => (
        <span
          key={indice}
          aria-hidden="true"
          className={`size-3.5 rounded-sm ${indice < preenchidos ? "bg-volt-lime" : "bg-dark-surface-container-highest"}`}
        />
      ))}
    </div>
  );
}
