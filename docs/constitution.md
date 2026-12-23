# Constituição — decisões fixas do Forge

Este documento contém princípios que não devem ser alterados unilateralmente. Uma mudança precisa ser discutida e aprovada pelo responsável pelo produto. Depois da aprovação, atualize a decisão aqui.

| Princípio | Regra |
| --- | --- |
| Aplicativo, não site | Experiência mobile é requisito central. PWA instalado deve parecer um produto móvel pensado de ponta a ponta. |
| Design system primeiro | Portar e aprovar os componentes reutilizáveis antes de montar as telas do Forge. |
| Identidade própria | Manter logo, fundo preto fosco, verde forest e linguagem visual do Forge Mobile. Refinar sem descaracterizar. |
| Simplicidade | Preferir componentes e funções diretas a abstrações, frameworks ou arquitetura desnecessária. |
| Dependências controladas | Toda instalação ou atualização, inclusive ferramentas e pacotes gerados pelo shadcn, exige aprovação explícita prévia de Júlio. |
| Local-first | Não exigir backend, conta, rede, analytics ou serviços externos para a jornada principal de treino. |
| Dados confiáveis | Preservar dados após fechar o app, versionar migrações e manter histórico independente de fichas editáveis. Não apagar dados para corrigir bugs. |
| Testes executáveis | Comportamentos e regressões visuais automatizados. Alterações de UI esperadas precisam de aprovação antes de atualizar referência. |
| Acessibilidade | O acabamento móvel não pode quebrar teclado, campos editáveis, leitor de tela, redução de movimento e gestos de sistema. |
| Documentação viva | Poucos arquivos com decisões relevantes. Atualizar a fonte correta quando mudar a regra, sem repetir contexto em specs individuais extensas. |
| Referência preservada | Forge Mobile é o projeto anterior, somente leitura; Forge PWA é um projeto novo e independente. |

## Decisões atuais
- Alvo: PWA com experiência instalada em iOS e Android e compatibilidade desktop.
- Projeto web separado em diretório inicialmente vazio.
- Componentes: referência do Forge Mobile e boilerplate do shadcn, adaptados à identidade Forge.
- Verificação: Cypress local e regressão visual por imagem; escolha do comparador após avaliação e aprovação.
- Estratégia: primeiro bootstrap e catálogo navegável de componentes, depois telas.
- Escopo inicial: treino pessoal, sem login, sem backend/sincronização obrigatórios. Notificações nativas, Dynamic Island e lojas não são requisitos iniciais.

## Como evoluir
As decisões duradouras pertencem ao arquivo correspondente. Arquitetura e versões aprovadas ficam em architecture.md; regras do treino em product.md; design em design-system.md; política de testes em testing.md. Atualize somente o necessário, registre alteração relevante com data e motivo em uma linha quando útil. Não gere ADR separado para todo detalhe.
