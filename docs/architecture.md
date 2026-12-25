# Arquitetura do Forge PWA

## Base técnica
A base aprovada usa React, TypeScript, Vite e Tailwind, com Yarn Classic 1.22.22. As versões diretas ficam no `package.json` e a resolução do Yarn fica no `yarn.lock`. O shadcn e o Cypress estão configurados para a próxima etapa.

Use as seguintes bibliotecas quando a funcionalidade correspondente entrar no escopo:

| Biblioteca | Uso no Forge |
| --- | --- |
| Zustand (`zustand`) | Estado compartilhado entre telas. Estado local fica no componente e dados duráveis passam pela camada de armazenamento. |
| React Router (`react-router`) | Rotas da SPA, links internos e histórico de navegação. |
| Motion (`motion`) | Transições móveis de tela e sobreposições, com suporte à preferência por movimento reduzido. |
| Vite PWA (`vite-plugin-pwa`) | Geração do manifesto e do service worker no build. A configuração seguirá as regras de instalação, funcionamento offline e atualização durante o treino. |

## Organização sugerida
```
forge/
├── AGENTS.md
├── constitution.md
├── architecture.md
├── product.md
├── design-system.md
├── testing.md
├── src/
│   ├── app/                  # bootstrap, shell, rotas, providers essenciais
│   ├── components/
│   │   ├── ui/               # primitives próprias, incluindo shadcn adaptado
│   │   └── common/           # composições realmente reutilizadas
│   ├── design-system/        # tokens, assets e catálogo de desenvolvimento
│   ├── features/             # exercícios, fichas, treino, histórico, evolução
│   ├── storage/              # persistência/migrations/backup
│   ├── pwa/                  # instalação e atualização
│   └── styles/               # estilos base/tokens importados
├── public/                   # assets locais, icons, manifest conforme build
└── cypress/                  # testes, fixtures, visual baselines
```

Estrutura é uma direção, não obrigação de criar pastas vazias. Comece por app, components, design-system, styles e Cypress. Features e storage entram nas tarefas que os necessitarem. Sem monorepo, microsserviços, Redux ou camadas cerimoniais por padrão. Não concentre a aplicação em um único arquivo.

## UI e fluxo
Shell do app persiste entre navegações. As páginas são compostas por componentes da biblioteca; regras de negócio residem nas features e funções simples, não no botão ou layout. Estado de interação local fica no componente; contexto global é reservado a informações compartilhadas. O modelo durável deve ter uma fonte de verdade. Dados persistidos e estado de UI efêmero são coisas distintas.

Definir navegação interna de forma a preservar histórico, posição do scroll, campos e sessão ativa. Usar componentes web e assets locais autorizados.

As rotas internas usam o mecanismo de View Transitions do React Router quando disponível: o navegador anima os snapshots, mantendo a árvore de rotas e o shell montados. As abas principais usam snapshots laterais de 230 ms na ordem Início, Exercícios, Fichas, Evolução, Ajustes: para a direita na barra, a nova tela entra pela direita; no retorno, pela esquerda. Cabeçalho e navegação ficam fixos. Navegadores sem suporte mantêm um fade curto, sem transformar ancestrais de elementos fixos. Alterações somente de query/hash não disparam transição de tela. O botão Voltar e os bloqueios de formulário continuam a cargo do router. No iOS/iPadOS, retornos pelo histórico do sistema não iniciam snapshots ou fade de rota do Forge e aplicam a tela de destino imediatamente; o botão interno mantém sua animação. O adaptador isolado de transições do React Router 8 deve ser revalidado ao atualizar o router. Motion é usado nos indicadores, arrasto e microinterações; não deve atrasar operações de negócio.

O WorkoutProvider mantém uma única biblioteca viva de exercícios e fichas durante a sessão da SPA. As leituras e gravações da biblioteca passam por uma fila para impedir snapshots antigos de sobrepor uma gravação recente. As telas revalidam em segundo plano sem retornar ao estado de carregamento após uma leitura bem-sucedida. IndexedDB continua sendo a fonte persistente e nenhuma migração é necessária.

