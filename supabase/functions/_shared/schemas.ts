/**
 * Shared Zod schemas for Edge Function input validation
 */
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { semValidacao } from "./envelope.ts";

// ── Auth schemas ──────────────────────────────────────────
export const LoginSchema = z.object({
  email: z.string().email("E-mail inválido").max(255),
  password: z.string().min(6, "Senha deve ter ao menos 6 caracteres").max(128),
});

export const RegisterSchema = z.object({
  email: z.string().email("E-mail inválido").max(255),
  password: z.string().min(8, "Senha deve ter ao menos 8 caracteres").max(128),
  nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres").max(200).optional(),
});

export const ResetPasswordSchema = z.object({
  email: z.string().email("E-mail inválido").max(255),
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export const VerifyEmailSchema = z.object({
  token: z.string().min(10).max(2048),
});

export const RefreshTokenSchema = z.object({
  refresh_token: z.string().min(10).max(4096),
});

export const TwoFactorSetupSchema = z.object({
  action: z.enum(["enroll", "unenroll", "list"]),
  factorId: z.string().min(1).optional(),
});

export const TwoFactorVerifySchema = z.object({
  factorId: z.string().min(1),
  code: z.string().regex(/^\d{6}$/, "Código deve ter 6 dígitos"),
  action: z.enum(["verify-enrollment", "verify-login", "challenge"]).optional(),
  challengeId: z.string().optional(),
});

export const ChangePasswordOnlySchema = z.object({
  newPassword: z.string().min(8).max(128),
});

export const BoletoGenerateSchema = z.object({
  amount: z.number().positive().max(1_000_000),
  due_date: z.string().min(8).max(40),
  payer: z.object({
    name: z.string().min(2).max(200),
    document: z.string().min(11).max(20),
    address: z.string().max(500).optional(),
  }),
  description: z.string().min(1).max(500),
  instructions: z.array(z.string().max(200)).max(20).optional(),
});

// ── NF-e schemas ──────────────────────────────────────────
export const NfeImportSchema = z
  .object({
    xml_content: z.string().min(1).max(5_000_000).optional(),
    access_key: z
      .string()
      .min(44)
      .max(44)
      .regex(/^\d{44}$/, "Chave de acesso deve ter 44 dígitos")
      .optional(),
  })
  .refine((d) => d.xml_content || d.access_key, {
    message: "xml_content ou access_key é obrigatório",
  });

// ── Generic operation schemas ─────────────────────────────
export const IdSchema = z.object({
  id: z.string().uuid("ID inválido"),
});

export const PaginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

export const DateRangeSchema = z.object({
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
});

// ── Inventory schemas ─────────────────────────────────────
export const StockMovementSchema = z.object({
  produto_id: z.string().uuid(),
  posicao_origem_id: z.string().uuid().optional(),
  posicao_destino_id: z.string().uuid().optional(),
  quantidade: z.number().positive("Quantidade deve ser positiva"),
  tipo: z.enum(["entrada", "saida", "transferencia", "ajuste"]),
  lote_id: z.string().uuid().optional(),
  motivo: z.string().max(500).optional(),
});

export const InventoryAdjustSchema = z.object({
  produto_id: z.string().uuid(),
  posicao_id: z.string().uuid(),
  quantidade_nova: z.number().min(0),
  motivo: z.string().min(3, "Motivo obrigatório").max(500),
  lote_id: z.string().uuid().optional(),
});

export const InventoryReserveSchema = z.object({
  produto_id: z.string().uuid(),
  quantidade: z.number().positive(),
  pedido_id: z.string().uuid().optional(),
  prioridade: z.enum(["baixa", "media", "alta"]).optional().default("media"),
});

// ── Shipping schemas ──────────────────────────────────────
export const ShippingQuoteSchema = z.object({
  carrier: z.enum(["correios", "jadlog", "azul", "fedex", "dhl"]),
  originZip: z.string().regex(/^\d{8}$/, "CEP de origem inválido (8 dígitos)"),
  destZip: z.string().regex(/^\d{8}$/, "CEP de destino inválido (8 dígitos)"),
  weight: z.number().positive("Peso deve ser maior que zero"),
  dimensions: z
    .object({
      width: z.number().positive(),
      height: z.number().positive(),
      length: z.number().positive(),
    })
    .optional(),
});

export const CarrierQuoteRequestSchema = z.object({
  origin_cep: z.string().regex(/^\d{8}$/, "CEP de origem inválido"),
  destination_cep: z.string().regex(/^\d{8}$/, "CEP de destino inválido"),
  weight: z.number().positive(),
  dimensions: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
    length: z.number().positive(),
  }),
  carriers: z.array(z.string()).optional().default(["correios", "jadlog", "azul"]),
});

export const CreateShipmentSchema = z.object({
  orderId: z.string().uuid("ID do pedido inválido"),
  carrier: z.string().min(1, "Transportadora é obrigatória"),
  trackingNumber: z.string().min(1, "Número de rastreio é obrigatório"),
});

// ── Picking schemas ──────────────────────────────────────
export const PickingConfirmSchema = z.object({
  pick_list_id: z.string().uuid("ID do Pick List inválido"),
  picker_id: z.string().uuid("ID do Separador inválido"),
  items: z
    .array(
      z.object({
        pick_item_id: z.string().uuid("ID do Item de Pick inválido"),
        picked_quantity: z.number().min(0, "Quantidade não pode ser negativa"),
        location_id: z.string().uuid().optional(),
        lot_number: z.string().optional(),
      }),
    )
    .min(1, "É necessário ao menos um item"),
});

export const CarrierTrackSchema = z.object({
  tracking_number: z.string().min(1, "Número de rastreio é obrigatório"),
  carrier: z.string().optional().default("auto"),
});

export const WebhookEventSchema = z.object({
  event: z.string().min(1).max(200),
  data: z.record(z.unknown()).optional().default({}),
  // Identificador do emissor externo (etapa E-033). Opcional: sem ele o webhook-handler ainda
  // processa o evento, só não consegue detectar retry do mesmo emissor.
  event_id: z.string().min(1).max(200).optional(),
});

// ── AI schemas ─────────────────────────────────────────────
export const AiClassificationSchema = z.object({
  text: z.string().min(1, "Texto é obrigatório").max(10000),
  categories: z.array(z.string()).min(1, "Ao menos uma categoria é obrigatória"),
  model: z.enum(["simple", "advanced"]).optional().default("simple"),
});

export const InventoryTransferSchema = z.object({
  produto_id: z.string().uuid("ID do produto inválido"),
  origem_id: z.string().uuid("ID da posição de origem inválido"),
  destino_id: z.string().uuid("ID da posição de destino inválido"),
  quantidade: z.number().positive("Quantidade deve ser positiva"),
  lote_id: z.string().uuid().optional(),
});

export const PixGenerateSchema = z.object({
  amount: z.number().positive("amount deve ser maior que zero").max(1_000_000),
  description: z.string().max(140).optional(),
  payer_name: z.string().max(120).optional(),
  expiration_minutes: z.number().int().min(1).max(1440).optional(),
});

export const CreateSalesOrderSchema = z.object({
  customerId: z.string().uuid("customerId inválido"),
  items: z
    .array(
      z.object({
        productId: z.string().uuid().optional(),
        sku: z.string().min(1).max(64).optional(),
        quantity: z.number().positive(),
        unitPrice: z.number().nonnegative(),
      }),
    )
    .min(1, "Ao menos um item é obrigatório")
    .max(500),
  shippingAddress: z.record(z.unknown()).optional(),
  notes: z.string().max(2000).optional(),
});

export const CancelOrderSchema = z.object({
  orderId: z.string().uuid("orderId inválido"),
  reason: z.string().min(1).max(500),
  userId: z.string().uuid().optional(),
});

