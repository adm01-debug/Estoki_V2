// F212: os tipos canonicos de trocas/devolucoes vivem em useTrocasDevolucoes e components/trocas,
// que espelham os enums do banco (status_registro_td, motivo_td, tipo_registro_td).
// Este modulo fica como ponte de compatibilidade — nao redeclare enums divergentes aqui.
import { motivoLabels } from "@/components/trocas";
import type { MotivoTD } from "@/hooks/useTrocasDevolucoes";

export type {
  TipoRegistro,
  StatusRegistro,
  MotivoTD,
  TrocaDevolucao,
} from "@/hooks/useTrocasDevolucoes";
export type { UIStatus } from "@/components/trocas";
export {
  mapStatusToUI,
  mapUIStatusToDB,
  motivoLabels,
  statusConfig,
  statusWorkflow,
} from "@/components/trocas";

export const motivosDefeito: { value: MotivoTD; label: string }[] = (
  Object.keys(motivoLabels) as MotivoTD[]
).map((value) => ({ value, label: motivoLabels[value] }));
