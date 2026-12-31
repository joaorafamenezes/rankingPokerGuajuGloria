import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { version } from "../../../package.json";
import escudo from "../assets/escudo-poker-guajugloria.png";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Icon, MarcadorVolt } from "../components/ui/Icon";
import { InputField } from "../components/ui/InputField";
import { obterDadosLogin } from "../mocks/dadosSimulados";


const MENSAGEM_RECUPERACAO = "A recuperação de senha ainda não está disponível.";

interface ErrosLogin {
  email?: string;
  senha?: string;
}

/** Tela de login visual (D1-A): não autentica, não faz requisição e não guarda a senha. */
export function LoginPage() {
  const navigate = useNavigate();
  const dados = obterDadosLogin();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [erros, setErros] = useState<ErrosLogin>({});
  const [aviso, setAviso] = useState("");

  function validar(): ErrosLogin {
    const novos: ErrosLogin = {};
    if (!email.trim()) novos.email = "E-mail do organizador é obrigatório.";
    if (!senha) novos.senha = "Senha de acesso é obrigatória.";
    return novos;
  }

  function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const novos = validar();
    setErros(novos);
    if (novos.email || novos.senha) return;
    setSenha("");
    navigate("/ranking");
  }

  return (
    <div
      data-testid="tema-escuro"
      className="diagonal-stripes flex min-h-screen items-center justify-center overflow-x-hidden bg-dark-surface p-gutter-lg font-body text-dark-on-surface sm:p-page-margin"
    >
      <main className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface-container-low lg:grid-cols-12">
        <section
          aria-label="Identidade Poker GuajuGlória"
          className="flex flex-col justify-between gap-section border-b border-dark-outline-variant bg-dark-surface-container-lowest p-gutter-xl sm:p-section lg:col-span-5 lg:border-r lg:border-b-0"
        >
          <div className="flex flex-col gap-gutter-xl">
            <div className="inline-flex w-fit items-center gap-gutter-md rounded-md bg-volt-lime px-gutter-lg py-gutter-md text-on-volt-lime">
              <img src={escudo} alt="Escudo Poker GuajuGlória" className="size-10 rounded-sm object-cover" />
              <div className="flex flex-col leading-none">
                <span className="font-headline text-title-lg uppercase">POKER GUAJUGLÓRIA</span>
                <span className="font-mono text-label-sm uppercase">{dados.temporada}</span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-md">
              <h1 className="font-headline text-display-lg-mobile text-balance text-dark-on-surface uppercase lg:text-display-lg">
                PAINEL DA DIRETORIA
              </h1>
              <p className="font-body text-body-md text-pretty text-dark-on-surface-variant">
                Central oficial para lançamento de súmulas, validação de etapas e atualização em tempo real do ranking da
                equipe.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            {dados.indicadores.map((indicador) => (
              <Card key={indicador.rotulo} variant="elevated" className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-dark-on-surface tabular-nums">{indicador.valor}</span>
                <div className="flex items-center gap-gutter-xs">
                  <MarcadorVolt />
                  <span className="text-body-sm text-dark-on-surface-variant">{indicador.rotulo}</span>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section
          aria-label="Formulário de Acesso"
          className="flex flex-col justify-center gap-gutter-xl p-gutter-xl sm:p-section lg:col-span-7 lg:p-12"
        >
          <header className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-volt-lime uppercase">ACESSO RESTRITO</span>
            <h2 className="font-headline text-headline-md text-dark-on-surface uppercase sm:text-headline-lg">
              Entrar como organizador
            </h2>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Use seu e-mail cadastrado pela diretoria da Poker GuajuGlória.
            </p>
          </header>

          <form noValidate onSubmit={aoEnviar} className="flex flex-col gap-gutter-lg">
            <InputField
              label="E-mail do organizador"
              icon="mail"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="diretoria@guajugloria.com.br"
              value={email}
              error={erros.email}
              onChange={(evento) => setEmail(evento.target.value)}
            />

            <InputField
              label="Senha de acesso"
              icon="lock"
              type={senhaVisivel ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={senha}
              error={erros.senha}
              onChange={(evento) => setSenha(evento.target.value)}
              endAdornment={
                <button
                  type="button"
                  aria-label={senhaVisivel ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={senhaVisivel}
                  onClick={() => setSenhaVisivel((visivel) => !visivel)}
                  className="absolute right-gutter-md cursor-pointer rounded-sm text-dark-on-surface-variant hover:text-dark-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-lime"
                >
                  <Icon name={senhaVisivel ? "visibility_off" : "visibility"} />
                </button>
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <label className="inline-flex cursor-pointer items-center gap-gutter-sm">
                <input
                  type="checkbox"
                  className="size-4 appearance-none rounded-sm border border-dark-outline bg-dark-surface-container-lowest checked:border-volt-lime checked:bg-volt-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-lime"
                />
                <span className="text-body-sm text-dark-on-surface-variant">Manter sessão conectada</span>
              </label>
              <button
                type="button"
                onClick={() => setAviso(MENSAGEM_RECUPERACAO)}
                className="cursor-pointer rounded-sm font-body text-body-sm text-volt-lime hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-lime"
              >
                Esqueci minha senha
              </button>
            </div>
            {aviso && (
              <p role="status" className="text-body-sm text-dark-on-surface">
                {aviso}
              </p>
            )}

            <Button type="submit" icon="arrow_forward" iconPosition="end" fullWidth className="mt-gutter-sm">
              Entrar no Painel
            </Button>
          </form>

          <footer className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-dark-outline-variant pt-gutter-lg">
            <Link
              to="/ranking"
              className="inline-flex items-center gap-gutter-xs rounded-sm text-body-sm text-dark-on-surface-variant transition-colors duration-state-change hover:text-dark-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-lime"
            >
              <Icon name="arrow_back" className="size-[15px]" />
              <span>Voltar para o Ranking</span>
            </Link>
            <span className="font-mono text-label-sm text-dark-on-surface-variant">GUAJUGLÓRIA v{version}</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
