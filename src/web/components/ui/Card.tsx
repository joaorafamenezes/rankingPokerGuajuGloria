import type { HTMLAttributes, ReactNode } from "react";

export type CardVariant = "elevated" | "action" | "interactive";

const VARIANTS: Record<CardVariant, string> = {
  elevated: "bg-dark-surface-container p-gutter-lg",
  action: "bg-dark-surface-container-low p-gutter-xl",
  interactive:
    "bg-dark-surface-container-low px-gutter-lg py-gutter-lg transition-colors duration-state-change hover:border-volt-lime md:px-gutter-xl",
};

interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant;
  as?: "article" | "div" | "li";
  children: ReactNode;
}

/** Cartão do design: superfície tonal com borda de 1 px e raio md. */
export function Card({ variant = "elevated", as: Tag = "article", className = "", children, ...rest }: CardProps) {
  return (
    <Tag className={`rounded-md border border-dark-outline-variant ${VARIANTS[variant]} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
