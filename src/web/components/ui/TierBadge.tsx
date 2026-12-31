export type Tier = "OURO" | "PRATA" | "BRONZE";

const CORES: Record<Tier, string> = {
  OURO: "bg-gold-tier text-on-gold-tier",
  PRATA: "bg-silver-tier text-on-silver-tier",
  BRONZE: "bg-bronze-tier text-on-bronze-tier",
};

interface TierBadgeProps {
  tier: Tier;
  size?: "sm" | "md";
}

/** Selo de categoria OURO, PRATA ou BRONZE. */
export function TierBadge({ tier, size = "sm" }: TierBadgeProps) {
  const tamanho = size === "md" ? "px-gutter-sm py-gutter-xs text-label-md" : "px-gutter-sm py-0.5 text-label-sm";
  return (
    <span className={`shrink-0 rounded-sm font-headline uppercase ${tamanho} ${CORES[tier]}`}>{tier}</span>
  );
}
