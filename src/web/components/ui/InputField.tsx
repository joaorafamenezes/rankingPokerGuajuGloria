import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

interface InputFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  icon?: IconName;
  /** Oculta o rótulo visualmente, mantendo-o para leitores de tela. */
  hideLabel?: boolean;
  error?: string;
  endAdornment?: ReactNode;
  containerClassName?: string;
}

const CAMPO =
  "w-full rounded border border-dark-outline-variant bg-dark-surface-container-lowest py-gutter-md text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:border-volt-lime focus:ring-1 focus:ring-volt-lime focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-lime aria-invalid:border-dark-error";

/** Campo de texto do design, com ícone à esquerda opcional e mensagem de erro associada. */
export function InputField({
  label,
  icon,
  hideLabel = false,
  error,
  endAdornment,
  containerClassName = "",
  className = "",
  ...rest
}: InputFieldProps) {
  const id = useId();
  const idErro = `${id}-erro`;
  return (
    <div className={`flex w-full flex-col gap-gutter-xs ${containerClassName}`}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "font-body text-label-md text-dark-on-surface"}>
        {label}
      </label>
      <div className="relative flex items-center">
        {icon && (
          <Icon name={icon} className="pointer-events-none absolute left-gutter-md size-[18px] text-dark-on-surface-variant" />
        )}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? idErro : undefined}
          className={`${CAMPO} ${icon ? "pl-10" : "pl-gutter-md"} ${endAdornment ? "pr-12" : "pr-gutter-md"} ${className}`}
          {...rest}
        />
        {endAdornment}
      </div>
      {error && (
        <p id={idErro} role="alert" className="text-body-sm text-dark-error">
          {error}
        </p>
      )}
    </div>
  );
}