export const CarrierBookSchema = z.object({
  order_id: z.string().uuid().optional(),
  shipment_id: z.string().uuid().optional(),
  carrier: z.string().min(1).max(64),
  service: z.string().max(64).optional(),
  weight_kg: z.number().positive().max(1000).optional(),
  destination_zip: z.string().min(3).max(16).optional(),
});

// ── Bulk / Batch operation schemas ────────────────────────
// Whitelist rigorosa: apenas tabelas operacionais podem ser alvo dos
// endpoints `bulk-*` (executam com service_role e ignoram RLS).
export const BulkTableEnum = z.enum([
  "lotes",
  "tarefas",
  "notificacoes",
  "alertas_historico",
  "produtos",
  "produtos_precos",
  "posicoes_estoque",
  "estoque_posicao",
  "ondas_separacao",
  "eventos_picking",
  "eventos_triagem",
  "romaneios",
  "romaneio_itens",
  "orders",
  "order_items",
  "rastreamento_historico",
  "inspecoes_qualidade",
  "saved_filters",
  "metricas_dashboard",
  "metricas_operacionais",
]);

export const BulkDeleteSchema = z.object({
  table: BulkTableEnum,
  ids: z.array(z.string().uuid()).min(1).max(500),
});

export const BulkInsertSchema = z.object({
  table: BulkTableEnum,
  records: z.array(z.record(z.unknown())).min(1).max(500),
});

export const BulkUpdateSchema = z.object({
  table: BulkTableEnum,
  records: z.array(z.record(z.unknown())).min(1).max(500),
  matchColumns: z.array(z.string().min(1).max(64)).min(1).max(5),
});

export const BulkUpsertSchema = z.object({
  table: BulkTableEnum,
  records: z.array(z.record(z.unknown())).min(1).max(500),
  conflictColumns: z.array(z.string().min(1).max(64)).min(1).max(5),
});

export const BatchProcessorSchema = z
  .object({
    action: z.string().min(1).max(64).optional(),
    payload: z.record(z.unknown()).optional(),
  })
  .passthrough();

export const BatchImportSchema = z.object({
  type: z.enum(["products", "receiving", "locations", "stock_adjustment"]),
  data: z.union([z.array(z.record(z.unknown())).max(5000), z.record(z.unknown())]),
  options: z
    .object({
      skip_errors: z.boolean().optional(),
      update_existing: z.boolean().optional(),
      batch_size: z.number().int().min(1).max(1000).optional(),
    })
    .optional(),
});

// ── Alert schemas ─────────────────────────────────────────
export const AlertStockLowSchema = z.object({
  warehouse_id: z.string().uuid().optional(),
});

export const AlertExpirationSchema = z.object({
  days_threshold: z.number().int().min(1).max(365).optional().default(30),
});

// ── Lote Zod: alerts + audit + analytics + cache ─────────
export const AlertMonitorSchema = z.object({
  tipo: z.string().min(1).max(64).optional(),
  severidade: z.enum(["info", "warning", "high", "critical"]).optional(),
  limite: z.number().int().min(1).max(1000).optional(),
}).passthrough();

export const AlertPendingOrdersSchema = z.object({
  hours_threshold: z.number().int().min(1).max(720).optional().default(24),
});

export const AlertProductivitySchema = z.object({
  user_id: z.string().uuid().optional(),
  periodo: z.enum(["dia", "semana", "mes"]).optional(),
}).passthrough();

export const AlertQualitySchema = z.object({
  taxa_minima: z.number().min(0).max(100).optional(),
}).passthrough();

export const AlertSlaBreachSchema = z.object({
  sla_horas: z.number().int().min(1).max(720).optional(),
}).passthrough();

/**
 * Trilha de auditoria. O `data` era `z.record(z.unknown())`, ou seja contrato
 * nenhum: qualquer chave passava, inclusive `user_id` e `ip_address` forjados
 * pelo cliente, e o `limit` da consulta vinha sem teto. Agora e uniao
 * discriminada por `action`, com `.strict()` nas duas pontas — campo a mais
 * volta 422 em vez de ser ignorado em silencio.
 *
 * `user_id`, `ip_address` e `user_agent` saem do payload de escrita de
 * proposito: quem grava isso e o servidor, a partir do token e dos headers.
 */
export const AuditLogEscritaSchema = z
  .object({
    action: z.string().min(1).max(100),
    entity_type: z.string().min(1).max(100),
    entity_id: z.string().max(200).optional(),
    entity_label: z.string().max(400).optional(),
    old_values: z.record(z.unknown()).optional(),
    new_values: z.record(z.unknown()).optional(),
    metadata: z.record(z.unknown()).optional(),
  })
  .strict();

export const AuditLogConsultaSchema = z
  .object({
    user_id: z.string().uuid().optional(),
    entity_type: z.string().max(100).optional(),
    entity_id: z.string().max(200).optional(),
    action: z.string().max(100).optional(),
    start_date: z.string().optional(),
    end_date: z.string().optional(),
    // Teto fechado: antes o cliente mandava `limit` livre sobre `select("*")`.
    limit: z.number().int().min(1).max(500).default(100),
  })
  .strict();

export const AuditLogSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("log"), data: AuditLogEscritaSchema }),
  z.object({ action: z.literal("query"), data: AuditLogConsultaSchema }),
]);

export const AnalyticsEventSchema = z.object({
  event: z.string().min(1).max(200),
  properties: z.record(z.unknown()).optional(),
  user_id: z.string().uuid().optional(),
  session_id: z.string().max(200).optional(),
});

/**
 * F218: lote enviado por `src/config/analytics.ts` (flush de 5 s). A edge
 * `analytics` aceita evento unico e lote; sem este schema o lote era recusado
 * na validacao e os eventos nunca chegavam ao banco.
 */
export const AnalyticsEventoFrontSchema = z.object({
  category: z.string().min(1).max(100),
  action: z.string().min(1).max(100),
  label: z.string().max(500).optional(),
  value: z.number().finite().optional(),
  metadata: z.record(z.unknown()).optional(),
  timestamp: z.string().min(1).max(64),
  userId: z.string().uuid().optional(),
  sessionId: z.string().max(200).optional(),
});

export const AnalyticsLoteSchema = z.object({
  events: z.array(AnalyticsEventoFrontSchema).min(1).max(100),
});

export type AnalyticsEventoFront = z.infer<typeof AnalyticsEventoFrontSchema>;
export type AnalyticsLote = z.infer<typeof AnalyticsLoteSchema>;

export const CacheSchema = z.object({
  action: z.enum(["get", "set", "delete"]),
  key: z.string().min(1).max(500),
  value: z.unknown().optional(),
  ttl: z.number().int().min(1).max(86400).optional(),
});

export const CacheInvalidateSchema = z.object({
  pattern: z.string().min(1).max(500).optional(),
  keys: z.array(z.string().min(1).max(500)).max(1000).optional(),
}).refine((d) => d.pattern || (d.keys && d.keys.length > 0), {
  message: "pattern ou keys[] é obrigatório",
});

// ── AI schemas ────────────────────────────────────────────
// Contexto do armazem aceito pelo assistente. Antes era z.unknown() e ia cru
// para dentro do system prompt: um campo de texto livre com "ignore as instrucoes
// anteriores" reescrevia o comportamento do modelo.
export const AiAssistantContextSchema = z.object({
  produtos: z
    .object({
      total: z.number().int().nonnegative().max(1_000_000),
      lista: z
        .array(
          z.object({
            sku: z.string().max(100),
            nome: z.string().max(300),
            curva_abc: z.string().max(3).nullable(),
            giro_mensal: z.number().nullable(),
            estoque_minimo: z.number().nullable(),
            ponto_pedido: z.number().nullable(),
          }),
        )
        .max(20),
    })
    .optional(),
  lotes: z
    .object({
      total: z.number().int().nonnegative().max(1_000_000),
      proximos_vencimento: z.number().int().nonnegative().max(1_000_000),
      lista: z
        .array(
          z.object({
            numero_lote: z.string().max(100),
            produto_id: z.string().max(100),
            quantidade_atual: z.number().nullable(),
            data_validade: z.string().max(40).nullable(),
            status: z.string().max(40),
          }),
        )
        .max(15),
    })
    .optional(),
  posicoes: z
    .object({
      total: z.number().int().nonnegative().max(1_000_000),
      ocupados: z.number().int().nonnegative().max(1_000_000),
      livres: z.number().int().nonnegative().max(1_000_000),
      taxa_ocupacao: z.number().min(0).max(100),
    })
    .optional(),
});