## Local-first e PWA
- IndexedDB é o candidato para dados estruturados; começar com adapter pequeno (API direta ou wrapper aprovado). Cache Storage e service worker são para assets do aplicativo, não o banco de treinos.
- Landing pública em `/`, superfície instalada em `/app`. A landing vive em `src/features/landing`, reutiliza o design system e usa fixtures locais exclusivamente demonstrativas; não monta o WorkoutProvider nem grava treinos. Manifest estável, scope/start_url coerentes, display standalone, ícones Forge, theme/background escuros, HTTPS em produção. Rotas internas e refresh de deep link devem resolver o shell corretamente.
- Instalação guiada por dispositivo, com fallback manual quando navegador não fornecer o evento beforeinstallprompt. O botão só solicita o prompt se o navegador o disponibilizar; iOS e Android têm instruções ilustradas. O manifesto mantém start_url e id em /app. Não fingir poder instalar automaticamente.
- Offline depois da preparação inicial; fontes/assets essenciais locais. Preparar todos os recursos usados pela jornada. Informar quando a gravação falhar, nunca fingir que salvou. No iOS, dados de Safari e PWA instalado podem estar isolados; orientar instalação antes de registrar treinos reais.
- Atualizações não podem carregar nova versão no meio do treino. Migrações versionadas e preservação do banco; backup/export/import em momento adequado.
- Timers baseados em timestamps, não em contagem de intervalos. Ao voltar de suspensão, recompute o tempo. Não prometer alarmes/som no instante exato com app fechado.
- Sem sincronização entre dispositivos no MVP; não presumir persistência ilimitada, oferecer backup antes de uso amplo.

## Decisões técnicas registradas
| Data | Decisão | Estado |
| --- | --- | --- |
| 22/12/2026 | PWA independente | Aprovado |
| 22/12/2026 | Primeiro design system; shadcn como base de geração, não tema pronto | Aprovado |
| 22/12/2026 | Cypress e comparação de screenshots | Aprovado como estratégia |
| 22/12/2026 | Bootstrap com Yarn Classic, dependências fixadas, Cypress local e comparação com ImageMagick existente | Aprovado para o catálogo |
| — | Roteamento, estado compartilhado, animações e PWA com as bibliotecas listadas acima | Estratégia aprovada |
| — | Configuração das rotas, PWA e armazenamento | A definir na implementação |
Use `yarn dev` e abra `http://127.0.0.1:5173/` para conferir a landing; abra `/app` para conferir a aplicação.

Atualize esta tabela quando decisões concretas forem aprovadas. Nenhuma dependência deve ser instalada apenas por estar listada como candidata.

Referências: [shadcn CLI](https://ui.shadcn.com/docs/cli), [MDN standalone](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Create_a_standalone_app), [WebKit storage separado](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/).

### Entrada do aplicativo
`AppEntry` protege as rotas de `/app` sem alterar a landing pública nem o catálogo. A migração 5 acrescenta a store IndexedDB `preferences`; o registro `onboarding` mantém etapa, opção da biblioteca ou conclusão. A gravação dos exercícios iniciais e da conclusão ocorre em uma única transação, respeitando o índice de identidade existente. O provider de treinos é montado após a conclusão, lendo os dados atualizados.

### Backup local
O formato `forge-backup` versão 1 é validado com os schemas existentes e contém IDs e snapshots, sem depender de rede. Uma transação consistente lê os dados; a restauração usa uma única transação readwrite para substituir registros e gravar a meta semanal/onboarding, após verificar ausência de sessão ativa diretamente no banco. A preferência de meta semanal passa a usar `preferences`, com leitura de compatibilidade do antigo valor em localStorage quando a chave ainda não existe. A restauração atualiza o provider sem recarregar a página.
