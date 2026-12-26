# Escritório Virtual MR.7

Centro de comando 2D dos agentes do negócio digital de Willamy.

**Equipe:** Willamy (dono) · Luna (braço direito, operações e revisão) · Mr.7 (dev principal e arquiteto).

**Objetivo:** Marco 1 — acumular os primeiros **R$ 10.000** depois dos custos, com canais no YouTube, Instagram e Facebook e marketplaces/afiliados, com validação antes de escalar.

**Repositório:** [github.com/motog54bruto-ctrl/Escrit-rio](https://github.com/motog54bruto-ctrl/Escrit-rio)

## Como abrir

Não precisa instalar nada nem de servidor. Basta abrir o arquivo `index.html` no navegador (celular ou computador).

Se preferir servir localmente:

```bash
cd mr7-virtual-office
python3 -m http.server 8000
# abra http://localhost:8000
```

## O que faz

- **Escritório 2D** com salas (Comando, Pesquisa, Conteúdo, Comercial e Revisão) e agentes que se movem conforme o status.
- **8 agentes:** Mr.7, Luna, Pesquisador, Roteirista, Produtor, Distribuidor, Comercial e Analista — cada um com papel, status (ocioso, trabalhando, aguardando aprovação, bloqueado) e tarefa atual. A definição completa de cada agente está em [`agents/agentes.json`](agents/agentes.json).
- **Controles por agente:** clicar seleciona; dá para atribuir tarefa, pausar/retomar, mudar status e enviar para revisão. Agente sem tarefa não pode ficar "aguardando aprovação": o seletor bloqueia esse estado órfão.
- **Fila de aprovação com revisão registrada:** aprovar registra veredito **PASS** e move a tarefa para Feito; rejeitar registra **NEEDS_WORK** e devolve para Fazendo. Cada decisão grava executor, revisor, veredito, data e observações no **Registro de revisões**, visível na interface e persistido em `localStorage`.
- **Quem executa não aprova a própria entrega:** se o revisor escolhido for o próprio executor, a decisão é bloqueada.
- **Quadro de tarefas:** A fazer → Fazendo → Revisão → Feito, sincronizado com os agentes. **Feito só via aprovação registrada:** o quadro não avança de Revisão para Feito e não é possível criar tarefa direto em Feito. Tarefas antigas em Feito sem PASS são devolvidas para Revisão ao carregar.
- **Métricas do Marco 1:** meta, acumulado, receita e custos editáveis; lucro e progresso calculados automaticamente.
- **Persistência:** tudo salvo em `localStorage` no navegador. O botão “Restaurar demo” volta ao estado inicial.

## Documentação e operação

- [`docs/arquitetura.md`](docs/arquitetura.md) — visão, papéis, agentes, fluxo DESCOBRIR → VALIDAR → CONSTRUIR → TESTAR → VENDER → MEDIR → MELHORAR → ESCALAR e as regras de revisão.
- [`docs/roadmap.md`](docs/roadmap.md) — fases até o Marco 1, com critérios de conclusão verificáveis e próximos passos.
- [`agents/agentes.json`](agents/agentes.json) — definição estruturada dos 8 agentes: responsabilidades, entradas, saídas, limites de autonomia e o que exige aprovação.
- Templates de operação:
  - [`templates/ficha-oportunidade.md`](templates/ficha-oportunidade.md) — classificação HIPÓTESE / EM VALIDAÇÃO / VALIDADA, dor, comprador, evidência, custo, margem e recorrência.
  - [`templates/pauta-conteudo.md`](templates/pauta-conteudo.md) — pauta com evidência de demanda e critério de sucesso do teste.
  - [`templates/roteiro-video.md`](templates/roteiro-video.md) — roteiro curto com gancho, CTA e checklist de revisão.
  - [`templates/relatorio-semanal.md`](templates/relatorio-semanal.md) — receita, custos, lucro e acumulado rumo aos R$ 10 mil.

## Estrutura

```text
mr7-virtual-office/
├── index.html              # estrutura da página
├── styles.css              # tema escuro, escritório 2D e responsivo
├── logic.js                # lógica pura: tarefas, fila, revisões e métricas (navegador + Node)
├── app.js                  # interface: renderização, controles e persistência
├── agents/
│   └── agentes.json        # definição estruturada dos 8 agentes
├── docs/
│   ├── arquitetura.md      # visão, papéis, fluxo e regras de revisão
│   └── roadmap.md          # fases até o Marco 1
├── templates/              # ficha de oportunidade, pauta, roteiro e relatório semanal
├── tests/
│   └── logic.test.js       # testes automatizados (Node puro, sem dependências)
├── .github/workflows/
│   └── test.yml            # CI: npm test em push e pull request
├── package.json            # apenas o script de testes
├── README.md
└── .gitignore
```

Sem dependências externas: HTML, CSS e JavaScript puros.

## Testes

```bash
npm test          # ou: node --test "tests/*.test.js"
```

Requer Node.js (LTS recomendado). Não há dependências para instalar. O workflow de CI em `.github/workflows/test.yml` está preparado para rodar a mesma suíte em push e pull request, mas ainda não foi enviado ao GitHub: a integração não tem permissão de workflows. Até lá, os testes rodam localmente com `npm test`.

Os testes cobrem as regras da fila de aprovação e do registro de revisão: bloqueio de atalhos para Feito, PASS/NEEDS_WORK com executor/revisor/data/observações, proibição de autoaprovação, bloqueio de agente aguardando aprovação sem tarefa, saneamento de estados antigos e métricas.

## Limitações

- Os agentes são representações visuais e de controle; ainda não executam ações reais nas plataformas.
- Os dados ficam só neste navegador (`localStorage`); não há sincronização entre aparelhos nem backend.
- Métricas são manuais por enquanto.
- O nicho inicial ainda não foi escolhido (recomendação registrada: achadinhos e ofertas com afiliados).

## Próximos passos

Ver o [roadmap completo](docs/roadmap.md). Resumo:

1. Escolher o nicho inicial a partir das fichas de oportunidade (decisão do dono).
2. Cadastrar afiliados/marketplace do nicho e montar a primeira oferta validável.
3. Criar os canais (YouTube, Instagram, Facebook) e publicar as primeiras peças aprovadas.
4. Rodar o relatório semanal desde a primeira semana e buscar a primeira venda.
5. Backend leve para sincronizar estado entre celular e computador, quando a operação justificar.

## Princípios

- Validar demanda antes de construir em escala.
- Receita não é lucro; faturamento não é patrimônio.
- Publicação, gasto e ação externa só com autorização do dono.
- Credenciais nunca no código nem no repositório.

**Think beyond. Engineer everything. Build wealth.**