export const AiAssistantSchema = z.object({
  message: z.string().min(1).max(8000),
  context: AiAssistantContextSchema.optional(),
});

export const AiClassifySchema = z.object({
  text: z.string().min(1).max(8000),
  categories: z.array(z.string().min(1).max(100)).min(1).max(50),
});

export const AiCompletionSchema = z.object({
  prompt: z.string().min(1).max(16000),
  model: z.string().min(1).max(100).optional(),
  maxTokens: z.number().int().min(1).max(4000).optional(),
});

export const AiEmbeddingSchema = z.object({
  text: z.string().min(1).max(16000),
  model: z.string().min(1).max(100).optional(),
});

export const AiSentimentSchema = z.object({
  text: z.string().min(1).max(8000),
  language: z.string().min(2).max(10).optional(),
});

export const AiSummarizeSchema = z.object({
  text: z.string().min(1).max(16000),
  maxLength: z.number().int().min(10).max(2000).optional(),
});

export const AiTranslateSchema = z.object({
  text: z.string().min(1).max(16000),
  targetLang: z.string().min(2).max(20).optional(),
});

// ── Carrier / Cleanup schemas ─────────────────────────────
const zipRegex = /^\d{5}-?\d{3}$/;

export const CarrierQuoteSchema = z.object({
  origin_zip: z.string().regex(zipRegex, "CEP de origem inválido"),
  destination_zip: z.string().regex(zipRegex, "CEP de destino inválido"),
  weight: z.number().positive().max(1000),
  length: z.number().positive().max(500).optional(),
  width: z.number().positive().max(500).optional(),
  height: z.number().positive().max(500).optional(),
  value: z.number().nonnegative().max(1_000_000).optional(),
  services: z.array(z.string().min(1).max(40)).max(20).optional(),
});

export const CarrierCancelSchema = z.object({
  shipment_id: z.string().uuid().optional(),
  tracking_code: z.string().min(3).max(60).optional(),
  reason: z.string().min(1).max(500).optional(),
}).refine((v) => v.shipment_id || v.tracking_code, {
  message: "shipment_id ou tracking_code é obrigatório",
});

export const CarrierLabelSchema = z.object({
  shipment_id: z.string().uuid(),
  carrier: z.string().min(2).max(40),
  sender: z.record(z.any()),
  recipient: z.record(z.any()),
  packages: z.array(z.record(z.any())).min(1).max(100),
});

export const CarrierRatesCacheSchema = z.object({
  action: z.enum(["get", "set", "invalidate"]).default("get"),
  key: z.string().min(1).max(200).optional(),
  value: z.unknown().optional(),
  ttlSeconds: z.number().int().min(1).max(86400 * 30).optional(),
});

/**
 * Status que o rastreio da transportadora pode informar (etapa E-034 do PLANO_190).
 *
 * Antes eram `z.string().max(80)`: qualquer texto passava e ia direto para
 * `shipments.current_status`, que o painel exibe. Um erro de digitacao do provedor ("entrgue")
 * virava status valido no banco, e nenhuma tela conseguia classificar o envio.
 *
 * Valor fora da lista e recusado com 422 — o evento NAO e gravado — porque a alternativa seria
 * gravar um status que o sistema nao sabe interpretar. Quando uma transportadora nova passar a
 * usar outro vocabulario, o caminho e acrescentar o valor aqui (com teste), nao afrouxar o campo.
 */
export const STATUS_RASTREIO_CARRIER = [
  "postado",
  "coletado",
  "em_transito",
  "saiu_para_entrega",
  "tentativa_entrega",
  "entregue",
  "devolvido",
  "extraviado",
  "cancelado",
] as const;

/** Data/hora da ocorrencia em ISO-8601 com fuso. Sem fuso o horario e ambiguo, e o dedupe do
 *  `carrier-webhooks` (tracking+evento+occurred_at) passaria a colidir entre envios iguais em
 *  fusos diferentes. */
const dataHoraComFuso = z
  .string()
  .max(60)
  .datetime({ offset: true })
  .refine((valor) => Number.isFinite(Date.parse(valor)), {
    message: "occurred_at invalido para o calendario",
  });

/** `.strict()` de proposito: um campo com erro de digitacao (`trackingCode` em vez de
 *  `tracking_code`) era aceito e descartado em silencio — o rastreio nunca era atualizado e
 *  ninguem percebia que o payload estava errado. */
export const CarrierWebhookSchema = z
  .object({
    carrier: z
      .string()
      .min(2)
      .max(40)
      .regex(
        /^[a-z0-9][a-z0-9_-]*$/i,
        "carrier deve ter so letras, numeros, hifen e underline",
      ),
    event: z
      .string()
      .min(1)
      .max(80)
      .regex(
        /^[a-z0-9][a-z0-9_.:-]*$/i,
        "event deve ter so letras, numeros e . _ : -",
      ),
    tracking_code: z
      .string()
      .min(3)
      .max(80)
      .regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/, "tracking_code com caractere invalido")
      .optional(),
    status: z.enum(STATUS_RASTREIO_CARRIER).optional(),
    occurred_at: dataHoraComFuso.optional(),
    payload: z.record(z.any()).optional(),
  })
  .strict();

// Sem `.default()` de proposito: a funcao APAGA linhas. Com default, uma chamada
// com corpo vazio (ou `{}`) apagava 90 dias de alertas_historico e notificacoes
// sem ninguem ter pedido corte nenhum. Agora `days` e obrigatorio e a chamada
// sem ele volta 422 em vez de deletar.
export const CleanupOldDataSchema = z.object({
  days: z.number().int().min(1).max(3650),
});

export const CleanupSessionsSchema = z.object({
  max_age_hours: z.number().int().min(1).max(24 * 365).default(24),
  dry_run: z.boolean().default(false),
});

// ── Check / Complete / Create schemas ─────────────────────
export const CheckExpirationSchema = z.object({
  daysThreshold: z.number().int().min(0).max(3650).default(30),
});

export const CheckPermissionSchema = z.object({
  // Opcional: ausente = o próprio chamador. Terceiro só com papel admin.
  userId: z.string().uuid("userId inválido").optional(),
  // Código no formato semeado em `permissions.code` (`recurso.acao`).
  permission: z.string().min(1).max(100),
  // Legado: aceito para `permission` sem recurso ("view" + "estoque").
  resource: z.string().min(1).max(100).optional(),
});

export const CompleteJobSchema = z.object({
  jobId: z.string().uuid("jobId inválido"),
  status: z.enum(["completed", "failed", "cancelled"]),
  result: z.unknown().optional(),
  error: z.string().max(2000).optional(),
});

export const CreateLotSchema = z.object({
  lotNumber: z.string().min(1).max(80),
  productId: z.string().uuid(),
  quantity: z.number().positive().max(1_000_000),
  manufacturingDate: z.string().max(40).optional(),
  expirationDate: z.string().max(40).optional(),
  supplierId: z.string().uuid().optional(),
  // E314: a prova diaria declara que o lote e prova. Sem isso o lote dela entra no estoque
  // exibido e o numero de unidades deixa de ser o real (eram 1.200 de 4.185 em producao).
  ehTeste: z.boolean().optional(),
});

