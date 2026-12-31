---
name: "Poker GuajuGlória — Design System"
description: "Sistema visual escuro de alto contraste inspirado em dashboards competitivos de esports e esportes, com acento verde-volt e ouro para o ranking de torneios e gestão da equipe Poker GuajuGlória."
---

## Overview

O sistema visual da **Poker GuajuGlória** adota uma estética competitiva, escura e de alto contraste, inspirada em plataformas modernas de esports e ligas esportivas. A interface prioriza leitura imediata de pontuação da temporada, etapas disputadas, taxa de ITM/vitórias e gestão ágil pelos organizadores, equilibrando superfícies em grafite profundo com acentos precisos em verde-volt (`volt-lime`) e selos de categoria em ouro (`gold-tier`).

O modo escuro (**dark mode**) é a polaridade padrão do produto em todas as telas, incluindo o painel de ranking da temporada e o portal de acesso dos organizadores.

## Colors

A paleta combina neutros frios em grafite escuro (`#111418` a `#323539`) com o verde-volt elétrico (`#B8F500`) para destacar liderança, barras de progresso de temporada, ações principais e indicadores ativos. Selos de categoria (`gold-tier`, `silver-tier`, `bronze-tier`) diferenciam divisões e pódio, enquanto `cyan-accent` sinaliza ações administrativas de destaque.

```yaml
colors:
  volt-lime: "#B8F500"
  on-volt-lime: "#111418"
  gold-tier: "#F5C518"
  on-gold-tier: "#111418"
  silver-tier: "#C5C6CC"
  on-silver-tier: "#111418"
  bronze-tier: "#E08A4E"
  on-bronze-tier: "#111418"
  cyan-accent: "#00D8FF"
  on-cyan-accent: "#0B0E12"
  success: "#B8F500"
  on-success: "#111418"
  light:
    primary: "#4C6700"
    on-primary: "#FFFFFF"
    primary-container: "#B8F500"
    on-primary-container: "#506D00"
    secondary: "#4C6700"
    on-secondary: "#FFFFFF"
    secondary-container: "#C8ED78"
    on-secondary-container: "#4F6C00"
    tertiary: "#3D6377"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#C0E7FF"
    on-tertiary-container: "#43687D"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8F9FF"
    on-background: "#191C20"
    surface: "#F8F9FF"
    surface-dim: "#D8DADF"
    surface-bright: "#F8F9FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F6E0"
    surface-container: "#ECEEF3"
    surface-container-high: "#E6E8EE"
    surface-container-highest: "#E1E5CF"
    on-surface: "#191C20"
    surface-variant: "#DFE6C8"
    on-surface-variant: "#434933"
    outline: "#737A61"
    outline-variant: "#C3CAAD"
  dark:
    primary: "#FEFFF1"
    on-primary: "#263500"
    primary-container: "#B8F500"
    on-primary-container: "#141F00"
    secondary: "#B0D362"
    on-secondary: "#263500"
    secondary-container: "#526F00"
    on-secondary-container: "#CDF17C"
    tertiary: "#FFFEFF"
    on-tertiary: "#063447"
    tertiary-container: "#C0E7FF"
    on-tertiary-container: "#43687D"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111418"
    on-background: "#E1E2E8"
    surface: "#111418"
    surface-dim: "#111418"
    surface-bright: "#36393E"
    surface-container-lowest: "#0B0E12"
    surface-container-low: "#191C20"
    surface-container: "#1D2024"
    surface-container-high: "#272A2E"
    surface-container-highest: "#323539"
    on-surface: "#E1E2E8"
    surface-variant: "#434933"
    on-surface-variant: "#B2B4B8"
    outline: "#75777C"
    outline-variant: "#323539"
```

## Typography

A hierarquia tipográfica combina **Red Hat Text** em peso elevado para títulos, nomes de jogadores e métricas em caixa alta; **Radio Canada Big** para leitura fluida em rótulos, formulários e tabelas; e **Red Hat Mono** para códigos de etapa, IDs e valores numéricos tabulares.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Red Hat Text"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Radio Canada Big"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Red Hat Text"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.4px
  label-md:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  label-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

A grade segue um sistema fluido de 12 colunas para desktop com largura máxima de `1280px` e ritmo estrito de `4px` / `8px`. Blocos de cabeçalho, resumo de temporada e linhas do ranking usam espaçamento generoso entre seções (`24px`–`32px`) e preenchimento interno compacto (`12px`–`20px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 32px
```

## Elevation & Depth

A hierarquia visual usa **camadas tonais** (`surface-container-lowest` para o fundo da barra superior, `surface` para o canvas principal, `surface-container-low` e `surface-container` para cartões e linhas do ranking) combinadas com **bordas sutis de 1px** (`outline-variant`). Não utiliza sombras difusas pesadas nem efeitos de vidro (`backdrop-blur`).

## Shapes

Cantos técnicos e levemente angulados reforçam a personalidade esportiva e de precisão, evitando arredondamentos excessivos em cartões e linhas de tabela, enquanto pílulas (`full`) são reservadas para botões de ação de destaque e avatares.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Transições são rápidas e secas, acompanhando o ritmo de painéis competitivos. Apenas `transform`, `opacity` e `background-color` / `border-color` animam.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Idioma e Tom:** Português do Brasil, direto, esportivo e objetivo. Sem jargões vazios.
- **Capitalização:** Nomes de equipe, títulos de seção de painel e selos de categoria podem usar caixa alta em `Red Hat Text`; botões de ação e rótulos de formulário usam sentence case ou verbos claros ("Lançar Resultado", "Entrar no Painel").
- **Números:** Pontuações, etapas, percentuais de ITM e posições usam `tabular-nums` para alinhamento perfeito em colunas.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
