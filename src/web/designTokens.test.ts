import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const webDir = join(process.cwd(), "src/web") + "/";
const css = readFileSync(`${webDir}index.css`, "utf8");
const html = readFileSync(`${webDir}index.html`, "utf8");

function blocoTheme(conteudo: string): string {
  const inicio = conteudo.indexOf("@theme");
  if (inicio < 0) return "";
  const abre = conteudo.indexOf("{", inicio);
  let nivel = 0;
  for (let i = abre; i < conteudo.length; i += 1) {
    if (conteudo[i] === "{") nivel += 1;
    if (conteudo[i] === "}") {
      nivel -= 1;
      if (nivel === 0) return conteudo.slice(abre + 1, i);
    }
  }
  return "";
}

const theme = blocoTheme(css).toLowerCase();

function token(nome: string): string | undefined {
  const match = theme.match(new RegExp(`--${nome}\\s*:\\s*([^;]+);`));
  return match?.[1].trim();
}

describe("BDD-01: tokens de cor no Tailwind 4 (CA-01)", () => {
  it("define o @theme com as cores de destaque e dos selos", () => {
    expect(css).toContain('@import "tailwindcss"');
    expect(theme).not.toBe("");
    const cores: Record<string, string> = {
      "color-volt-lime": "#b8f500",
      "color-on-volt-lime": "#111418",
      "color-gold-tier": "#f5c518",
      "color-on-gold-tier": "#111418",
      "color-silver-tier": "#c5c6cc",
      "color-on-silver-tier": "#111418",
      "color-bronze-tier": "#e08a4e",
      "color-on-bronze-tier": "#111418",
      "color-cyan-accent": "#00d8ff",
      "color-on-cyan-accent": "#0b0e12",
      "color-success": "#b8f500",
      "color-on-success": "#111418",
    };
    for (const [nome, valor] of Object.entries(cores)) {
      expect(token(nome), nome).toBe(valor);
    }
  });

  it("define todos os tokens escuros e registra os claros para uso futuro", () => {
    const escuros: Record<string, string> = {
      primary: "#fefff1", "on-primary": "#263500", "primary-container": "#b8f500", "on-primary-container": "#141f00",
      secondary: "#b0d362", "on-secondary": "#263500", "secondary-container": "#526f00", "on-secondary-container": "#cdf17c",
      tertiary: "#fffeff", "on-tertiary": "#063447", "tertiary-container": "#c0e7ff", "on-tertiary-container": "#43687d",
      error: "#ffb4ab", "on-error": "#690005", "error-container": "#93000a", "on-error-container": "#ffdad6",
      background: "#111418", "on-background": "#e1e2e8", surface: "#111418", "surface-dim": "#111418", "surface-bright": "#36393e",
      "surface-container-lowest": "#0b0e12", "surface-container-low": "#191c20", "surface-container": "#1d2024",
      "surface-container-high": "#272a2e", "surface-container-highest": "#323539", "on-surface": "#e1e2e8",
      "surface-variant": "#434933", "on-surface-variant": "#b2b4b8", outline: "#75777c", "outline-variant": "#323539",
    };
    const claros: Record<string, string> = {
      primary: "#4c6700", "on-primary": "#ffffff", "primary-container": "#b8f500", "on-primary-container": "#506d00",
      secondary: "#4c6700", "on-secondary": "#ffffff", "secondary-container": "#c8ed78", "on-secondary-container": "#4f6c00",
      tertiary: "#3d6377", "on-tertiary": "#ffffff", "tertiary-container": "#c0e7ff", "on-tertiary-container": "#43687d",
      error: "#ba1a1a", "on-error": "#ffffff", "error-container": "#ffdad6", "on-error-container": "#93000a",
      background: "#f8f9ff", "on-background": "#191c20", surface: "#f8f9ff", "surface-dim": "#d8dadf", "surface-bright": "#f8f9ff",
      "surface-container-lowest": "#ffffff", "surface-container-low": "#f2f6e0", "surface-container": "#eceef3",
      "surface-container-high": "#e6e8ee", "surface-container-highest": "#e1e5cf", "on-surface": "#191c20",
      "surface-variant": "#dfe6c8", "on-surface-variant": "#434933", outline: "#737a61", "outline-variant": "#c3caad",
    };
    for (const [nome, valor] of Object.entries(escuros)) {
      expect(token(`color-dark-${nome}`), `dark-${nome}`).toBe(valor);
    }
    for (const [nome, valor] of Object.entries(claros)) {
      expect(token(`color-light-${nome}`), `light-${nome}`).toBe(valor);
    }
  });
});

