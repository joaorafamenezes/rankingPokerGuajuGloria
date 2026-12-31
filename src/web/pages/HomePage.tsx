import { HealthStatusCard } from "../components/HealthStatusCard";

export function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12 text-center">
      <div>
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-400">Guaju Glória</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Ranking Poker Guaju Glória</h1>
        <p className="mt-4 max-w-xl text-slate-400">
          Estrutura base do projeto. As funcionalidades do ranking serão definidas nas próximas demandas.
        </p>
      </div>
      <HealthStatusCard />
    </main>
  );
}