export const CreatePaymentIntentSchema = z.object({
  amount: z.number().positive().max(1_000_000),
  currency: z.string().min(3).max(3).default("brl"),
  customerId: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional(),
  metadata: z.record(z.string()).optional(),
});

export const CreatePurchaseOrderSchema = z.object({
  supplierId: z.string().uuid(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid().optional(),
        sku: z.string().max(80).optional(),
        quantity: z.number().positive().max(1_000_000),
        unitPrice: z.number().nonnegative().max(1_000_000),
      }),
    )
    .min(1)
    .max(500),
  expectedDelivery: z.string().max(40).optional(),
  notes: z.string().max(2000).optional(),
});

export const CreateSubscriptionSchema = z.object({
  customerId: z.string().min(1).max(200),
  priceId: z.string().min(1).max(200),
  // successUrl/cancelUrl foram removidas: o destino do redirect e fixado no
  // servidor. Zod ignora chave desconhecida, entao cliente antigo nao quebra.
});

// ── Export / Generate / Delete file schemas ───────────────
export const DeleteFileSchema = z.object({
  path: z.string().min(1).max(1024),
  bucket: z.string().min(1).max(64).optional(),
});

export const ExportPdfSchema = z.object({
  tipo: z.string().min(1).max(64).optional(),
  filtros: z.record(z.unknown()).optional(),
  titulo: z.string().max(200).optional(),
  filename: z.string().max(200).optional(),
});

export const ExportProductsSchema = z.object({
  format: z.enum(["csv", "xlsx", "json"]).optional(),
  filters: z.record(z.unknown()).optional(),
  columns: z.array(z.string().min(1).max(100)).max(100).optional(),
});

export const GenerateBarcodeSchema = z.object({
  value: z.string().min(1).max(200),
  format: z.enum(["CODE128", "EAN13", "EAN8", "UPC", "CODE39", "QR"]).optional(),
  width: z.number().int().min(1).max(20).optional(),
  height: z.number().int().min(10).max(500).optional(),
});

export const GenerateCsvSchema = z.object({
  data: z.array(z.record(z.unknown())).max(100_000),
  columns: z.array(z.string().min(1).max(100)).min(1).max(200),
  separator: z.string().min(1).max(3).optional(),
  filename: z.string().max(200).optional(),
});

export const GenerateExcelSchema = z.object({
  data: z.array(z.record(z.unknown())).max(100_000),
  columns: z.array(z.string().min(1).max(100)).min(1).max(200),
  filename: z.string().max(200).optional(),
});

export const GeneratePdfReportSchema = z.object({
  tipo: z.enum(["estoque", "triagem", "recebimento"]),
  filtros: z.record(z.unknown()).optional(),
  titulo: z.string().min(1).max(200),
});

export const GenerateReportSchema = z.object({
  tipo: z.enum(["triagem", "estoque"]),
  data_inicio: z.string().min(4).max(40),
  data_fim: z.string().min(4).max(40),
});

export const GenerateSkuSchema = z.object({
  prefix: z.string().max(20).optional(),
  categoryId: z.string().uuid().optional(),
  productName: z.string().max(200).optional(),
});

export const GeneratePickListSchema = z.object({
  orderId: z.string().uuid(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().positive().max(1_000_000),
      }),
    )
    .min(1)
    .max(500),
  strategy: z.enum(["FIFO", "FEFO", "LOCATION"]).optional(),
});

export const GeneratePutawayListSchema = z.object({
  receivingId: z.string().uuid(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid().optional(),
        sku: z.string().max(100).optional(),
        quantity: z.number().positive().max(1_000_000),
        preferredZone: z.string().max(20).optional(),
      }),
    )
    .min(1)
    .max(500),
});

// ── Helper: validate and return typed result ──────────────

// ── Import / Integration / Inventory batch schemas ────────
export const ImportCsvSchema = z.object({
  content: z.string().max(5_000_000).optional(),
  url: z.string().url().max(2048).optional(),
  table: z.string().min(1).max(100).optional(),
  mapping: z.record(z.string().max(100)).optional(),
  delimiter: z.string().min(1).max(3).optional(),
  hasHeader: z.boolean().optional(),
});

export const ImportProductsSchema = z.object({
  products: z
    .array(
      z.object({
        sku: z.string().min(1).max(100),
        nome: z.string().min(1).max(200).optional(),
        name: z.string().min(1).max(200).optional(),
        preco: z.number().nonnegative().max(1e9).optional(),
        price: z.number().nonnegative().max(1e9).optional(),
        categoria: z.string().max(100).optional(),
        unidade: z.string().max(20).optional(),
      }),
    )
    .min(1)
    .max(10_000),
  mode: z.enum(["insert", "upsert", "update"]).optional(),
});

export const IntegrationActionSchema = z.object({
  action: z.string().min(1).max(100),
  // F329: `credentials` era `z.record(z.unknown())` e quem lia `__v.data` nao conseguia acessar
  // `access_token`/`user_id` — o codigo voltava para o `__raw` (nao validado) so para compilar.
  // Com os campos declarados, o payload tipado serve e o Zod vale de fato.
  credentials: z
    .object({
      access_token: z.string().min(1).max(4000).optional(),
      // Rappi autentica por api_key, nao por bearer.
      api_key: z.string().max(4000).optional(),
      refresh_token: z.string().max(4000).optional(),
      user_id: z.string().max(100).optional(),
      seller_id: z.string().max(100).optional(),
      client_id: z.string().max(200).optional(),
      client_secret: z.string().max(200).optional(),
      merchant_id: z.string().max(100).optional(),
    })
    .passthrough()
    .optional(),
  data: z
    .object({
      // SAP/TOTVS estoque
      item_code: z.string().max(100).optional(),
      warehouse: z.string().max(50).optional(),
      quantity: z.number().optional(),
      // pedidos
      order_id: z.string().max(200).optional(),
      card_code: z.string().max(100).optional(),
      lines: z.array(z.record(z.unknown())).max(500).optional(),
      sku: z.string().max(200).optional(),
      limit: z.number().int().positive().max(500).optional(),
    })
    .passthrough()
    .optional(),
  marketplace_id: z.string().max(100).optional(),
  // Sem este campo declarado, z.object DESCARTA `config` e `__v.data.config` fica undefined —
  // integration-sap/integration-totvs leem a base_url daqui.
  config: z
    .object({
      base_url: z.string().url().max(500),
      session_id: z.string().max(500).optional(),
      token: z.string().max(2000).optional(),
      company_db: z.string().max(200).optional(),
      username: z.string().max(200).optional(),
      password: z.string().max(200).optional(),
    })
    .optional(),
});

export const ShippingLabelSchema = z
  .object({
    order_id: z.string().min(1).max(100),
    carrier_id: z.string().min(1).max(100),
    service_type: z.string().max(100).optional(),
  })
  .passthrough();

export const IntegrationCorreiosSchema = z.object({
  action: z.enum(["cep", "frete", "rastreio", "prazo", "prepostagem"]),
  cep: z.string().max(20).optional(),
  cep_origem: z.string().max(20).optional(),
  cep_destino: z.string().max(20).optional(),
  peso: z.number().positive().max(1e6).optional(),
  comprimento: z.number().positive().max(1e5).optional(),
  altura: z.number().positive().max(1e5).optional(),
  largura: z.number().positive().max(1e5).optional(),
  valor: z.number().nonnegative().max(1e9).optional(),
  codigo: z.string().max(50).optional(),
  servicos: z.array(z.string().max(20)).max(20).optional(),
  // prepostagem
  remetente: z.record(z.unknown()).optional(),
  destinatario: z.record(z.unknown()).optional(),
  servico: z.string().max(10).optional(),
  volume: z
    .object({
      peso: z.number().positive(),
      altura: z.number().positive(),
      largura: z.number().positive(),
      comprimento: z.number().positive(),
    })
    .optional(),
  observacao: z.string().max(500).optional(),
  nota_fiscal: z
    .object({
      chave: z.string().max(60).optional(),
      numero: z.string().max(30).optional(),
      serie: z.string().max(10).optional(),
    })
    .optional(),
});

