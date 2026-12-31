import { useState } from "react";

interface AvatarProps {
  src?: string;
  alt: string;
  initials: string;
  size?: "leader" | "row";
}

const TAMANHOS = {
  leader: "size-28 rounded-full border-2 border-volt-lime",
  row: "size-12 rounded-md border border-dark-outline-variant",
};

/** Avatar com foto do design; mostra as iniciais quando não há foto ou quando ela falha ao carregar. */
export function Avatar({ src, alt, initials, size = "row" }: AvatarProps) {
  const [falhou, setFalhou] = useState(false);
  const tamanho = TAMANHOS[size];

  if (!src || falhou) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center bg-dark-surface-container-high font-headline text-title-lg text-volt-lime ${tamanho}`}
      >
        <span className="sr-only">{alt}</span>
        <span aria-hidden="true">{initials}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFalhou(true)}
      className={`shrink-0 object-cover ${tamanho}`}
    />
  );
}
