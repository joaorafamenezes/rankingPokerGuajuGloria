import { useState } from "react";
import { Button } from "../ui/Button";
import { Icon, type IconName } from "../ui/Icon";

export const MENSAGEM_EM_BREVE = "Disponível em breve";

const MENU_PRINCIPAL: Array<{ rotulo: string; icone: IconName }> = [
  { rotulo: "Início", icone: "home" },
  { rotulo: "Ranking", icone: "leaderboard" },
  { rotulo: "Etapas", icone: "emoji_events" },
  { rotulo: "Jogadores", icone: "groups" },
  { rotulo: "Calendário", icone: "calendar_month" },
];

const SUBMENU = ["Classificação Geral", "Etapas Recentes", "Mesas Finais", "Gestão do Clube"];

const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-lime";

interface RankingHeaderProps {
  escudo: string;
  acessoAtual: string;
  onIndisponivel: () => void;
}

function ItemMenu({
  rotulo,
  icone,
  ativo,
  onIndisponivel,
  className = "",
}: {
  rotulo: string;
  icone?: IconName;
  ativo: boolean;
  onIndisponivel: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-current={ativo ? "page" : undefined}
      onClick={ativo ? undefined : onIndisponivel}
      className={`inline-flex cursor-pointer items-center gap-gutter-xs font-headline text-label-lg uppercase transition-colors duration-state-change ${FOCO} ${
        ativo ? "text-volt-lime" : "text-dark-on-surface-variant hover:text-dark-on-surface"
      } ${className}`}
    >
      {icone && <Icon name={icone} className="size-[15px]" />}
      <span>{rotulo}</span>
    </button>
  );
}

function ItemSubmenu({
  rotulo,
  ativo,
  onIndisponivel,
  className = "",
}: {
  rotulo: string;
  ativo: boolean;
  onIndisponivel: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-current={ativo ? "page" : undefined}
      onClick={ativo ? undefined : onIndisponivel}
      className={`flex h-full cursor-pointer items-center border-b-2 font-body text-label-md transition-colors duration-state-change ${FOCO} ${
        ativo ? "border-volt-lime text-dark-on-surface" : "border-transparent text-dark-on-surface-variant hover:text-dark-on-surface"
      } ${className}`}
    >
      {rotulo}
    </button>
  );
}

/** Cabeçalho do ranking com marca, menu, ações e submenu; abaixo de lg, o menu abre por um botão. */
export function RankingHeader({ escudo, acessoAtual, onIndisponivel }: RankingHeaderProps) {
  const [menuAberto, setMenuAberto] = useState(false);

  function avisarIndisponivel() {
    setMenuAberto(false);
    onIndisponivel();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-dark-outline-variant bg-dark-surface-container-lowest">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-gutter-sm px-gutter-lg sm:gap-gutter-lg lg:px-page-margin">
        <div className="flex min-w-0 items-center">
          <div className="flex h-16 items-center gap-gutter-sm bg-volt-lime px-gutter-md text-on-volt-lime sm:px-gutter-lg">
            <img src={escudo} alt="Escudo Poker GuajuGlória" className="size-8 rounded-sm object-cover" />
            <div className="flex flex-col leading-none">
              <span className="font-headline text-label-lg uppercase tracking-tight">GUAJUGLÓRIA</span>
              <span className="font-mono text-label-sm uppercase">POKER CLUB</span>
            </div>
          </div>
          <div className="hidden h-16 items-center gap-gutter-md border-r border-dark-outline-variant bg-dark-surface-container-high px-gutter-lg sm:flex">
            <div className="flex flex-col">
              <span className="text-body-sm leading-tight text-dark-on-surface-variant">Acesso atual:</span>
              <span className="font-headline text-label-lg leading-tight text-dark-on-surface uppercase">{acessoAtual}</span>
            </div>
            <Icon name="chevron_right" className="size-[18px] text-dark-on-surface-variant" />
          </div>
        </div>

        <nav aria-label="Navegação principal" className="flex items-center gap-gutter-xl max-lg:hidden">
          {MENU_PRINCIPAL.map((item) => (
            <ItemMenu key={item.rotulo} {...item} ativo={item.rotulo === "Ranking"} onIndisponivel={onIndisponivel} />
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-gutter-sm sm:gap-gutter-md">
          <Button variant="accent" icon="add_circle" onClick={onIndisponivel} className="max-sm:hidden">
            Nova Etapa
          </Button>
          <Button to="/login" variant="ghost" icon="logout" className="max-sm:hidden">
            Sair
          </Button>
          <button
            type="button"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            aria-controls="menu-telas-estreitas"
            onClick={() => setMenuAberto((aberto) => !aberto)}
            className={`inline-flex size-10 cursor-pointer items-center justify-center rounded border border-dark-outline-variant text-dark-on-surface lg:hidden ${FOCO}`}
          >
            <Icon name={menuAberto ? "close" : "menu"} className="size-6" />
          </button>
        </div>
      </div>

      <div className="border-t border-dark-outline-variant bg-dark-surface-container-low max-lg:hidden">
        <nav aria-label="Seções do ranking" className="mx-auto flex h-10 max-w-7xl items-center justify-center gap-gutter-xl px-page-margin">
          {SUBMENU.map((rotulo) => (
            <ItemSubmenu key={rotulo} rotulo={rotulo} ativo={rotulo === "Classificação Geral"} onIndisponivel={onIndisponivel} />
          ))}
        </nav>
      </div>

      {menuAberto && (
        <nav
          id="menu-telas-estreitas"
          aria-label="Menu em telas estreitas"
          className="border-t border-dark-outline-variant bg-dark-surface-container-low px-gutter-lg py-gutter-md lg:hidden"
        >
          <ul className="flex flex-col gap-gutter-xs">
            {MENU_PRINCIPAL.map((item) => (
              <li key={item.rotulo}>
                <ItemMenu
                  {...item}
                  ativo={item.rotulo === "Ranking"}
                  onIndisponivel={avisarIndisponivel}
                  className="w-full py-gutter-sm"
                />
              </li>
            ))}
          </ul>
          <ul className="mt-gutter-sm flex flex-col gap-gutter-xs border-t border-dark-outline-variant pt-gutter-sm">
            {SUBMENU.map((rotulo) => (
              <li key={rotulo} className="h-9">
                <ItemSubmenu
                  rotulo={rotulo}
                  ativo={rotulo === "Classificação Geral"}
                  onIndisponivel={avisarIndisponivel}
                  className="w-full"
                />
              </li>
            ))}
          </ul>
          <div className="mt-gutter-sm flex flex-wrap items-center gap-gutter-md border-t border-dark-outline-variant pt-gutter-md">
            <Button variant="accent" icon="add_circle" onClick={avisarIndisponivel} className="sm:hidden">
              Nova Etapa
            </Button>
            <Button to="/login" variant="ghost" icon="logout">
              Sair
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