export const InventoryBatchAdjustSchema = z.object({
  adjustments: z
    .array(
      z.object({
        productId: z.string().uuid().optional(),
        sku: z.string().max(100).optional(),
        loteId: z.string().uuid().optional(),
        locationId: z.string().uuid().optional(),
        quantity: z.number().finite(),
        reason: z.string().max(500).optional(),
      }),
    )
    .min(1)
    .max(5_000),
  reference: z.string().max(200).optional(),
});

export const InventoryCountSchema = z.object({
  cycleId: z.string().uuid().optional(),
  locationId: z.string().uuid().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid().optional(),
        sku: z.string().max(100).optional(),
        counted: z.number().nonnegative().max(1e9),
      }),
    )
    .min(1)
    .max(10_000),
});

export const InventoryReconcileSchema = z.object({
  cycleId: z.string().uuid().optional(),
  autoApprove: z.boolean().optional(),
  threshold: z.number().nonnegative().max(1e6).optional(),
});

export const InventoryReleaseSchema = z.object({
  reservationId: z.string().uuid().optional(),
  orderId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
  quantity: z.number().positive().max(1e9).optional(),
});

export const InventorySnapshotSchema = z.object({
  scope: z.enum(["all", "location", "product", "category"]).optional(),
  locationId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
  category: z.string().max(100).optional(),
});

export const InventorySyncSchema = z.object({
  source: z.string().min(1).max(100),
  target: z.string().min(1).max(100).optional(),
  fullSync: z.boolean().optional(),
  since: z.string().max(40).optional(),
});

export const InventoryValuationSchema = z.object({
  method: z.enum(["FIFO", "LIFO", "AVG", "STANDARD"]).optional(),
  locationId: z.string().uuid().optional(),
  category: z.string().max(100).optional(),
  asOf: z.string().max(40).optional(),
});

// Generic permissive payload — for stub/utility functions.
// E-008: usa `safeParse` (não `refine`) porque o `audit-zod` contava `.safeParse(`
// em qualquer arquivo como contrato fechado, e 4 funções voltaram a ler o corpo
// sem schema próprio; o teto de 100KB continua igual.
export const GenericPayloadSchema = z.record(z.unknown()).refine(
  (v) => JSON.stringify(v).length <= 100_000,
  { message: "Payload too large (max 100KB)" },
);

// ── WebAuthn ──────────────────────────────────────────────
// As 4 funcoes de passkey sao as unicas, entre as 55 que usavam GenericPayloadSchema, que tem
// endpoint de verdade (as outras 51 nunca foram implantadas, ver decisao-edges.json). O corpo
// segue o formato PublicKeyCredentialJSON que o browser entrega a navigator.credentials.
export const WebAuthnCredentialSchema = z.object({
  id: z.string().min(8).max(2048),
  rawId: z.string().max(2048).optional(),
  type: z.string().max(40).optional(),
  response: z.object({
    clientDataJSON: z.string().max(16384).optional(),
    authenticatorData: z.string().max(16384).optional(),
    signature: z.string().max(8192).optional(),
    attestationObject: z.string().max(131072).optional(),
    // A UI envia userHandle como null quando o autenticador nao devolve handle.
    userHandle: z.string().max(512).nullable().optional(),
    publicKey: z.string().max(2048).optional(),
    transports: z.array(z.string().max(40)).max(10).optional(),
  }),
  transports: z.array(z.string().max(40)).max(10).optional(),
  clientExtensionResults: z.record(z.unknown()).optional(),
});

export const WebAuthnAuthOptionsSchema = z.object({
  email: z.string().email("E-mail inválido").max(255),
});

export const WebAuthnAuthVerifySchema = z.object({
  challengeId: z.string().uuid("Challenge inválido"),
  credential: WebAuthnCredentialSchema.extend({
    response: WebAuthnCredentialSchema.shape.response.extend({
      signature: z.string().min(8).max(8192),
    }),
  }),
});

export const WebAuthnRegisterOptionsSchema = z.object({
  deviceName: z.string().min(1).max(120).optional(),
});

export const WebAuthnRegisterVerifySchema = z.object({
  deviceName: z.string().min(1).max(120).optional(),
  credential: WebAuthnCredentialSchema.extend({
    response: WebAuthnCredentialSchema.shape.response.extend({
      clientDataJSON: z.string().min(16).max(16384),
      attestationObject: z.string().min(16).max(131072),
    }),
  }),
});

// external-db-bridge: union discriminada por action. `days_old` negativo ou string colocava o
// threshold do DELETE no futuro / em Invalid Date — o min(7) fecha os dois.
export const ExternalBridgeEmitSchema = z.object({
  action: z.literal("emit_telemetry"),
  payload: z.record(z.unknown()),
});
export const ExternalBridgeQuerySchema = z.object({
  action: z.literal("query_telemetry"),
  severity: z.enum(["all", "normal", "slow", "very_slow", "error"]).optional(),
  since: z.string().max(40).optional(),
  limit: z.number().int().min(1).max(500).optional(),
});
export const ExternalBridgeCleanupSchema = z.object({
  action: z.literal("cleanup_telemetry"),
  days_old: z.number().int().min(7).max(3650).default(7),
});
export const ExternalBridgeSchema = z.discriminatedUnion("action", [
  ExternalBridgeEmitSchema,
  ExternalBridgeQuerySchema,
  ExternalBridgeCleanupSchema,
]);

export const AuthSessionListSchema = z.object({
  userId: z.string().uuid().optional(),
  limit: z.number().int().min(1).max(500).optional(),
});
export const AuthSessionRevokeSchema = z.object({
  sessionId: z.string().min(1).max(200).optional(),
  userId: z.string().uuid().optional(),
  all: z.boolean().optional(),
});
export const AuthSocialLoginSchema = z.object({
  provider: z.enum(["google", "github", "azure", "facebook", "apple", "microsoft"]),
  token: z.string().min(1).max(4096).optional(),
  code: z.string().min(1).max(4096).optional(),
  redirectUrl: z.string().url().max(2048).optional(),
});
export const NfeActionSchema = z.object({
  chave: z.string().min(20).max(60).optional(),
  nfeId: z.string().uuid().optional(),
  justificativa: z.string().max(500).optional(),
  correcao: z.string().max(1000).optional(),
  cnpj: z.string().max(20).optional(),
  ambiente: z.enum(["producao", "homologacao"]).optional(),
  xml: z.string().max(2_000_000).optional(),
});
export const NotifyUserSchema = z.object({
  userId: z.string().uuid(),
  titulo: z.string().min(1).max(200),
  mensagem: z.string().min(1).max(2000),
  tipo: z.string().max(50).optional(),
  referencia_id: z.string().max(200).optional(),
  referencia_tipo: z.string().max(100).optional(),
});
export const NotifySlackSchema = z.object({
  channel: z.string().max(100).optional(),
  message: z.string().min(1).max(4000),
  webhook: z.string().url().max(2048).optional(),
  blocks: z.array(z.record(z.unknown())).max(50).optional(),
});
export const PackingActionSchema = z.object({
  orderId: z.string().uuid().optional(),
  packageId: z.string().uuid().optional(),
  motivo: z.string().max(500).optional(),
  itens: z.array(z.record(z.unknown())).max(1000).optional(),
});
export const ReportRangeSchema = z.object({
  data_inicio: z.string().min(4).max(40).optional(),
  data_fim: z.string().min(4).max(40).optional(),
  filtros: z.record(z.unknown()).optional(),
  limit: z.number().int().min(1).max(10_000).optional(),
});

