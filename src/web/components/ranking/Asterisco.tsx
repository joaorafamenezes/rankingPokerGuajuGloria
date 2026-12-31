export const DESCRICAO_ASTERISCO = "PD insuficientes (mínimo de 100 por ano)";

/** Asterisco de PD insuficiente, com descrição acessível e dica ao passar o cursor. */
export function Asterisco() {
  return (
    <span role="img" aria-label={DESCRICAO_ASTERISCO} title={DESCRICAO_ASTERISCO}>
      *
    </span>
  );
}
