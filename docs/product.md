# Forge — produto e regras de negócio

## Visão
O Forge deve permitir construir fichas de musculação, executar os treinos diariamente, registrar séries e acompanhar evolução, com interface limpa, rápida e offline. Uso pessoal sem conta no MVP. O produto deve parecer um aplicativo instalado, não um site de formulários.

## Jornadas previstas
### 1. Biblioteca de exercícios
Cadastrar, editar, consultar e pesquisar exercícios. Campos incluem nome, grupo muscular e equipamento quando aplicável. Ícones genéricos reutilizáveis: equipamento define a opção padrão, é possível sobrescrever e voltar ao padrão; escolha manual não obrigatória. Preservar biblioteca e identidade visual existentes quando portá-las. Tratar equipamento ausente e ícone inválido com fallback. As ações de edição e exclusão ficam no menu do detalhe do exercício; excluir exige confirmação separada, é bloqueado enquanto o exercício estiver vinculado a uma ficha e não destrói registros históricos.

### 2. Fichas de treino
Criar fichas utilizando exercícios cadastrados, organizar sua ordem e configurar séries, carga ou repetições planejadas conforme aplicável. Editar ficha sem alterar treinos anteriores. Não incluir duplicar, arquivadas ou tempo estimado no layout inicial, conforme decisão visual anterior. A seleção da ficha é feita a cada início de treino, sem agenda nem seleção persistida. Na configuração e edição, os exercícios aparecem em cards compactos e reordenáveis. Cada exercício é ajustado em um bottom sheet com rascunho local: aplicar atualiza a ficha em edição, fechar descarta apenas esse ajuste e salvar persiste a ficha. Remover um exercício da ficha exige confirmação e preserva a biblioteca, sessões iniciadas e histórico.

### 3. Home
Card de treino de hoje com ação Treinar agora que abre a seleção rolável de fichas reais; tocar uma ficha fecha a seleção e inicia a sessão correspondente. Não há ficha escolhida previamente. Se não houver fichas, a seleção oferece a criação de uma. Sessão ativa tem prioridade e exibe Continuar ou Retomar treino. A ação secundária registra treino manualmente. O atalho Treino livre fica no cabeçalho da seção Treinos e é ocultado enquanto existe uma sessão ativa. Meus treinos abre a aba Exercícios; Evolução abre a aba Evolução. Ajustes é acessado pela barra inferior, sem engrenagem redundante no cabeçalho. Usar layout e componentes aprovados (sem avatar decorativo ou usuário falso). Não criar detalhes comerciais desnecessários.

### 4. Execução
- Iniciar treino a partir de uma ficha cria uma sessão com snapshot dos exercícios, nomes, ordem e alvos originais.
- O relógio total inicia com a sessão e permanece em posição consistente ao navegar por exercícios. Timer de descanso é opcional; pode ser aberto, minimizado ou encerrado sem interromper o treino.
- Registrar carga e repetições por série, permitir correções, ajustar número de séries, pular exercícios e ir livremente a outro.
- Reordenar exercícios e incluir exercícios extras dentro da sessão atual, sem alterar a ficha de origem.
- Sair para outra aba e retomar. Fechar/reabrir offline recupera sessão e últimas séries confirmadas.
- Finalizar pela ação visível durante a sessão. Quando houver séries pendentes, pedir confirmação e encerrar salvando as séries concluídas. Com todas as séries concluídas, apresentar o resumo para revisão e ajuste. A revisão congela o cronômetro. Encerrar uma sessão vazia requer confirmação e não cria registro no histórico.

### 5. Histórico e evolução
A aba Evolução reúne as métricas, os treinos recentes e o acesso ao histórico completo.

O histórico aceita treinos lançados manualmente, com ficha opcional e duração desconhecida, e permite corrigir o registro salvo mantendo o mesmo identificador. Sessões finalizadas guardam snapshot independente. Alterar/excluir ficha ou exercício depois não muda o que foi feito. Mostrar lista, detalhes, evolução de cargas/repetições, volume e constância. Derivar métricas de registros reais, com unidade consistente; volume é soma da carga × repetições para séries compatíveis confirmadas. Registro de peso corporal sob demanda, sem check-in obrigatório.

### 6. Offline e continuidade
Treinar sem rede após primeira preparação. Gravação durável de cada ação confirmada. Evitar sessão duplicada e informar erro de gravação. Backup/exportação e importação validada com controle de conflitos antes de ampliar uso. PC e celular têm dados independentes sem sync.

## Regras centrais
- Uma sessão ativa por vez no MVP. Para iniciar outra, oferecer retomada, finalização ou descarte com confirmação.
- Snapshot e ficha são independentes. Mudanças dentro do treino nunca alteram automaticamente a ficha.
- Carga/repetições validadas sem confundir campo vazio com zero ou série ainda não realizada. Escolher unidades e arredondamento com responsável quando necessário.
- Tempo total e descanso derivam de início/fim, com recuperação correta após background. Não depender de timer JS executando com app fechado.
- Não criar dados reais fictícios; exemplos são isolados no catálogo/testes.
- Sem conta, pagamento, rede social, analytics, integração externa, notificações remotas ou Dynamic Island no MVP.

## Evolução da documentação
Este documento é a referência de negócio, não uma lista de telas para implementar no primeiro prompt. Só altere regras quando houver decisão. A primeira entrega é a biblioteca de componentes; telas e funcionalidades vêm após aprovação do catálogo.

### Primeiro acesso
As boas-vindas aparecem somente enquanto a instalação local não está concluída. O usuário escolhe uma biblioteca inicial opcional de exercícios comuns ou começa do zero, e pode criar a primeira ficha ou explorar o aplicativo. A prévia da ficha é ilustrativa e nunca gera histórico ou fichas reais. Instalações com dados existentes continuam diretamente no app. A conclusão e a eventual importação da biblioteca são atômicas; a etapa anterior é preservada em caso de interrupção.

### Ajustes e backup
A página de ajustes permite exportar um arquivo JSON versionado com exercícios, fichas, snapshots históricos, peso corporal e meta semanal. A importação verifica formato, unicidade e referências das fichas antes de apresentar a prévia; a substituição é explícita e oferece uma cópia prévia dos dados atuais. Nenhum dado muda ao cancelar ou diante de um arquivo inválido. Exportação e restauração ficam indisponíveis durante sessão ativa para evitar um snapshot incompleto. Não há sincronização nem armazenamento remoto automático.

### Edição de exercícios e treino livre
Editar exercício mantém o ID e a criação originais; futuras fichas/sessões usam os dados atuais da biblioteca, enquanto snapshots de sessões iniciadas ou concluídas permanecem intactos. Treino livre permite iniciar uma sessão sem ficha, adicionar exercícios e concluir séries seguindo a mesma jornada de registro. Finalizá-lo não cria nem altera fichas.