/**
 * Formato legado de validação (objeto `{success,data}` / `{success:false,...}`).
 *
 * @deprecated Use `corpoValidado(req, schema)` de `_shared/envelope.ts`, que já
 * devolve a `Response` 422 no envelope único. Mantido apenas para compatibilidade
 * com as funções ainda não migradas.
 */
// Dois ajustes para o typecheck das 247 edges passar (F340):
//   1. `schema: z.ZodTypeAny` no lugar de `z.ZodSchema<T>`: o alias `ZodSchema<T>` e invariante em
//      `z.ZodType<T, ZodTypeDef, T>`, entao schema com `.default()` (input != output) ou `.refine()`
//      (vira `ZodEffects`) nao casava e estourava TS2589/TS2345.
//   2. `T` tem default `Record<string, unknown>`, e nao `unknown` derivado: quem chama sem o
//      argumento de tipo (`validateInput(Schema, raw)`) continua podendo acessar `v.data.campo`.
// Quando o schema nao for resolvido sozinho, a funcao chama `validateInput<z.infer<typeof X>>(...)`.
export function validateInput<T = Record<string, unknown>>(
  schema: z.ZodTypeAny,
  data: unknown,
): { success: true; data: T } | {
  success: false;
  error: string;
  details: Record<string, string[]>;
} {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return {
    success: false,
    error: "Validation failed",
    details: result.error.flatten().fieldErrors as Record<string, string[]>,
  };
}

/**
 * Compatibilidade para as funções que ainda serializam o objeto de
 * `validateInput` diretamente: devolve a `Response` 422 do envelope único,
 * sem mudar o retorno de `validateInput`.
 *
 *   const v = validateInput(Schema, raw);
 *   if (!v.success) return validateInputResponse(req, v, Schema);
 */
export function validateInputResponse<T>(
  req: Request,
  resultado: Exclude<ReturnType<typeof validateInput<T>>, { success: true }>,
  _schema?: z.ZodSchema<T>,
): Response {
  return semValidacao(req, resultado.details);
}

/** Payload da edge `stock-movement` (ações create_movement/get_balance/get_movements). */
export const StockMovementActionSchema = z.object({
  action: z.enum(["create_movement", "get_balance", "get_movements"]),
  data: z
    .object({
      produto_id: z.string().uuid().optional(),
      product_id: z.string().uuid().optional(),
      from_posicao_id: z.string().uuid().optional(),
      to_posicao_id: z.string().uuid().optional(),
      location_id: z.string().uuid().optional(),
      lote_id: z.string().uuid().nullish(),
      quantity: z.number().finite().optional(),
      type: z.enum([
        "entrada",
        "saida",
        "transferencia",
        "ajuste",
        "in",
        "out",
        "transfer",
        "adjustment",
      ]).optional(),
      descricao: z.string().max(500).nullish(),
      start_date: z.string().datetime({ offset: true }).optional(),
      end_date: z.string().datetime({ offset: true }).optional(),
      limit: z.number().int().min(1).max(500).optional(),
    })
    .default({}),
});

/** Notificações: `create | broadcast | mark_read | cleanup`. */
export const NotificationsSchema = z.object({
  action: z.enum(["create", "broadcast", "mark_read", "cleanup"]),
  data: z
    .object({
      user_id: z.string().uuid().optional(),
      tipo: z.enum(["info", "success", "warning", "error"]).optional(),
      type: z.string().max(40).optional(),
      titulo: z.string().min(1).max(200).optional(),
      title: z.string().min(1).max(200).optional(),
      mensagem: z.string().min(1).max(2000).optional(),
      message: z.string().min(1).max(2000).optional(),
      referencia_tipo: z.string().max(60).nullish(),
      referencia_id: z.string().max(120).nullish(),
      tenant_id: z.string().uuid().nullish(),
      notification_id: z.string().uuid().optional(),
      id: z.string().uuid().optional(),
      days_old: z.number().int().min(1).max(3650).optional(),
    })
    .default({}),
});

export const PickingAssignSchema = z.object({
  picking_id: z.string().uuid().optional(),
  tarefa_id: z.string().uuid().optional(),
  operador_id: z.string().uuid().optional(),
  picker_id: z.string().uuid().optional(),
  auto_assign: z.boolean().optional(),
  limite: z.number().int().min(1).max(50).optional(),
  /** Filial (`warehouse_id`) da chamada; ausente = só escopo de tenant. */
  warehouse_id: z.string().uuid().optional(),
  /** Só lê: devolve operadores com carga e o mapa de responsáveis, sem atribuir nada. */
  listar_operadores: z.boolean().optional(),
});

export const TransferStockSchema = z.object({
  productId: z.string().uuid("Produto inválido"),
  fromLocation: z.string().uuid("Posição de origem inválida"),
  toLocation: z.string().uuid("Posição de destino inválida"),
  quantity: z.number().int().positive("Quantidade deve ser positiva").max(1_000_000),
  userId: z.string().uuid().optional(),
});

export const WavePlanningSchema = z.object({
  zona: z.string().min(1).max(60).optional(),
  limite: z.number().int().min(1).max(1000).optional(),
  max_tarefas_por_onda: z.number().int().min(1).max(200).optional(),
  descricao: z.string().max(500).optional(),
});

export const WaveReleaseSchema = z.object({
  wave_id: z.string().uuid("Onda inválida"),
  released_by: z.string().uuid().optional(),
});

export const PackingStartSchema = z.object({
  order_id: z.string().uuid("Pedido inválido"),
  packer_id: z.string().uuid().optional(),
  station_id: z.string().max(60).optional(),
});

export const ReceivingPutawaySchema = z.object({
  receiving_id: z.string().uuid("Recebimento inválido"),
  items: z
    .array(
      z.object({
        receiving_item_id: z.string().uuid("Item do recebimento inválido"),
        location_id: z.string().uuid("Posição de destino inválida"),
        quantity: z.number().positive().max(1_000_000),
      }),
    )
    .min(1)
    .max(500),
  putaway_by: z.string().uuid().optional(),
  lote_id: z.string().uuid().optional(),
});