describe("BDD-02: tipografia, espaçamento, raio e movimento (CA-02)", () => {
  it("define as três famílias de fonte do design", () => {
    expect(token("font-display")).toContain("red hat text");
    expect(token("font-headline")).toContain("red hat text");
    expect(token("font-body")).toContain("radio canada big");
    expect(token("font-mono")).toContain("red hat mono");
  });

  it("define os 13 estilos de texto com tamanho, altura de linha, espaçamento e peso", () => {
    const estilos: Record<string, [string, string, string, string]> = {
      "display-lg": ["40px", "44px", "-0.5px", "700"],
      "display-lg-mobile": ["28px", "32px", "-0.25px", "700"],
      "headline-lg": ["28px", "34px", "0px", "700"],
      "headline-md": ["22px", "28px", "0px", "700"],
      "title-lg": ["18px", "24px", "0px", "700"],
      "title-md": ["15px", "20px", "0px", "600"],
      "body-lg": ["16px", "24px", "0px", "400"],
      "body-md": ["14px", "20px", "0px", "400"],
      "body-sm": ["12px", "16px", "0px", "400"],
      "label-lg": ["13px", "18px", "0.4px", "700"],
      "label-md": ["12px", "16px", "0.3px", "600"],
      "label-sm": ["12px", "14px", "0.4px", "600"],
      "mono-md": ["13px", "18px", "0px", "600"],
    };
    expect(Object.keys(estilos)).toHaveLength(13);
    for (const [nome, [tamanho, altura, espacamento, peso]] of Object.entries(estilos)) {
      expect(token(`text-${nome}`), nome).toBe(tamanho);
      expect(token(`text-${nome}--line-height`), `${nome} line-height`).toBe(altura);
      expect(token(`text-${nome}--letter-spacing`), `${nome} letter-spacing`).toBe(espacamento);
      expect(token(`text-${nome}--font-weight`), `${nome} weight`).toBe(peso);
    }
  });

  it("define espaçamentos, raios e durações", () => {
    const espacos: Record<string, string> = {
      "spacing-gutter-xs": "4px", "spacing-gutter-sm": "8px", "spacing-gutter-md": "12px", "spacing-gutter-lg": "16px",
      "spacing-gutter-xl": "24px", "spacing-section": "32px", "spacing-page-margin": "32px",
      "radius-sm": "4px", radius: "6px", "radius-md": "8px", "radius-lg": "12px", "radius-full": "9999px",
    };
    for (const [nome, valor] of Object.entries(espacos)) {
      expect(token(nome), nome).toBe(valor);
    }
    const duracoes = [...theme.matchAll(/--[a-z-]*:\s*(\d+ms)\s*;/g)].map((m) => m[1]);
    expect(duracoes).toContain("120ms");
    expect(duracoes).toContain("220ms");
    expect(theme).toMatch(/--ease-[a-z-]*:\s*ease-out/);
    expect(theme).toMatch(/--ease-[a-z-]*:\s*cubic-bezier\(0\.2,\s*0,\s*0,\s*1\)/);
  });
});

describe("BDD-03: sem recursos externos em tempo de execução (CA-03)", () => {
  it("carrega as fontes de pacotes locais e não referencia CDNs", () => {
    expect(css).toMatch(/@import\s+"@fontsource\/red-hat-text\//);
    expect(css).toMatch(/@import\s+"@fontsource\/radio-canada-big\//);
    expect(css).toMatch(/@import\s+"@fontsource\/red-hat-mono\//);
    for (const conteudo of [css, html]) {
      expect(conteudo).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.tailwindcss\.com/);
    }
  });
});
