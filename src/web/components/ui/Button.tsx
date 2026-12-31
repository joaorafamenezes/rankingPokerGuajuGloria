import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon, type IconName } from "./Icon";

export type ButtonVariant = "primary" | "accent" | "secondary" | "icon" | "ghost";

const BASE =
  "inline-flex cursor-pointer items-center justify-center gap-gutter-sm transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-dark-surface";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "rounded bg-volt-lime px-gutter-xl py-gutter-md font-headline text-label-lg uppercase text-on-volt-lime hover:bg-dark-secondary-container hover:text-dark-on-secondary-container active:scale-[0.98] focus-visible:ring-volt-lime",
  accent:
    "rounded-full bg-cyan-accent px-gutter-xl py-gutter-sm font-headline text-label-lg uppercase text-on-cyan-accent hover:opacity-90 focus-visible:ring-cyan-accent",
  secondary:
    "rounded border border-dark-outline-variant bg-dark-surface-container-high px-gutter-lg py-gutter-sm font-headline text-label-lg uppercase text-dark-on-surface hover:border-volt-lime focus-visible:ring-volt-lime",
  icon: "size-9 shrink-0 rounded border border-dark-outline-variant bg-dark-surface-container-high text-dark-on-surface hover:border-volt-lime hover:text-volt-lime focus-visible:ring-volt-lime",
  ghost:
    "rounded border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-label-md text-dark-on-surface-variant hover:border-volt-lime hover:text-dark-on-surface focus-visible:ring-volt-lime",
};

interface CommonProps {
  variant?: ButtonVariant;
  icon?: IconName;
  iconPosition?: "start" | "end";
  fullWidth?: boolean;
  className?: string;
  children?: ReactNode;
}

type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    to?: undefined;
  };

type LinkProps = CommonProps & {
  to: string;
  "aria-label"?: string;
};

function classes({ variant = "primary", fullWidth, className = "" }: CommonProps): string {
  return [BASE, VARIANTS[variant], fullWidth ? "w-full" : "", className].filter(Boolean).join(" ");
}

function Conteudo({ icon, iconPosition = "start", children }: CommonProps) {
  const icone = icon ? <Icon name={icon} /> : null;
  return (
    <>
      {iconPosition === "start" && icone}
      {children}
      {iconPosition === "end" && icone}
    </>
  );
}

/** Botão do design: primário, de destaque (ciano), secundário, só ícone ou discreto. Também vira link interno com `to`. */
export function Button(props: ButtonProps | LinkProps) {
  if (props.to !== undefined) {
    const { to, variant, icon, iconPosition, fullWidth, className, children, ...rest } = props;
    return (
      <Link to={to} className={classes({ variant, fullWidth, className })} {...rest}>
        <Conteudo icon={icon} iconPosition={iconPosition}>
          {children}
        </Conteudo>
      </Link>
    );
  }
  const { variant, icon, iconPosition, fullWidth, className, children, type = "button", ...comTo } = props;
  const rest: Record<string, unknown> = { ...comTo };
  delete rest.to;
  return (
    <button type={type} className={classes({ variant, fullWidth, className })} {...rest}>
      <Conteudo icon={icon} iconPosition={iconPosition}>
        {children}
      </Conteudo>
    </button>
  );
}