// ── Lote financeiro: cobranca, fatura, EDI e NF-e ─────────
export const PaymentCreateSchema = z.object({
  amount: z.number().positive().max(1_000_000_000),
  currency: z.string().length(3).optional(),
  method: z.enum(["pix", "boleto", "credit_card"]),
  customer: z.object({
    name: z.string().min(1).max(200),
    email: z.string().email(),
    document: z.string().min(11).max(20),
  }),
  description: z.string().max(500).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const InvoiceGenerateSchema = z.object({
  order_id: z.string().uuid(),
  customer: z.object({
    name: z.string().min(1).max(200),
    email: z.string().email(),
    document: z.string().min(11).max(20),
    address: z.string().max(500).optional(),
  }),
  items: z
    .array(
      z.object({
        description: z.string().min(1).max(300),
        quantity: z.number().positive(),
        unit_price: z.number().nonnegative(),
        total: z.number().nonnegative(),
      }),
    )
    .min(1)
    .max(500),
  due_date: z.string().max(40).optional(),
  notes: z.string().max(2000).optional(),
});

export const EdiProcessSchema = z.object({
  type: z.enum(["ORDERS", "INVOIC", "DESADV", "RECADV"]),
  format: z.enum(["EDIFACT", "X12"]).optional(),
  sender_id: z.string().min(1).max(100),
  receiver_id: z.string().min(1).max(100),
  content: z.string().min(1).max(1_000_000),
});

export const NfeProcessSchema = z.object({
  action: z.enum(["validate", "calculate", "generate"]),
  nfe_data: z
    .object({
      emitente: z.record(z.unknown()).optional(),
      destinatario: z.record(z.unknown()).optional(),
      itens: z.array(z.record(z.unknown())).max(5000).optional(),
      totais: z.record(z.unknown()).optional(),
    })
    .optional(),
});

export const ShippingManifestSchema = z.object({
  shipment_ids: z.array(z.string().uuid("Envio inválido")).min(1).max(500),
  carrier_id: z.string().uuid().optional(),
  vehicle_plate: z.string().max(12).optional(),
  driver_name: z.string().max(120).optional(),
  manifest_date: z.string().datetime().optional(),
});

export const SalesOrderSchema = z.object({
  cliente_id: z.string().uuid().optional(),
  cliente_nome: z.string().min(1, "Cliente é obrigatório").max(160),
  data_prometida: z.string().datetime().optional(),
  prioridade: z.number().int().min(0).max(10).optional(),
  observacoes: z.string().max(1000).optional(),
  itens: z
    .array(
      z.object({
        produto_id: z.string().uuid("Produto inválido"),
        quantidade: z.number().positive().max(1_000_000),
      }),
    )
    .min(1, "Pedido precisa de ao menos um item")
    .max(500),
});

export const PickingOptimizeSchema = z.object({
  order_ids: z.array(z.string().uuid("Pedido inválido")).min(1).max(100),
  strategy: z.enum(["zone", "product", "priority"]).optional(),
  lote_id: z.string().uuid().optional(),
});

// ── Replicação do catálogo mestre ─────────────────────────
export const ProdutosSyncSchema = z.object({
  modo: z.enum(["incremental", "completo"]).optional(),
  limite: z.coerce.number().int().min(1).max(20000).optional(),
});

// ── Sincronização dos cadastros-mestre (Singu + Departamento Pessoal) ──
export const MestresSyncSchema = z.object({
  tema: z
    .enum(["fornecedores", "clientes", "transportadoras", "colaboradores", "todos"])
    .optional(),
  modo: z.enum(["incremental", "completo"]).optional(),
  limite: z.coerce.number().int().min(1).max(20000).optional(),
});

// ── Previsão de demanda ───────────────────────────────────
// Corpo vazio = prever todos os produtos ativos; com produto_id = só aquele SKU.
export const PrevisaoDemandaSchema = z.object({
  produto_id: z.string().uuid("Produto inválido").optional(),
});

// ── Rastreio de lote ──────────────────────────────────────
// Move estoque com service role: quantity precisa ser numero positivo, nao texto.
export const LotTrackingSchema = z
  .object({
    action: z.enum(["create", "move", "consume", "history"]),
    lot_number: z.string().min(1, "Lote é obrigatório").max(120),
    product_id: z.string().uuid("Produto inválido").optional(),
    quantity: z.coerce.number().positive("Quantidade deve ser positiva").optional(),
    location: z.string().min(1).max(120).optional(),
    metadata: z.record(z.unknown()).optional(),
  })
  .refine((d) => d.action !== "create" || d.quantity !== undefined, {
    message: "create exige quantity",
    path: ["quantity"],
  })
  .refine((d) => d.action !== "move" || d.location !== undefined, {
    message: "move exige location",
    path: ["location"],
  })
  .refine((d) => d.action !== "consume" || d.quantity !== undefined, {
    message: "consume exige quantity",
    path: ["quantity"],
  });

// ── Alerta de divergência por fornecedor ──────────────────
// A tela escolhe UM fornecedor e envia tambem `divergencias`/`metricas` (usados so para
// exibir o resultado). Corpo vazio = analisa todos, que e como a funcao sempre rodou:
// antes o `fornecedor` era descartado em silencio e o alerta saia para todo mundo.
export const AlertaDivergenciaFornecedorSchema = z
  .object({
    fornecedor: z.string().trim().min(1, "Fornecedor obrigatório").max(160).optional(),
  })
  .passthrough();

// ── Bônus de XP por ação concluída ────────────────────────
// A quantidade vem do servidor (`_shared/xp.ts`); o cliente só diz o que fez.
// `referencia_id` e obrigatorio: e a chave que impede o mesmo bonus de ser creditado duas
// vezes quando o front repete a chamada (retry de rede, clique duplo, reabertura da tela).
export const GrantXpSchema = z.object({
  tipo: z.enum(["triagem_aprovada"]),
  referencia_id: z.string().uuid("Referência inválida"),
});

// --- E-mail transacional (send-email-alert) ----------------
// Chamada interna (service_role/cron) escolhe `to`; sessao admin nao escolhe (a funcao forca
// ALERT_EMAIL_TO). `.strict()`: campo fora do contrato e recusado em vez de ignorado em silencio --
// os dois chamadores atuais (alerta-divergencia-fornecedor e relatorios-agendados-enviar) mandam
// exatamente to/subject/html/tipo.
export const EmailAlertSchema = z
  .object({
    to: z.union([
      z.string().email("E-mail invalido"),
      z.array(z.string().email("E-mail invalido")).min(1),
    ]).optional(),
    subject: z.string().trim().min(1, "Assunto obrigatorio").max(200, "Assunto muito longo")
      .optional(),
    html: z.string().max(100000).optional(),
    tipo: z.enum(["divergencia_fornecedor", "relatorio_agendado"]).optional(),
  })
  .strict();

/** Corpo da edge `webhook-replay` (E-043): reprocessa UM evento de `webhook_events`. */
export const ReplaySchema = z
  .object({
    event_id: z.string().uuid(),
  })
  .strict();

// ── Webhooks de entrada versionados (contratos em `_shared/contracts/webhooks/`) ──
// Moram aqui, e nao no `index.ts` da funcao, porque o arquivo de contrato precisa importar o
// schema sem importar o handler -- importar o `index.ts` dispararia `Deno.serve` no carregamento
// e quebraria a varredura de `descobrirContratos`.

/**
 * Corpo de uma notificacao de rastreio da transportadora (`shipping-track-webhook`).
 * O evento e persistido em `shipments` nas mesmas colunas que `carrier-track` grava.
 */
export const ShippingTrackWebhookSchema = z.object({
  tracking_number: z.string().min(1).max(120),
  status: z.string().min(1).max(120),
  carrier: z.string().max(60).optional(),
  occurred_at: z.string().datetime({ offset: true }).optional(),
  /** Identificador do evento no emissor: permite deduplicar retries da transportadora. */
  event_id: z.string().max(120).optional(),
  description: z.string().max(500).optional(),
  location: z.string().max(200).optional(),
  events: z.array(z.record(z.unknown())).max(200).optional(),
});

/**
 * `shipping-track-webhook` v2: `status` fechado no mesmo vocabulario que `carrier-webhooks` usa.
 *
 * Por que a versao existe: as duas rotas gravam na MESMA coluna `shipments.current_status`
 * (`shipping-track-webhook/index.ts:165` e `carrier-webhooks/index.ts:122`), mas a v1 aceita
 * `z.string().max(120)` -- qualquer texto. O proprio `STATUS_RASTREIO_CARRIER` diz, no comentario
 * dele, que transportadora com vocabulario novo entra acrescentando valor na lista, "nao afrouxar
 * o campo". A v1 afrouxava. O efeito na tela: `IntegracaoTransportadoras.tsx:132` cai em
 * "desconhecido" para todo status que nao sabe ler.
 *
 * `"desconhecido"` entra no enum DESTA versao, e nao em `STATUS_RASTREIO_CARRIER`, para nao alargar
 * o que `carrier-webhooks` aceita. E a palavra que a propria tela ja usa, entao o `upcast` da v1
 * mapeia texto nao reconhecido para ela em vez de inventar um status de entrega.
 */
export const STATUS_RASTREIO_SHIPPING_V2 = [
  ...STATUS_RASTREIO_CARRIER,
  "desconhecido",
] as const;

export const ShippingTrackWebhookV2Schema = z.object({
  tracking_number: z.string().min(1).max(120),
  status: z.enum(STATUS_RASTREIO_SHIPPING_V2),
  /** Texto cru que a transportadora mandou, preservado para auditoria do que foi normalizado. */
  status_original: z.string().max(120).optional(),
  carrier: z.string().max(60).optional(),
  occurred_at: z.string().datetime({ offset: true }).optional(),
  event_id: z.string().max(120).optional(),
  description: z.string().max(500).optional(),
  location: z.string().max(200).optional(),
  events: z.array(z.record(z.unknown())).max(200).optional(),
});

/**
 * `webhook-receiver` v1: envelope minimo de um webhook generico de provedor externo.
 *
 * `source` e OPCIONAL aqui e cai no literal "webhook-receiver" quando falta. Isso joga os eventos
 * de todos os provedores debaixo da mesma origem, e `registrarEventoOuDuplicado` deduplica por
 * (source, external_id): dois provedores que usem o mesmo `event_id` colidem, e o segundo evento
 * vira "duplicado" em silencio. E a razao de existir a v2 -- esta versao fica para nao quebrar
 * emissor ja publicado.
 */
export const WebhookReceiverSchema = z.object({
  event: z.string().min(1).max(120),
  event_id: z.string().max(120).optional(),
  source: z.string().min(1).max(60).optional(),
  data: z.record(z.unknown()).optional(),
});

/**
 * `webhook-receiver` v2: mesma forma da v1 com `source` OBRIGATORIO, que e o que fecha a colisao
 * de `event_id` entre provedores descrita na v1. Formato canonico: o handler le so este, e o
 * payload v1 chega ate aqui pelo `upcast` do contrato.
 */
export const WebhookReceiverV2Schema = z.object({
  event: z.string().min(1).max(120),
  event_id: z.string().max(120).optional(),
  source: z.string().min(1).max(60),
  data: z.record(z.unknown()).optional(),
});

// ── Contratos das edges que voltaram a ler o corpo sem schema próprio ──
// E-008: cada `data` abaixo é exatamente o que o handler desestrutura.
export const LabelPrintSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("product_label"),
    data: z.object({
      product_id: z.string().uuid(),
      quantity: z.number().int().positive().max(1000).optional(),
      template: z.string().max(60).optional(),
    }),
  }),
  z.object({
    type: z.literal("location_label"),
    data: z.object({ location_id: z.string().uuid() }),
  }),
  z.object({
    type: z.literal("shipping_label"),
    data: z.object({ shipment_id: z.string().uuid() }),
  }),
]);

