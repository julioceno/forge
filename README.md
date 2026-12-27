<div align="center">
  <img src="public/icons/forge-192.png" width="88" alt="Ícone do Forge" />
  <h1>Forge</h1>
  <p><strong>Planeje seus treinos, registre cada série e acompanhe sua evolução.</strong></p>
  <p>Aplicativo de musculação instalável, gratuito e sem cadastro. Depois do primeiro acesso online, você pode treinar e consultar seu histórico sem internet.</p>
  <p>
    <a href="https://forge-tan-six.vercel.app/"><img alt="Abrir o Forge" src="https://img.shields.io/badge/Abrir_o_Forge-8DE578?style=for-the-badge&amp;logo=vercel&amp;logoColor=0B0B0B" /></a>
  </p>
  <p>
    <img alt="React" src="https://img.shields.io/badge/React-087EA4?style=for-the-badge&amp;logo=react&amp;logoColor=white" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&amp;logo=typescript&amp;logoColor=white" />
    <img alt="Vite" src="https://img.shields.io/badge/Vite-6439CC?style=for-the-badge&amp;logo=vite&amp;logoColor=white" />
    <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-087A9F?style=for-the-badge&amp;logo=tailwindcss&amp;logoColor=white" />
    <img alt="PWA" src="https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&amp;logo=pwa&amp;logoColor=white" />
    <img alt="Cypress" src="https://img.shields.io/badge/Cypress-16784B?style=for-the-badge&amp;logo=cypress&amp;logoColor=white" />
  </p>
  <img src="src/assets/landing/forge-phones.webp" width="600" alt="Forge em dois celulares, com a tela inicial e o registro de séries durante o treino" />
  <p>
    <a href="#o-que-você-pode-fazer">Funcionalidades</a> ·
    <a href="#instalação">Instalação</a> ·
    <a href="#dados-e-backup">Dados e backup</a> ·
    <a href="#desenvolvimento-local">Desenvolvimento</a>
  </p>
</div>

## O que você pode fazer

**Monte sua ficha.** Comece com uma biblioteca de exercícios pronta ou cadastre os seus. Organize os exercícios por grupo muscular e equipamento, defina séries, repetições e cargas e ajuste a ordem por arraste.

**Registre o treino na academia.** Inicie por uma ficha ou faça um treino livre. Marque as séries conforme avança, ajuste carga e repetições e use o cronômetro de descanso quando precisar. Se interromper o treino, você pode retomar pelas últimas séries salvas. Também é possível registrar um treino manualmente depois.

**Consulte o que você fez e como evoluiu.** Revise sessões anteriores, acompanhe carga, repetições e volume por exercício e confira recordes pessoais. A aba **Evolução** também reúne constância, meta semanal, distribuição de séries por grupo muscular e histórico de peso corporal.

## Instalação

Abra o Forge no navegador e use o guia de instalação da página inicial. [Acessar o Forge](https://forge-tan-six.vercel.app/)

| Plataforma | Como instalar |
| --- | --- |
| iPhone ou iPad | No Safari, toque em **Compartilhar** → **Adicionar à Tela de Início**. Se aparecer, ative **Abrir como App da Web** e confirme. |
| Android | No Chrome, abra o menu **⋮** e escolha **Instalar app** ou **Adicionar à tela inicial**. |
| Computador | No Chrome ou Edge, use a opção de instalação quando ela estiver disponível. |

Abra pelo ícone instalado e mantenha a conexão no primeiro acesso para preparar o uso offline. Nas boas-vindas, você pode importar os exercícios iniciais ou começar com a biblioteca vazia.

## Dados e backup

Exercícios, fichas, séries, histórico e preferências ficam no armazenamento local do navegador ou da instalação. Cada instalação tem seus próprios dados e a transferência entre aparelhos é feita por backup. No iOS, os dados usados no Safari podem ficar separados dos dados do app instalado.

Em **Ajustes → Backup dos dados**, exporte um arquivo JSON para guardar uma cópia dos seus registros. Ao restaurar, o Forge valida o arquivo e mostra uma prévia antes de substituir os dados atuais. Faça uma exportação antes de trocar de aparelho ou limpar os dados do navegador.

## Arquitetura

O Forge é um **PWA local-first** construído com React, TypeScript e Vite. A interface usa Tailwind CSS e componentes do design system do Forge. React Router mantém a navegação interna e o Vite PWA gera o manifesto e o service worker.

```mermaid
flowchart LR
    Landing["/ · Página pública"]
    App["/app · Treino e evolução"] --> Storage["Camada de armazenamento"]
    Storage --> DB[("IndexedDB")]
    Storage --> Backup["Backup JSON"]
    Worker["Service worker"] --> Cache["Cache dos recursos do app"]
    Cache --> Landing
    Cache --> App
```

- **Histórico independente da ficha.** Ao iniciar um treino, o Forge usa uma cópia dos exercícios e das metas planejadas. Alterações feitas na sessão ficam naquela sessão, e revisões futuras da ficha preservam os treinos registrados.
- **Persistência local.** O IndexedDB guarda os dados de treino com migrações versionadas. A restauração do backup acontece em uma única transação.
- **Retomada da sessão.** Os cronômetros usam horários de início e fim para recalcular o tempo ao retomar. Na abertura do PWA instalado em celulares iOS e Android, a splash local com Lottie acompanha a inicialização e a recuperação dos dados.

| Pasta | Conteúdo |
| --- | --- |
| [`src/app/`](src/app/) | Inicialização, rotas, shell e splash |
| [`src/features/`](src/features/) | Exercícios, fichas, treino, evolução, onboarding e landing |
| [`src/storage/`](src/storage/) | IndexedDB, migrações, persistência e backup |
| [`src/components/`](src/components/) e [`src/design-system/`](src/design-system/) | Componentes compartilhados e catálogo |
| [`cypress/`](cypress/) | Testes E2E e cenários offline no build de produção |

## Desenvolvimento local

Use **Node.js 24**, a mesma versão principal da CI, e **Yarn Classic 1.22.22**.

```bash
git clone https://github.com/julioceno/forge.git
cd forge
CYPRESS_CACHE_FOLDER=.cypress-cache yarn install --frozen-lockfile
yarn dev
```

| Rota local | Conteúdo |
| --- | --- |
| [`/`](http://127.0.0.1:5173/) | Página pública e guia de instalação |
| [`/app`](http://127.0.0.1:5173/app) | Aplicativo de treino |
| [`/design-system`](http://127.0.0.1:5173/design-system) | Catálogo de componentes |

### Qualidade e testes

```bash
yarn lint
yarn typecheck
yarn build
```

Com o servidor de desenvolvimento rodando, execute a suíte E2E em outro terminal. Para acompanhar interativamente, use `yarn cypress:open`.

```bash
CYPRESS_CACHE_FOLDER=.cypress-cache yarn cypress run --browser chrome
```

Para verificar o uso offline com o service worker real, sirva o build de produção.

```bash
yarn build
yarn vite preview --host 127.0.0.1 --port 4173
```

Em outro terminal, rode os cenários de boas-vindas, backup e retomada de treino com splash offline.

```bash
CYPRESS_CACHE_FOLDER=.cypress-cache yarn cypress run --browser chrome \
  --config 'baseUrl=http://127.0.0.1:4173,specPattern=cypress/production/**/*.cy.ts'
```

As regras do projeto e as decisões de implementação estão em [AGENTS.md](AGENTS.md), [produto](docs/product.md), [arquitetura](docs/architecture.md), [design system](docs/design-system.md) e [testes](docs/testing.md).
