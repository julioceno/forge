# Forge — instruções para agentes

## 1. Premissa do projeto
Forge é um aplicativo de treino feito com tecnologias web e distribuído como PWA. **Não estamos construindo um site adaptado ao celular; estamos construindo um aplicativo mobile.** Essa diferença deve orientar todas as escolhas técnicas, de design e de interação.

O usuário deve conseguir instalar o Forge, abrir pelo ícone, navegar, registrar treinos e usá-lo offline, com a maior fidelidade possível à experiência de um aplicativo móvel. iOS e Android são prioritários; desktop também deve funcionar. Não prometer capacidades nativas que o navegador não oferece.

## 2. Como trabalhar
- Código simples > código inteligente. Priorize legibilidade, responsabilidades claras, componentes pequenos e pouca abstração.
- Use dois espaços por nível de indentação. Em JSX multilinha, alinhe as propriedades, os filhos e o fechamento da tag de acordo com o nível de aninhamento.
- Extraia a lógica de componentes React para hooks dedicados quando houver estado, efeitos, navegação ou regras de negócio. Deixe no JSX a renderização e a ligação dos eventos aos handlers.
- Mantenha cada componente React em seu próprio arquivo e cada hook em seu próprio arquivo. Não coloque hooks e componentes no mesmo arquivo.
- Organize componentes em pastas por contexto, junto dos hooks usados apenas por eles. Mantenha hooks compartilhados na pasta `hooks` da feature e hooks usados por mais de uma feature em uma pasta comum.
- Centralize a conexão IndexedDB em `ForgeDatabase`. Para alterar o esquema, acrescente uma migração ao final da lista em `src/storage/forge-database.ts` e preserve a ordem e o conteúdo das migrações já publicadas.
- Não implemente funcionalidades fora da tarefa. Inspecione o código antes de alterar; preserve o que já funciona. Não refatore por preferência pessoal.
- Use a documentação como contexto, não como processo burocrático. Leia o documento relevante e altere-o apenas quando uma decisão duradoura realmente mudar.
- Ao terminar uma atividade, rode as verificações pertinentes e a suíte de regressão. Corrija falhas causadas pelas suas mudanças. Informe brevemente o resultado, limitações e próximos passos; não crie um relatório/spec para toda alteração.
- Trabalhe de forma incremental. Depois de aprovarmos as bases visuais e funcionais, tarefas rotineiras podem ser validadas automaticamente sem aguardar aprovação manual a cada mudança. Decisões de produto, mudanças visuais intencionais e novas dependências continuam exigindo aprovação.
- Não publique, faça push ou descarte alterações/dados sem autorização.

## 3. Dependências: regra obrigatória
**Nenhuma biblioteca, pacote, plugin, framework ou ferramenta de desenvolvimento deve ser instalada, adicionada, substituída ou atualizada sem a aprovação explícita prévia de Júlio.** Inclui dependências de produção, desenvolvimento, testes, ferramentas CLI via npx/dlx, pacotes transitivos novos trazidos por comandos, componentes de registries e alterações de lockfile decorrentes de uma instalação.

Shadcn e Cypress foram escolhidos como estratégia, mas isso **não** é autorização irrestrita para instalar seus pacotes, versões ou extensões. Antes de qualquer comando de bootstrap/install/add:
1. Confira o que já existe no projeto e se resolve a necessidade.
2. Apresente em uma lista curta o pacote, versão proposta, finalidade, alternativas, dependências adicionais previstas, licença e impacto.
3. Espere a aprovação de Júlio para executar. Agrupe as dependências necessárias de uma etapa quando possível para economizar interações.
4. Execute apenas o conjunto aprovado. Se descobrir dependências adicionais ou incompatibilidade, pare antes de instalá-las e solicite aprovação complementar.
Não contorne essa regra usando CDN, comandos de geradores, scripts de instalação indiretos ou copiando código de terceiros sem avaliação. Não altere versões aprovadas automaticamente. Pacotes já presentes podem ser usados conforme o escopo.

## 4. Design system antes de telas
- Construa os componentes com React e DOM/CSS usando os tokens e padrões visuais aprovados do Forge.
- Construa e valide a biblioteca compartilhada antes de implementar as telas do produto. Use o catálogo navegável como referência.
- Use shadcn/ui como fonte de boilerplate e base comportamental quando conveniente. O código gerado pertence ao projeto; adapte-o ao Forge, não entregue a aparência padrão do shadcn.
- Reuse o componente existente sempre que a interação, semântica e estilo coincidirem. Não replique botão, campo, card ou sheet em cada feature.
- Novos componentes só quando há necessidade concreta. Não crie variantes arbitrárias, bibliotecas internas gigantes ou abstrações para usos hipotéticos.
- Não substituir logo, cores, ícones, tipografia ou tokens aprovados sem aprovação visual. Consulte design-system.md.

## 5. Experiência mobile inegociável
- App shell estável; navegação client-side; sem reload de documento a cada rota interna, flashes, spinners globais desnecessários ou reset de scroll/estado ao voltar.
- Detalhes entram e saem com transições direcionais coerentes. Abas preservam estado; overlays abrem e fecham naturalmente, respeitando o botão Voltar. Use o gesto de retorno do sistema quando disponível; não crie animação duplicada.
- Interfaces de interação (texto decorativo, menus, botões, cards operáveis e barra inferior) não devem permitir seleção/cópia acidental por toque longo nem exibir menus de contexto de site quando evitáveis. Restrinja as regras ao escopo apropriado. Inputs, textos cujo conteúdo precisa ser copiado, recursos de acessibilidade e teclado continuam funcionais.
- Não desabilite zoom e gestos de sistema globalmente. Controle scroll, áreas seguras, teclado virtual, pull-to-refresh acidental e overflow de conteúdo; trate diferenças reais de iOS/Android sem hacks frágeis.
- Offline-first. Após preparar o PWA, a jornada principal não depende da internet. Não force recarregamento durante treino. Não simule persistência com mocks no caminho real.

## 6. Testes fazem parte da implementação
- Cypress valida comportamento do componente/catálogo e jornadas reais, com testes determinísticos.
- A aparência é protegida por screenshots de referência aprovados e comparação visual automatizada. Nunca regrave baselines para esconder uma regressão.
- Acabamento móvel, teclado, gestos, instalação e funcionamento offline devem ser validados em dispositivos reais nos marcos relevantes. Emulação não equivale ao iPhone físico.
- Confira build, tipagem, lint e testes da tarefa. Consulte testing.md. Não declare testes não executados como aprovados.

## 7. Mapa de contexto
| Arquivo | Quando ler |
| --- | --- |
| docs/constitution.md | Decisões inegociáveis e escopo de mudanças |
| docs/architecture.md | Bootstrap, estrutura técnica, PWA, storage |
| docs/product.md | Regras de negócio e jornadas de treino |
| docs/design-system.md | UI, tokens, componentes, catálogo, experiência mobile |
| docs/testing.md | Implementação e verificação de testes |
O AGENTS.md é o ponto de entrada. Não leia toda a documentação repetidamente se o contexto da tarefa exigir apenas partes específicas. O código e os testes são fontes verificáveis do comportamento atual; se houver conflito com uma decisão aprovada, informe e alinhe antes de alterar a regra.

Este projeto usa documentação viva, não SDD completo. Não invente novos documentos ou registros para cada tarefa.
