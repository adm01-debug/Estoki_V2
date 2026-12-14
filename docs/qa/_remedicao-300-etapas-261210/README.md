# Remedição das 300 etapas — checkpoint de 10/12/2026

Resultado de uma reauditoria completa das 300 etapas de `docs/qa/07-PLANO-300-ETAPAS.md`, gerada por um
agente num worktree local (`/tmp/claude-0/wt300medir`) e nunca commitada — recuperada e preservada aqui
para não perder o trabalho (regra do dono: nenhum trabalho de agente, mesmo parcial, pode ser perdido).

## O que tem aqui

Duas listas de etapas com veredito `NAO_FEITO` ou `PARCIAL` (as etapas com veredito `FEITO` não aparecem
nestes dois arquivos — presumem-se cobertas pelas auditorias já registradas em
`docs/qa/08-PROGRESSO-300-ETAPAS.md`, mas isso **não foi reconferido** nesta preservação):

- **`dono_pendente.json`** (60 etapas) — `NAO_FEITO`/`PARCIAL` com `decisao_do_dono: true`: o que falta
  exige decisão do dono (arquitetura, trade-off, aprovação), não é mecânico.
- **`sem_dono.json`** (50 etapas) — mesmo veredito, mas `decisao_do_dono: false`: em tese um agente pode
  terminar sem precisar perguntar nada.

Cada item tem `numero` (bate com o número da etapa em `07-PLANO-300-ETAPAS.md`), `titulo`, `veredito`,
`decisao_do_dono` e os campos `evidencia`/`falta` com a leitura do código no momento da auditoria
(09/12/2026 ~23h–00h, antes da `main` avançar com os merges de 10/12).

## O que falta fazer com isto (não feito nesta preservação, de propósito)

1. **Reconciliar com `08-PROGRESSO-300-ETAPAS.md`**: comparar os 110 números aqui contra o checklist
   `[ ]`/`[x]`/`[~]`/`[!]` existente — a `main` avançou desde a medição (09/12 23h) e vários destes podem
   já ter sido resolvidos por commits posteriores (mesmo padrão de retrabalho já visto nesta sessão com a
   PR #817). **Reler a evidência no código atual antes de agir em qualquer item** — regra 2 do próprio
   plano.
2. **Separar os 60 itens `dono_pendente` numa lista de decisões para o dono** (provavelmente a maioria já
   está coberta por decisões já tomadas em outras frentes — ex.: SEC-01/SEC-02 do AGENTS.md).
3. **Atacar os 50 itens `sem_dono`** um a um, cada um com sua branch/PR, seguindo as regras do próprio
   `07-PLANO-300-ETAPAS.md`.

Status em 14/12/2026: as duas triagens foram remedidas contra o código e a produção. Resultado e evidência
por item em `STATUS-MEDIDO-14-12-2026.md` (60 itens `dono_pendente`) e
`STATUS-MEDIDO-SEM-DONO-14-12-2026.md` (50 itens `sem_dono`). O que segue aberto está listado nas seções
finais dos dois documentos.
