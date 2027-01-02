export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      agv_devices: {
        Row: {
          ativo: boolean
          battery_pct: number | null
          created_at: string
          current_location: string | null
          endpoint: string | null
          id: string
          last_heartbeat_at: string | null
          manufacturer: string
          metadata: NonNullable<Json>
          model: string | null
          protocol: string
          serial_number: string
          status: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          battery_pct?: number | null
          created_at?: string
          current_location?: string | null
          endpoint?: string | null
          id?: string
          last_heartbeat_at?: string | null
          manufacturer: string
          metadata?: NonNullable<Json>
          model?: string | null
          protocol?: string
          serial_number: string
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          battery_pct?: number | null
          created_at?: string
          current_location?: string | null
          endpoint?: string | null
          id?: string
          last_heartbeat_at?: string | null
          manufacturer?: string
          metadata?: NonNullable<Json>
          model?: string | null
          protocol?: string
          serial_number?: string
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agv_devices_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      agv_missions: {
        Row: {
          actions: NonNullable<Json>
          completed_at: string | null
          created_at: string
          destino: string
          device_id: string | null
          dispatched_at: string | null
          error_message: string | null
          id: string
          mission_type: string
          nodes: NonNullable<Json>
          order_id: string | null
          origem: string | null
          prioridade: number
          progresso_pct: number
          requested_by: string | null
          started_at: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actions?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          destino: string
          device_id?: string | null
          dispatched_at?: string | null
          error_message?: string | null
          id?: string
          mission_type: string
          nodes?: NonNullable<Json>
          order_id?: string | null
          origem?: string | null
          prioridade?: number
          progresso_pct?: number
          requested_by?: string | null
          started_at?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          actions?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          destino?: string
          device_id?: string | null
          dispatched_at?: string | null
          error_message?: string | null
          id?: string
          mission_type?: string
          nodes?: NonNullable<Json>
          order_id?: string | null
          origem?: string | null
          prioridade?: number
          progresso_pct?: number
          requested_by?: string | null
          started_at?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agv_missions_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "agv_devices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agv_missions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ajustes_estoque: {
        Row: {
          aprovado_por: string | null
          created_at: string
          data_aprovacao: string | null
          diferenca: number | null
          id: string
          lote_id: string | null
          motivo: string
          observacoes: string | null
          operador_id: string
          posicao_id: string | null
          produto_id: string
          quantidade_anterior: number
          quantidade_nova: number
          status: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovado_por?: string | null
          created_at?: string
          data_aprovacao?: string | null
          diferenca?: never
          id?: string
          lote_id?: string | null
          motivo: string
          observacoes?: string | null
          operador_id: string
          posicao_id?: string | null
          produto_id: string
          quantidade_anterior: number
          quantidade_nova: number
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          aprovado_por?: string | null
          created_at?: string
          data_aprovacao?: string | null
          diferenca?: never
          id?: string
          lote_id?: string | null
          motivo?: string
          observacoes?: string | null
          operador_id?: string
          posicao_id?: string | null
          produto_id?: string
          quantidade_anterior?: number
          quantidade_nova?: number
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ajustes_estoque_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajustes_estoque_posicao_id_fkey"
            columns: ["posicao_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajustes_estoque_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajustes_estoque_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      alertas_config: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          id: string
          notificar_email: boolean | null
          notificar_push: boolean | null
          severidade: Database["public"]["Enums"]["severidade_alerta"]
          tenant_id: string
          threshold_dias: number | null
          threshold_valor: number | null
          tipo: Database["public"]["Enums"]["tipo_alerta"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          notificar_email?: boolean | null
          notificar_push?: boolean | null
          severidade?: Database["public"]["Enums"]["severidade_alerta"]
          tenant_id?: string
          threshold_dias?: number | null
          threshold_valor?: number | null
          tipo: Database["public"]["Enums"]["tipo_alerta"]
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          notificar_email?: boolean | null
          notificar_push?: boolean | null
          severidade?: Database["public"]["Enums"]["severidade_alerta"]
          tenant_id?: string
          threshold_dias?: number | null
          threshold_valor?: number | null
          tipo?: Database["public"]["Enums"]["tipo_alerta"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alertas_config_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      alertas_historico: {
        Row: {
          created_at: string
          dados_contexto: Json | null
          data_reconhecimento: string | null
          data_resolucao: string | null
          id: string
          lote_id: string | null
          mensagem: string
          posicao_id: string | null
          produto_id: string | null
          reconhecido_por: string | null
          resolvido_por: string | null
          severidade: Database["public"]["Enums"]["severidade_alerta"]
          status: Database["public"]["Enums"]["status_alerta"]
          tenant_id: string
          tipo: Database["public"]["Enums"]["tipo_alerta"]
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dados_contexto?: Json | null
          data_reconhecimento?: string | null
          data_resolucao?: string | null
          id?: string
          lote_id?: string | null
          mensagem: string
          posicao_id?: string | null
          produto_id?: string | null
          reconhecido_por?: string | null
          resolvido_por?: string | null
          severidade: Database["public"]["Enums"]["severidade_alerta"]
          status?: Database["public"]["Enums"]["status_alerta"]
          tenant_id?: string
          tipo: Database["public"]["Enums"]["tipo_alerta"]
          titulo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dados_contexto?: Json | null
          data_reconhecimento?: string | null
          data_resolucao?: string | null
          id?: string
          lote_id?: string | null
          mensagem?: string
          posicao_id?: string | null
          produto_id?: string | null
          reconhecido_por?: string | null
          resolvido_por?: string | null
          severidade?: Database["public"]["Enums"]["severidade_alerta"]
          status?: Database["public"]["Enums"]["status_alerta"]
          tenant_id?: string
          tipo?: Database["public"]["Enums"]["tipo_alerta"]
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alertas_historico_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_historico_posicao_id_fkey"
            columns: ["posicao_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_historico_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_historico_reconhecido_por_fkey"
            columns: ["reconhecido_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_historico_resolvido_por_fkey"
            columns: ["resolvido_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_historico_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_events: {
        Row: {
          event: string
          id: string
          properties: Json | null
          session_id: string | null
          timestamp: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          event: string
          id?: string
          properties?: Json | null
          session_id?: string | null
          timestamp?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          event?: string
          id?: string
          properties?: Json | null
          session_id?: string | null
          timestamp?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      aprovacoes_movimentacao: {
        Row: {
          aprovador_id: string | null
          created_at: string
          data_decisao: string | null
          data_solicitacao: string
          id: string
          lote_id: string | null
          motivo: string | null
          observacao_aprovador: string | null
          posicao_id: string | null
          produto_id: string | null
          quantidade: number
          solicitante_id: string
          status: string
          tenant_id: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovador_id?: string | null
          created_at?: string
          data_decisao?: string | null
          data_solicitacao?: string
          id?: string
          lote_id?: string | null
          motivo?: string | null
          observacao_aprovador?: string | null
          posicao_id?: string | null
          produto_id?: string | null
          quantidade?: number
          solicitante_id: string
          status?: string
          tenant_id?: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          aprovador_id?: string | null
          created_at?: string
          data_decisao?: string | null
          data_solicitacao?: string
          id?: string
          lote_id?: string | null
          motivo?: string | null
          observacao_aprovador?: string | null
          posicao_id?: string | null
          produto_id?: string | null
          quantidade?: number
          solicitante_id?: string
          status?: string
          tenant_id?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "aprovacoes_movimentacao_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aprovacoes_movimentacao_posicao_id_fkey"
            columns: ["posicao_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aprovacoes_movimentacao_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aprovacoes_movimentacao_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      armazens: {
        Row: {
          ativo: boolean
          capacidade_total: number | null
          cep: string | null
          cidade: string | null
          codigo: string
          created_at: string
          endereco: string | null
          estado: string | null
          id: string
          nome: string
          responsavel_id: string | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          capacidade_total?: number | null
          cep?: string | null
          cidade?: string | null
          codigo: string
          created_at?: string
          endereco?: string | null
          estado?: string | null
          id?: string
          nome: string
          responsavel_id?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          capacidade_total?: number | null
          cep?: string | null
          cidade?: string | null
          codigo?: string
          created_at?: string
          endereco?: string | null
          estado?: string | null
          id?: string
          nome?: string
          responsavel_id?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "armazens_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "armazens_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          created_at: string | null
          entity_id: string | null
          entity_label: string | null
          entity_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          new_values: Json | null
          old_values: Json | null
          tenant_id: string
          user_agent: string | null
          user_email: string | null
          user_id: string | null
          user_nome: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          entity_id?: string | null
          entity_label?: string | null
          entity_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          tenant_id?: string
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
          user_nome?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          entity_id?: string | null
          entity_label?: string | null
          entity_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          tenant_id?: string
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
          user_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      cadastros_contatos: {
        Row: {
          ativo: boolean
          cargo: string | null
          celular: string | null
          created_at: string
          email: string | null
          empresa_origem_id: string
          falta_nome: boolean | null
          id: string
          nome: string
          origem: string
          origem_atualizada_em: string | null
          origem_id: string
          sincronizado_em: string
          telefone: string | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cargo?: string | null
          celular?: string | null
          created_at?: string
          email?: string | null
          empresa_origem_id: string
          falta_nome?: boolean | null
          id?: string
          nome: string
          origem: string
          origem_atualizada_em?: string | null
          origem_id: string
          sincronizado_em?: string
          telefone?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cargo?: string | null
          celular?: string | null
          created_at?: string
          email?: string | null
          empresa_origem_id?: string
          falta_nome?: boolean | null
          id?: string
          nome?: string
          origem?: string
          origem_atualizada_em?: string | null
          origem_id?: string
          sincronizado_em?: string
          telefone?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cadastros_contatos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      cadastros_parceiros: {
        Row: {
          ativo: boolean
          created_at: string
          documento: string | null
          id: string
          inscricao_estadual: string | null
          logo_url: string | null
          nome: string
          nome_fantasia: string | null
          origem: string
          origem_atualizada_em: string | null
          origem_id: string
          papel: string
          razao_social: string | null
          sincronizado_em: string
          situacao_cadastral: string | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          documento?: string | null
          id?: string
          inscricao_estadual?: string | null
          logo_url?: string | null
          nome: string
          nome_fantasia?: string | null
          origem: string
          origem_atualizada_em?: string | null
          origem_id: string
          papel: string
          razao_social?: string | null
          sincronizado_em?: string
          situacao_cadastral?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          documento?: string | null
          id?: string
          inscricao_estadual?: string | null
          logo_url?: string | null
          nome?: string
          nome_fantasia?: string | null
          origem?: string
          origem_atualizada_em?: string | null
          origem_id?: string
          papel?: string
          razao_social?: string | null
          sincronizado_em?: string
          situacao_cadastral?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cadastros_parceiros_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      categorias: {
        Row: {
          ativo: boolean
          cor: string | null
          created_at: string
          descricao: string | null
          icone: string | null
          id: string
          nome: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          descricao?: string | null
          icone?: string | null
          id?: string
          nome: string
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          descricao?: string | null
          icone?: string | null
          id?: string
          nome?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categorias_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      checkpoints_zona: {
        Row: {
          created_at: string
          id: string
          lote_id: string | null
          observacoes: string | null
          operador_id: string
          posicao_id: string | null
          produto_id: string | null
          quantidade: number
          tenant_id: string
          tipo: string
          zona: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lote_id?: string | null
          observacoes?: string | null
          operador_id: string
          posicao_id?: string | null
          produto_id?: string | null
          quantidade?: number
          tenant_id?: string
          tipo?: string
          zona: string
        }
        Update: {
          created_at?: string
          id?: string
          lote_id?: string | null
          observacoes?: string | null
          operador_id?: string
          posicao_id?: string | null
          produto_id?: string | null
          quantidade?: number
          tenant_id?: string
          tipo?: string
          zona?: string
        }
        Relationships: [
          {
            foreignKeyName: "checkpoints_zona_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkpoints_zona_posicao_id_fkey"
            columns: ["posicao_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkpoints_zona_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkpoints_zona_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          arquivado_em: string | null
          ativo: boolean
          cep: string | null
          cidade: string | null
          cpf_cnpj: string | null
          created_at: string
          email: string | null
          endereco: string | null
          estado: string | null
          id: string
          nome: string
          telefone: string | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivado_em?: string | null
          ativo?: boolean
          cep?: string | null
          cidade?: string | null
          cpf_cnpj?: string | null
          created_at?: string
          email?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          nome: string
          telefone?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          arquivado_em?: string | null
          ativo?: boolean
          cep?: string | null
          cidade?: string | null
          cpf_cnpj?: string | null
          created_at?: string
          email?: string | null
          endereco?: string | null
          estado?: string | null
          id?: string
          nome?: string
          telefone?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clientes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      colaboradores_espelho: {
        Row: {
          ativo: boolean
          cargo: string | null
          cpf: string | null
          created_at: string
          data_admissao: string | null
          data_demissao: string | null
          departamento: string | null
          email: string | null
          empresa_origem_id: string
          id: string
          matricula: string | null
          nome: string
          nome_social: string | null
          origem: string
          origem_atualizada_em: string | null
          origem_id: string
          sincronizado_em: string
          telefone: string | null
          tipo_contrato: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cargo?: string | null
          cpf?: string | null
          created_at?: string
          data_admissao?: string | null
          data_demissao?: string | null
          departamento?: string | null
          email?: string | null
          empresa_origem_id: string
          id?: string
          matricula?: string | null
          nome: string
          nome_social?: string | null
          origem: string
          origem_atualizada_em?: string | null
          origem_id: string
          sincronizado_em?: string
          telefone?: string | null
          tipo_contrato?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cargo?: string | null
          cpf?: string | null
          created_at?: string
          data_admissao?: string | null
          data_demissao?: string | null
          departamento?: string | null
          email?: string | null
          empresa_origem_id?: string
          id?: string
          matricula?: string | null
          nome?: string
          nome_social?: string | null
          origem?: string
          origem_atualizada_em?: string | null
          origem_id?: string
          sincronizado_em?: string
          telefone?: string | null
          tipo_contrato?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      comprovantes_entrega: {
        Row: {
          assinatura_url: string | null
          created_at: string
          data_entrega: string | null
          data_reagendamento: string | null
          foto_entrega_url: string | null
          id: string
          latitude: number | null
          longitude: number | null
          motivo_recusa: string | null
          observacoes: string | null
          recebedor_documento: string | null
          recebedor_nome: string | null
          romaneio_id: string
          romaneio_item_id: string | null
          status: Database["public"]["Enums"]["status_entrega"]
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assinatura_url?: string | null
          created_at?: string
          data_entrega?: string | null
          data_reagendamento?: string | null
          foto_entrega_url?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          motivo_recusa?: string | null
          observacoes?: string | null
          recebedor_documento?: string | null
          recebedor_nome?: string | null
          romaneio_id: string
          romaneio_item_id?: string | null
          status?: Database["public"]["Enums"]["status_entrega"]
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          assinatura_url?: string | null
          created_at?: string
          data_entrega?: string | null
          data_reagendamento?: string | null
          foto_entrega_url?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          motivo_recusa?: string | null
          observacoes?: string | null
          recebedor_documento?: string | null
          recebedor_nome?: string | null
          romaneio_id?: string
          romaneio_item_id?: string | null
          status?: Database["public"]["Enums"]["status_entrega"]
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comprovantes_entrega_romaneio_id_fkey"
            columns: ["romaneio_id"]
            isOneToOne: false
            referencedRelation: "romaneios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprovantes_entrega_romaneio_item_id_fkey"
            columns: ["romaneio_item_id"]
            isOneToOne: false
            referencedRelation: "romaneio_itens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comprovantes_entrega_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      conquistas_definicoes: {
        Row: {
          ativo: boolean
          categoria: string
          codigo: string
          created_at: string
          criterio: string
          descricao: string
          icone: string
          id: string
          meta: number | null
          nome: string
          pontos: number
          raridade: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria?: string
          codigo: string
          created_at?: string
          criterio: string
          descricao: string
          icone?: string
          id?: string
          meta?: number | null
          nome: string
          pontos?: number
          raridade?: string
          tenant_id?: string
        }
        Update: {
          ativo?: boolean
          categoria?: string
          codigo?: string
          created_at?: string
          criterio?: string
          descricao?: string
          icone?: string
          id?: string
          meta?: number | null
          nome?: string
          pontos?: number
          raridade?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conquistas_definicoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      conquistas_usuarios: {
        Row: {
          conquista_id: string
          created_at: string
          data_desbloqueio: string | null
          desbloqueada: boolean
          id: string
          progresso: number
          tenant_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conquista_id: string
          created_at?: string
          data_desbloqueio?: string | null
          desbloqueada?: boolean
          id?: string
          progresso?: number
          tenant_id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          conquista_id?: string
          created_at?: string
          data_desbloqueio?: string | null
          desbloqueada?: boolean
          id?: string
          progresso?: number
          tenant_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conquistas_usuarios_conquista_id_fkey"
            columns: ["conquista_id"]
            isOneToOne: false
            referencedRelation: "conquistas_definicoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conquistas_usuarios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      convites_usuario: {
        Row: {
          aceito_em: string | null
          cancelado_em: string | null
          convidado_por: string | null
          criado_em: string
          email: string
          erro: string | null
          id: string
          nome: string | null
          papel_origem: string | null
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          aceito_em?: string | null
          cancelado_em?: string | null
          convidado_por?: string | null
          criado_em?: string
          email: string
          erro?: string | null
          id?: string
          nome?: string | null
          papel_origem?: string | null
          role?: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          aceito_em?: string | null
          cancelado_em?: string | null
          convidado_por?: string | null
          criado_em?: string
          email?: string
          erro?: string | null
          id?: string
          nome?: string | null
          papel_origem?: string | null
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      custodia_transferencias: {
        Row: {
          assinatura_destino: boolean
          assinatura_origem: boolean
          confirmado_em: string | null
          created_at: string
          id: string
          lote_id: string | null
          motivo: string | null
          observacoes: string | null
          operador_destino_id: string
          operador_origem_id: string
          produto_id: string | null
          quantidade: number
          status: string
          tenant_id: string
          zona_destino: string
          zona_origem: string
        }
        ComputedFields: never
        Insert: {
          assinatura_destino?: boolean
          assinatura_origem?: boolean
          confirmado_em?: string | null
          created_at?: string
          id?: string
          lote_id?: string | null
          motivo?: string | null
          observacoes?: string | null
          operador_destino_id: string
          operador_origem_id: string
          produto_id?: string | null
          quantidade?: number
          status?: string
          tenant_id?: string
          zona_destino: string
          zona_origem: string
        }
        Update: {
          assinatura_destino?: boolean
          assinatura_origem?: boolean
          confirmado_em?: string | null
          created_at?: string
          id?: string
          lote_id?: string | null
          motivo?: string | null
          observacoes?: string | null
          operador_destino_id?: string
          operador_origem_id?: string
          produto_id?: string | null
          quantidade?: number
          status?: string
          tenant_id?: string
          zona_destino?: string
          zona_origem?: string
        }
        Relationships: [
          {
            foreignKeyName: "custodia_transferencias_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "custodia_transferencias_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "custodia_transferencias_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      db_health_snapshots: {
        Row: {
          created_at: string
          deadlocks: number
          id: string
          wal_bytes: number
          xact_commit: number
          xact_rollback: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deadlocks?: number
          id?: string
          wal_bytes?: number
          xact_commit?: number
          xact_rollback?: number
        }
        Update: {
          created_at?: string
          deadlocks?: number
          id?: string
          wal_bytes?: number
          xact_commit?: number
          xact_rollback?: number
        }
        Relationships: []
      }
      desafios_diarios: {
        Row: {
          ativo: boolean
          created_at: string
          data_ativo: string
          descricao: string
          dificuldade: string
          id: string
          meta: number
          tenant_id: string
          tipo: string
          titulo: string
          xp_recompensa: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          data_ativo: string
          descricao: string
          dificuldade?: string
          id?: string
          meta: number
          tenant_id?: string
          tipo: string
          titulo: string
          xp_recompensa?: number
        }
        Update: {
          ativo?: boolean
          created_at?: string
          data_ativo?: string
          descricao?: string
          dificuldade?: string
          id?: string
          meta?: number
          tenant_id?: string
          tipo?: string
          titulo?: string
          xp_recompensa?: number
        }
        Relationships: [
          {
            foreignKeyName: "desafios_diarios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      desafios_usuarios: {
        Row: {
          concluido: boolean
          created_at: string
          data_conclusao: string | null
          desafio_id: string
          id: string
          progresso: number
          tenant_id: string
          updated_at: string
          user_id: string
          xp_coletado: boolean
        }
        ComputedFields: never
        Insert: {
          concluido?: boolean
          created_at?: string
          data_conclusao?: string | null
          desafio_id: string
          id?: string
          progresso?: number
          tenant_id?: string
          updated_at?: string
          user_id: string
          xp_coletado?: boolean
        }
        Update: {
          concluido?: boolean
          created_at?: string
          data_conclusao?: string | null
          desafio_id?: string
          id?: string
          progresso?: number
          tenant_id?: string
          updated_at?: string
          user_id?: string
          xp_coletado?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "desafios_usuarios_desafio_id_fkey"
            columns: ["desafio_id"]
            isOneToOne: false
            referencedRelation: "desafios_diarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "desafios_usuarios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      entity_versions: {
        Row: {
          change_summary: string | null
          change_type: string
          changed_at: string
          changed_by: string | null
          data: NonNullable<Json>
          diff: Json | null
          entity_id: string
          entity_type: string
          id: string
          tenant_id: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          change_summary?: string | null
          change_type?: string
          changed_at?: string
          changed_by?: string | null
          data: NonNullable<Json>
          diff?: Json | null
          entity_id: string
          entity_type: string
          id?: string
          tenant_id?: string
          version_number: number
        }
        Update: {
          change_summary?: string | null
          change_type?: string
          changed_at?: string
          changed_by?: string | null
          data?: NonNullable<Json>
          diff?: Json | null
          entity_id?: string
          entity_type?: string
          id?: string
          tenant_id?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "entity_versions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      estoque_posicao: {
        Row: {
          created_at: string
          data_entrada: string
          id: string
          lote_id: string | null
          posicao_id: string
          produto_id: string
          quantidade: number
          tenant_id: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_entrada?: string
          id?: string
          lote_id?: string | null
          posicao_id: string
          produto_id: string
          quantidade?: number
          tenant_id?: string
          updated_at?: string
          version?: number
        }
        Update: {
          created_at?: string
          data_entrada?: string
          id?: string
          lote_id?: string | null
          posicao_id?: string
          produto_id?: string
          quantidade?: number
          tenant_id?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "estoque_posicao_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estoque_posicao_posicao_id_fkey"
            columns: ["posicao_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estoque_posicao_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estoque_posicao_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_destinos: {
        Row: {
          ativo: boolean
          criado_em: string
          max_tentativas: number
          nome: string
          nome_chave: string
          segredo_env: string
          tipos: string[]
          url: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          criado_em?: string
          max_tentativas?: number
          nome: string
          nome_chave?: string
          segredo_env: string
          tipos?: string[]
          url: string
        }
        Update: {
          ativo?: boolean
          criado_em?: string
          max_tentativas?: number
          nome?: string
          nome_chave?: string
          segredo_env?: string
          tipos?: string[]
          url?: string
        }
        Relationships: []
      }
      evento_inbox: {
        Row: {
          dados: NonNullable<Json>
          evento_id: string
          ids: NonNullable<Json>
          ocorrido_em: string | null
          origem: string | null
          processado_em: string | null
          recebido_em: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          dados?: NonNullable<Json>
          evento_id: string
          ids?: NonNullable<Json>
          ocorrido_em?: string | null
          origem?: string | null
          processado_em?: string | null
          recebido_em?: string
          tipo: string
        }
        Update: {
          dados?: NonNullable<Json>
          evento_id?: string
          ids?: NonNullable<Json>
          ocorrido_em?: string | null
          origem?: string | null
          processado_em?: string | null
          recebido_em?: string
          tipo?: string
        }
        Relationships: []
      }
      evento_inbox_erros: {
        Row: {
          erro: string
          evento_id: string
          primeiro_em: string
          resolvido_em: string | null
          tentativas: number
          tipo: string
          ultimo_em: string
        }
        ComputedFields: never
        Insert: {
          erro: string
          evento_id: string
          primeiro_em?: string
          resolvido_em?: string | null
          tentativas?: number
          tipo: string
          ultimo_em?: string
        }
        Update: {
          erro?: string
          evento_id?: string
          primeiro_em?: string
          resolvido_em?: string | null
          tentativas?: number
          tipo?: string
          ultimo_em?: string
        }
        Relationships: [
          {
            foreignKeyName: "evento_inbox_erros_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: true
            referencedRelation: "evento_inbox"
            referencedColumns: ["evento_id"]
          },
        ]
      }
      evento_publicacao_falha: {
        Row: {
          chave_negocio: string | null
          criado_em: string
          evento_id: string | null
          id: number
          motivo: string
          origem: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          chave_negocio?: string | null
          criado_em?: string
          evento_id?: string | null
          id?: number
          motivo: string
          origem?: string | null
          tipo: string
        }
        Update: {
          chave_negocio?: string | null
          criado_em?: string
          evento_id?: string | null
          id?: number
          motivo?: string
          origem?: string | null
          tipo?: string
        }
        Relationships: []
      }
      eventos_picking: {
        Row: {
          correto: boolean | null
          created_at: string
          data_fim: string | null
          data_inicio: string
          id: string
          observacoes: string | null
          operador_id: string | null
          posicao_id: string | null
          produto_id: string | null
          quantidade_separada: number
          quantidade_solicitada: number
          tarefa_id: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          correto?: boolean | null
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          id?: string
          observacoes?: string | null
          operador_id?: string | null
          posicao_id?: string | null
          produto_id?: string | null
          quantidade_separada: number
          quantidade_solicitada: number
          tarefa_id?: string | null
          tenant_id?: string
        }
        Update: {
          correto?: boolean | null
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          id?: string
          observacoes?: string | null
          operador_id?: string | null
          posicao_id?: string | null
          produto_id?: string | null
          quantidade_separada?: number
          quantidade_solicitada?: number
          tarefa_id?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_picking_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_picking_posicao_id_fkey"
            columns: ["posicao_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_picking_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_picking_tarefa_id_fkey"
            columns: ["tarefa_id"]
            isOneToOne: false
            referencedRelation: "tarefas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_picking_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos_triagem: {
        Row: {
          amostragem: Json | null
          checklist: Json | null
          created_at: string
          data_fim: string | null
          data_inicio: string
          fila: string
          fotos: string[] | null
          id: string
          lote_id: string | null
          observacoes: string | null
          operador_id: string | null
          produto_id: string | null
          quantidade_aprovada: number | null
          quantidade_conserto: number | null
          quantidade_liberada: number | null
          quantidade_recebida: number | null
          quantidade_reprovada: number | null
          repescagem: number
          resultado: string | null
          tempo_segundos: number | null
          tenant_id: string
          teste_funcional_obs: string | null
          teste_funcional_ok: boolean | null
          triagem_origem_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amostragem?: Json | null
          checklist?: Json | null
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          fila?: string
          fotos?: string[] | null
          id?: string
          lote_id?: string | null
          observacoes?: string | null
          operador_id?: string | null
          produto_id?: string | null
          quantidade_aprovada?: number | null
          quantidade_conserto?: number | null
          quantidade_liberada?: number | null
          quantidade_recebida?: number | null
          quantidade_reprovada?: number | null
          repescagem?: number
          resultado?: string | null
          tempo_segundos?: number | null
          tenant_id?: string
          teste_funcional_obs?: string | null
          teste_funcional_ok?: boolean | null
          triagem_origem_id?: string | null
          updated_at?: string
        }
        Update: {
          amostragem?: Json | null
          checklist?: Json | null
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          fila?: string
          fotos?: string[] | null
          id?: string
          lote_id?: string | null
          observacoes?: string | null
          operador_id?: string | null
          produto_id?: string | null
          quantidade_aprovada?: number | null
          quantidade_conserto?: number | null
          quantidade_liberada?: number | null
          quantidade_recebida?: number | null
          quantidade_reprovada?: number | null
          repescagem?: number
          resultado?: string | null
          tempo_segundos?: number | null
          tenant_id?: string
          teste_funcional_obs?: string | null
          teste_funcional_ok?: boolean | null
          triagem_origem_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_triagem_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_triagem_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_triagem_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_triagem_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_triagem_triagem_origem_id_fkey"
            columns: ["triagem_origem_id"]
            isOneToOne: false
            referencedRelation: "eventos_triagem"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          active: boolean
          description: string | null
          enabled: boolean
          key: string
          updated_at: string
          updated_by: string | null
          value: Json | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          description?: string | null
          enabled?: boolean
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: Json | null
        }
        Update: {
          active?: boolean
          description?: string | null
          enabled?: boolean
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json | null
        }
        Relationships: []
      }
      fornecedor_scores: {
        Row: {
          created_at: string
          entregas_conformes: number
          entregas_divergentes: number
          fornecedor: string
          id: string
          lead_time_medio_dias: number | null
          score: number | null
          tenant_id: string
          total_entregas: number
          ultima_entrega: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entregas_conformes?: number
          entregas_divergentes?: number
          fornecedor: string
          id?: string
          lead_time_medio_dias?: number | null
          score?: number | null
          tenant_id?: string
          total_entregas?: number
          ultima_entrega?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          entregas_conformes?: number
          entregas_divergentes?: number
          fornecedor?: string
          id?: string
          lead_time_medio_dias?: number | null
          score?: number | null
          tenant_id?: string
          total_entregas?: number
          ultima_entrega?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fornecedor_scores_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      gamificacao_loja: {
        Row: {
          ativo: boolean | null
          categoria: string | null
          created_at: string | null
          descricao: string | null
          estoque: number | null
          id: string
          imagem_url: string | null
          nome: string
          preco: number
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          categoria?: string | null
          created_at?: string | null
          descricao?: string | null
          estoque?: number | null
          id?: string
          imagem_url?: string | null
          nome: string
          preco: number
          tenant_id?: string
        }
        Update: {
          ativo?: boolean | null
          categoria?: string | null
          created_at?: string | null
          descricao?: string | null
          estoque?: number | null
          id?: string
          imagem_url?: string | null
          nome?: string
          preco?: number
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gamificacao_loja_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      gamificacao_transacoes: {
        Row: {
          data_compra: string | null
          id: string
          item_id: string | null
          tenant_id: string
          user_id: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          data_compra?: string | null
          id?: string
          item_id?: string | null
          tenant_id?: string
          user_id?: string | null
          valor: number
        }
        Update: {
          data_compra?: string | null
          id?: string
          item_id?: string | null
          tenant_id?: string
          user_id?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "gamificacao_transacoes_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "gamificacao_loja"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gamificacao_transacoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      gamificacao_usuarios: {
        Row: {
          created_at: string
          id: string
          nivel: number
          pontos: number | null
          tenant_id: string
          updated_at: string
          user_id: string
          xp_proximo_nivel: number
          xp_total: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nivel?: number
          pontos?: number | null
          tenant_id?: string
          updated_at?: string
          user_id: string
          xp_proximo_nivel?: number
          xp_total?: number
        }
        Update: {
          created_at?: string
          id?: string
          nivel?: number
          pontos?: number | null
          tenant_id?: string
          updated_at?: string
          user_id?: string
          xp_proximo_nivel?: number
          xp_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "gamificacao_usuarios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      geo_whitelist: {
        Row: {
          country_code: string
          country_name: string
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
        }
        ComputedFields: never
        Insert: {
          country_code: string
          country_name: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
        }
        Update: {
          country_code?: string
          country_name?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
        }
        Relationships: []
      }
      inspecoes_qualidade: {
        Row: {
          created_at: string | null
          fotos: string[] | null
          id: string
          inspecionado_por: string | null
          lote_id: string | null
          observacoes: string | null
          pontuacao: number | null
          resultado: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          fotos?: string[] | null
          id?: string
          inspecionado_por?: string | null
          lote_id?: string | null
          observacoes?: string | null
          pontuacao?: number | null
          resultado: string
          tenant_id?: string
        }
        Update: {
          created_at?: string | null
          fotos?: string[] | null
          id?: string
          inspecionado_por?: string | null
          lote_id?: string | null
          observacoes?: string | null
          pontuacao?: number | null
          resultado?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inspecoes_qualidade_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inspecoes_qualidade_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      historico_reposicao: {
        Row: {
          criado_em: string
          id: string
          product_id: string | null
          quantidade_ajustada: number | null
          quantidade_sugerida: number | null
          status_anterior: string | null
          status_novo: string
          suggestion_id: string
          tenant_id: string
          usuario_id: string | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          id?: string
          product_id?: string | null
          quantidade_ajustada?: number | null
          quantidade_sugerida?: number | null
          status_anterior?: string | null
          status_novo: string
          suggestion_id: string
          tenant_id?: string
          usuario_id?: string | null
        }
        Update: {
          criado_em?: string
          id?: string
          product_id?: string | null
          quantidade_ajustada?: number | null
          quantidade_sugerida?: number | null
          status_anterior?: string | null
          status_novo?: string
          suggestion_id?: string
          tenant_id?: string
          usuario_id?: string | null
        }
        Relationships: []
      }
      integration_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          integration: string
          request: Json | null
          response: Json | null
          status: string | null
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          integration: string
          request?: Json | null
          response?: Json | null
          status?: string | null
          tenant_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          integration?: string
          request?: Json | null
          response?: Json | null
          status?: string | null
          tenant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "integration_logs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      inventario_ciclos: {
        Row: {
          acuracidade: number | null
          created_at: string
          data_agendada: string
          data_fim: string | null
          data_inicio: string | null
          descricao: string | null
          divergencias_encontradas: number | null
          id: string
          nome: string
          observacoes: string | null
          porta_palete_alvo: string | null
          posicoes_contadas: number | null
          responsavel_id: string | null
          status: Database["public"]["Enums"]["status_ciclo_inventario"]
          tenant_id: string
          tipo: string
          total_posicoes: number | null
          updated_at: string
          zona_alvo: string | null
        }
        ComputedFields: never
        Insert: {
          acuracidade?: number | null
          created_at?: string
          data_agendada: string
          data_fim?: string | null
          data_inicio?: string | null
          descricao?: string | null
          divergencias_encontradas?: number | null
          id?: string
          nome: string
          observacoes?: string | null
          porta_palete_alvo?: string | null
          posicoes_contadas?: number | null
          responsavel_id?: string | null
          status?: Database["public"]["Enums"]["status_ciclo_inventario"]
          tenant_id?: string
          tipo?: string
          total_posicoes?: number | null
          updated_at?: string
          zona_alvo?: string | null
        }
        Update: {
          acuracidade?: number | null
          created_at?: string
          data_agendada?: string
          data_fim?: string | null
          data_inicio?: string | null
          descricao?: string | null
          divergencias_encontradas?: number | null
          id?: string
          nome?: string
          observacoes?: string | null
          porta_palete_alvo?: string | null
          posicoes_contadas?: number | null
          responsavel_id?: string | null
          status?: Database["public"]["Enums"]["status_ciclo_inventario"]
          tenant_id?: string
          tipo?: string
          total_posicoes?: number | null
          updated_at?: string
          zona_alvo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventario_ciclos_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_ciclos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      inventario_config: {
        Row: {
          alerta_posicao_ociosa_dias: number | null
          alerta_vencimento_dias: number | null
          frequencia_zona_a: number | null
          frequencia_zona_b: number | null
          frequencia_zona_c: number | null
          id: string
          meta_acuracidade: number
          tenant_id: string
          threshold_divergencia: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alerta_posicao_ociosa_dias?: number | null
          alerta_vencimento_dias?: number | null
          frequencia_zona_a?: number | null
          frequencia_zona_b?: number | null
          frequencia_zona_c?: number | null
          id?: string
          meta_acuracidade?: number
          tenant_id?: string
          threshold_divergencia?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          alerta_posicao_ociosa_dias?: number | null
          alerta_vencimento_dias?: number | null
          frequencia_zona_a?: number | null
          frequencia_zona_b?: number | null
          frequencia_zona_c?: number | null
          id?: string
          meta_acuracidade?: number
          tenant_id?: string
          threshold_divergencia?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventario_config_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_config_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inventario_contagens: {
        Row: {
          ajustado_por: string | null
          ajuste_realizado: boolean | null
          ciclo_id: string
          contado_por: string | null
          created_at: string
          data_ajuste: string | null
          data_contagem: string | null
          data_recontagem: string | null
          id: string
          justificativa_ajuste: string | null
          lote_id: string | null
          observacoes: string | null
          posicao_id: string
          produto_id: string | null
          quantidade_contada: number | null
          quantidade_recontada: number | null
          quantidade_sistema: number
          recontado_por: string | null
          recontagem_necessaria: boolean | null
          status: Database["public"]["Enums"]["status_contagem"]
          tenant_id: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          ajustado_por?: string | null
          ajuste_realizado?: boolean | null
          ciclo_id: string
          contado_por?: string | null
          created_at?: string
          data_ajuste?: string | null
          data_contagem?: string | null
          data_recontagem?: string | null
          id?: string
          justificativa_ajuste?: string | null
          lote_id?: string | null
          observacoes?: string | null
          posicao_id: string
          produto_id?: string | null
          quantidade_contada?: number | null
          quantidade_recontada?: number | null
          quantidade_sistema?: number
          recontado_por?: string | null
          recontagem_necessaria?: boolean | null
          status?: Database["public"]["Enums"]["status_contagem"]
          tenant_id?: string
          updated_at?: string
          version?: number
        }
        Update: {
          ajustado_por?: string | null
          ajuste_realizado?: boolean | null
          ciclo_id?: string
          contado_por?: string | null
          created_at?: string
          data_ajuste?: string | null
          data_contagem?: string | null
          data_recontagem?: string | null
          id?: string
          justificativa_ajuste?: string | null
          lote_id?: string | null
          observacoes?: string | null
          posicao_id?: string
          produto_id?: string | null
          quantidade_contada?: number | null
          quantidade_recontada?: number | null
          quantidade_sistema?: number
          recontado_por?: string | null
          recontagem_necessaria?: boolean | null
          status?: Database["public"]["Enums"]["status_contagem"]
          tenant_id?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "inventario_contagens_ajustado_por_fkey"
            columns: ["ajustado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_contagens_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "inventario_ciclos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_contagens_contado_por_fkey"
            columns: ["contado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_contagens_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_contagens_posicao_id_fkey"
            columns: ["posicao_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_contagens_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_contagens_recontado_por_fkey"
            columns: ["recontado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventario_contagens_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_lots: {
        Row: {
          batch_number: string
          created_at: string | null
          id: string
          location: string | null
          metadata: Json | null
          product_id: string | null
          quantity: number | null
          received_at: string | null
          status: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          batch_number: string
          created_at?: string | null
          id?: string
          location?: string | null
          metadata?: Json | null
          product_id?: string | null
          quantity?: number | null
          received_at?: string | null
          status?: string | null
          tenant_id?: string
        }
        Update: {
          batch_number?: string
          created_at?: string | null
          id?: string
          location?: string | null
          metadata?: Json | null
          product_id?: string | null
          quantity?: number | null
          received_at?: string | null
          status?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_lots_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_lots_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ip_whitelist: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          expires_at: string | null
          id: string
          ip_address: unknown
          is_active: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string
          ip_address: unknown
          is_active?: boolean
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          expires_at?: string | null
          id?: string
          ip_address?: unknown
          is_active?: boolean
        }
        Relationships: []
      }
      job_queue: {
        Row: {
          attempts: number
          completed_at: string | null
          created_at: string
          created_by: string | null
          error: string | null
          id: string
          job_type: string
          max_attempts: number
          payload: NonNullable<Json>
          priority: number
          queue_name: string
          result: Json | null
          scheduled_at: string
          started_at: string | null
          status: string
          updated_at: string
          worker_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          job_type: string
          max_attempts?: number
          payload?: NonNullable<Json>
          priority?: number
          queue_name?: string
          result?: Json | null
          scheduled_at?: string
          started_at?: string | null
          status?: string
          updated_at?: string
          worker_id?: string | null
        }
        Update: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          job_type?: string
          max_attempts?: number
          payload?: NonNullable<Json>
          priority?: number
          queue_name?: string
          result?: Json | null
          scheduled_at?: string
          started_at?: string | null
          status?: string
          updated_at?: string
          worker_id?: string | null
        }
        Relationships: []
      }
      locations: {
        Row: {
          aisle: string | null
          bin: string | null
          created_at: string | null
          id: string
          level: string | null
          rack: string | null
          status: string | null
          tenant_id: string
          updated_at: string | null
          warehouse_id: string | null
          zone: string | null
        }
        ComputedFields: never
        Insert: {
          aisle?: string | null
          bin?: string | null
          created_at?: string | null
          id?: string
          level?: string | null
          rack?: string | null
          status?: string | null
          tenant_id?: string
          updated_at?: string | null
          warehouse_id?: string | null
          zone?: string | null
        }
        Update: {
          aisle?: string | null
          bin?: string | null
          created_at?: string | null
          id?: string
          level?: string | null
          rack?: string | null
          status?: string | null
          tenant_id?: string
          updated_at?: string | null
          warehouse_id?: string | null
          zone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "locations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      login_attempts: {
        Row: {
          attempts: number
          created_at: string
          email: string
          id: string
          ip_address: unknown
          last_attempt_at: string
          locked_until: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          email: string
          id?: string
          ip_address?: unknown
          last_attempt_at?: string
          locked_until?: string | null
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          email?: string
          id?: string
          ip_address?: unknown
          last_attempt_at?: string
          locked_until?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      login_logs: {
        Row: {
          browser: string | null
          created_at: string | null
          device_id: string | null
          id: string
          ip_address: unknown
          is_new_device: boolean | null
          location: string | null
          login_at: string | null
          os: string | null
          success: boolean | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          created_at?: string | null
          device_id?: string | null
          id?: string
          ip_address?: unknown
          is_new_device?: boolean | null
          location?: string | null
          login_at?: string | null
          os?: string | null
          success?: boolean | null
          user_id: string
        }
        Update: {
          browser?: string | null
          created_at?: string | null
          device_id?: string | null
          id?: string
          ip_address?: unknown
          is_new_device?: boolean | null
          location?: string | null
          login_at?: string | null
          os?: string | null
          success?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "login_logs_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "user_devices"
            referencedColumns: ["id"]
          },
        ]
      }
      lot_movements: {
        Row: {
          created_at: string | null
          id: string
          lot_number: string
          movement_type: string
          quantity: number | null
          tenant_id: string
          to_location: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          lot_number: string
          movement_type: string
          quantity?: number | null
          tenant_id?: string
          to_location?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          lot_number?: string
          movement_type?: string
          quantity?: number | null
          tenant_id?: string
          to_location?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lot_movements_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      lotes: {
        Row: {
          champions_item_id: string | null
          champions_pedido_id: string | null
          conferido_por: string | null
          created_at: string
          data_conferencia: string | null
          data_fabricacao: string | null
          data_recebimento: string
          data_validade: string | null
          eh_teste: boolean
          fornecedor: string | null
          id: string
          nf_entrada: string | null
          numero_lote: string
          observacoes_conferencia: string | null
          pedido_compra: string | null
          previsao_chegada: string | null
          produto_id: string
          quantidade_atual: number
          quantidade_conferida: number | null
          quantidade_inicial: number
          quantidade_pedida: number | null
          singu_fornecedor_id: string | null
          status: Database["public"]["Enums"]["status_recebimento"]
          supply_pedido_compra_id: string | null
          tenant_id: string
          updated_at: string
          version: number
          volumes_conferencia: Json | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          champions_item_id?: string | null
          champions_pedido_id?: string | null
          conferido_por?: string | null
          created_at?: string
          data_conferencia?: string | null
          data_fabricacao?: string | null
          data_recebimento?: string
          data_validade?: string | null
          eh_teste?: boolean
          fornecedor?: string | null
          id?: string
          nf_entrada?: string | null
          numero_lote: string
          observacoes_conferencia?: string | null
          pedido_compra?: string | null
          previsao_chegada?: string | null
          produto_id: string
          quantidade_atual: number
          quantidade_conferida?: number | null
          quantidade_inicial: number
          quantidade_pedida?: number | null
          singu_fornecedor_id?: string | null
          status?: Database["public"]["Enums"]["status_recebimento"]
          supply_pedido_compra_id?: string | null
          tenant_id?: string
          updated_at?: string
          version?: number
          volumes_conferencia?: Json | null
          warehouse_id?: string | null
        }
        Update: {
          champions_item_id?: string | null
          champions_pedido_id?: string | null
          conferido_por?: string | null
          created_at?: string
          data_conferencia?: string | null
          data_fabricacao?: string | null
          data_recebimento?: string
          data_validade?: string | null
          eh_teste?: boolean
          fornecedor?: string | null
          id?: string
          nf_entrada?: string | null
          numero_lote?: string
          observacoes_conferencia?: string | null
          pedido_compra?: string | null
          previsao_chegada?: string | null
          produto_id?: string
          quantidade_atual?: number
          quantidade_conferida?: number | null
          quantidade_inicial?: number
          quantidade_pedida?: number | null
          singu_fornecedor_id?: string | null
          status?: Database["public"]["Enums"]["status_recebimento"]
          supply_pedido_compra_id?: string | null
          tenant_id?: string
          updated_at?: string
          version?: number
          volumes_conferencia?: Json | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lotes_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lotes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lotes_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "armazens"
            referencedColumns: ["id"]
          },
        ]
      }
      mestres_sync_estado: {
        Row: {
          created_at: string
          origem: string
          origem_atualizada_ate: string | null
          origem_id: string | null
          tema: string
          tenant_id: string
          ultima_duracao_ms: number | null
          ultima_execucao: string | null
          ultimo_resultado: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          origem: string
          origem_atualizada_ate?: string | null
          origem_id?: string | null
          tema: string
          tenant_id?: string
          ultima_duracao_ms?: number | null
          ultima_execucao?: string | null
          ultimo_resultado?: Json | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          origem?: string
          origem_atualizada_ate?: string | null
          origem_id?: string | null
          tema?: string
          tenant_id?: string
          ultima_duracao_ms?: number | null
          ultima_execucao?: string | null
          ultimo_resultado?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mestres_sync_estado_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      metas_kpi: {
        Row: {
          ativo: boolean | null
          created_at: string
          descricao: string | null
          id: string
          metrica: string
          nome: string
          tenant_id: string
          tipo: string
          unidade: string | null
          updated_at: string
          valor_meta: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string
          descricao?: string | null
          id?: string
          metrica: string
          nome: string
          tenant_id?: string
          tipo: string
          unidade?: string | null
          updated_at?: string
          valor_meta: number
        }
        Update: {
          ativo?: boolean | null
          created_at?: string
          descricao?: string | null
          id?: string
          metrica?: string
          nome?: string
          tenant_id?: string
          tipo?: string
          unidade?: string | null
          updated_at?: string
          valor_meta?: number
        }
        Relationships: [
          {
            foreignKeyName: "metas_kpi_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      metricas_dashboard: {
        Row: {
          created_at: string | null
          data: string
          id: string
          tenant_id: string
          tipo: string
          updated_at: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data?: string
          id?: string
          tenant_id?: string
          tipo: string
          updated_at?: string | null
          valor?: number
        }
        Update: {
          created_at?: string | null
          data?: string
          id?: string
          tenant_id?: string
          tipo?: string
          updated_at?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "metricas_dashboard_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      metricas_operacionais: {
        Row: {
          acuracidade_picking: number | null
          created_at: string
          data: string
          erros_picking: number | null
          id: string
          itens_aprovados: number | null
          itens_reprovados: number | null
          itens_separados: number | null
          itens_triados: number | null
          movimentacoes_realizadas: number | null
          nfs_processadas: number | null
          pedidos_separados: number | null
          posicoes_ocupadas: number | null
          posicoes_totais: number | null
          taxa_aprovacao: number | null
          taxa_ocupacao: number | null
          tempo_medio_recebimento_minutos: number | null
          tempo_medio_triagem_minutos: number | null
          tempo_total_picking_minutos: number | null
          tempo_total_triagem_minutos: number | null
          tenant_id: string
          updated_at: string
          volumes_recebidos: number | null
        }
        ComputedFields: never
        Insert: {
          acuracidade_picking?: never
          created_at?: string
          data?: string
          erros_picking?: number | null
          id?: string
          itens_aprovados?: number | null
          itens_reprovados?: number | null
          itens_separados?: number | null
          itens_triados?: number | null
          movimentacoes_realizadas?: number | null
          nfs_processadas?: number | null
          pedidos_separados?: number | null
          posicoes_ocupadas?: number | null
          posicoes_totais?: number | null
          taxa_aprovacao?: never
          taxa_ocupacao?: never
          tempo_medio_recebimento_minutos?: number | null
          tempo_medio_triagem_minutos?: never
          tempo_total_picking_minutos?: number | null
          tempo_total_triagem_minutos?: number | null
          tenant_id?: string
          updated_at?: string
          volumes_recebidos?: number | null
        }
        Update: {
          acuracidade_picking?: never
          created_at?: string
          data?: string
          erros_picking?: number | null
          id?: string
          itens_aprovados?: number | null
          itens_reprovados?: number | null
          itens_separados?: number | null
          itens_triados?: number | null
          movimentacoes_realizadas?: number | null
          nfs_processadas?: number | null
          pedidos_separados?: number | null
          posicoes_ocupadas?: number | null
          posicoes_totais?: number | null
          taxa_aprovacao?: never
          taxa_ocupacao?: never
          tempo_medio_recebimento_minutos?: number | null
          tempo_medio_triagem_minutos?: never
          tempo_total_picking_minutos?: number | null
          tempo_total_triagem_minutos?: number | null
          tenant_id?: string
          updated_at?: string
          volumes_recebidos?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "metricas_operacionais_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      nfe_documents: {
        Row: {
          access_key: string
          created_at: string
          emitter_cnpj: string | null
          emitter_name: string | null
          id: string
          imported_at: string | null
          issue_date: string | null
          number: number | null
          operation_type: string | null
          series: number | null
          status: string | null
          tenant_id: string
          total_nfe: number | null
          total_products: number | null
          updated_at: string
          xml_content: string | null
        }
        ComputedFields: never
        Insert: {
          access_key: string
          created_at?: string
          emitter_cnpj?: string | null
          emitter_name?: string | null
          id?: string
          imported_at?: string | null
          issue_date?: string | null
          number?: number | null
          operation_type?: string | null
          series?: number | null
          status?: string | null
          tenant_id?: string
          total_nfe?: number | null
          total_products?: number | null
          updated_at?: string
          xml_content?: string | null
        }
        Update: {
          access_key?: string
          created_at?: string
          emitter_cnpj?: string | null
          emitter_name?: string | null
          id?: string
          imported_at?: string | null
          issue_date?: string | null
          number?: number | null
          operation_type?: string | null
          series?: number | null
          status?: string | null
          tenant_id?: string
          total_nfe?: number | null
          total_products?: number | null
          updated_at?: string
          xml_content?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nfe_documents_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      nfe_items: {
        Row: {
          created_at: string
          description: string | null
          id: string
          nfe_id: string | null
          product_code: string | null
          quantity: number | null
          tenant_id: string
          total: number | null
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          nfe_id?: string | null
          product_code?: string | null
          quantity?: number | null
          tenant_id?: string
          total?: number | null
          unit_price?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          nfe_id?: string | null
          product_code?: string | null
          quantity?: number | null
          tenant_id?: string
          total?: number | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "nfe_items_nfe_id_fkey"
            columns: ["nfe_id"]
            isOneToOne: false
            referencedRelation: "nfe_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nfe_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      notificacoes: {
        Row: {
          created_at: string
          data_leitura: string | null
          id: string
          lida: boolean
          mensagem: string
          referencia_id: string | null
          referencia_tipo: string | null
          tenant_id: string
          tipo: string
          titulo: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_leitura?: string | null
          id?: string
          lida?: boolean
          mensagem: string
          referencia_id?: string | null
          referencia_tipo?: string | null
          tenant_id?: string
          tipo: string
          titulo: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          data_leitura?: string | null
          id?: string
          lida?: boolean
          mensagem?: string
          referencia_id?: string | null
          referencia_tipo?: string | null
          tenant_id?: string
          tipo?: string
          titulo?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notificacoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ocorrencias_perda: {
        Row: {
          acao_corretiva: string | null
          codigo: string
          created_at: string
          data_encerramento: string | null
          data_investigacao: string | null
          id: string
          investigado_por: string | null
          lote_id: string | null
          parecer: string | null
          produto_id: string | null
          quantidade: number | null
          quantidade_desconhecida_motivo: string | null
          requer_diretor: boolean | null
          quantidade_devolvida: number | null
          reportado_por: string
          status: string
          tenant_id: string
          tipo: string
          ultima_custodia_id: string | null
          ultimo_checkpoint_id: string | null
          ultimo_operador_id: string | null
          updated_at: string
          valor_prejuizo: number | null
          zona_detectada: string | null
        }
        ComputedFields: never
        Insert: {
          acao_corretiva?: string | null
          codigo: string
          created_at?: string
          data_encerramento?: string | null
          data_investigacao?: string | null
          id?: string
          investigado_por?: string | null
          lote_id?: string | null
          parecer?: string | null
          produto_id?: string | null
          quantidade?: number | null
          quantidade_desconhecida_motivo?: string | null
          requer_diretor?: boolean | null
          quantidade_devolvida?: number | null
          reportado_por: string
          status?: string
          tenant_id?: string
          tipo?: string
          ultima_custodia_id?: string | null
          ultimo_checkpoint_id?: string | null
          ultimo_operador_id?: string | null
          updated_at?: string
          valor_prejuizo?: number | null
          zona_detectada?: string | null
        }
        Update: {
          acao_corretiva?: string | null
          codigo?: string
          created_at?: string
          data_encerramento?: string | null
          data_investigacao?: string | null
          id?: string
          investigado_por?: string | null
          lote_id?: string | null
          parecer?: string | null
          produto_id?: string | null
          quantidade?: number | null
          quantidade_desconhecida_motivo?: string | null
          requer_diretor?: boolean | null
          quantidade_devolvida?: number | null
          reportado_por?: string
          status?: string
          tenant_id?: string
          tipo?: string
          ultima_custodia_id?: string | null
          ultimo_checkpoint_id?: string | null
          ultimo_operador_id?: string | null
          updated_at?: string
          valor_prejuizo?: number | null
          zona_detectada?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ocorrencias_perda_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ocorrencias_perda_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ocorrencias_perda_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ocorrencias_perda_ultima_custodia_id_fkey"
            columns: ["ultima_custodia_id"]
            isOneToOne: false
            referencedRelation: "custodia_transferencias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ocorrencias_perda_ultimo_checkpoint_id_fkey"
            columns: ["ultimo_checkpoint_id"]
            isOneToOne: false
            referencedRelation: "checkpoints_zona"
            referencedColumns: ["id"]
          },
        ]
      }
      ondas_separacao: {
        Row: {
          codigo: string
          created_at: string
          data_conclusao: string | null
          data_criacao: string
          data_inicio: string | null
          descricao: string | null
          id: string
          prioridade: Database["public"]["Enums"]["prioridade_tarefa"]
          responsavel_id: string | null
          rota: string | null
          status: Database["public"]["Enums"]["status_onda"]
          tarefas_concluidas: number | null
          tenant_id: string
          total_tarefas: number | null
          updated_at: string
          version: number
          zona_alvo: string | null
        }
        ComputedFields: never
        Insert: {
          codigo: string
          created_at?: string
          data_conclusao?: string | null
          data_criacao?: string
          data_inicio?: string | null
          descricao?: string | null
          id?: string
          prioridade?: Database["public"]["Enums"]["prioridade_tarefa"]
          responsavel_id?: string | null
          rota?: string | null
          status?: Database["public"]["Enums"]["status_onda"]
          tarefas_concluidas?: number | null
          tenant_id?: string
          total_tarefas?: number | null
          updated_at?: string
          version?: number
          zona_alvo?: string | null
        }
        Update: {
          codigo?: string
          created_at?: string
          data_conclusao?: string | null
          data_criacao?: string
          data_inicio?: string | null
          descricao?: string | null
          id?: string
          prioridade?: Database["public"]["Enums"]["prioridade_tarefa"]
          responsavel_id?: string | null
          rota?: string | null
          status?: Database["public"]["Enums"]["status_onda"]
          tarefas_concluidas?: number | null
          tenant_id?: string
          total_tarefas?: number | null
          updated_at?: string
          version?: number
          zona_alvo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ondas_separacao_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ondas_separacao_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string | null
          id: string
          order_id: string | null
          produto_id: string | null
          quantidade: number
          quantidade_atendida: number | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          order_id?: string | null
          produto_id?: string | null
          quantidade: number
          quantidade_atendida?: number | null
          tenant_id?: string
        }
        Update: {
          created_at?: string | null
          id?: string
          order_id?: string | null
          produto_id?: string | null
          quantidade?: number
          quantidade_atendida?: number | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          cliente_id: string | null
          cliente_nome: string
          codigo: string
          created_at: string | null
          data_prometida: string | null
          id: string
          observacoes: string | null
          prioridade: number | null
          // Colunas do LOTE 7 (20270105160000_envio_ligado_ao_pedido), pendente de
          // liberacao de banco. Remover quando a migration entrar no ledger.
          shipment_id: string | null
          status: Database["public"]["Enums"]["order_status"] | null
          tenant_id: string
          tracking_number: string | null
          updated_at: string | null
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id?: string | null
          cliente_nome: string
          codigo: string
          created_at?: string | null
          data_prometida?: string | null
          id?: string
          observacoes?: string | null
          prioridade?: number | null
          status?: Database["public"]["Enums"]["order_status"] | null
          tenant_id?: string
          updated_at?: string | null
          warehouse_id?: string | null
        }
        Update: {
          cliente_id?: string | null
          cliente_nome?: string
          codigo?: string
          created_at?: string | null
          data_prometida?: string | null
          id?: string
          observacoes?: string | null
          prioridade?: number | null
          status?: Database["public"]["Enums"]["order_status"] | null
          tenant_id?: string
          updated_at?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "armazens"
            referencedColumns: ["id"]
          },
        ]
      }
      outbox: {
        Row: {
          chave_unica: string
          dados: NonNullable<Json>
          evento_id: string
          ids: NonNullable<Json>
          ocorrido_em: string
          origem: string
          tipo: string
          versao: number
        }
        ComputedFields: never
        Insert: {
          chave_unica: string
          dados?: NonNullable<Json>
          evento_id?: string
          ids?: NonNullable<Json>
          ocorrido_em?: string
          origem: string
          tipo: string
          versao?: number
        }
        Update: {
          chave_unica?: string
          dados?: NonNullable<Json>
          evento_id?: string
          ids?: NonNullable<Json>
          ocorrido_em?: string
          origem?: string
          tipo?: string
          versao?: number
        }
        Relationships: []
      }
      outbox_entregas: {
        Row: {
          destino: string
          entregue_em: string | null
          evento_id: string
          proxima_tentativa_em: string
          reservado_em: string | null
          status: string
          tentativas: number
          ultimo_erro: string | null
        }
        ComputedFields: never
        Insert: {
          destino: string
          entregue_em?: string | null
          evento_id: string
          proxima_tentativa_em?: string
          reservado_em?: string | null
          status?: string
          tentativas?: number
          ultimo_erro?: string | null
        }
        Update: {
          destino?: string
          entregue_em?: string | null
          evento_id?: string
          proxima_tentativa_em?: string
          reservado_em?: string | null
          status?: string
          tentativas?: number
          ultimo_erro?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "outbox_entregas_destino_fkey"
            columns: ["destino"]
            isOneToOne: false
            referencedRelation: "evento_destinos"
            referencedColumns: ["nome"]
          },
          {
            foreignKeyName: "outbox_entregas_destino_fkey"
            columns: ["destino"]
            isOneToOne: false
            referencedRelation: "evento_fila_saude"
            referencedColumns: ["destino"]
          },
          {
            foreignKeyName: "outbox_entregas_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "outbox"
            referencedColumns: ["evento_id"]
          },
        ]
      }
      pagamentos: {
        Row: {
          codigo_pagamento: string | null
          created_at: string
          dados: NonNullable<Json>
          descricao: string | null
          id: string
          linha_digitavel: string | null
          metodo: string
          origem: string
          pagador_documento: string | null
          pagador_email: string | null
          pagador_nome: string | null
          pedido_id: string | null
          referencia_externa: string | null
          status: string
          tenant_id: string
          updated_at: string
          valor: number
          vencimento: string | null
        }
        ComputedFields: never
        Insert: {
          codigo_pagamento?: string | null
          created_at?: string
          dados?: NonNullable<Json>
          descricao?: string | null
          id?: string
          linha_digitavel?: string | null
          metodo: string
          origem?: string
          pagador_documento?: string | null
          pagador_email?: string | null
          pagador_nome?: string | null
          pedido_id?: string | null
          referencia_externa?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
          valor: number
          vencimento?: string | null
        }
        Update: {
          codigo_pagamento?: string | null
          created_at?: string
          dados?: NonNullable<Json>
          descricao?: string | null
          id?: string
          linha_digitavel?: string | null
          metodo?: string
          origem?: string
          pagador_documento?: string | null
          pagador_email?: string | null
          pagador_nome?: string | null
          pedido_id?: string | null
          referencia_externa?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
          valor?: number
          vencimento?: string | null
        }
        Relationships: []
      }
      passkey_credentials: {
        Row: {
          counter: number
          created_at: string
          credential_id: string
          device_name: string | null
          id: string
          last_used_at: string | null
          public_key: string
          transports: string[] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          counter?: number
          created_at?: string
          credential_id: string
          device_name?: string | null
          id?: string
          last_used_at?: string | null
          public_key: string
          transports?: string[] | null
          user_id: string
        }
        Update: {
          counter?: number
          created_at?: string
          credential_id?: string
          device_name?: string | null
          id?: string
          last_used_at?: string | null
          public_key?: string
          transports?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      password_reset_requests: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          created_at: string
          expira_em: string
          id: string
          motivo: string | null
          observacao_admin: string | null
          solicitado_em: string
          status: string
          updated_at: string
          user_email: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          created_at?: string
          expira_em?: string
          id?: string
          motivo?: string | null
          observacao_admin?: string | null
          solicitado_em?: string
          status?: string
          updated_at?: string
          user_email: string
          user_id: string
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          created_at?: string
          expira_em?: string
          id?: string
          motivo?: string | null
          observacao_admin?: string | null
          solicitado_em?: string
          status?: string
          updated_at?: string
          user_email?: string
          user_id?: string
        }
        Relationships: []
      }
      pedidos_esperados: {
        Row: {
          atualizado_em: string
          champions_pedido_id: string
          eh_teste: boolean
          entrega_prometida_ate: string
          evento_id: string
          id: string
          itens: Json
          numero: string
          ocorrido_em: string
          recebido_em: string
          tenant_id: string
        }
        Insert: {
          atualizado_em?: string
          champions_pedido_id: string
          eh_teste?: never
          entrega_prometida_ate: string
          evento_id: string
          id?: string
          itens: Json
          numero: string
          ocorrido_em: string
          recebido_em?: string
          tenant_id: string
        }
        Update: {
          atualizado_em?: string
          champions_pedido_id?: string
          eh_teste?: never
          entrega_prometida_ate?: string
          evento_id?: string
          id?: string
          itens?: Json
          numero?: string
          ocorrido_em?: string
          recebido_em?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pedidos_esperados_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          category: string
          code: string
          created_at: string
          description: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          code: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      posicao_status_log: {
        Row: {
          created_at: string
          id: string
          motivo: string | null
          operador_id: string | null
          posicao_id: string
          status_anterior: string | null
          status_novo: string
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          motivo?: string | null
          operador_id?: string | null
          posicao_id: string
          status_anterior?: string | null
          status_novo: string
          tenant_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          motivo?: string | null
          operador_id?: string | null
          posicao_id?: string
          status_anterior?: string | null
          status_novo?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "posicao_status_log_posicao_id_fkey"
            columns: ["posicao_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posicao_status_log_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      posicoes_estoque: {
        Row: {
          bloqueado_em: string | null
          bloqueado_por: string | null
          box: string | null
          capacidade_kg: number | null
          codigo: string
          created_at: string
          id: string
          nivel: string | null
          porta_palete: string | null
          reservado_em: string | null
          reservado_por: string | null
          secao: string | null
          status: Database["public"]["Enums"]["status_posicao"]
          tenant_id: string
          tipo: Database["public"]["Enums"]["tipo_posicao"]
          updated_at: string
          warehouse_id: string | null
          zona: string | null
        }
        ComputedFields: never
        Insert: {
          bloqueado_em?: string | null
          bloqueado_por?: string | null
          box?: string | null
          capacidade_kg?: number | null
          codigo: string
          created_at?: string
          id?: string
          nivel?: string | null
          porta_palete?: string | null
          reservado_em?: string | null
          reservado_por?: string | null
          secao?: string | null
          status?: Database["public"]["Enums"]["status_posicao"]
          tenant_id?: string
          tipo: Database["public"]["Enums"]["tipo_posicao"]
          updated_at?: string
          warehouse_id?: string | null
          zona?: string | null
        }
        Update: {
          bloqueado_em?: string | null
          bloqueado_por?: string | null
          box?: string | null
          capacidade_kg?: number | null
          codigo?: string
          created_at?: string
          id?: string
          nivel?: string | null
          porta_palete?: string | null
          reservado_em?: string | null
          reservado_por?: string | null
          secao?: string | null
          status?: Database["public"]["Enums"]["status_posicao"]
          tenant_id?: string
          tipo?: Database["public"]["Enums"]["tipo_posicao"]
          updated_at?: string
          warehouse_id?: string | null
          zona?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posicoes_estoque_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posicoes_estoque_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "armazens"
            referencedColumns: ["id"]
          },
        ]
      }
      produtos: {
        Row: {
          ativo: boolean
          ativo_origem: boolean | null
          barcode: string | null
          created_at: string
          curva_abc: string | null
          descricao: string | null
          estoque_maximo: number | null
          estoque_minimo: number | null
          fornecedor_principal: string | null
          giro_mensal: number | null
          id: string
          ml_item_id: string | null
          nome: string
          peso_unitario: number | null
          ponto_pedido: number | null
          sku: string
          tenant_id: string
          totvs_product_id: string | null
          unidade: string | null
          updated_at: string
          volume_unitario: number | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          ativo_origem?: boolean | null
          barcode?: string | null
          created_at?: string
          curva_abc?: string | null
          descricao?: string | null
          estoque_maximo?: number | null
          estoque_minimo?: number | null
          fornecedor_principal?: string | null
          giro_mensal?: number | null
          id?: string
          ml_item_id?: string | null
          nome: string
          peso_unitario?: number | null
          ponto_pedido?: number | null
          sku: string
          tenant_id?: string
          totvs_product_id?: string | null
          unidade?: string | null
          updated_at?: string
          volume_unitario?: number | null
        }
        Update: {
          ativo?: boolean
          ativo_origem?: boolean | null
          barcode?: string | null
          created_at?: string
          curva_abc?: string | null
          descricao?: string | null
          estoque_maximo?: number | null
          estoque_minimo?: number | null
          fornecedor_principal?: string | null
          giro_mensal?: number | null
          id?: string
          ml_item_id?: string | null
          nome?: string
          peso_unitario?: number | null
          ponto_pedido?: number | null
          sku?: string
          tenant_id?: string
          totvs_product_id?: string | null
          unidade?: string | null
          updated_at?: string
          volume_unitario?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "produtos_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      produtos_sync_estado: {
        Row: {
          created_at: string
          id: boolean
          origem: string
          origem_atualizada_ate: string | null
          origem_sku: string | null
          ultima_duracao_ms: number | null
          ultima_execucao: string | null
          ultimo_resultado: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: boolean
          origem?: string
          origem_atualizada_ate?: string | null
          origem_sku?: string | null
          ultima_duracao_ms?: number | null
          ultima_execucao?: string | null
          ultimo_resultado?: Json | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: boolean
          origem?: string
          origem_atualizada_ate?: string | null
          origem_sku?: string | null
          ultima_duracao_ms?: number | null
          ultima_execucao?: string | null
          ultimo_resultado?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          departamento: string | null
          desativado_em: string | null
          email: string | null
          id: string
          nome: string | null
          updated_at: string
          warehouse_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          departamento?: string | null
          desativado_em?: string | null
          email?: string | null
          id: string
          nome?: string | null
          updated_at?: string
          warehouse_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          departamento?: string | null
          desativado_em?: string | null
          email?: string | null
          id?: string
          nome?: string | null
          updated_at?: string
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "armazens"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          created_at: string | null
          expected_delivery: string | null
          id: string
          items: Json | null
          notes: string | null
          order_number: string
          status: string | null
          supplier_id: string | null
          tenant_id: string
          total: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expected_delivery?: string | null
          id?: string
          items?: Json | null
          notes?: string | null
          order_number: string
          status?: string | null
          supplier_id?: string | null
          tenant_id?: string
          total?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          expected_delivery?: string | null
          id?: string
          items?: Json | null
          notes?: string | null
          order_number?: string
          status?: string | null
          supplier_id?: string | null
          tenant_id?: string
          total?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      quality_inspections: {
        Row: {
          created_at: string
          id: string
          inspection_type: string
          inspector_id: string | null
          metadata: Json | null
          passed: boolean
          product_id: string | null
          results: Json | null
          status: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inspection_type: string
          inspector_id?: string | null
          metadata?: Json | null
          passed?: boolean
          product_id?: string | null
          results?: Json | null
          status: string
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          inspection_type?: string
          inspector_id?: string | null
          metadata?: Json | null
          passed?: boolean
          product_id?: string | null
          results?: Json | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quality_inspections_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quality_inspections_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      query_telemetry: {
        Row: {
          count_mode: string | null
          created_at: string
          duration_ms: number
          error_message: string | null
          id: string
          operation: string
          query_limit: number | null
          query_offset: number | null
          record_count: number | null
          rpc_name: string | null
          severity: string
          table_name: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          count_mode?: string | null
          created_at?: string
          duration_ms?: number
          error_message?: string | null
          id?: string
          operation?: string
          query_limit?: number | null
          query_offset?: number | null
          record_count?: number | null
          rpc_name?: string | null
          severity?: string
          table_name?: string | null
          user_id?: string | null
        }
        Update: {
          count_mode?: string | null
          created_at?: string
          duration_ms?: number
          error_message?: string | null
          id?: string
          operation?: string
          query_limit?: number | null
          query_offset?: number | null
          record_count?: number | null
          rpc_name?: string | null
          severity?: string
          table_name?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      rastreamento_historico: {
        Row: {
          created_at: string
          data_evento: string
          descricao: string
          detalhes: Json | null
          documento_referencia: string | null
          id: string
          localizacao: string | null
          lote_id: string | null
          operador_id: string | null
          posicao_id: string | null
          produto_id: string | null
          quantidade: number | null
          setor_atual: string | null
          status_timeline: string | null
          tenant_id: string
          tipo_evento: Database["public"]["Enums"]["tipo_evento_rastreamento"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_evento?: string
          descricao: string
          detalhes?: Json | null
          documento_referencia?: string | null
          id?: string
          localizacao?: string | null
          lote_id?: string | null
          operador_id?: string | null
          posicao_id?: string | null
          produto_id?: string | null
          quantidade?: number | null
          setor_atual?: string | null
          status_timeline?: string | null
          tenant_id?: string
          tipo_evento: Database["public"]["Enums"]["tipo_evento_rastreamento"]
        }
        Update: {
          created_at?: string
          data_evento?: string
          descricao?: string
          detalhes?: Json | null
          documento_referencia?: string | null
          id?: string
          localizacao?: string | null
          lote_id?: string | null
          operador_id?: string | null
          posicao_id?: string | null
          produto_id?: string | null
          quantidade?: number | null
          setor_atual?: string | null
          status_timeline?: string | null
          tenant_id?: string
          tipo_evento?: Database["public"]["Enums"]["tipo_evento_rastreamento"]
        }
        Relationships: [
          {
            foreignKeyName: "rastreamento_historico_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rastreamento_historico_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rastreamento_historico_posicao_id_fkey"
            columns: ["posicao_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rastreamento_historico_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rastreamento_historico_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      receiving_items: {
        Row: {
          created_at: string | null
          expected_quantity: number
          expiration_date: string | null
          id: string
          lot_number: string | null
          notes: string | null
          product_id: string | null
          quality_status: string | null
          received_at: string | null
          received_quantity: number | null
          receiving_id: string | null
          status: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expected_quantity: number
          expiration_date?: string | null
          id?: string
          lot_number?: string | null
          notes?: string | null
          product_id?: string | null
          quality_status?: string | null
          received_at?: string | null
          received_quantity?: number | null
          receiving_id?: string | null
          status?: string | null
          tenant_id?: string
        }
        Update: {
          created_at?: string | null
          expected_quantity?: number
          expiration_date?: string | null
          id?: string
          lot_number?: string | null
          notes?: string | null
          product_id?: string | null
          quality_status?: string | null
          received_at?: string | null
          received_quantity?: number | null
          receiving_id?: string | null
          status?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "receiving_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receiving_items_receiving_id_fkey"
            columns: ["receiving_id"]
            isOneToOne: false
            referencedRelation: "receivings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receiving_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      receivings: {
        Row: {
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string | null
          id: string
          items: Json | null
          purchase_order_id: string | null
          received_by: string | null
          receiving_number: string
          status: string | null
          tenant_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string | null
          id?: string
          items?: Json | null
          purchase_order_id?: string | null
          received_by?: string | null
          receiving_number: string
          status?: string | null
          tenant_id?: string
          updated_at?: string | null
        }
        Update: {
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string | null
          id?: string
          items?: Json | null
          purchase_order_id?: string | null
          received_by?: string | null
          receiving_number?: string
          status?: string | null
          tenant_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "receivings_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      recuperacao_materiais: {
        Row: {
          created_at: string | null
          data_entrada: string | null
          data_saida: string | null
          defeito_identificado: string | null
          id: string
          lote_id: string | null
          operador_responsavel: string | null
          produto_id: string | null
          quantidade_original: number
          quantidade_perda: number | null
          quantidade_recuperada: number | null
          status: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data_entrada?: string | null
          data_saida?: string | null
          defeito_identificado?: string | null
          id?: string
          lote_id?: string | null
          operador_responsavel?: string | null
          produto_id?: string | null
          quantidade_original: number
          quantidade_perda?: number | null
          quantidade_recuperada?: number | null
          status?: string | null
          tenant_id?: string
        }
        Update: {
          created_at?: string | null
          data_entrada?: string | null
          data_saida?: string | null
          defeito_identificado?: string | null
          id?: string
          lote_id?: string | null
          operador_responsavel?: string | null
          produto_id?: string | null
          quantidade_original?: number
          quantidade_perda?: number | null
          quantidade_recuperada?: number | null
          status?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recuperacao_materiais_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recuperacao_materiais_operador_responsavel_fkey"
            columns: ["operador_responsavel"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recuperacao_materiais_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recuperacao_materiais_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      regras_ponto_pedido: {
        Row: {
          ativo: boolean
          created_at: string
          estoque_maximo: number | null
          estoque_minimo: number
          fornecedor_preferencial: string | null
          id: string
          lead_time_dias: number | null
          ponto_pedido: number
          produto_id: string
          quantidade_pedido_sugerida: number | null
          tenant_id: string
          ultimo_alerta_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          estoque_maximo?: number | null
          estoque_minimo?: number
          fornecedor_preferencial?: string | null
          id?: string
          lead_time_dias?: number | null
          ponto_pedido?: number
          produto_id: string
          quantidade_pedido_sugerida?: number | null
          tenant_id?: string
          ultimo_alerta_em?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          estoque_maximo?: number | null
          estoque_minimo?: number
          fornecedor_preferencial?: string | null
          id?: string
          lead_time_dias?: number | null
          ponto_pedido?: number
          produto_id?: string
          quantidade_pedido_sugerida?: number | null
          tenant_id?: string
          ultimo_alerta_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "regras_ponto_pedido_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: true
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regras_ponto_pedido_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      relatorios_agendados: {
        Row: {
          ativo: boolean
          created_at: string
          criado_por: string | null
          destinatarios: string[]
          frequencia: string
          id: string
          nome: string
          proximo_envio: string | null
          tenant_id: string
          tipo: string
          ultimo_envio: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          criado_por?: string | null
          destinatarios?: string[]
          frequencia?: string
          id?: string
          nome: string
          proximo_envio?: string | null
          tenant_id?: string
          tipo: string
          ultimo_envio?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          criado_por?: string | null
          destinatarios?: string[]
          frequencia?: string
          id?: string
          nome?: string
          proximo_envio?: string | null
          tenant_id?: string
          tipo?: string
          ultimo_envio?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "relatorios_agendados_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      reorder_suggestions: {
        Row: {
          created_at: string
          current_stock: number
          decidido_em: string | null
          decidido_por: string | null
          estimated_delivery: string | null
          id: string
          observacao: string | null
          product_id: string | null
          product_name: string | null
          quantidade_ajustada: number | null
          reorder_point: number
          sku: string | null
          status: string
          suggested_quantity: number
          supplier_id: string | null
          supplier_name: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_stock?: number
          decidido_em?: string | null
          decidido_por?: string | null
          estimated_delivery?: string | null
          id?: string
          observacao?: string | null
          product_id?: string | null
          product_name?: string | null
          quantidade_ajustada?: number | null
          reorder_point?: number
          sku?: string | null
          status?: string
          suggested_quantity?: number
          supplier_id?: string | null
          supplier_name?: string | null
          tenant_id?: string
        }
        Update: {
          created_at?: string
          current_stock?: number
          decidido_em?: string | null
          decidido_por?: string | null
          estimated_delivery?: string | null
          id?: string
          observacao?: string | null
          product_id?: string | null
          product_name?: string | null
          quantidade_ajustada?: number | null
          reorder_point?: number
          sku?: string | null
          status?: string
          suggested_quantity?: number
          supplier_id?: string | null
          supplier_name?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reorder_suggestions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reorder_suggestions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          granted: boolean
          granted_at: string
          granted_by: string | null
          id: string
          permission_id: string
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          granted?: boolean
          granted_at?: string
          granted_by?: string | null
          id?: string
          permission_id: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          granted?: boolean
          granted_at?: string
          granted_by?: string | null
          id?: string
          permission_id?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
        ]
      }
      romaneio_itens: {
        Row: {
          cliente: string
          contato_cliente: string | null
          created_at: string
          endereco_entrega: string
          id: string
          lote_id: string | null
          nf_saida: string | null
          observacoes: string | null
          ordem_entrega: number | null
          pedido_referencia: string | null
          peso_kg: number | null
          produto_id: string | null
          quantidade: number
          romaneio_id: string
          telefone_cliente: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          cliente: string
          contato_cliente?: string | null
          created_at?: string
          endereco_entrega: string
          id?: string
          lote_id?: string | null
          nf_saida?: string | null
          observacoes?: string | null
          ordem_entrega?: number | null
          pedido_referencia?: string | null
          peso_kg?: number | null
          produto_id?: string | null
          quantidade?: number
          romaneio_id: string
          telefone_cliente?: string | null
          tenant_id?: string
        }
        Update: {
          cliente?: string
          contato_cliente?: string | null
          created_at?: string
          endereco_entrega?: string
          id?: string
          lote_id?: string | null
          nf_saida?: string | null
          observacoes?: string | null
          ordem_entrega?: number | null
          pedido_referencia?: string | null
          peso_kg?: number | null
          produto_id?: string | null
          quantidade?: number
          romaneio_id?: string
          telefone_cliente?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "romaneio_itens_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "romaneio_itens_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "romaneio_itens_romaneio_id_fkey"
            columns: ["romaneio_id"]
            isOneToOne: false
            referencedRelation: "romaneios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "romaneio_itens_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      romaneios: {
        Row: {
          codigo: string
          created_at: string
          data_criacao: string
          data_prevista_entrega: string | null
          data_retorno: string | null
          data_saida: string | null
          entregas_realizadas: number | null
          id: string
          motorista: string | null
          observacoes: string | null
          placa_veiculo: string | null
          responsavel_id: string | null
          rota: string | null
          status: Database["public"]["Enums"]["status_romaneio"]
          tenant_id: string
          tipo_veiculo: string | null
          total_entregas: number | null
          total_peso_kg: number | null
          total_volumes: number | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          codigo: string
          created_at?: string
          data_criacao?: string
          data_prevista_entrega?: string | null
          data_retorno?: string | null
          data_saida?: string | null
          entregas_realizadas?: number | null
          id?: string
          motorista?: string | null
          observacoes?: string | null
          placa_veiculo?: string | null
          responsavel_id?: string | null
          rota?: string | null
          status?: Database["public"]["Enums"]["status_romaneio"]
          tenant_id?: string
          tipo_veiculo?: string | null
          total_entregas?: number | null
          total_peso_kg?: number | null
          total_volumes?: number | null
          updated_at?: string
          version?: number
        }
        Update: {
          codigo?: string
          created_at?: string
          data_criacao?: string
          data_prevista_entrega?: string | null
          data_retorno?: string | null
          data_saida?: string | null
          entregas_realizadas?: number | null
          id?: string
          motorista?: string | null
          observacoes?: string | null
          placa_veiculo?: string | null
          responsavel_id?: string | null
          rota?: string | null
          status?: Database["public"]["Enums"]["status_romaneio"]
          tenant_id?: string
          tipo_veiculo?: string | null
          total_entregas?: number | null
          total_peso_kg?: number | null
          total_volumes?: number | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "romaneios_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "romaneios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_filters: {
        Row: {
          color: string
          created_at: string
          description: string | null
          entity_type: string
          filters: NonNullable<Json>
          icon: string
          id: string
          is_default: boolean
          is_shared: boolean
          last_used_at: string | null
          name: string
          tenant_id: string
          updated_at: string
          usage_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          description?: string | null
          entity_type: string
          filters?: NonNullable<Json>
          icon?: string
          id?: string
          is_default?: boolean
          is_shared?: boolean
          last_used_at?: string | null
          name: string
          tenant_id?: string
          updated_at?: string
          usage_count?: number
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          description?: string | null
          entity_type?: string
          filters?: NonNullable<Json>
          icon?: string
          id?: string
          is_default?: boolean
          is_shared?: boolean
          last_used_at?: string | null
          name?: string
          tenant_id?: string
          updated_at?: string
          usage_count?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_filters_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      serial_numbers: {
        Row: {
          created_at: string
          id: string
          lote_id: string | null
          numero_serial: string
          posicao_id: string | null
          produto_id: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lote_id?: string | null
          numero_serial: string
          posicao_id?: string | null
          produto_id?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          lote_id?: string | null
          numero_serial?: string
          posicao_id?: string | null
          produto_id?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "serial_numbers_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "serial_numbers_posicao_id_fkey"
            columns: ["posicao_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "serial_numbers_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "serial_numbers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      setores_checkpoint: {
        Row: {
          created_at: string | null
          id: string
          lote_id: string | null
          observacoes: string | null
          operador_id: string | null
          produto_id: string | null
          quantidade: number
          setor_destino: string
          setor_origem: string
          status_integridade: string | null
          tenant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          lote_id?: string | null
          observacoes?: string | null
          operador_id?: string | null
          produto_id?: string | null
          quantidade: number
          setor_destino: string
          setor_origem: string
          status_integridade?: string | null
          tenant_id?: string
        }
        Update: {
          created_at?: string | null
          id?: string
          lote_id?: string | null
          observacoes?: string | null
          operador_id?: string | null
          produto_id?: string | null
          quantidade?: number
          setor_destino?: string
          setor_origem?: string
          status_integridade?: string | null
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "setores_checkpoint_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "setores_checkpoint_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "setores_checkpoint_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "setores_checkpoint_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      setores_tempos: {
        Row: {
          ativo: boolean
          limite_minutos: number
          ordem: number
          rotulo: string
          setor: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          limite_minutos: number
          ordem?: number
          rotulo: string
          setor: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ativo?: boolean
          limite_minutos?: number
          ordem?: number
          rotulo?: string
          setor?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      setores_tempos_historico: {
        Row: {
          alterado_em: string
          alterado_por: string | null
          id: string
          limite_minutos_anterior: number | null
          limite_minutos_novo: number
          setor: string
        }
        ComputedFields: never
        Insert: {
          alterado_em?: string
          alterado_por?: string | null
          id?: string
          limite_minutos_anterior?: number | null
          limite_minutos_novo: number
          setor: string
        }
        Update: {
          alterado_em?: string
          alterado_por?: string | null
          id?: string
          limite_minutos_anterior?: number | null
          limite_minutos_novo?: number
          setor?: string
        }
        Relationships: []
      }
      volume_movimentos: {
        Row: {
          codigo_bipado: string
          created_at: string
          id: string
          lote_id: string
          observacoes: string | null
          operador_id: string | null
          setor_destino: string
          setor_origem: string | null
          tenant_id: string | null
          volume_id: string
        }
        ComputedFields: never
        Insert: {
          codigo_bipado: string
          created_at?: string
          id?: string
          lote_id: string
          observacoes?: string | null
          operador_id?: string | null
          setor_destino: string
          setor_origem?: string | null
          tenant_id?: string | null
          volume_id: string
        }
        Update: {
          codigo_bipado?: string
          created_at?: string
          id?: string
          lote_id?: string
          observacoes?: string | null
          operador_id?: string | null
          setor_destino?: string
          setor_origem?: string | null
          tenant_id?: string | null
          volume_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "volume_movimentos_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volume_movimentos_volume_id_fkey"
            columns: ["volume_id"]
            isOneToOne: false
            referencedRelation: "volumes"
            referencedColumns: ["id"]
          },
        ]
      }
      volumes: {
        Row: {
          codigo: string
          created_at: string
          criado_por: string | null
          id: string
          lote_id: string
          numero_interno: number
          quantidade: number
          setor_atual: string | null
          status: string
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          created_at?: string
          criado_por?: string | null
          id?: string
          lote_id: string
          numero_interno: number
          quantidade: number
          setor_atual?: string | null
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          codigo?: string
          created_at?: string
          criado_por?: string | null
          id?: string
          lote_id?: string
          numero_interno?: number
          quantidade?: number
          setor_atual?: string | null
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "volumes_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
        ]
      }
      shipments: {
        Row: {
          carrier: string | null
          created_at: string
          current_status: string | null
          id: string
          last_tracking_update: string | null
          // Colunas do LOTE 7 (20270105160000_envio_ligado_ao_pedido), pendente de
          // liberacao de banco. Remover quando a migration entrar no ledger.
          order_id: string | null
          tenant_id: string
          tracking_events: Json | null
          tracking_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          carrier?: string | null
          created_at?: string
          current_status?: string | null
          id?: string
          last_tracking_update?: string | null
          order_id?: string | null
          tenant_id?: string
          tracking_events?: Json | null
          tracking_number: string
          updated_at?: string
        }
        Update: {
          carrier?: string | null
          created_at?: string
          current_status?: string | null
          id?: string
          last_tracking_update?: string | null
          order_id?: string | null
          tenant_id?: string
          tracking_events?: Json | null
          tracking_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_alerts: {
        Row: {
          created_at: string
          id: string
          message: string | null
          product_id: string | null
          severity: string
          status: string
          tenant_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          product_id?: string | null
          severity?: string
          status?: string
          tenant_id?: string
          type: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          product_id?: string | null
          severity?: string
          status?: string
          tenant_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_alerts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string | null
          from_location: string | null
          id: string
          product_id: string | null
          quantity: number
          tenant_id: string
          to_location: string | null
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          from_location?: string | null
          id?: string
          product_id?: string | null
          quantity: number
          tenant_id?: string
          to_location?: string | null
          type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          from_location?: string | null
          id?: string
          product_id?: string | null
          quantity?: number
          tenant_id?: string
          to_location?: string | null
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      streaks_historico: {
        Row: {
          created_at: string
          data: string
          id: string
          tenant_id: string
          user_id: string
          xp_ganho: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          id?: string
          tenant_id?: string
          user_id: string
          xp_ganho?: number
        }
        Update: {
          created_at?: string
          data?: string
          id?: string
          tenant_id?: string
          user_id?: string
          xp_ganho?: number
        }
        Relationships: [
          {
            foreignKeyName: "streaks_historico_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      streaks_usuarios: {
        Row: {
          created_at: string
          id: string
          streak_atual: number
          streak_recorde: number
          tenant_id: string
          ultimo_checkin: string | null
          updated_at: string
          user_id: string
          xp_bonus_coletado: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          streak_atual?: number
          streak_recorde?: number
          tenant_id?: string
          ultimo_checkin?: string | null
          updated_at?: string
          user_id: string
          xp_bonus_coletado?: number
        }
        Update: {
          created_at?: string
          id?: string
          streak_atual?: number
          streak_recorde?: number
          tenant_id?: string
          ultimo_checkin?: string | null
          updated_at?: string
          user_id?: string
          xp_bonus_coletado?: number
        }
        Relationships: [
          {
            foreignKeyName: "streaks_usuarios_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          arquivado_em: string | null
          created_at: string
          email: string | null
          id: string
          lead_time_days: number
          name: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivado_em?: string | null
          created_at?: string
          email?: string | null
          id?: string
          lead_time_days?: number
          name: string
          tenant_id?: string
          updated_at?: string
        }
        Update: {
          arquivado_em?: string | null
          created_at?: string
          email?: string | null
          id?: string
          lead_time_days?: number
          name?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          created_at: string | null
          id: string
          key: string
          tenant_id: string
          updated_at: string | null
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          key: string
          tenant_id?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          created_at?: string | null
          id?: string
          key?: string
          tenant_id?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      tarefas: {
        Row: {
          created_at: string
          data_atribuicao: string | null
          data_conclusao: string | null
          data_inicio: string | null
          id: string
          instrucoes: string | null
          observacoes: string | null
          onda_id: string | null
          operador_id: string | null
          posicao_destino_id: string | null
          posicao_origem_id: string | null
          prioridade: Database["public"]["Enums"]["prioridade_tarefa"]
          produto_id: string | null
          quantidade: number
          quantidade_executada: number | null
          rota: string | null
          status: Database["public"]["Enums"]["status_tarefa"]
          tempo_estimado_minutos: number | null
          tempo_real_minutos: number | null
          tenant_id: string
          tipo: Database["public"]["Enums"]["tipo_tarefa"]
          updated_at: string
          version: number
          warehouse_id: string | null
          zona: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_atribuicao?: string | null
          data_conclusao?: string | null
          data_inicio?: string | null
          id?: string
          instrucoes?: string | null
          observacoes?: string | null
          onda_id?: string | null
          operador_id?: string | null
          posicao_destino_id?: string | null
          posicao_origem_id?: string | null
          prioridade?: Database["public"]["Enums"]["prioridade_tarefa"]
          produto_id?: string | null
          quantidade?: number
          quantidade_executada?: number | null
          rota?: string | null
          status?: Database["public"]["Enums"]["status_tarefa"]
          tempo_estimado_minutos?: number | null
          tempo_real_minutos?: number | null
          tenant_id?: string
          tipo?: Database["public"]["Enums"]["tipo_tarefa"]
          updated_at?: string
          version?: number
          warehouse_id?: string | null
          zona?: string | null
        }
        Update: {
          created_at?: string
          data_atribuicao?: string | null
          data_conclusao?: string | null
          data_inicio?: string | null
          id?: string
          instrucoes?: string | null
          observacoes?: string | null
          onda_id?: string | null
          operador_id?: string | null
          posicao_destino_id?: string | null
          posicao_origem_id?: string | null
          prioridade?: Database["public"]["Enums"]["prioridade_tarefa"]
          produto_id?: string | null
          quantidade?: number
          quantidade_executada?: number | null
          rota?: string | null
          status?: Database["public"]["Enums"]["status_tarefa"]
          tempo_estimado_minutos?: number | null
          tempo_real_minutos?: number | null
          tenant_id?: string
          tipo?: Database["public"]["Enums"]["tipo_tarefa"]
          updated_at?: string
          version?: number
          warehouse_id?: string | null
          zona?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tarefas_onda_id_fkey"
            columns: ["onda_id"]
            isOneToOne: false
            referencedRelation: "ondas_separacao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_operador_id_fkey"
            columns: ["operador_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_posicao_destino_id_fkey"
            columns: ["posicao_destino_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_posicao_origem_id_fkey"
            columns: ["posicao_origem_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "armazens"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_members: {
        Row: {
          created_at: string
          id: string
          papel: string
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          papel?: string
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          papel?: string
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_members_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          nome: string
          plano: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome: string
          plano?: string
          slug: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
          plano?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      triagem_reprovacoes: {
        Row: {
          created_at: string
          destino: string
          foto_url: string | null
          grupo: number
          id: string
          motivo: string
          observacao: string | null
          quantidade: number
          tenant_id: string
          triagem_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destino: string
          foto_url?: string | null
          grupo: number
          id?: string
          motivo: string
          observacao?: string | null
          quantidade: number
          tenant_id?: string
          triagem_id: string
        }
        Update: {
          created_at?: string
          destino?: string
          foto_url?: string | null
          grupo?: number
          id?: string
          motivo?: string
          observacao?: string | null
          quantidade?: number
          tenant_id?: string
          triagem_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "triagem_reprovacoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "triagem_reprovacoes_triagem_id_fkey"
            columns: ["triagem_id"]
            isOneToOne: false
            referencedRelation: "eventos_triagem"
            referencedColumns: ["id"]
          },
        ]
      }
      trocas_devolucoes: {
        Row: {
          aberto_por: string | null
          analisado_por: string | null
          cliente: string
          created_at: string
          credito_gerado: boolean | null
          data_abertura: string
          data_analise: string | null
          data_resolucao: string | null
          descricao_problema: string | null
          estoque_reposto: boolean
          fornecedor: string | null
          fotos: string[] | null
          id: string
          motivo: Database["public"]["Enums"]["motivo_td"]
          pedido: string
          posicao_retorno_id: string | null
          posicao_substituto_id: string | null
          produto: string
          produto_id: string | null
          quantidade: number
          recebido_em: string | null
          resolucao: string | null
          sku: string | null
          status: Database["public"]["Enums"]["status_registro_td"]
          substituir_produto_id: string | null
          substituir_quantidade: number | null
          tenant_id: string
          tipo: Database["public"]["Enums"]["tipo_registro_td"]
          updated_at: string
          valor_credito: number | null
          valor_total: number | null
          valor_unitario: number | null
        }
        ComputedFields: never
        Insert: {
          aberto_por?: string | null
          analisado_por?: string | null
          cliente: string
          created_at?: string
          credito_gerado?: boolean | null
          data_abertura?: string
          data_analise?: string | null
          data_resolucao?: string | null
          descricao_problema?: string | null
          estoque_reposto?: boolean
          fornecedor?: string | null
          fotos?: string[] | null
          id?: string
          motivo: Database["public"]["Enums"]["motivo_td"]
          pedido: string
          posicao_retorno_id?: string | null
          posicao_substituto_id?: string | null
          produto: string
          produto_id?: string | null
          quantidade?: number
          recebido_em?: string | null
          resolucao?: string | null
          sku?: string | null
          status?: Database["public"]["Enums"]["status_registro_td"]
          substituir_produto_id?: string | null
          substituir_quantidade?: number | null
          tenant_id?: string
          tipo: Database["public"]["Enums"]["tipo_registro_td"]
          updated_at?: string
          valor_credito?: number | null
          valor_total?: number | null
          valor_unitario?: number | null
        }
        Update: {
          aberto_por?: string | null
          analisado_por?: string | null
          cliente?: string
          created_at?: string
          credito_gerado?: boolean | null
          data_abertura?: string
          data_analise?: string | null
          data_resolucao?: string | null
          descricao_problema?: string | null
          estoque_reposto?: boolean
          fornecedor?: string | null
          fotos?: string[] | null
          id?: string
          motivo?: Database["public"]["Enums"]["motivo_td"]
          pedido?: string
          posicao_retorno_id?: string | null
          posicao_substituto_id?: string | null
          produto?: string
          produto_id?: string | null
          quantidade?: number
          recebido_em?: string | null
          resolucao?: string | null
          sku?: string | null
          status?: Database["public"]["Enums"]["status_registro_td"]
          substituir_produto_id?: string | null
          substituir_quantidade?: number | null
          tenant_id?: string
          tipo?: Database["public"]["Enums"]["tipo_registro_td"]
          updated_at?: string
          valor_credito?: number | null
          valor_total?: number | null
          valor_unitario?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "trocas_devolucoes_posicao_retorno_id_fkey"
            columns: ["posicao_retorno_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trocas_devolucoes_posicao_substituto_id_fkey"
            columns: ["posicao_substituto_id"]
            isOneToOne: false
            referencedRelation: "posicoes_estoque"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trocas_devolucoes_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trocas_devolucoes_substituir_produto_id_fkey"
            columns: ["substituir_produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trocas_devolucoes_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_devices: {
        Row: {
          browser: string | null
          created_at: string | null
          device_fingerprint: string
          first_seen_at: string | null
          id: string
          ip_address: unknown
          is_trusted: boolean | null
          last_seen_at: string | null
          location: string | null
          os: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          created_at?: string | null
          device_fingerprint: string
          first_seen_at?: string | null
          id?: string
          ip_address?: unknown
          is_trusted?: boolean | null
          last_seen_at?: string | null
          location?: string | null
          os?: string | null
          user_id: string
        }
        Update: {
          browser?: string | null
          created_at?: string | null
          device_fingerprint?: string
          first_seen_at?: string | null
          id?: string
          ip_address?: unknown
          is_trusted?: boolean | null
          last_seen_at?: string | null
          location?: string | null
          os?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      webauthn_challenges: {
        Row: {
          challenge: string
          created_at: string
          expires_at: string
          id: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          challenge: string
          created_at?: string
          expires_at?: string
          id?: string
          type: string
          user_id?: string | null
        }
        Update: {
          challenge?: string
          created_at?: string
          expires_at?: string
          id?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          created_at: string
          erro: string | null
          event_type: string
          external_id: string | null
          id: string
          payload: NonNullable<Json>
          processado_em: string | null
          processed_at: string | null
          recebido_em: string
          signature_valid: boolean | null
          source: string
          status: string
          tentativas: number
          version: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          erro?: string | null
          event_type: string
          external_id?: string | null
          id?: string
          payload?: NonNullable<Json>
          processado_em?: string | null
          processed_at?: string | null
          recebido_em?: string
          signature_valid?: boolean | null
          source: string
          status?: string
          tentativas?: number
          version?: string
        }
        Update: {
          created_at?: string
          erro?: string | null
          event_type?: string
          external_id?: string | null
          id?: string
          payload?: NonNullable<Json>
          processado_em?: string | null
          processed_at?: string | null
          recebido_em?: string
          signature_valid?: boolean | null
          source?: string
          status?: string
          tentativas?: number
          version?: string
        }
        Relationships: []
      }
      xp_historico: {
        Row: {
          created_at: string
          descricao: string
          id: string
          quantidade: number
          referencia_id: string | null
          tenant_id: string
          tipo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao: string
          id?: string
          quantidade: number
          referencia_id?: string | null
          tenant_id?: string
          tipo: string
          user_id: string
        }
        Update: {
          created_at?: string
          descricao?: string
          id?: string
          quantidade?: number
          referencia_id?: string | null
          tenant_id?: string
          tipo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "xp_historico_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
      push_subscriptions: {
        Row: {
          ativo: boolean
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          tenant_id: string
          ultima_falha_em: string | null
          ultimo_erro: string | null
          ultimo_sucesso_em: string | null
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          tenant_id?: string
          ultima_falha_em?: string | null
          ultimo_erro?: string | null
          ultimo_sucesso_em?: string | null
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          ativo?: boolean
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          tenant_id?: string
          ultima_falha_em?: string | null
          ultimo_erro?: string | null
          ultimo_sucesso_em?: string | null
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Relationships: []
      }
    Views: {
      evento_fila_saude: {
        Row: {
          ativo: boolean | null
          com_erro: number | null
          destino: string | null
          idade_minutos: number | null
          mortos: number | null
          pendentes: number | null
          sem_destino: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      mv_alertas_severidade: {
        Row: {
          dia: string | null
          severidade: Database["public"]["Enums"]["severidade_alerta"] | null
          status: Database["public"]["Enums"]["status_alerta"] | null
          tipo: Database["public"]["Enums"]["tipo_alerta"] | null
          total: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      mv_audit_daily: {
        Row: {
          action: string | null
          dia: string | null
          entity_type: string | null
          total: number | null
          usuarios_distintos: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      mv_notificacoes_tipo: {
        Row: {
          dia: string | null
          enviadas: number | null
          lidas: number | null
          taxa_leitura_pct: number | null
          tipo: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      aceitar_contagem_ciclica: {
        Args: { p_contagem_id: string; p_justificativa: string }
        Returns: Json
      }
      adicionar_xp: {
        Args: {
          p_descricao: string
          p_quantidade: number
          p_referencia_id?: string
          p_tipo: string
          p_user_id: string
        }
        Returns: {
          created_at: string
          id: string
          nivel: number
          pontos: number | null
          tenant_id: string
          updated_at: string
          user_id: string
          xp_proximo_nivel: number
          xp_total: number
        }
        SetofOptions: {
          from: "*"
          to: "gamificacao_usuarios"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ajustar_saldo_posicao: {
        Args: {
          p_posicao_id: string
          p_produto_id: string
          p_quantidade: number
        }
        Returns: number
      }
      atualizar_previsao_chegada: {
        Args: {
          p_lote_id: string
          p_motivo: string
          p_previsao: string
        }
        Returns: Json
      }
      cancelar_onda_separacao: {
        Args: { p_motivo?: string; p_onda_id: string }
        Returns: number
      }
      cancelar_tarefa_picking: {
        Args: { p_motivo?: string; p_tarefa_id: string }
        Returns: string
      }
      check_db_alert_thresholds: {
        Args: { p_rollback_ratio?: number; p_wal_limit_mb?: number }
        Returns: Json
      }
      check_login_lockout: {
        Args: { p_email: string }
        Returns: {
          attempts_count: number
          is_locked: boolean
          locked_until: string
          seconds_remaining: number
        }[]
      }
      collect_challenge_reward: {
        Args: { p_desafio_id: string }
        Returns: Json
      }
      concluir_conferencia_lote: {
        Args: {
          p_lote_id: string
          p_posicao_id?: string | null
          p_quantidade: number
        }
        Returns: Json
      }
      concluir_tarefa_armazenagem: {
        Args: {
          p_quantidade?: number
          p_tarefa_id: string
        }
        Returns: string
      }
      concluir_tarefa_picking: {
        Args: {
          p_codigo_lido?: string
          p_quantidade: number
          p_tarefa_id: string
        }
        Returns: string
      }
      concluir_triagem: {
        Args: {
          p_amostragem?: Json
          p_checklist?: Json
          p_grupos?: Json
          p_observacoes?: string
          p_quantidade_aprovada: number
          p_quantidade_liberada?: number
          p_quantidade_recebida?: number
          p_teste_funcional_obs?: string
          p_teste_funcional_ok?: boolean
          p_triagem_id: string
        }
        Returns: Json
      }
      confirmar_armazenamento: {
        Args: {
          p_posicao_id: string
          p_produto_id: string
          p_quantidade: number
        }
        Returns: undefined
      }
      current_tenant_id: { Args: Record<PropertyKey, never>; Returns: string }
      custom_access_token_hook: { Args: { event: Json }; Returns: Json }
      dashboard_agregados: {
        Args: {
          p_limite_itens_parados?: number
          p_limite_porta_palete?: number
        }
        Returns: Json
      }
      default_tenant_id: { Args: Record<PropertyKey, never>; Returns: string }
      definir_papel_usuario: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: Json
      }
      definir_status_usuario: {
        Args: { _ativo: boolean; _user_id: string }
        Returns: Json
      }
      descontar_pontos: {
        Args: { p_user_id: string; p_valor: number }
        Returns: undefined
      }
      editar_usuario: {
        Args: {
          _email?: string
          _nome: string
          _user_id: string
          _warehouse_id?: string
        }
        Returns: Json
      }
      effective_tenant_id: { Args: Record<PropertyKey, never>; Returns: string }
      eventos_finalizar: {
        Args: {
          p_destino: string
          p_erro?: string
          p_evento_id: string
          p_ok: boolean
        }
        Returns: string
      }
      eventos_publicar: {
        Args: {
          p_chave_unica?: string
          p_dados?: Json
          p_ids?: Json
          p_origem: string
          p_tipo: string
          p_versao?: number
        }
        Returns: string
      }
      eventos_receber: {
        Args: {
          p_dados: Json
          p_evento_id: string
          p_ids: Json
          p_ocorrido_em: string
          p_origem: string
          p_tipo: string
        }
        Returns: boolean
      }
      eventos_reenfileirar: {
        Args: { p_destino?: string; p_evento_id: string }
        Returns: number
      }
      eventos_reenviar_janela: {
        Args: { p_ate: string; p_de: string; p_destino: string }
        Returns: number
      }
      eventos_reprocessar_entrada: {
        Args: { p_evento_id: string }
        Returns: boolean
      }
      eventos_reservar_lote: { Args: { p_limite?: number }; Returns: Json }
      get_automacoes_saude: { Args: Record<PropertyKey, never>; Returns: Json }
      get_backend_health: { Args: Record<PropertyKey, never>; Returns: Json }
      get_current_user_permissions: {
        Args: Record<PropertyKey, never>
        Returns: {
          permission: string
        }[]
      }
      get_dashboard_metrics: { Args: { _dias?: number }; Returns: Json }
      get_min_stock_threshold: {
        Args: { p_product_id?: string }
        Returns: number
      }
      get_multi_warehouse_dashboard: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_reorder_point: { Args: { p_product_id?: string }; Returns: number }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role_v2: {
        Args: {
          required_role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Returns: boolean
      }
      import_nfe: { Args: { p_payload: Json }; Returns: string }
      increment_filter_usage: {
        Args: { filter_id: string }
        Returns: undefined
      }
      incrementar_metrica_dashboard: {
        Args: { p_tipo: string; p_valor?: number }
        Returns: undefined
      }
      iniciar_onda_separacao: { Args: { p_onda_id: string }; Returns: number }
      iniciar_tarefa_picking: { Args: { p_tarefa_id: string }; Returns: string }
      inspecionar_recebimento: {
        Args: { p_aprovar?: boolean; p_lote_id: string; p_observacao: string }
        Returns: string
      }
      is_tenant_admin: {
        Args: { _tenant_id: string; _user_id: string }
        Returns: boolean
      }
      is_tenant_member: {
        Args: { _tenant_id: string; _user_id: string }
        Returns: boolean
      }
      log_audit_event: {
        Args: {
          p_action: string
          p_entity_id?: string
          p_entity_label?: string
          p_entity_type: string
          p_metadata?: Json
          p_new_values?: Json
          p_old_values?: Json
        }
        Returns: string
      }
      lote_previsto_de_compra_emitida: {
        Args: { p_dados: Json; p_ids: Json }
        Returns: number
      }
      mfa_backup_codigo_consumir: { Args: { p_hash: string }; Returns: boolean }
      mfa_backup_codigos_gravar: {
        Args: { p_hashes: string[] }
        Returns: number
      }
      mfa_codigos_backup_contar: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      move_stock: {
        Args: {
          p_descricao: string
          p_from_posicao_id: string
          p_lote_id: string
          p_operador_id: string
          p_quantidade: number
          p_tipo_evento: string
          p_to_posicao_id: string
        }
        Returns: undefined
      }
      mover_status_devolucao: {
        Args: {
          p_id: string
          p_posicao_retorno_id?: string
          p_posicao_substituto_id?: string
          p_resolucao?: string
          p_status: Database["public"]["Enums"]["status_registro_td"]
          p_substituir_produto_id?: string
          p_substituir_quantidade?: number
        }
        Returns: string
      }
      posicao_retorno_devolucao: {
        Args: { p_posicao: string }
        Returns: string
      }
      processar_evento_recebido: {
        Args: { p_evento_id: string }
        Returns: boolean
      }
      publicar_ocorrencia_aberta: {
        Args: { p_lote_id: string }
        Returns: string
      }
      publicar_ocorrencia_aberta_da_ocorrencia: {
        Args: { p_ocorrencia_id: string }
        Returns: string
      }
      publicar_triagem_ok: { Args: { p_triagem_id: string }; Returns: string }
      pular_item_picking: {
        Args: { p_motivo: string; p_tarefa_id: string }
        Returns: string
      }
      record_failed_login: {
        Args: { p_email: string; p_ip_address?: unknown }
        Returns: {
          attempts_count: number
          is_locked: boolean
          locked_until: string
          seconds_remaining: number
        }[]
      }
      refresh_dashboard_materialized_views: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      registrar_checkin_diario: {
        Args: { p_user_id: string }
        Returns: {
          created_at: string
          id: string
          streak_atual: number
          streak_recorde: number
          tenant_id: string
          ultimo_checkin: string | null
          updated_at: string
          user_id: string
          xp_bonus_coletado: number
        }
        SetofOptions: {
          from: "*"
          to: "streaks_usuarios"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      registrar_devolucao: {
        Args: {
          p_cliente?: string
          p_descricao?: string
          p_fornecedor?: string
          p_motivo: Database["public"]["Enums"]["motivo_td"]
          p_pedido: string
          p_produto: string
          p_quantidade: number
          p_sku?: string
          p_tipo: Database["public"]["Enums"]["tipo_registro_td"]
        }
        Returns: string
      }
      registrar_movimentacao_produto: {
        Args: {
          p_descricao: string
          p_posicao_destino?: string
          p_posicao_origem?: string
          p_produto_id: string
          p_quantidade: number
          p_tipo: string
        }
        Returns: string
      }
      registrar_tempo_triagem: {
        Args: { p_segundos: number; p_triagem_id: string }
        Returns: number
      }
      repescar_triagem: { Args: { p_triagem_id: string }; Returns: string }
      reprocessar_evento_recebido: {
        Args: { p_evento_id: string }
        Returns: boolean
      }
      reset_login_attempts: { Args: { p_email: string }; Returns: undefined }
      resetar_operacoes_wms: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      restore_entity_version: {
        Args: {
          p_entity_id: string
          p_entity_type: string
          p_version_number: number
        }
        Returns: Json
      }
      revogar_sessoes_usuario: {
        Args: { p_sessao_id?: string; p_user_id: string }
        Returns: number
      }
      sessoes_do_usuario: {
        Args: { p_limite?: number; p_user_id: string }
        Returns: {
          aal: string
          atualizada_em: string
          criada_em: string
          expira_em: string
          id: string
          ip: unknown
          propria: boolean
          user_agent: string
        }[]
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      sincronizar_onda_separacao: {
        Args: { p_onda_id: string }
        Returns: string
      }
      transferir_estoque: {
        Args: {
          p_destino_id: string
          p_lote_id?: string
          p_origem_id: string
          p_produto_id: string
          p_quantidade: number
          p_user_id?: string
        }
        Returns: Json
      }
      triagem_evento_ok: { Args: { p_triagem_id: string }; Returns: Json }
      unaccent: { Args: { "": string }; Returns: string }
      user_warehouse_id: { Args: Record<PropertyKey, never>; Returns: string }
      webhook_event_marcar_processado: {
        Args: { p_erro: string; p_id: string; p_status: string }
        Returns: Json
      }
      webhook_event_registrar: {
        Args: {
          p_event_type: string
          p_external_id: string
          p_payload: Json
          p_signature_valid: boolean
          p_source: string
          p_version: string
        }
        Returns: Json
      }
    }
    Enums: {
      app_role: "operador" | "supervisor" | "admin"
      motivo_td:
        | "defeito"
        | "cor_errada"
        | "tamanho_errado"
        | "quantidade_errada"
        | "produto_errado"
        | "avaria_transporte"
        | "desistencia"
        | "outro"
      order_status:
        | "pendente"
        | "em_separacao"
        | "embalagem"
        | "aguardando_transporte"
        | "enviado"
        | "cancelado"
      prioridade_tarefa: "baixa" | "media" | "alta" | "urgente"
      severidade_alerta: "info" | "aviso" | "critico" | "urgente"
      status_alerta: "ativo" | "reconhecido" | "resolvido" | "ignorado"
      status_ciclo_inventario:
        | "agendado"
        | "em_andamento"
        | "concluido"
        | "cancelado"
      status_contagem: "pendente" | "em_andamento" | "concluido" | "divergencia"
      status_entrega:
        | "pendente"
        | "em_rota"
        | "entregue"
        | "recusado"
        | "parcial"
        | "reagendado"
      status_onda: "pendente" | "em_andamento" | "concluida" | "cancelada"
      status_posicao: "livre" | "ocupado" | "reservado" | "bloqueado"
      status_recebimento:
        | "aguardando"
        | "em_transito"
        | "recebido"
        | "em_conferencia"
        | "conferido"
        | "divergencia"
        | "cancelado"
        | "quarentena"
      status_registro_td:
        | "aberto"
        | "em_analise"
        | "aprovado"
        | "recusado"
        | "em_transito"
        | "recebido"
        | "finalizado"
      status_romaneio:
        | "rascunho"
        | "confirmado"
        | "em_transito"
        | "entregue"
        | "parcial"
        | "cancelado"
      status_tarefa:
        | "pendente"
        | "atribuida"
        | "em_andamento"
        | "concluida"
        | "bloqueada"
        | "cancelada"
        | "atrasada"
      tipo_alerta:
        | "estoque_minimo"
        | "estoque_maximo"
        | "ponto_pedido"
        | "posicao_ociosa"
        | "vencimento_proximo"
        | "gargalo_triagem"
        | "divergencia_inventario"
        | "item_sem_movimentacao"
        | "webhook"
        | "sistema"
      tipo_evento_rastreamento:
        | "recebimento_nf"
        | "conferencia"
        | "triagem_inicio"
        | "triagem_fim"
        | "armazenamento"
        | "reserva"
        | "separacao"
        | "conferencia_expedicao"
        | "carregamento"
        | "saida_transporte"
        | "entrega"
        | "devolucao"
        | "ajuste_estoque"
        | "perda_confirmada"
      tipo_evento_rastreamento_v2:
        | "recebimento_entrada"
        | "triagem_conferencia"
        | "armazenamento_pallet"
        | "saida_para_gravacao"
        | "retorno_da_gravacao"
        | "saida_para_manuseio"
        | "retorno_do_manuseio"
        | "setor_conserto_entrada"
        | "setor_conserto_saida"
        | "expedicao_saida_conferencia"
        | "expedicao_saida_liberado"
        | "devolucao_fornecedor"
        | "perda_confirmada"
      tipo_posicao: "porta_palete" | "box"
      tipo_registro_td: "troca" | "devolucao"
      tipo_tarefa:
        | "separacao"
        | "armazenagem"
        | "transferencia"
        | "inventario"
        | "expedicao"
        | "recebimento"
        | "triagem"
        | "manutencao"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["operador", "supervisor", "admin"],
      motivo_td: [
        "defeito",
        "cor_errada",
        "tamanho_errado",
        "quantidade_errada",
        "produto_errado",
        "avaria_transporte",
        "desistencia",
        "outro",
      ],
      order_status: [
        "pendente",
        "em_separacao",
        "embalagem",
        "aguardando_transporte",
        "enviado",
        "cancelado",
      ],
      prioridade_tarefa: ["baixa", "media", "alta", "urgente"],
      severidade_alerta: ["info", "aviso", "critico", "urgente"],
      status_alerta: ["ativo", "reconhecido", "resolvido", "ignorado"],
      status_ciclo_inventario: [
        "agendado",
        "em_andamento",
        "concluido",
        "cancelado",
      ],
      status_contagem: ["pendente", "em_andamento", "concluido", "divergencia"],
      status_entrega: [
        "pendente",
        "em_rota",
        "entregue",
        "recusado",
        "parcial",
        "reagendado",
      ],
      status_onda: ["pendente", "em_andamento", "concluida", "cancelada"],
      status_posicao: ["livre", "ocupado", "reservado", "bloqueado"],
      status_recebimento: [
        "aguardando",
        "em_transito",
        "recebido",
        "em_conferencia",
        "conferido",
        "divergencia",
        "cancelado",
        "quarentena",
      ],
      status_registro_td: [
        "aberto",
        "em_analise",
        "aprovado",
        "recusado",
        "em_transito",
        "recebido",
        "finalizado",
      ],
      status_romaneio: [
        "rascunho",
        "confirmado",
        "em_transito",
        "entregue",
        "parcial",
        "cancelado",
      ],
      status_tarefa: [
        "pendente",
        "atribuida",
        "em_andamento",
        "concluida",
        "bloqueada",
        "cancelada",
        "atrasada",
      ],
      tipo_alerta: [
        "estoque_minimo",
        "estoque_maximo",
        "ponto_pedido",
        "posicao_ociosa",
        "vencimento_proximo",
        "gargalo_triagem",
        "divergencia_inventario",
        "item_sem_movimentacao",
        "webhook",
        "sistema",
      ],
      tipo_evento_rastreamento: [
        "recebimento_nf",
        "conferencia",
        "triagem_inicio",
        "triagem_fim",
        "armazenamento",
        "reserva",
        "separacao",
        "conferencia_expedicao",
        "carregamento",
        "saida_transporte",
        "entrega",
        "devolucao",
        "ajuste_estoque",
        "perda_confirmada",
      ],
      tipo_evento_rastreamento_v2: [
        "recebimento_entrada",
        "triagem_conferencia",
        "armazenamento_pallet",
        "saida_para_gravacao",
        "retorno_da_gravacao",
        "saida_para_manuseio",
        "retorno_do_manuseio",
        "setor_conserto_entrada",
        "setor_conserto_saida",
        "expedicao_saida_conferencia",
        "expedicao_saida_liberado",
        "devolucao_fornecedor",
        "perda_confirmada",
      ],
      tipo_posicao: ["porta_palete", "box"],
      tipo_registro_td: ["troca", "devolucao"],
      tipo_tarefa: [
        "separacao",
        "armazenagem",
        "transferencia",
        "inventario",
        "expedicao",
        "recebimento",
        "triagem",
        "manutencao",
      ],
    },
  },
} as const
