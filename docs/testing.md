# Testes e regressão — Forge

## Estratégia
Cypress será usado para verificar o comportamento no navegador e, junto de um comparador de imagens aprovado, capturar regressões visuais. O objetivo é delegar validações repetitivas ao agente sem abrir mão de controle do acabamento. Cypress foi escolhido, mas sua instalação, versões, plugins e dependências específicas exigem aprovação prévia de Júlio.

## Testes funcionais
- Começar testando o catálogo real de componentes via Cypress E2E. Exemplos: Button acionado uma vez, estado disabled, Input e NumberInput com edição/validação, modal/sheet abre e fecha por ações e Esc quando aplicável, foco restaura, TabBar preserva seleção, back e scroll. Usar Cypress Component Testing se necessário e compatível (não adicionar configuração duplicada sem motivo).
- Depois, cobrir jornadas: biblioteca → criar ficha → iniciar treino → confirmar série → descanso → retomar → finalizar → histórico. Testar extras/reordenação e independência da ficha, falha de persistência, dupla confirmação e atualização.
- Testes independentes, dados fictícios controlados e setup explícito do estado em cada teste. Usar seletores semânticos (role/label) ou data-cy estáveis, não classes de CSS. Não usar waits arbitrários para esconder instabilidade; esperar condição observável.
- Emular identificação do iOS no teste de rotas para verificar que POP do navegador não inicia snapshot nem fade global, enquanto Voltar do Forge mantém a animação. Testar cancelamento de formulário e ida/volta entre abas. A mudança explícita entre abas usa snapshots direcionais; verifique os nomes reais das animações, a continuidade da busca e trocas rápidas sem remontar o shell. Confirmar o gesto de borda no iPhone instalado, pois Cypress/Chromium não executa a animação nativa do WebKit.
- Roteamento deve provar que documento não é recarregado em navegação interna. Medir posição do scroll, preservar estado/Form e rota de detalhe ao retornar. Testar comportamento mobile em múltiplos viewports; não confundir largura emulada com hardware real.

## Regressão visual
Capturar PNGs da interface em estados previsíveis. O comando `cy.screenshot()` gera a imagem, mas não faz comparação sozinho: selecionar um comparador local de imagens compatível com Cypress, sem SaaS obrigatório, e solicitar aprovação do pacote/versões antes de instalar.

- Criar referências inicialmente somente após revisão visual de Júlio. Nomear de modo estável por componente/estado/viewport (ex.: button-primary-default-mobile, sheet-open-mobile). Versionar baselines aprovadas e manter imagens geradas/diffs como artefatos de execução separados.
- Usar mesma versão de navegador, SO/ambiente, dimensões, device pixel ratio, fontes locais, tema, idioma e dados fixos. Fixar relógio quando houver relógio/timestamp, desabilitar animações apenas durante snapshot e esperar fontes/layout estabilizarem. Testar animação separadamente; o snapshot não mede fluidez.
- Cobrir tamanhos mobile (por exemplo 360×800, 390×844, 430×932) e desktop representativo; ajustar às resoluções aprovadas. Não produzir snapshots redundantes de cada combinação inexistente. Baseline pode variar por plataforma/viewport, não comparar imagens de motores diferentes como se fossem idênticas.
- Falhas devem gerar baseline/actual/diff e apontar o componente/estado. Limite de diferença definido após medir ruído; sem tolerância larga nem mascarar componentes importantes. Mudança acidental: corrigir o código. Intencional: apresentar comparação e solicitar aprovação antes de atualizar a baseline. Não sobrescrever automaticamente com o teste.
- Nenhum dado pessoal, conta externa ou envio automático de screenshots. Preferência por execução e comparação local.

## Gates
**Primeiro catálogo:** validar todos os componentes inventariados importantes e seus estados; executar typecheck/lint/build/testes com scripts reais. Apresentar URL local do catálogo, resultado dos testes e candidatos de screenshots. Júlio aprova visualmente a base antes de montagem das telas.

**Tarefas posteriores:** implementar, rodar testes relevantes durante o desenvolvimento, rodar a suíte de regressão ao concluir e corrigir falhas relacionadas. Se não houver regressão, nenhum gate manual obrigatório a cada ajuste rotineiro; reportar resultado e seguir somente a atividade solicitada. Alterações de produto ou visuais não autorizadas exigem decisão.

**Dispositivos físicos nos marcos:** instalação e execução standalone em iOS/Android, barras e safe areas, teclado, seleção de texto, swipe/back, timers após suspensão, modo avião e reabrir, sem perder séries. Cypress em viewport não substitui iPhone físico; WebKit no Cypress é experimental e não replica todo o ambiente iOS. Usar Chrome/Chromium fixado inicialmente se aprovado e ampliar conforme necessidade e custo.

## Scripts disponíveis

- `yarn lint`, `yarn typecheck` e `yarn build` verificam a estrutura inicial.
- `yarn cypress:open` abre o Cypress local. Os testes e os scripts de comparação visual entram com o catálogo.

Fontes: [Testes visuais Cypress](https://docs.cypress.io/app/tooling/visual-testing), [cy.screenshot](https://docs.cypress.io/api/commands/screenshot), [Navegadores Cypress](https://docs.cypress.io/app/references/launching-browsers).

### Boas-vindas e uso offline
A suíte E2E cobre as três etapas, biblioteca opcional, migração de instalações existentes, recarga, aborto da transação e movimento reduzido. As jornadas anteriores inicializam uma biblioteca vazia pelas próprias boas-vindas, sem modificar suas asserções. Para testar o primeiro acesso offline contra o Service Worker real, execute `yarn build`, sirva o build com `yarn vite preview --host 127.0.0.1 --port 4173` e, em outro terminal, rode:
```sh
CYPRESS_CACHE_FOLDER=.cypress-cache yarn cypress run --browser chrome --spec cypress/production/onboarding.cy.ts --config 'baseUrl=http://127.0.0.1:4173,specPattern=cypress/production/**/*.cy.ts'
```
O teste exige um navegador Chromium. A instalação e a fluidez no iPhone e Android físicos ainda precisam de validação manual.

### Reordenação, edição, treino livre e backup
Testar arraste, cancelamento e persistência da ordem; edição com identidade preservada, conflitos e snapshots independentes; sessão livre com retomada e histórico sem ficha; exportação e leitura de JSON, prévia, cancelamento, arquivo inválido, rollback da transação de restauração e bloqueio durante treino ativo. A folha de compartilhamento/Arquivos e o gesto do iPhone exigem teste em hardware real.

O spec `cypress/production/backup.cy.ts` adicional verifica restauração, recarga e exportação sem rede no build de produção. Use o mesmo comando acima, trocando `--spec` para esse arquivo.
