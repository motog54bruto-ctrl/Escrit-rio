# Escritório Virtual MR.7

Centro de comando 2D dos agentes do negócio digital de Willamy.

**Equipe:** Willamy (dono) · Luna (braço direito, operações e revisão) · Mr.7 (dev principal e arquiteto).

**Objetivo:** Marco 1 — acumular os primeiros **R$ 10.000** com canais no YouTube, Instagram e Facebook e marketplaces, com validação antes de escalar.

## Como abrir

Não precisa instalar nada nem de servidor. Basta abrir o arquivo `index.html` no navegador (celular ou computador).

Se preferir servir localmente:

```bash
cd mr7-virtual-office
python3 -m http.server 8000
# abra http://localhost:8000
```

## O que faz (v2 — correções da revisão da Luna)

- **Escritório 2D** com salas (Comando, Pesquisa, Conteúdo, Comercial e Revisão) e agentes que se movem conforme o status.
- **8 agentes:** Mr.7, Luna, Pesquisador, Roteirista, Produtor, Distribuidor, Comercial e Analista — cada um com papel, status (ocioso, trabalhando, aguardando aprovação, bloqueado) e tarefa atual.
- **Controles por agente:** clicar seleciona; dá para atribuir tarefa, pausar/retomar, mudar status e enviar para revisão.
- **Fila de aprovação com revisão registrada:** aprovar registra veredito **PASS** e move a tarefa para Feito; rejeitar registra **NEEDS_WORK** e devolve para Fazendo. Cada decisão grava executor, revisor, veredito, data e observações no **Registro de revisões**, visível na interface e persistido em `localStorage`.
- **Quem executa não aprova a própria entrega:** se o revisor escolhido for o próprio executor, a decisão é bloqueada.
- **Quadro de tarefas:** A fazer → Fazendo → Revisão → Feito, sincronizado com os agentes. **Feito só via aprovação registrada:** o quadro não avança de Revisão para Feito e não é possível criar tarefa direto em Feito. Tarefas antigas em Feito sem PASS são devolvidas para Revisão ao carregar.
- **Métricas do Marco 1:** meta, acumulado, receita e custos editáveis; lucro e progresso calculados automaticamente.
- **Persistência:** tudo salvo em `localStorage` no navegador. O botão “Restaurar demo” volta ao estado inicial.

## Estrutura

```text
mr7-virtual-office/
├── index.html          # estrutura da página
├── styles.css          # tema escuro, escritório 2D e responsivo
├── logic.js            # lógica pura: tarefas, fila, revisões e métricas (navegador + Node)
├── app.js              # interface: renderização, controles e persistência
├── tests/
│   └── logic.test.js   # testes automatizados (Node puro, sem dependências)
├── package.json        # apenas o script de testes
├── README.md
└── .gitignore
```

Sem dependências externas: HTML, CSS e JavaScript puros.

## Testes

```bash
npm test          # ou: node --test "tests/*.test.js"
```

Cobrem as regras da fila de aprovação e do registro de revisão: bloqueio de atalhos para Feito, PASS/NEEDS_WORK com executor/revisor/data/observações, proibição de autoaprovação, saneamento de estados antigos e métricas.

## Limitações

- Os agentes são representações visuais e de controle; ainda não executam ações reais nas plataformas.
- Os dados ficam só neste navegador (`localStorage`); não há sincronização entre aparelhos nem backend.
- Métricas são manuais por enquanto.

## Próximos passos

1. Enviar este repositório para o GitHub (`mr7-virtual-office`) e publicar com GitHub Pages.
2. Escolher o nicho inicial (recomendação: achadinhos e ofertas com afiliados) e registrar a primeira hipótese validável.
3. Conectar agentes reais às tarefas: pesquisa de produtos, roteiros, produção e distribuição com aprovação humana.
4. Backend leve para sincronizar estado entre celular e computador e registrar histórico de experimentos.
5. Integrações oficiais (YouTube, Meta, marketplaces) somente com contas e permissões do dono.

## Princípios

- Validar demanda antes de construir em escala.
- Receita não é lucro; faturamento não é patrimônio.
- Publicação, gasto e ação externa só com autorização do dono.
- Credenciais nunca no código nem no repositório.

**Think beyond. Engineer everything. Build wealth.**
