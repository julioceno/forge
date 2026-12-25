# Design system — Forge

## Objetivo e fonte
A biblioteca é a base do produto. Antes de montar telas, defina os componentes necessários, seus estados, assets e relações de composição com base na identidade visual aprovada do Forge.

O design do Forge continua próprio: fundo preto fosco #0B0B0B, verde forest aprovado, tipografia e ícones coerentes, layout limpo e hierarquia. Não invente novas cores/valores nem redesenhe a logo sem antes inventariar os tokens e assets existentes. Airbnb é referência de cuidado visual, DoHabit de produto mobile web; Voyager de navegação; Silk de bottom sheet. Não copie marca/identidade de terceiros.

## Processo de criação de componentes
1. Inventariar tokens, fontes, assets, ícones e componentes existentes no projeto. Registrar no catálogo os componentes e seus estados e variações.
2. Identificar sobreposições; unificar onde visual e semântica coincidirem. Separar primitives e componentes compostos compartilhados de itens específicos de domínio. Implementar os reutilizáveis relevantes para as jornadas previstas. Não criar dezenas de variantes não utilizadas.
3. Usar shadcn para gerar boilerplate quando houver equivalente adequado (Button, Input, Dialog, Drawer, etc.). Verificar o que o comando adicionará antes de executar. Instalação de dependências/regravação de arquivos só com aprovação explícita.
4. Adaptar estilos, tokens, API, semântica e comportamento. Shadcn não dita a aparência. Onde não servir, implementar componente Forge pequeno e direto; justificar biblioteca extra antes de instalação.
5. Mostrar estados e interações no catálogo e testá-los. O catálogo deve importar exatamente os mesmos componentes que as telas usarão. Não usar uma versão visual de demonstração e outra de produção.