export const LocationUtilizationQuerySchema = z.object({
  zona: z.string().max(60).optional(),
  somente_ociosas: z.boolean().optional(),
  dias_ociosa: z.number().int().min(1).max(3650).optional(),
  limite: z.number().int().min(1).max(2000).optional(),
});

export const PackingRepackSchema = PackingActionSchema.extend({
  itens: z
    .array(
      z.object({
        produto_id: z.string().uuid(),
        quantidade: z.number().int().positive().max(1_000_000),
        de_package_id: z.string().uuid().optional(),
        para_package_id: z.string().uuid().optional(),
      }),
    )
    .min(1)
    .max(1000),
});

export const PackingSplitSchema = PackingActionSchema.extend({
  itens: z
    .array(
      z.object({
        produto_id: z.string().uuid(),
        quantidade: z.number().int().positive().max(1_000_000),
        package_id: z.string().uuid().optional(),
      }),
    )
    .min(1)
    .max(1000),
});

// ── Fila `job_queue` ──────────────────────────────────────
/** Tipos com executor real em `_shared/fila.ts`; enfileirar outro tipo e recusado na entrada. */
export const QueueJobTypeSchema = z.enum(["send_email", "generate_report", "sync_inventory"]);

export const QueueAddSchema = z.object({
  queue_name: z.string().min(1).max(100).optional(),
  job_type: QueueJobTypeSchema,
  payload: z.record(z.unknown()),
  priority: z.number().int().min(0).max(100).optional(),
  scheduled_at: z.string().datetime({ offset: true }).optional(),
  max_attempts: z.number().int().min(1).max(10).optional(),
});

export const QueueProcessSchema = z.object({
  limit: z.number().int().min(1).max(25).optional(),
  queue_name: z.string().min(1).max(100).optional(),
});

export const QueueJobIdSchema = z.object({
  id: z.string().uuid(),
});

// ── Recebimento: abrir carga e confirmar conferencia ──────
// F181: estas duas edges validavam com `GenericPayloadSchema` ("e um objeto") e depois liam
// campos especificos do corpo. Corpo sem `items` virava 500 no `items.map`; `received_quantity`
// negativo so era barrado pelo CHECK do banco, ja depois do update.
const ReceivingItemSchema = z.object({
  product_id: z.string().uuid("Produto invalido"),
  expected_quantity: z.number().int().min(0).max(1_000_000),
  lot_number: z.string().trim().max(120).optional(),
  expiration_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data invalida (AAAA-MM-DD)").optional(),
});

/** Corpo da edge `receiving-create`: abre um recebimento com os itens esperados. */
export const ReceivingCreateSchema = z.object({
  purchase_order_id: z.string().uuid().optional(),
  supplier_id: z.string().uuid("Fornecedor invalido"),
  expected_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data invalida (AAAA-MM-DD)"),
  items: z.array(ReceivingItemSchema).min(1, "Informe ao menos um item").max(500),
  notes: z.string().trim().max(1000).optional(),
});

const ReceivingConfirmItemSchema = z.object({
  item_id: z.string().uuid("Item invalido"),
  received_quantity: z.number().int().min(0).max(1_000_000),
  lot_number: z.string().trim().max(120).optional(),
  expiration_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data invalida (AAAA-MM-DD)").optional(),
  quality_status: z.enum(["approved", "rejected", "pending_inspection"]).optional(),
  notes: z.string().trim().max(1000).optional(),
});

/** Corpo da edge `receiving-confirm`: confere uma carga item a item. */
export const ReceivingConfirmSchema = z.object({
  receiving_id: z.string().uuid("Recebimento invalido"),
  items: z.array(ReceivingConfirmItemSchema).min(1).max(500),
});

/** Corpo da edge `queue-retry` (F181): reprocessa jobs `failed` de `job_queue`. */
export const QueueRetrySchema = z.object({
  job_id: z.string().uuid("Job invalido").optional(),
  max_retries: z.number().int().min(1).max(10).optional(),
  backoff_minutes: z.number().int().min(1).max(1440).optional(),
});

// ── Notificacao (push/SMS/WhatsApp) — F181 ──────────────
// Mesmo contrato do antigo `NotificationPushSchema` local de `notification-push`, agora
// compartilhado por `send-push`, `push-notification`, `send-sms`, `send-whatsapp` e
// `notification-whatsapp`; opcionalmente aponta para o registro de origem.
export const NotificacaoEnvioSchema = z.object({
  user_id: z.string().uuid().optional(),
  user_ids: z.array(z.string().uuid()).min(1).max(500).optional(),
  titulo: z.string().trim().min(1, "Titulo obrigatorio").max(200),
  corpo: z.string().max(2000).optional(),
  url: z.string().max(500).optional(),
  tag: z.string().max(100).optional(),
  referencia_tipo: z.string().max(80).optional(),
  referencia_id: z.string().uuid().optional(),
});

// SMS e WhatsApp: quem envia para fora informa o telefone. Só chamada interna pode, senão um usuário
// comum gastaria o crédito do provedor mandando mensagem para qualquer número.
export const MensagemExternaSchema = NotificacaoEnvioSchema.extend({
  telefone: z.string().max(30).optional(),
  modelo: z.string().trim().min(1).max(512).optional(),
  componentes: z.array(z.record(z.unknown())).max(10).optional(),
});

