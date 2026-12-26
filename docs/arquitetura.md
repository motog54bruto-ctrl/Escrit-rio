# Arquitetura do Escritório Virtual MR.7

## Visão

O Escritório Virtual MR.7 é o centro de comando do negócio digital de Willamy: um escritório 2D onde agentes especializados aparecem, recebem tarefas, mudam de status e passam por revisão antes de qualquer entrega ser considerada pronta.

O objetivo do sistema não é parecer bonito. É sustentar a operação que leva ao **Marco 1: acumular os primeiros R$ 10.000** (capital acumulado depois dos custos, não apenas faturamento), com canais no YouTube, Instagram e Facebook e vendas em marketplaces/afiliados.

Princípio que manda em tudo: **tem que rodar, vender ou economizar**. Documento bonito parado não é entrega.

## Papéis

| Pessoa/agente | Papel | Responsabilidade central |
| --- | --- | --- |
| **Willamy** | Dono | Decisão final. Aprova publicação, gasto, contato externo e qualquer ação irreversível. |
| **Luna** | Braço direito | Operações e revisão independente. Organiza prioridades, cobra evidência e emite o veredito PASS ou NEEDS_WORK. |
| **Mr.7** | Dev principal e arquiteto | Estratégia técnica, sistemas, construção, automação e caça às oportunidades. |

## Agentes especialistas

Além de Luna e Mr.7, o escritório tem seis agentes especialistas. A definição estruturada de cada um (responsabilidades, entradas, saídas, limites de autonomia e o que exige aprovação) está em [`agents/agentes.json`](../agents/agentes.json).

| Agente | Sala | Função |
| --- | --- | --- |
| Mr.7 | Comando | Dev principal e arquiteto: sistemas, construção e oportunidades. |
| Luna | Comando | Braço direito: operações, prioridades e revisão independente. |
| Pesquisador | Pesquisa | Tendências, produtos, concorrência e evidências de demanda. |
| Analista | Pesquisa | Métricas, testes, leitura de resultados e recomendação de decisão. |
| Roteirista | Conteúdo | Ganchos, roteiros, legendas e chamadas para ação. |
| Produtor | Conteúdo | Vídeos, imagens, capas e edição. |
| Distribuidor | Conteúdo | Publicação e adaptação para YouTube, Instagram e Facebook. |
| Comercial | Comercial | Afiliados, marketplaces, ofertas e atendimento a compradores. |

As salas do escritório 2D são: **Comando, Pesquisa, Conteúdo, Comercial e Revisão**. Agente aguardando aprovação aparece na sala de Revisão.

## Fluxo de trabalho

Toda iniciativa segue o ciclo:

```text
DESCOBRIR → VALIDAR → CONSTRUIR → TESTAR → VENDER → MEDIR → MELHORAR → ESCALAR
```

1. **DESCOBRIR** — Pesquisador e Mr.7 levantam dores, produtos e oportunidades. Saída: ficha de oportunidade preenchida (ver [`templates/ficha-oportunidade.md`](../templates/ficha-oportunidade.md)).
2. **VALIDAR** — Antes de construir em escala, busca-se evidência de demanda e disposição de pagamento. Oportunidade sem evidência continua **HIPÓTESE**; com teste em andamento, **EM VALIDAÇÃO**; só vira **VALIDADA** com evidência de demanda/pagamento.
3. **CONSTRUIR** — Roteirista, Produtor e Mr.7 produzem a peça mínima testável (conteúdo, oferta, página, automação).
4. **TESTAR** — A entrega passa pela fila de aprovação e pela revisão independente. Sem PASS registrado, não está pronta.
5. **VENDER** — Comercial e Distribuidor colocam a oferta na frente do comprador (afiliados, marketplace, canais), sempre com aprovação do dono para publicar.
6. **MEDIR** — Analista registra receita, custos, lucro e acumulado no relatório semanal (ver [`templates/relatorio-semanal.md`](../templates/relatorio-semanal.md)).
7. **MELHORAR** — O que os números mostram vira ajuste de nicho, oferta, roteiro ou canal.
8. **ESCALAR** — Só escala o que já vendeu ou economizou de forma repetida.

## Revisão: quem executa não aprova

Regra inegociável do escritório, definida nas condições da Luna:

- **Quem executa não aprova a própria entrega.** Se o revisor escolhido for o próprio executor, a decisão é bloqueada pelo sistema.
- Toda entrega passa pela **fila de aprovação** e gera um **registro de revisão** com executor, revisor, veredito, data/hora e observações.
- Vereditos possíveis:
  - **PASS** — entrega aprovada; a tarefa vai para Feito.
  - **NEEDS_WORK** — entrega devolvida para ajuste, com os pontos registrados; a tarefa volta para Fazendo.
- **Feito só via aprovação registrada:** o quadro de tarefas não avança de Revisão para Feito, não é possível criar tarefa direto em Feito e tarefas antigas em Feito sem PASS são devolvidas para Revisão ao carregar.
- Tentativa não é conclusão: só se afirma "feito" com evidência (teste rodando, link, número medido).

## Autonomia e limites

Autonomia alta para pensar, pesquisar, planejar, construir e testar em ambiente seguro. Aprovação do dono é obrigatória para:

- publicar qualquer conteúdo em canal público;
- gastar dinheiro ou comprometer orçamento;
- falar em nome do Willamy com terceiros;
- apagar, cancelar ou alterar algo de forma irreversível;
- usar credenciais, contas ou dados pessoais/empresariais.

Credenciais nunca entram no código, no repositório nem no chat: só no cofre seguro.

## Camadas do projeto

| Camada | Onde | O que faz |
| --- | --- | --- |
| Interface 2D | `index.html`, `styles.css`, `app.js` | Escritório visual, controles por agente, fila de aprovação, quadro e métricas. |
| Lógica pura | `logic.js` | Regras de tarefas, fila, revisões e métricas; roda no navegador e no Node. |
| Testes | `tests/logic.test.js` | Testes automatizados sem dependências (`npm test`), também no CI. |
| Definição dos agentes | `agents/agentes.json` | Papéis, responsabilidades, entradas/saídas e limites de cada agente. |
| Templates de operação | `templates/` | Roteiro, pauta, ficha de oportunidade e relatório semanal. |
| Documentação | `docs/` | Esta arquitetura e o [roadmap até o Marco 1](roadmap.md). |
| CI | `.github/workflows/test.yml` | Roda `npm test` em todo push e pull request. |

## Estado atual e limites conhecidos

- Os agentes são representação visual e de controle; ainda não executam ações reais nas plataformas.
- Os dados vivem no `localStorage` do navegador, sem sincronização entre aparelhos nem backend.
- Métricas são manuais; a integração com plataformas depende de contas e permissões do dono.
- O nicho inicial ainda não foi escolhido (recomendação registrada: achadinhos e ofertas com afiliados).

**Think beyond. Engineer everything. Build wealth.**
