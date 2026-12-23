# Arquitetura do Forge PWA

## Repositórios e configuração da referência
**Ajuste o caminho antes do primeiro prompt.** Os diretórios são independentes, irmãos apenas como convenção:

```
projetos/
├── forge/           # NOVO projeto PWA; diretório de trabalho
└── forge-mobile/    # Projeto React Native/Expo antigo; SOMENTE LEITURA
```

**FORGE_MOBILE_REFERENCE: `../mobile`**

O valor acima é uma referência inicial, relativa à raiz do novo Forge. Se o diretório tiver outro nome ou estiver em outro lugar, altere somente esta linha para o caminho correto. Caminhos com espaços devem ser tratados corretamente. Não presumir que a referência estará disponível em CI ou em outros computadores. Ela serve para consultar e portar o código, não como dependência de runtime, submódulo ou import. Não alterar, mover, renomear ou apagar nada da referência.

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

Definir navegação interna de forma a preservar histórico, posição do scroll, campos e sessão ativa. Evitar imports de componentes RN/Expo no novo código, portar lógica TypeScript pura e assets autorizados.

## Local-first e PWA
- IndexedDB é o candidato para dados estruturados; começar com adapter pequeno (API direta ou wrapper aprovado). Cache Storage e service worker são para assets do aplicativo, não o banco de treinos.
- Landing pública em /, superfície instalada em /app/ como direção proposta. Manifest estável, scope/start_url coerentes, display standalone, ícones Forge, theme/background escuros, HTTPS em produção. Rotas internas e refresh de deep link devem resolver o shell corretamente.
- Instalação guiada por dispositivo, com fallback manual quando navegador não fornecer prompt. Não fingir poder instalar automaticamente.
- Offline depois da preparação inicial; fontes/assets essenciais locais. Preparar todos os recursos usados pela jornada. Informar quando a gravação falhar, nunca fingir que salvou. No iOS, dados de Safari e PWA instalado podem estar isolados; orientar instalação antes de registrar treinos reais.
- Atualizações não podem carregar nova versão no meio do treino. Migrações versionadas e preservação do banco; backup/export/import em momento adequado.
- Timers baseados em timestamps, não em contagem de intervalos. Ao voltar de suspensão, recompute o tempo. Não prometer alarmes/som no instante exato com app fechado.
- Sem sincronização entre dispositivos no MVP; não presumir persistência ilimitada, oferecer backup antes de uso amplo.

## Decisões técnicas registradas
| Data | Decisão | Estado |
| --- | --- | --- |
| 22/12/2026 | PWA novo; projeto Expo preservado como referência | Aprovado |
| 22/12/2026 | Primeiro design system; shadcn como base de geração, não tema pronto | Aprovado |
| 22/12/2026 | Cypress e comparação de screenshots | Aprovado como estratégia |
| 22/12/2026 | Bootstrap com Yarn Classic, dependências fixadas, Cypress local e comparação com ImageMagick existente | Aprovado para o catálogo |
| — | Roteamento, estado compartilhado, animações e PWA com as bibliotecas listadas acima | Estratégia aprovada |
| — | Configuração das rotas, PWA e armazenamento | A definir na implementação |
Use `yarn dev` e abra `http://127.0.0.1:5173/` para conferir a estrutura inicial.

Atualize esta tabela quando decisões concretas forem aprovadas. Nenhuma dependência deve ser instalada apenas por estar listada como candidata.

Referências: [shadcn CLI](https://ui.shadcn.com/docs/cli), [MDN standalone](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Create_a_standalone_app), [WebKit storage separado](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/).