[Fonte: Shadcn CLI](https://ui.shadcn.com/docs/cli). O CLI copia código e pode adicionar dependências; não confundir com autorização automática.

## Inventário inicial sugerido (a confrontar com o mobile)
| Grupo | Exemplos |
| --- | --- |
| Foundations | Paleta/tokens semânticos, tipografia, escala de espaçamento, raio/borda, sombra/elevation, ícones, motion, foco |
| Ações | Button e variantes realmente usadas, IconButton, controles +/- e Toggle, estados pressed, disabled e loading |
| Campos | Input, NumberInput (carga/reps), Textarea/Search, Label, Select, Checkbox/Switch, validação e mensagens de erro |
| Layout/navegação | AppHeader, back, bottom navigation arredondada, tabs, container, listas/scroll, Separator |
| Superfícies | Card, ListRow, Badge/chip, EmptyState, Skeleton apenas onde fizer sentido |
| Sobreposição | Dialog/AlertDialog, BottomSheet/Drawer, menu/action sheet de app, toast/snackbar; comportamento de por trás/fechamento |
| Treino reutilizável | ExerciseIcon, ExerciseRow, RoutineCard, SetRow, controle de série, cronômetro total, timer de descanso; extrair quando houver uso compartilhado |
| Dados | Progress/indicadores e base de gráficos conforme a necessidade e os padrões aprovados |
É um mapa de descoberta, não autorização para instalar tudo ou criar componentes não usados. O inventário real pode aumentar/reduzir a lista.

## Contrato mobile
- Tap deve ter retorno visual rápido; botões com hit area confortável (~44–48px), sem dependência de hover. Teclado e foco acessíveis; mobile e desktop.
- Limitar seleção e menu de contexto em navegação, ações, imagens e rótulos decorativos (CSS para user-select e -webkit-user-select; aplicar -webkit-touch-callout apenas quando necessário). Preservar seleção/cópia/edição em inputs, conteúdo que o usuário queira copiar e a semântica de controles. Não capturar todos touchmove/contextmenu da página nem bloquear zoom globalmente.
- Shell fixo e rolagem interna, área segura, unidades de viewport dinâmicas com fallback, fundo consistente desde o primeiro paint, evitar salto do teclado, overscroll e reload/pull-to-refresh indevidos. Não prometer esconder UI do sistema operacional. Não forçar fullscreen onde não suportado.
- Nas rotas internas, navegação client-side com estado e scroll preservados. Aba não deve parecer página que recarregou. Push de detalhe e pop de retorno coerentes, top/bottom bar persistentes onde aplicável. Pressionar voltar deve fechar sobreposição ou retornar a tela apropriada; evitar navegações duplicadas. Gesture back só onde não conflita com o SO. Validar real.
- Movimento: push/pop direcional em cerca de 260 ms, abas principais em 230 ms (slide horizontal conforme a ordem da barra), etapas locais entre 150–190 ms, sheets ~280 ms de entrada e ~210 ms de saída, feedback de toque ~110 ms. Aplique os padrões compartilhados em vez de criar uma animação diferente em cada tela. Respeite movimento reduzido (MotionConfig + CSS); foco, inputs, timer e scroll devem continuar funcionais. O arrasto de sheet acompanha o dedo com MotionValue e retorna por mola quando cancelado. O callback que troca de rota só roda após sair o sheet e concluir seu histórico.
- Animações pequenas com transform/opacity; preferir 180–250ms como ponto inicial, não regra cega. Evitar animações de layout pesadas. Respeitar prefers-reduced-motion. Nunca mascarar espera de dados com animação cosmética; investigar remount e carregar dados/chunks locais de forma eficiente.
- Bottom sheet: abrir por baixo, handle, backdrop, fechamento por botão/back e gesto quando adequado. Permitir scroll no conteúdo sem competir com o drag. Foco contido, restauração, labels, ESC e fechamento seguro. Se houver alteração não salva ou ação destrutiva, confirmação. A prop `trigger` de `BottomSheet` recebe um elemento declarativo. Fluxos que coordenam sheets usam a ref explícita (`open` e `finishThen`); o hook da tela orquestra ações assíncronas e a navegação após a conclusão do fechamento.
- Campos numéricos apropriados: peso/reps, vírgula decimal quando pt-BR, foco sem saltos, validação; não apagar valor em edição nem esconder ação sob teclado.
- Não usar foto de pessoa, decoração, avatar de perfil e verde neon fora da identidade aprovada. Estados vazios funcionais e gráficos sem números inventados.

## Catálogo único
Rota de desenvolvimento/teste sugerida: `/design-system` (não incluída na navegação do produto e, preferencialmente, ausente do build público). Deve mostrar tokens, todos os componentes e estados relevantes: normal, pressionado/foco, desabilitado, loading/erro, variações reais, interações de sheet, tabs, navegação de exemplo e controles. Fixtures estáveis e sem dados pessoais. Layout mobile primeiro e desktop responsivo. Não implementar home ou outras telas de negócio para comprovar componentes; use exemplos isolados.

## Validação
Antes da montagem de qualquer tela: inventário completo, componentes reutilizáveis implementados, catálogo navegável, suite Cypress verde, screenshots iniciais para revisão de Júlio e checklist de toque/scroll/teclado/animação nos dispositivos prioritários. Após aprovação das imagens, estabelecer baselines; mudanças visuais futuras detectadas automaticamente. Alterações intencionais precisam de revisão, não silenciosa regravação. Consulte testing.md.

### Boas-vindas
`StepIndicator` indica a etapa atual em segmentos e permite leitura por tecnologias assistivas. `RadioChoice` oferece a variante `card` com ícone, descrição e selo opcional; o seletor mantém comportamento Radix. As prévias e o layout de boas-vindas compõem os controles existentes e não simulam dados reais. A tela possui cabeçalho e rodapé fixos, área de conteúdo rolável e transições direcionais com movimento reduzido respeitado.

### Reordenação e backup
O mesmo componente de lista reordenável é empregado nas fichas e na sessão ativa: arrasto acompanha o toque, desloca vizinhos e encaixa suavemente, com alternativa acessível e movimento reduzido. A jornada de backup compõe os componentes existentes Card, IconTile, ListRow, Button, BottomSheet e FeedbackBanner. A substituição tem confirmação destrutiva separada.
