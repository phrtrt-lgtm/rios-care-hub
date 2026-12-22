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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      ai_prompt_versions: {
        Row: {
          ai_settings_id: string | null
          changelog: string | null
          created_at: string
          created_by: string | null
          effort: string | null
          guardrails: string | null
          id: string
          max_tokens: number
          model: string
          style_guide: string | null
          system_prompt: string
          temperature: number
        }
        ComputedFields: never
        Insert: {
          ai_settings_id?: string | null
          changelog?: string | null
          created_at?: string
          created_by?: string | null
          effort?: string | null
          guardrails?: string | null
          id?: string
          max_tokens: number
          model: string
          style_guide?: string | null
          system_prompt: string
          temperature: number
        }
        Update: {
          ai_settings_id?: string | null
          changelog?: string | null
          created_at?: string
          created_by?: string | null
          effort?: string | null
          guardrails?: string | null
          id?: string
          max_tokens?: number
          model?: string
          style_guide?: string | null
          system_prompt?: string
          temperature?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_prompt_versions_ai_settings_id_fkey"
            columns: ["ai_settings_id"]
            isOneToOne: false
            referencedRelation: "ai_settings"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_settings: {
        Row: {
          created_at: string
          effort: string
          guardrails: string | null
          id: string
          max_tokens: number
          model: string
          style_guide: string | null
          system_prompt: string
          temperature: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          effort?: string
          guardrails?: string | null
          id?: string
          max_tokens?: number
          model?: string
          style_guide?: string | null
          system_prompt?: string
          temperature?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          effort?: string
          guardrails?: string | null
          id?: string
          max_tokens?: number
          model?: string
          style_guide?: string | null
          system_prompt?: string
          temperature?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      ai_templates: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          key: string
          label: string
          order_index: number
          template_prompt: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          key: string
          label: string
          order_index?: number
          template_prompt: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          key?: string
          label?: string
          order_index?: number
          template_prompt?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_usage_logs: {
        Row: {
          charge_id: string | null
          created_at: string
          created_by: string | null
          error: string | null
          id: string
          latency_ms: number | null
          model: string
          request_tokens: number | null
          response_tokens: number | null
          success: boolean
          template_key: string | null
          ticket_id: string | null
        }
        ComputedFields: never
        Insert: {
          charge_id?: string | null
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          latency_ms?: number | null
          model: string
          request_tokens?: number | null
          response_tokens?: number | null
          success?: boolean
          template_key?: string | null
          ticket_id?: string | null
        }
        Update: {
          charge_id?: string | null
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          latency_ms?: number | null
          model?: string
          request_tokens?: number | null
          response_tokens?: number | null
          success?: boolean
          template_key?: string | null
          ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_logs_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "charges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_usage_logs_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ajustes: {
        Row: {
          autor_id: string | null
          autor_nome: string | null
          categoria: string
          created_at: string
          descricao: string
          fotos: string[]
          id: string
          notificacao_em: string | null
          notificacao_erro: string | null
          notificacao_status: string | null
          property_id: string | null
          resolvido_em: string | null
          resolvido_por: string | null
          resolvido_por_nome: string | null
          resposta: string | null
          status: string
          updated_at: string
          urgente: boolean
        }
        ComputedFields: never
        Insert: {
          autor_id?: string | null
          autor_nome?: string | null
          categoria: string
          created_at?: string
          descricao: string
          fotos?: string[]
          id?: string
          notificacao_em?: string | null
          notificacao_erro?: string | null
          notificacao_status?: string | null
          property_id?: string | null
          resolvido_em?: string | null
          resolvido_por?: string | null
          resolvido_por_nome?: string | null
          resposta?: string | null
          status?: string
          updated_at?: string
          urgente?: boolean
        }
        Update: {
          autor_id?: string | null
          autor_nome?: string | null
          categoria?: string
          created_at?: string
          descricao?: string
          fotos?: string[]
          id?: string
          notificacao_em?: string | null
          notificacao_erro?: string | null
          notificacao_status?: string | null
          property_id?: string | null
          resolvido_em?: string | null
          resolvido_por?: string | null
          resolvido_por_nome?: string | null
          resposta?: string | null
          status?: string
          updated_at?: string
          urgente?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "ajustes_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajustes_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ajustes_resolvido_por_fkey"
            columns: ["resolvido_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      alert_attachments: {
        Row: {
          alert_id: string
          created_at: string
          file_name: string
          file_path: string
          file_size: number | null
          file_type: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          alert_id: string
          created_at?: string
          file_name: string
          file_path: string
          file_size?: number | null
          file_type?: string | null
          id?: string
        }
        Update: {
          alert_id?: string
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alert_attachments_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "alerts"
            referencedColumns: ["id"]
          },
        ]
      }
      alert_recipients: {
        Row: {
          alert_id: string
          created_at: string
          id: string
          is_read: boolean
          read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alert_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          read_at?: string | null
          user_id: string
        }
        Update: {
          alert_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alert_recipients_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "alerts"
            referencedColumns: ["id"]
          },
        ]
      }
      alerts: {
        Row: {
          created_at: string
          created_by: string | null
          expires_at: string | null
          has_attachments: boolean | null
          id: string
          is_active: boolean
          message: string
          target_audience: string
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          has_attachments?: boolean | null
          id?: string
          is_active?: boolean
          message: string
          target_audience: string
          title: string
          type?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          has_attachments?: boolean | null
          id?: string
          is_active?: boolean
          message?: string
          target_audience?: string
          title?: string
          type?: string
        }
        Relationships: []
      }
      booking_commission_attachments: {
        Row: {
          commission_id: string
          created_at: string
          created_by: string | null
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          mime_type: string | null
        }
        ComputedFields: never
        Insert: {
          commission_id: string
          created_at?: string
          created_by?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
        }
        Update: {
          commission_id?: string
          created_at?: string
          created_by?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_commission_attachments_commission_id_fkey"
            columns: ["commission_id"]
            isOneToOne: false
            referencedRelation: "booking_commissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_commission_attachments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_commission_messages: {
        Row: {
          author_id: string
          body: string
          commission_id: string
          created_at: string
          id: string
          is_internal: boolean
          mentioned_user_ids: string[]
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          commission_id: string
          created_at?: string
          id?: string
          is_internal?: boolean
          mentioned_user_ids?: string[]
        }
        Update: {
          author_id?: string
          body?: string
          commission_id?: string
          created_at?: string
          id?: string
          is_internal?: boolean
          mentioned_user_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "booking_commission_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_commission_messages_commission_id_fkey"
            columns: ["commission_id"]
            isOneToOne: false
            referencedRelation: "booking_commissions"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_commissions: {
        Row: {
          archived_at: string | null
          check_in: string
          check_out: string
          cleaning_fee_cents: number
          commission_cents: number
          commission_percent: number
          created_at: string
          created_by: string | null
          debited_at: string | null
          due_date: string | null
          guest_name: string | null
          id: string
          mercadopago_payment_id: string | null
          mercadopago_preference_id: string | null
          notes: string | null
          owner_id: string
          paid_at: string | null
          payment_link_url: string | null
          pix_qr_code: string | null
          pix_qr_code_base64: string | null
          property_id: string | null
          reservation_amount_cents: number
          status: string
          total_due_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          check_in: string
          check_out: string
          cleaning_fee_cents?: number
          commission_cents?: number
          commission_percent?: number
          created_at?: string
          created_by?: string | null
          debited_at?: string | null
          due_date?: string | null
          guest_name?: string | null
          id?: string
          mercadopago_payment_id?: string | null
          mercadopago_preference_id?: string | null
          notes?: string | null
          owner_id: string
          paid_at?: string | null
          payment_link_url?: string | null
          pix_qr_code?: string | null
          pix_qr_code_base64?: string | null
          property_id?: string | null
          reservation_amount_cents?: number
          status?: string
          total_due_cents?: number
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          check_in?: string
          check_out?: string
          cleaning_fee_cents?: number
          commission_cents?: number
          commission_percent?: number
          created_at?: string
          created_by?: string | null
          debited_at?: string | null
          due_date?: string | null
          guest_name?: string | null
          id?: string
          mercadopago_payment_id?: string | null
          mercadopago_preference_id?: string | null
          notes?: string | null
          owner_id?: string
          paid_at?: string | null
          payment_link_url?: string | null
          pix_qr_code?: string | null
          pix_qr_code_base64?: string | null
          property_id?: string | null
          reservation_amount_cents?: number
          status?: string
          total_due_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_commissions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_commissions_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_commissions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      broadcast_recipients: {
        Row: {
          broadcast_id: string
          created_at: string
          email: string
          error_message: string | null
          id: string
          owner_id: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          broadcast_id: string
          created_at?: string
          email: string
          error_message?: string | null
          id?: string
          owner_id: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          broadcast_id?: string
          created_at?: string
          email?: string
          error_message?: string | null
          id?: string
          owner_id?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "broadcast_recipients_broadcast_id_fkey"
            columns: ["broadcast_id"]
            isOneToOne: false
            referencedRelation: "broadcasts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "broadcast_recipients_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      broadcasts: {
        Row: {
          body_html: string
          created_at: string
          created_by: string
          id: string
          include_rules_link: boolean | null
          recipients_count: number
          subject: string
        }
        ComputedFields: never
        Insert: {
          body_html: string
          created_at?: string
          created_by: string
          id?: string
          include_rules_link?: boolean | null
          recipients_count?: number
          subject: string
        }
        Update: {
          body_html?: string
          created_at?: string
          created_by?: string
          id?: string
          include_rules_link?: boolean | null
          recipients_count?: number
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "broadcasts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      charge_attachments: {
        Row: {
          charge_id: string | null
          created_at: string
          created_by: string | null
          duration_sec: number | null
          file_name: string
          file_path: string
          file_size: number | null
          height: number | null
          id: string
          mime_type: string | null
          mime_type_override: string | null
          monday_asset_id: string | null
          poster_path: string | null
          source: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          charge_id?: string | null
          created_at?: string
          created_by?: string | null
          duration_sec?: number | null
          file_name: string
          file_path: string
          file_size?: number | null
          height?: number | null
          id?: string
          mime_type?: string | null
          mime_type_override?: string | null
          monday_asset_id?: string | null
          poster_path?: string | null
          source?: string | null
          width?: number | null
        }
        Update: {
          charge_id?: string | null
          created_at?: string
          created_by?: string | null
          duration_sec?: number | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          height?: number | null
          id?: string
          mime_type?: string | null
          mime_type_override?: string | null
          monday_asset_id?: string | null
          poster_path?: string | null
          source?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "charge_attachments_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "charges"
            referencedColumns: ["id"]
          },
        ]
      }
      charge_message_attachments: {
        Row: {
          charge_id: string
          created_at: string
          created_by: string
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          message_id: string
          mime_type: string | null
        }
        ComputedFields: never
        Insert: {
          charge_id: string
          created_at?: string
          created_by: string
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          message_id: string
          mime_type?: string | null
        }
        Update: {
          charge_id?: string
          created_at?: string
          created_by?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          message_id?: string
          mime_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "charge_message_attachments_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "charges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charge_message_attachments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charge_message_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "charge_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      charge_messages: {
        Row: {
          author_id: string
          body: string
          charge_id: string
          created_at: string
          id: string
          is_internal: boolean
          mentioned_user_ids: string[]
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          charge_id: string
          created_at?: string
          id?: string
          is_internal?: boolean
          mentioned_user_ids?: string[]
        }
        Update: {
          author_id?: string
          body?: string
          charge_id?: string
          created_at?: string
          id?: string
          is_internal?: boolean
          mentioned_user_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "charge_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charge_messages_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "charges"
            referencedColumns: ["id"]
          },
        ]
      }
      charge_payments: {
        Row: {
          amount_cents: number
          applies_to: string
          charge_id: string
          created_at: string
          created_by: string
          id: string
          method: string | null
          note: string | null
          payment_date: string
          proof_file_url: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          applies_to?: string
          charge_id: string
          created_at?: string
          created_by: string
          id?: string
          method?: string | null
          note?: string | null
          payment_date?: string
          proof_file_url?: string | null
        }
        Update: {
          amount_cents?: number
          applies_to?: string
          charge_id?: string
          created_at?: string
          created_by?: string
          id?: string
          method?: string | null
          note?: string | null
          payment_date?: string
          proof_file_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "charge_payments_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "charges"
            referencedColumns: ["id"]
          },
        ]
      }
      charges: {
        Row: {
          amount_cents: number
          archived_at: string | null
          category: string | null
          contested_at: string | null
          cost_responsible: string | null
          created_at: string
          credit_applied_cents: number
          currency: string
          debit_notice_at: string | null
          debited_at: string | null
          description: string | null
          due_date: string | null
          id: string
          maintenance_date: string | null
          management_contribution_cents: number
          mercadopago_payment_id: string | null
          mercadopago_preference_id: string | null
          owner_id: string
          owner_note: string | null
          owner_proof_path: string | null
          paid_at: string | null
          payment_link: string | null
          payment_link_url: string | null
          pix_qr_code: string | null
          pix_qr_code_base64: string | null
          property_id: string | null
          recurring_charge_id: string | null
          reminder_24h_sent: boolean | null
          reminder_48h_sent: boolean | null
          reminder_day_sent: boolean | null
          reserve_base_commission_percent: number | null
          reserve_commission_percent: number | null
          reserve_debit_date: string | null
          reserve_extra_commission_percent: number | null
          reserve_owner_receives_cents: number | null
          reserve_owner_value_cents: number | null
          reserve_reservations: Json | null
          reserve_revert_alert_sent_at: string | null
          retroactive_debit: boolean
          sent_at: string | null
          service_type: string | null
          split_owner_percent: number | null
          status: string
          ticket_id: string | null
          title: string
          updated_at: string
          whatsapp_enviado_em: string | null
          whatsapp_erro: string | null
          whatsapp_lembrete_enviado_em: string | null
          whatsapp_lembrete_erro: string | null
          whatsapp_lembrete_status: string | null
          whatsapp_lembretes_enviados: number
          whatsapp_message_id: string | null
          whatsapp_status: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          archived_at?: string | null
          category?: string | null
          contested_at?: string | null
          cost_responsible?: string | null
          created_at?: string
          credit_applied_cents?: number
          currency?: string
          debit_notice_at?: string | null
          debited_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          maintenance_date?: string | null
          management_contribution_cents?: number
          mercadopago_payment_id?: string | null
          mercadopago_preference_id?: string | null
          owner_id: string
          owner_note?: string | null
          owner_proof_path?: string | null
          paid_at?: string | null
          payment_link?: string | null
          payment_link_url?: string | null
          pix_qr_code?: string | null
          pix_qr_code_base64?: string | null
          property_id?: string | null
          recurring_charge_id?: string | null
          reminder_24h_sent?: boolean | null
          reminder_48h_sent?: boolean | null
          reminder_day_sent?: boolean | null
          reserve_base_commission_percent?: number | null
          reserve_commission_percent?: number | null
          reserve_debit_date?: string | null
          reserve_extra_commission_percent?: number | null
          reserve_owner_receives_cents?: number | null
          reserve_owner_value_cents?: number | null
          reserve_reservations?: Json | null
          reserve_revert_alert_sent_at?: string | null
          retroactive_debit?: boolean
          sent_at?: string | null
          service_type?: string | null
          split_owner_percent?: number | null
          status?: string
          ticket_id?: string | null
          title: string
          updated_at?: string
          whatsapp_enviado_em?: string | null
          whatsapp_erro?: string | null
          whatsapp_lembrete_enviado_em?: string | null
          whatsapp_lembrete_erro?: string | null
          whatsapp_lembrete_status?: string | null
          whatsapp_lembretes_enviados?: number
          whatsapp_message_id?: string | null
          whatsapp_status?: string | null
        }
        Update: {
          amount_cents?: number
          archived_at?: string | null
          category?: string | null
          contested_at?: string | null
          cost_responsible?: string | null
          created_at?: string
          credit_applied_cents?: number
          currency?: string
          debit_notice_at?: string | null
          debited_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          maintenance_date?: string | null
          management_contribution_cents?: number
          mercadopago_payment_id?: string | null
          mercadopago_preference_id?: string | null
          owner_id?: string
          owner_note?: string | null
          owner_proof_path?: string | null
          paid_at?: string | null
          payment_link?: string | null
          payment_link_url?: string | null
          pix_qr_code?: string | null
          pix_qr_code_base64?: string | null
          property_id?: string | null
          recurring_charge_id?: string | null
          reminder_24h_sent?: boolean | null
          reminder_48h_sent?: boolean | null
          reminder_day_sent?: boolean | null
          reserve_base_commission_percent?: number | null
          reserve_commission_percent?: number | null
          reserve_debit_date?: string | null
          reserve_extra_commission_percent?: number | null
          reserve_owner_receives_cents?: number | null
          reserve_owner_value_cents?: number | null
          reserve_reservations?: Json | null
          reserve_revert_alert_sent_at?: string | null
          retroactive_debit?: boolean
          sent_at?: string | null
          service_type?: string | null
          split_owner_percent?: number | null
          status?: string
          ticket_id?: string | null
          title?: string
          updated_at?: string
          whatsapp_enviado_em?: string | null
          whatsapp_erro?: string | null
          whatsapp_lembrete_enviado_em?: string | null
          whatsapp_lembrete_erro?: string | null
          whatsapp_lembrete_status?: string | null
          whatsapp_lembretes_enviados?: number
          whatsapp_message_id?: string | null
          whatsapp_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "charges_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charges_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charges_recurring_charge_id_fkey"
            columns: ["recurring_charge_id"]
            isOneToOne: false
            referencedRelation: "recurring_charges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charges_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      cleaning_block_locks: {
        Row: {
          holder: string
          locked_until: string
          property_id: number
        }
        ComputedFields: never
        Insert: {
          holder: string
          locked_until: string
          property_id: number
        }
        Update: {
          holder?: string
          locked_until?: string
          property_id?: number
        }
        Relationships: []
      }
      cleaning_block_log: {
        Row: {
          bloqueadas: string[]
          check_in_date: string | null
          check_out_date: string | null
          created_at: string
          descartadas: NonNullable<Json>
          divergencias: Json | null
          erro: string | null
          esperado: NonNullable<Json>
          event_id: string | null
          evento: string | null
          hostex_request_ids: string[]
          id: string
          liberadas: string[]
          modo: string
          origem: string
          property_id: number
          reservation_code: string
          reservation_status: string | null
          so_registro: NonNullable<Json>
          status: string
          verificacao_tentativas: number
          verificado_em: string | null
          verificar_apos: string | null
        }
        ComputedFields: never
        Insert: {
          bloqueadas?: string[]
          check_in_date?: string | null
          check_out_date?: string | null
          created_at?: string
          descartadas?: NonNullable<Json>
          divergencias?: Json | null
          erro?: string | null
          esperado?: NonNullable<Json>
          event_id?: string | null
          evento?: string | null
          hostex_request_ids?: string[]
          id?: string
          liberadas?: string[]
          modo: string
          origem: string
          property_id: number
          reservation_code: string
          reservation_status?: string | null
          so_registro?: NonNullable<Json>
          status: string
          verificacao_tentativas?: number
          verificado_em?: string | null
          verificar_apos?: string | null
        }
        Update: {
          bloqueadas?: string[]
          check_in_date?: string | null
          check_out_date?: string | null
          created_at?: string
          descartadas?: NonNullable<Json>
          divergencias?: Json | null
          erro?: string | null
          esperado?: NonNullable<Json>
          event_id?: string | null
          evento?: string | null
          hostex_request_ids?: string[]
          id?: string
          liberadas?: string[]
          modo?: string
          origem?: string
          property_id?: number
          reservation_code?: string
          reservation_status?: string | null
          so_registro?: NonNullable<Json>
          status?: string
          verificacao_tentativas?: number
          verificado_em?: string | null
          verificar_apos?: string | null
        }
        Relationships: []
      }
      cleaning_blocks: {
        Row: {
          created_at: string
          date: string
          event_id: string | null
          id: string
          kind: string
          property_id: number
          release_reason: string | null
          release_sent: boolean
          released_at: string | null
          released_event_id: string | null
          reservation_code: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          event_id?: string | null
          id?: string
          kind: string
          property_id: number
          release_reason?: string | null
          release_sent?: boolean
          released_at?: string | null
          released_event_id?: string | null
          reservation_code: string
        }
        Update: {
          created_at?: string
          date?: string
          event_id?: string | null
          id?: string
          kind?: string
          property_id?: number
          release_reason?: string | null
          release_sent?: boolean
          released_at?: string | null
          released_event_id?: string | null
          reservation_code?: string
        }
        Relationships: []
      }
      cleaning_inspection_attachments: {
        Row: {
          created_at: string
          file_name: string | null
          file_type: string | null
          file_url: string
          id: string
          inspection_id: string
          maintenance_ticket_id: string | null
          size_bytes: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name?: string | null
          file_type?: string | null
          file_url: string
          id?: string
          inspection_id: string
          maintenance_ticket_id?: string | null
          size_bytes?: number | null
        }
        Update: {
          created_at?: string
          file_name?: string | null
          file_type?: string | null
          file_url?: string
          id?: string
          inspection_id?: string
          maintenance_ticket_id?: string | null
          size_bytes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cleaning_inspection_attachments_inspection_id_fkey"
            columns: ["inspection_id"]
            isOneToOne: false
            referencedRelation: "cleaning_inspections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cleaning_inspection_attachments_maintenance_ticket_id_fkey"
            columns: ["maintenance_ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      cleaning_inspections: {
        Row: {
          archived_at: string | null
          audio_url: string | null
          cleaner_name: string | null
          cleaner_phone: string | null
          created_at: string
          id: string
          internal_only: boolean
          is_routine: boolean | null
          monday_item_id: string | null
          notes: string | null
          property_id: string
          transcript: string | null
          transcript_summary: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          audio_url?: string | null
          cleaner_name?: string | null
          cleaner_phone?: string | null
          created_at?: string
          id?: string
          internal_only?: boolean
          is_routine?: boolean | null
          monday_item_id?: string | null
          notes?: string | null
          property_id: string
          transcript?: string | null
          transcript_summary?: string | null
        }
        Update: {
          archived_at?: string | null
          audio_url?: string | null
          cleaner_name?: string | null
          cleaner_phone?: string | null
          created_at?: string
          id?: string
          internal_only?: boolean
          is_routine?: boolean | null
          monday_item_id?: string | null
          notes?: string | null
          property_id?: string
          transcript?: string | null
          transcript_summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cleaning_inspections_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      compras: {
        Row: {
          anexos: string[]
          autor_id: string | null
          autor_nome: string | null
          canal: string
          charge_id: string | null
          created_at: string
          custo: string
          id: string
          item: string
          link: string | null
          notificacao_em: string | null
          notificacao_erro: string | null
          notificacao_status: string | null
          property_id: string | null
          quantidade: number
          resolvido_em: string | null
          resolvido_por: string | null
          resolvido_por_nome: string | null
          resposta: string | null
          status: string
          ticket_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anexos?: string[]
          autor_id?: string | null
          autor_nome?: string | null
          canal?: string
          charge_id?: string | null
          created_at?: string
          custo?: string
          id?: string
          item: string
          link?: string | null
          notificacao_em?: string | null
          notificacao_erro?: string | null
          notificacao_status?: string | null
          property_id?: string | null
          quantidade?: number
          resolvido_em?: string | null
          resolvido_por?: string | null
          resolvido_por_nome?: string | null
          resposta?: string | null
          status?: string
          ticket_id?: string | null
          updated_at?: string
        }
        Update: {
          anexos?: string[]
          autor_id?: string | null
          autor_nome?: string | null
          canal?: string
          charge_id?: string | null
          created_at?: string
          custo?: string
          id?: string
          item?: string
          link?: string | null
          notificacao_em?: string | null
          notificacao_erro?: string | null
          notificacao_status?: string | null
          property_id?: string | null
          quantidade?: number
          resolvido_em?: string | null
          resolvido_por?: string | null
          resolvido_por_nome?: string | null
          resposta?: string | null
          status?: string
          ticket_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "compras_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "charges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_resolvido_por_fkey"
            columns: ["resolvido_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compras_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_events: {
        Row: {
          actor_id: string | null
          actor_role: string | null
          contract_id: string
          created_at: string
          event_type: string
          id: string
          payload: Json | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          actor_role?: string | null
          contract_id: string
          created_at?: string
          event_type: string
          id?: string
          payload?: Json | null
        }
        Update: {
          actor_id?: string | null
          actor_role?: string | null
          contract_id?: string
          created_at?: string
          event_type?: string
          id?: string
          payload?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_events_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_owner_submissions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          contract_id: string
          correction_message: string | null
          created_at: string
          id: string
          owner_id: string
          property_id: string | null
          status: Database["public"]["Enums"]["contract_submission_status"]
          submitted_at: string | null
          submitted_data: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          contract_id: string
          correction_message?: string | null
          created_at?: string
          id?: string
          owner_id: string
          property_id?: string | null
          status?: Database["public"]["Enums"]["contract_submission_status"]
          submitted_at?: string | null
          submitted_data?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          contract_id?: string
          correction_message?: string | null
          created_at?: string
          id?: string
          owner_id?: string
          property_id?: string | null
          status?: Database["public"]["Enums"]["contract_submission_status"]
          submitted_at?: string | null
          submitted_data?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_owner_submissions_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_owner_submissions_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_owner_submissions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_submission_attachments: {
        Row: {
          contract_id: string
          created_at: string
          id: string
          kind: string
          mime_type: string | null
          owner_id: string
          size_bytes: number | null
          storage_path: string
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          contract_id: string
          created_at?: string
          id?: string
          kind: string
          mime_type?: string | null
          owner_id: string
          size_bytes?: number | null
          storage_path: string
          submission_id: string
        }
        Update: {
          contract_id?: string
          created_at?: string
          id?: string
          kind?: string
          mime_type?: string | null
          owner_id?: string
          size_bytes?: number | null
          storage_path?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_submission_attachments_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_submission_attachments_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_submission_attachments_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "contract_owner_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_templates: {
        Row: {
          archived_at: string | null
          content_md: string
          created_at: string
          created_by: string | null
          id: string
          is_default: boolean
          name: string
          updated_at: string
          variables_schema: Json | null
          version: number
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          content_md: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_default?: boolean
          name: string
          updated_at?: string
          variables_schema?: Json | null
          version?: number
        }
        Update: {
          archived_at?: string | null
          content_md?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_default?: boolean
          name?: string
          updated_at?: string
          variables_schema?: Json | null
          version?: number
        }
        Relationships: []
      }
      contracts: {
        Row: {
          commission_percent: number
          created_at: string
          created_by: string | null
          current_submission_id: string | null
          frozen_data: Json | null
          generated_html: string | null
          generated_pdf_path: string | null
          id: string
          maintenance_limit_cents: number
          notes: string | null
          owner_id: string
          property_id: string | null
          sent_to_owner_at: string | null
          signature_provider: string | null
          signed_at: string | null
          signed_pdf_path: string | null
          specific_terms: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["contract_status"]
          template_id: string | null
          term_months: number
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          commission_percent?: number
          created_at?: string
          created_by?: string | null
          current_submission_id?: string | null
          frozen_data?: Json | null
          generated_html?: string | null
          generated_pdf_path?: string | null
          id?: string
          maintenance_limit_cents?: number
          notes?: string | null
          owner_id: string
          property_id?: string | null
          sent_to_owner_at?: string | null
          signature_provider?: string | null
          signed_at?: string | null
          signed_pdf_path?: string | null
          specific_terms?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["contract_status"]
          template_id?: string | null
          term_months?: number
          updated_at?: string
          version?: number
        }
        Update: {
          commission_percent?: number
          created_at?: string
          created_by?: string | null
          current_submission_id?: string | null
          frozen_data?: Json | null
          generated_html?: string | null
          generated_pdf_path?: string | null
          id?: string
          maintenance_limit_cents?: number
          notes?: string | null
          owner_id?: string
          property_id?: string | null
          sent_to_owner_at?: string | null
          signature_provider?: string | null
          signed_at?: string | null
          signed_pdf_path?: string | null
          specific_terms?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["contract_status"]
          template_id?: string | null
          term_months?: number
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "contracts_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contract_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      curadoria_messages: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          owner_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          owner_id?: string
        }
        Relationships: []
      }
      curation_access_tokens: {
        Row: {
          created_at: string
          curation_id: string | null
          id: string
          owner_id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          curation_id?: string | null
          id?: string
          owner_id: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          curation_id?: string | null
          id?: string
          owner_id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      date_block_requests: {
        Row: {
          cleaning_fee_proof_path: string | null
          created_at: string
          criado_por: string | null
          end_date: string
          erro_hostex: string | null
          hostex_bloqueado_em: string | null
          hostex_guest_name: string | null
          hostex_liberacao_request_id: string | null
          hostex_liberado_em: string | null
          hostex_request_id: string | null
          hostex_reservation_code: string | null
          id: string
          liberado_em: string | null
          liberado_por: string | null
          limpeza: string
          limpeza_aceito_em: string | null
          mercadopago_payment_id: string | null
          notes: string | null
          owner_id: string
          pago_em: string | null
          pix_expira_em: string | null
          pix_qr_code: string | null
          pix_qr_code_base64: string | null
          processed_at: string | null
          processed_by: string | null
          property_id: string
          reason: string
          rejection_reason: string | null
          start_date: string
          status: string
          updated_at: string
          valor_cents: number | null
        }
        ComputedFields: never
        Insert: {
          cleaning_fee_proof_path?: string | null
          created_at?: string
          criado_por?: string | null
          end_date: string
          erro_hostex?: string | null
          hostex_bloqueado_em?: string | null
          hostex_guest_name?: string | null
          hostex_liberacao_request_id?: string | null
          hostex_liberado_em?: string | null
          hostex_request_id?: string | null
          hostex_reservation_code?: string | null
          id?: string
          liberado_em?: string | null
          liberado_por?: string | null
          limpeza?: string
          limpeza_aceito_em?: string | null
          mercadopago_payment_id?: string | null
          notes?: string | null
          owner_id: string
          pago_em?: string | null
          pix_expira_em?: string | null
          pix_qr_code?: string | null
          pix_qr_code_base64?: string | null
          processed_at?: string | null
          processed_by?: string | null
          property_id: string
          reason: string
          rejection_reason?: string | null
          start_date: string
          status?: string
          updated_at?: string
          valor_cents?: number | null
        }
        Update: {
          cleaning_fee_proof_path?: string | null
          created_at?: string
          criado_por?: string | null
          end_date?: string
          erro_hostex?: string | null
          hostex_bloqueado_em?: string | null
          hostex_guest_name?: string | null
          hostex_liberacao_request_id?: string | null
          hostex_liberado_em?: string | null
          hostex_request_id?: string | null
          hostex_reservation_code?: string | null
          id?: string
          liberado_em?: string | null
          liberado_por?: string | null
          limpeza?: string
          limpeza_aceito_em?: string | null
          mercadopago_payment_id?: string | null
          notes?: string | null
          owner_id?: string
          pago_em?: string | null
          pix_expira_em?: string | null
          pix_qr_code?: string | null
          pix_qr_code_base64?: string | null
          processed_at?: string | null
          processed_by?: string | null
          property_id?: string
          reason?: string
          rejection_reason?: string | null
          start_date?: string
          status?: string
          updated_at?: string
          valor_cents?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "date_block_requests_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "date_block_requests_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      email_templates: {
        Row: {
          available_variables: NonNullable<Json>
          body_html: string
          created_at: string
          description: string | null
          id: string
          key: string
          name: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_variables?: NonNullable<Json>
          body_html: string
          created_at?: string
          description?: string | null
          id?: string
          key: string
          name: string
          subject: string
          updated_at?: string
        }
        Update: {
          available_variables?: NonNullable<Json>
          body_html?: string
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          name?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      financial_report_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          actor_name: string | null
          actor_role: string | null
          created_at: string
          details: Json | null
          id: string
          report_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_name?: string | null
          actor_role?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          report_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_name?: string | null
          actor_role?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          report_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_report_audit_log_report_fk"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "financial_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_reports: {
        Row: {
          archive_reason: string | null
          archived_at: string | null
          archived_by: string | null
          commission_percentage: number
          created_at: string
          created_by: string | null
          id: string
          internal_notes: string | null
          owner_id: string
          period_end: string | null
          period_start: string | null
          property_id: string | null
          property_name: string
          report_data: NonNullable<Json>
          report_type: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archive_reason?: string | null
          archived_at?: string | null
          archived_by?: string | null
          commission_percentage?: number
          created_at?: string
          created_by?: string | null
          id?: string
          internal_notes?: string | null
          owner_id: string
          period_end?: string | null
          period_start?: string | null
          property_id?: string | null
          property_name: string
          report_data: NonNullable<Json>
          report_type: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archive_reason?: string | null
          archived_at?: string | null
          archived_by?: string | null
          commission_percentage?: number
          created_at?: string
          created_by?: string | null
          id?: string
          internal_notes?: string | null
          owner_id?: string
          period_end?: string | null
          period_start?: string | null
          property_id?: string | null
          property_name?: string
          report_data?: NonNullable<Json>
          report_type?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_reports_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      hostex_listing_calendar: {
        Row: {
          channel_type: string
          currency: string | null
          date: string
          id: string
          inventory: number | null
          listing_id: string
          min_stay: number | null
          price_cents: number | null
          property_id: string | null
          property_id_hostex: string | null
          raw: Json | null
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          channel_type: string
          currency?: string | null
          date: string
          id?: string
          inventory?: number | null
          listing_id: string
          min_stay?: number | null
          price_cents?: number | null
          property_id?: string | null
          property_id_hostex?: string | null
          raw?: Json | null
          synced_at?: string
        }
        Update: {
          channel_type?: string
          currency?: string | null
          date?: string
          id?: string
          inventory?: number | null
          listing_id?: string
          min_stay?: number | null
          price_cents?: number | null
          property_id?: string | null
          property_id_hostex?: string | null
          raw?: Json | null
          synced_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostex_listing_calendar_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      hostex_properties: {
        Row: {
          address: string | null
          created_at: string
          id_hostex: string
          name: string
          property_id: string | null
          raw: Json | null
          synced_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          id_hostex: string
          name: string
          property_id?: string | null
          raw?: Json | null
          synced_at?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          id_hostex?: string
          name?: string
          property_id?: string | null
          raw?: Json | null
          synced_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostex_properties_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      hostex_reservations: {
        Row: {
          booked_at: string | null
          channel_type: string | null
          check_in_date: string
          check_out_date: string
          created_at: string
          currency: string | null
          guest_name: string | null
          guests: number | null
          interna: string | null
          nights: number | null
          property_id: string | null
          property_id_hostex: string | null
          property_name: string | null
          raw: Json | null
          reservation_code: string
          status: string | null
          stay_status: string | null
          synced_at: string
          total_commission_cents: number | null
          total_rate_cents: number | null
          updated_at: string
          whatsapp_reserva_enviado_em: string | null
          whatsapp_reserva_erro: string | null
          whatsapp_reserva_message_id: string | null
          whatsapp_reserva_status: string | null
        }
        ComputedFields: never
        Insert: {
          booked_at?: string | null
          channel_type?: string | null
          check_in_date: string
          check_out_date: string
          created_at?: string
          currency?: string | null
          guest_name?: string | null
          guests?: number | null
          interna?: never
          nights?: never
          property_id?: string | null
          property_id_hostex?: string | null
          property_name?: string | null
          raw?: Json | null
          reservation_code: string
          status?: string | null
          stay_status?: string | null
          synced_at?: string
          total_commission_cents?: number | null
          total_rate_cents?: number | null
          updated_at?: string
          whatsapp_reserva_enviado_em?: string | null
          whatsapp_reserva_erro?: string | null
          whatsapp_reserva_message_id?: string | null
          whatsapp_reserva_status?: string | null
        }
        Update: {
          booked_at?: string | null
          channel_type?: string | null
          check_in_date?: string
          check_out_date?: string
          created_at?: string
          currency?: string | null
          guest_name?: string | null
          guests?: number | null
          interna?: never
          nights?: never
          property_id?: string | null
          property_id_hostex?: string | null
          property_name?: string | null
          raw?: Json | null
          reservation_code?: string
          status?: string | null
          stay_status?: string | null
          synced_at?: string
          total_commission_cents?: number | null
          total_rate_cents?: number | null
          updated_at?: string
          whatsapp_reserva_enviado_em?: string | null
          whatsapp_reserva_erro?: string | null
          whatsapp_reserva_message_id?: string | null
          whatsapp_reserva_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hostex_reservations_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      hostex_sync_log: {
        Row: {
          created_at: string
          error_message: string | null
          finished_at: string | null
          id: string
          properties_upserted: number | null
          reservations_cancelled: number | null
          reservations_upserted: number | null
          started_at: string
          status: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          finished_at?: string | null
          id?: string
          properties_upserted?: number | null
          reservations_cancelled?: number | null
          reservations_upserted?: number | null
          started_at?: string
          status?: string
          triggered_by?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          finished_at?: string | null
          id?: string
          properties_upserted?: number | null
          reservations_cancelled?: number | null
          reservations_upserted?: number | null
          started_at?: string
          status?: string
          triggered_by?: string | null
        }
        Relationships: []
      }
      hostex_webhook_events: {
        Row: {
          error: string | null
          event: string | null
          event_id: string | null
          id: string
          payload: Json | null
          processed_at: string | null
          received_at: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          event?: string | null
          event_id?: string | null
          id?: string
          payload?: Json | null
          processed_at?: string | null
          received_at?: string
        }
        Update: {
          error?: string | null
          event?: string | null
          event_id?: string | null
          id?: string
          payload?: Json | null
          processed_at?: string | null
          received_at?: string
        }
        Relationships: []
      }
      ia_acoes: {
        Row: {
          confirmada_em: string | null
          conversa_id: string | null
          criada_em: string
          duracao_ms: number | null
          entrada: NonNullable<Json>
          erro: string | null
          executada_em: string | null
          ferramenta: string
          id: string
          mensagem_id: string | null
          motivo_negada: string | null
          nivel: string
          papel: string
          property_id: string | null
          resultado: Json | null
          resumo: string | null
          status: string
          tool_use_id: string | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          confirmada_em?: string | null
          conversa_id?: string | null
          criada_em?: string
          duracao_ms?: number | null
          entrada?: NonNullable<Json>
          erro?: string | null
          executada_em?: string | null
          ferramenta: string
          id?: string
          mensagem_id?: string | null
          motivo_negada?: string | null
          nivel: string
          papel: string
          property_id?: string | null
          resultado?: Json | null
          resumo?: string | null
          status: string
          tool_use_id?: string | null
          usuario_id: string
        }
        Update: {
          confirmada_em?: string | null
          conversa_id?: string | null
          criada_em?: string
          duracao_ms?: number | null
          entrada?: NonNullable<Json>
          erro?: string | null
          executada_em?: string | null
          ferramenta?: string
          id?: string
          mensagem_id?: string | null
          motivo_negada?: string | null
          nivel?: string
          papel?: string
          property_id?: string | null
          resultado?: Json | null
          resumo?: string | null
          status?: string
          tool_use_id?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_acoes_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "ia_conversas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_acoes_mensagem_id_fkey"
            columns: ["mensagem_id"]
            isOneToOne: false
            referencedRelation: "ia_mensagens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_acoes_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_acoes_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_conversas: {
        Row: {
          atualizada_em: string
          contexto: string | null
          criada_em: string
          encerrada_em: string | null
          id: string
          pagina_inicial: string | null
          papel: string
          titulo: string | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          atualizada_em?: string
          contexto?: string | null
          criada_em?: string
          encerrada_em?: string | null
          id?: string
          pagina_inicial?: string | null
          papel: string
          titulo?: string | null
          usuario_id: string
        }
        Update: {
          atualizada_em?: string
          contexto?: string | null
          criada_em?: string
          encerrada_em?: string | null
          id?: string
          pagina_inicial?: string | null
          papel?: string
          titulo?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_conversas_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_mensagens: {
        Row: {
          blocos: NonNullable<Json>
          conversa_id: string
          criada_em: string
          custo_estimado_microusd: number | null
          effort: string | null
          id: string
          latencia_ms: number | null
          modelo: string | null
          ordem: number
          role: string
          stop_reason: string | null
          texto: string | null
          tokens_cache_gravados: number | null
          tokens_cache_lidos: number | null
          tokens_entrada: number | null
          tokens_saida: number | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          blocos: NonNullable<Json>
          conversa_id: string
          criada_em?: string
          custo_estimado_microusd?: number | null
          effort?: string | null
          id?: string
          latencia_ms?: number | null
          modelo?: string | null
          ordem: number
          role: string
          stop_reason?: string | null
          texto?: string | null
          tokens_cache_gravados?: number | null
          tokens_cache_lidos?: number | null
          tokens_entrada?: number | null
          tokens_saida?: number | null
          usuario_id: string
        }
        Update: {
          blocos?: NonNullable<Json>
          conversa_id?: string
          criada_em?: string
          custo_estimado_microusd?: number | null
          effort?: string | null
          id?: string
          latencia_ms?: number | null
          modelo?: string | null
          ordem?: number
          role?: string
          stop_reason?: string | null
          texto?: string | null
          tokens_cache_gravados?: number | null
          tokens_cache_lidos?: number | null
          tokens_entrada?: number | null
          tokens_saida?: number | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_mensagens_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "ia_conversas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_mensagens_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inspection_comments: {
        Row: {
          attachments: NonNullable<Json>
          author_id: string
          body: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          id: string
          inspection_id: string
          mentioned_user_ids: string[]
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          author_id: string
          body: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          inspection_id: string
          mentioned_user_ids?: string[]
        }
        Update: {
          attachments?: NonNullable<Json>
          author_id?: string
          body?: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          inspection_id?: string
          mentioned_user_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "inspection_comments_inspection_id_fkey"
            columns: ["inspection_id"]
            isOneToOne: false
            referencedRelation: "cleaning_inspections"
            referencedColumns: ["id"]
          },
        ]
      }
      inspection_drafts: {
        Row: {
          created_at: string
          draft_data: NonNullable<Json>
          form_type: string
          id: string
          property_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          draft_data?: NonNullable<Json>
          form_type: string
          id?: string
          property_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          draft_data?: NonNullable<Json>
          form_type?: string
          id?: string
          property_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inspection_drafts_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      inspection_items: {
        Row: {
          category: string
          completed_at: string | null
          completed_by: string | null
          created_at: string
          description: string
          id: string
          inspection_id: string
          maintenance_ticket_id: string | null
          order_index: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          description: string
          id?: string
          inspection_id: string
          maintenance_ticket_id?: string | null
          order_index?: number
          status?: string
          updated_at?: string
        }
        Update: {
          category?: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          description?: string
          id?: string
          inspection_id?: string
          maintenance_ticket_id?: string | null
          order_index?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inspection_items_completed_by_fkey"
            columns: ["completed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inspection_items_inspection_id_fkey"
            columns: ["inspection_id"]
            isOneToOne: false
            referencedRelation: "cleaning_inspections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inspection_items_maintenance_ticket_id_fkey"
            columns: ["maintenance_ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      inspection_settings: {
        Row: {
          id: string
          notify_owner: boolean
          owner_portal_enabled: boolean
          property_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          notify_owner?: boolean
          owner_portal_enabled?: boolean
          property_id: string
          updated_at?: string
        }
        Update: {
          id?: string
          notify_owner?: boolean
          owner_portal_enabled?: boolean
          property_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inspection_settings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: true
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      integration_secrets: {
        Row: {
          created_at: string | null
          name: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          name: string
          value: string
        }
        Update: {
          created_at?: string | null
          name?: string
          value?: string
        }
        Relationships: []
      }
      maintenance_payment_attachments: {
        Row: {
          created_at: string
          created_by: string | null
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          mime_type: string | null
          payment_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          payment_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          payment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_payment_attachments_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "charge_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_policy_acceptances: {
        Row: {
          accepted_at: string
          id: string
          owner_id: string
          policy_version: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          id?: string
          owner_id: string
          policy_version: string
        }
        Update: {
          accepted_at?: string
          id?: string
          owner_id?: string
          policy_version?: string
        }
        Relationships: []
      }
      maintenance_updates: {
        Row: {
          attachments: NonNullable<Json>
          author_id: string
          body: string
          charge_id: string | null
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          id: string
          ticket_id: string | null
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          author_id: string
          body: string
          charge_id?: string | null
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          ticket_id?: string | null
        }
        Update: {
          attachments?: NonNullable<Json>
          author_id?: string
          body?: string
          charge_id?: string | null
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          ticket_id?: string | null
        }
        Relationships: []
      }
      mercado_mensal: {
        Row: {
          categoria: string
          diaria_cents: number | null
          listagens: number | null
          listing_id: string
          mes: string
          ocupacao: number | null
          ocupacao_ano_anterior: number | null
          origem: string
          pms: string
          preco_mediano_cents: number | null
          property_id: string | null
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          diaria_cents?: number | null
          listagens?: number | null
          listing_id: string
          mes: string
          ocupacao?: number | null
          ocupacao_ano_anterior?: number | null
          origem: string
          pms?: string
          preco_mediano_cents?: number | null
          property_id?: string | null
          synced_at?: string
        }
        Update: {
          categoria?: string
          diaria_cents?: number | null
          listagens?: number | null
          listing_id?: string
          mes?: string
          ocupacao?: number | null
          ocupacao_ano_anterior?: number | null
          origem?: string
          pms?: string
          preco_mediano_cents?: number | null
          property_id?: string | null
          synced_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mercado_mensal_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      message_read_receipts: {
        Row: {
          id: string
          message_id: string
          message_type: string
          read_at: string
          reader_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          message_id: string
          message_type: string
          read_at?: string
          reader_id: string
        }
        Update: {
          id?: string
          message_id?: string
          message_type?: string
          read_at?: string
          reader_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_read_receipts_reader_id_fkey"
            columns: ["reader_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          link: string | null
          message: string
          owner_id: string
          read: boolean
          reference_id: string | null
          reference_url: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          link?: string | null
          message: string
          owner_id: string
          read?: boolean
          reference_id?: string | null
          reference_url?: string | null
          title: string
          type: string
        }
        Update: {
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          link?: string | null
          message?: string
          owner_id?: string
          read?: boolean
          reference_id?: string | null
          reference_url?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      novidades: {
        Row: {
          autor_id: string | null
          autor_nome: string | null
          capa: string | null
          categoria: string
          corpo: string
          created_at: string
          envio_iniciado_em: string | null
          fixada: boolean
          id: string
          midias: NonNullable<Json>
          publicada_em: string | null
          resumo: string
          status: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          autor_id?: string | null
          autor_nome?: string | null
          capa?: string | null
          categoria?: string
          corpo?: string
          created_at?: string
          envio_iniciado_em?: string | null
          fixada?: boolean
          id?: string
          midias?: NonNullable<Json>
          publicada_em?: string | null
          resumo?: string
          status?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          autor_id?: string | null
          autor_nome?: string | null
          capa?: string | null
          categoria?: string
          corpo?: string
          created_at?: string
          envio_iniciado_em?: string | null
          fixada?: boolean
          id?: string
          midias?: NonNullable<Json>
          publicada_em?: string | null
          resumo?: string
          status?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      novidades_envios: {
        Row: {
          canal: string
          created_at: string
          destino: string | null
          enviado_em: string | null
          erro: string | null
          id: string
          message_id: string | null
          novidade_id: string
          owner_id: string
          owner_nome: string | null
          status: string
          tentativas: number
        }
        ComputedFields: never
        Insert: {
          canal: string
          created_at?: string
          destino?: string | null
          enviado_em?: string | null
          erro?: string | null
          id?: string
          message_id?: string | null
          novidade_id: string
          owner_id: string
          owner_nome?: string | null
          status?: string
          tentativas?: number
        }
        Update: {
          canal?: string
          created_at?: string
          destino?: string | null
          enviado_em?: string | null
          erro?: string | null
          id?: string
          message_id?: string | null
          novidade_id?: string
          owner_id?: string
          owner_nome?: string | null
          status?: string
          tentativas?: number
        }
        Relationships: [
          {
            foreignKeyName: "novidades_envios_novidade_id_fkey"
            columns: ["novidade_id"]
            isOneToOne: false
            referencedRelation: "novidades"
            referencedColumns: ["id"]
          },
        ]
      }
      novidades_leituras: {
        Row: {
          curtida_em: string | null
          curtiu: boolean
          lida_em: string
          novidade_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          curtida_em?: string | null
          curtiu?: boolean
          lida_em?: string
          novidade_id: string
          user_id: string
        }
        Update: {
          curtida_em?: string | null
          curtiu?: boolean
          lida_em?: string
          novidade_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "novidades_leituras_novidade_id_fkey"
            columns: ["novidade_id"]
            isOneToOne: false
            referencedRelation: "novidades"
            referencedColumns: ["id"]
          },
        ]
      }
      novidades_preferencias: {
        Row: {
          email: boolean
          updated_at: string
          updated_by: string | null
          user_id: string
          whatsapp: boolean
        }
        ComputedFields: never
        Insert: {
          email?: boolean
          updated_at?: string
          updated_by?: string | null
          user_id: string
          whatsapp?: boolean
        }
        Update: {
          email?: boolean
          updated_at?: string
          updated_by?: string | null
          user_id?: string
          whatsapp?: boolean
        }
        Relationships: []
      }
      owner_credit_applications: {
        Row: {
          amount_applied_cents: number
          applied_at: string
          applied_by: string | null
          charge_id: string
          created_at: string
          credit_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          amount_applied_cents: number
          applied_at?: string
          applied_by?: string | null
          charge_id: string
          created_at?: string
          credit_id: string
          id?: string
        }
        Update: {
          amount_applied_cents?: number
          applied_at?: string
          applied_by?: string | null
          charge_id?: string
          created_at?: string
          credit_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_credit_applications_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "charges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_credit_applications_credit_id_fkey"
            columns: ["credit_id"]
            isOneToOne: false
            referencedRelation: "owner_credits"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_credits: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          initial_amount_cents: number
          origin_note: string | null
          origin_reservations: Json | null
          origin_type: string
          owner_id: string
          refund_note: string | null
          refunded_at: string | null
          remaining_amount_cents: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          initial_amount_cents: number
          origin_note?: string | null
          origin_reservations?: Json | null
          origin_type?: string
          owner_id: string
          refund_note?: string | null
          refunded_at?: string | null
          remaining_amount_cents: number
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          initial_amount_cents?: number
          origin_note?: string | null
          origin_reservations?: Json | null
          origin_type?: string
          owner_id?: string
          refund_note?: string | null
          refunded_at?: string | null
          remaining_amount_cents?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_credits_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_curations: {
        Row: {
          aberturas: number
          ai_history: NonNullable<Json>
          cart_url: string | null
          categories: NonNullable<Json>
          created_at: string
          created_by: string | null
          html_path: string | null
          id: string
          link_token: string | null
          mercadopago_payment_id: string | null
          observations: NonNullable<Json>
          owner_id: string
          owner_purchase_choice: string | null
          owner_purchase_chosen_at: string | null
          paid_at: string | null
          pecas: number | null
          pix_qr_code: string | null
          pix_qr_code_base64: string | null
          primeira_abertura_em: string | null
          property_id: string | null
          published_at: string | null
          purchase_ticket_id: string | null
          selected_items: NonNullable<Json>
          source_filename: string | null
          status: string
          title: string
          total_amount_cents: number | null
          ultima_abertura_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aberturas?: number
          ai_history?: NonNullable<Json>
          cart_url?: string | null
          categories?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          html_path?: string | null
          id?: string
          link_token?: string | null
          mercadopago_payment_id?: string | null
          observations?: NonNullable<Json>
          owner_id: string
          owner_purchase_choice?: string | null
          owner_purchase_chosen_at?: string | null
          paid_at?: string | null
          pecas?: number | null
          pix_qr_code?: string | null
          pix_qr_code_base64?: string | null
          primeira_abertura_em?: string | null
          property_id?: string | null
          published_at?: string | null
          purchase_ticket_id?: string | null
          selected_items?: NonNullable<Json>
          source_filename?: string | null
          status?: string
          title?: string
          total_amount_cents?: number | null
          ultima_abertura_em?: string | null
          updated_at?: string
        }
        Update: {
          aberturas?: number
          ai_history?: NonNullable<Json>
          cart_url?: string | null
          categories?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          html_path?: string | null
          id?: string
          link_token?: string | null
          mercadopago_payment_id?: string | null
          observations?: NonNullable<Json>
          owner_id?: string
          owner_purchase_choice?: string | null
          owner_purchase_chosen_at?: string | null
          paid_at?: string | null
          pecas?: number | null
          pix_qr_code?: string | null
          pix_qr_code_base64?: string | null
          primeira_abertura_em?: string | null
          property_id?: string | null
          published_at?: string | null
          purchase_ticket_id?: string | null
          selected_items?: NonNullable<Json>
          source_filename?: string | null
          status?: string
          title?: string
          total_amount_cents?: number | null
          ultima_abertura_em?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      owner_payment_scores: {
        Row: {
          charge_id: string | null
          created_at: string
          id: string
          owner_id: string
          points_change: number
          reason: string
          score_after: number
          score_before: number
        }
        ComputedFields: never
        Insert: {
          charge_id?: string | null
          created_at?: string
          id?: string
          owner_id: string
          points_change: number
          reason: string
          score_after: number
          score_before: number
        }
        Update: {
          charge_id?: string | null
          created_at?: string
          id?: string
          owner_id?: string
          points_change?: number
          reason?: string
          score_after?: number
          score_before?: number
        }
        Relationships: [
          {
            foreignKeyName: "owner_payment_scores_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "charges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_payment_scores_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pricelabs_sync_log: {
        Row: {
          error_message: string | null
          finished_at: string | null
          id: string
          listings_synced: number | null
          listings_total: number | null
          rows_upserted: number | null
          started_at: string
          status: string
          triggered_by: string | null
        }
        ComputedFields: never
        Insert: {
          error_message?: string | null
          finished_at?: string | null
          id?: string
          listings_synced?: number | null
          listings_total?: number | null
          rows_upserted?: number | null
          started_at?: string
          status?: string
          triggered_by?: string | null
        }
        Update: {
          error_message?: string | null
          finished_at?: string | null
          id?: string
          listings_synced?: number | null
          listings_total?: number | null
          rows_upserted?: number | null
          started_at?: string
          status?: string
          triggered_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          curation_only: boolean
          email: string
          id: string
          must_set_password: boolean
          name: string
          notificar_whatsapp: boolean
          onboarding_stage: string | null
          payment_score: number
          phone: string | null
          photo_url: string | null
          role: Database["public"]["Enums"]["app_role"]
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          curation_only?: boolean
          email: string
          id: string
          must_set_password?: boolean
          name: string
          notificar_whatsapp?: boolean
          onboarding_stage?: string | null
          payment_score?: number
          phone?: string | null
          photo_url?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          curation_only?: boolean
          email?: string
          id?: string
          must_set_password?: boolean
          name?: string
          notificar_whatsapp?: boolean
          onboarding_stage?: string | null
          payment_score?: number
          phone?: string | null
          photo_url?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      properties: {
        Row: {
          address: string | null
          archived_at: string | null
          assigned_cleaner_id: string | null
          assigned_cleaner_phone: string | null
          cover_photo_url: string | null
          created_at: string
          default_commission_percentage: number | null
          fora_da_media_rios: boolean
          id: string
          melhorias_ficha: Json | null
          mercado_categoria: string | null
          name: string
          notificar_reservas_whatsapp: boolean
          owner_id: string
          owner_phone: string | null
          taxa_limpeza_cents: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          archived_at?: string | null
          assigned_cleaner_id?: string | null
          assigned_cleaner_phone?: string | null
          cover_photo_url?: string | null
          created_at?: string
          default_commission_percentage?: number | null
          fora_da_media_rios?: boolean
          id?: string
          melhorias_ficha?: Json | null
          mercado_categoria?: string | null
          name: string
          notificar_reservas_whatsapp?: boolean
          owner_id: string
          owner_phone?: string | null
          taxa_limpeza_cents?: number | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          archived_at?: string | null
          assigned_cleaner_id?: string | null
          assigned_cleaner_phone?: string | null
          cover_photo_url?: string | null
          created_at?: string
          default_commission_percentage?: number | null
          fora_da_media_rios?: boolean
          id?: string
          melhorias_ficha?: Json | null
          mercado_categoria?: string | null
          name?: string
          notificar_reservas_whatsapp?: boolean
          owner_id?: string
          owner_phone?: string | null
          taxa_limpeza_cents?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "properties_assigned_cleaner_id_fkey"
            columns: ["assigned_cleaner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      property_file_versions: {
        Row: {
          change_reason: string | null
          content_md: string
          created_at: string
          edited_by: string | null
          id: string
          property_file_id: string
          property_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          change_reason?: string | null
          content_md: string
          created_at?: string
          edited_by?: string | null
          id?: string
          property_file_id: string
          property_id: string
          version: number
        }
        Update: {
          change_reason?: string | null
          content_md?: string
          created_at?: string
          edited_by?: string | null
          id?: string
          property_file_id?: string
          property_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "property_file_versions_edited_by_fkey"
            columns: ["edited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_file_versions_property_file_id_fkey"
            columns: ["property_file_id"]
            isOneToOne: false
            referencedRelation: "property_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_file_versions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_files: {
        Row: {
          content_md: string
          created_at: string
          id: string
          property_id: string
          summary: string | null
          updated_at: string
          updated_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          content_md?: string
          created_at?: string
          id?: string
          property_id: string
          summary?: string | null
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          content_md?: string
          created_at?: string
          id?: string
          property_id?: string
          summary?: string | null
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "property_files_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: true
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_files_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      property_intake_submissions: {
        Row: {
          apartment_floor: number | null
          assigned_to: string | null
          bathrooms_count: number
          bedrooms_count: number
          building_floors: number | null
          condo_amenities: NonNullable<Json>
          contato_em: string | null
          contato_por: string | null
          created_at: string
          has_elevator: boolean
          has_wifi: boolean
          id: string
          internal_notes: string | null
          ip_address: string | null
          kitchen_items: NonNullable<Json>
          living_rooms_count: number
          max_capacity: number
          notes: string | null
          owner_email: string
          owner_name: string
          owner_phone: string | null
          owner_profile_id: string | null
          parking_spots: number
          property_address: string
          property_levels: number
          property_nickname: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          rooms_data: NonNullable<Json>
          special_amenities: NonNullable<Json>
          status: string
          suites_count: number
          updated_at: string
          user_agent: string | null
          utm: Json | null
          whatsapp_equipe_status: string | null
          whatsapp_lead_enviado_em: string | null
          whatsapp_lead_erro: string | null
          whatsapp_lead_message_id: string | null
          whatsapp_lead_status: string | null
        }
        ComputedFields: never
        Insert: {
          apartment_floor?: number | null
          assigned_to?: string | null
          bathrooms_count?: number
          bedrooms_count?: number
          building_floors?: number | null
          condo_amenities?: NonNullable<Json>
          contato_em?: string | null
          contato_por?: string | null
          created_at?: string
          has_elevator?: boolean
          has_wifi?: boolean
          id?: string
          internal_notes?: string | null
          ip_address?: string | null
          kitchen_items?: NonNullable<Json>
          living_rooms_count?: number
          max_capacity?: number
          notes?: string | null
          owner_email: string
          owner_name: string
          owner_phone?: string | null
          owner_profile_id?: string | null
          parking_spots?: number
          property_address: string
          property_levels?: number
          property_nickname?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          rooms_data?: NonNullable<Json>
          special_amenities?: NonNullable<Json>
          status?: string
          suites_count?: number
          updated_at?: string
          user_agent?: string | null
          utm?: Json | null
          whatsapp_equipe_status?: string | null
          whatsapp_lead_enviado_em?: string | null
          whatsapp_lead_erro?: string | null
          whatsapp_lead_message_id?: string | null
          whatsapp_lead_status?: string | null
        }
        Update: {
          apartment_floor?: number | null
          assigned_to?: string | null
          bathrooms_count?: number
          bedrooms_count?: number
          building_floors?: number | null
          condo_amenities?: NonNullable<Json>
          contato_em?: string | null
          contato_por?: string | null
          created_at?: string
          has_elevator?: boolean
          has_wifi?: boolean
          id?: string
          internal_notes?: string | null
          ip_address?: string | null
          kitchen_items?: NonNullable<Json>
          living_rooms_count?: number
          max_capacity?: number
          notes?: string | null
          owner_email?: string
          owner_name?: string
          owner_phone?: string | null
          owner_profile_id?: string | null
          parking_spots?: number
          property_address?: string
          property_levels?: number
          property_nickname?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          rooms_data?: NonNullable<Json>
          special_amenities?: NonNullable<Json>
          status?: string
          suites_count?: number
          updated_at?: string
          user_agent?: string | null
          utm?: Json | null
          whatsapp_equipe_status?: string | null
          whatsapp_lead_enviado_em?: string | null
          whatsapp_lead_erro?: string | null
          whatsapp_lead_message_id?: string | null
          whatsapp_lead_status?: string | null
        }
        Relationships: []
      }
      property_members: {
        Row: {
          created_at: string
          id: string
          invited_by: string | null
          note: string | null
          property_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invited_by?: string | null
          note?: string | null
          property_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invited_by?: string | null
          note?: string | null
          property_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_members_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_attachments: {
        Row: {
          created_at: string
          created_by: string | null
          file_name: string
          file_path: string
          file_size: number | null
          file_type: string | null
          id: string
          proposal_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          proposal_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          proposal_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_attachments_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_items: {
        Row: {
          created_at: string
          id: string
          name: string
          order_index: number
          proposal_id: string
          unit_price_cents: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          order_index?: number
          proposal_id: string
          unit_price_cents: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          order_index?: number
          proposal_id?: string
          unit_price_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "proposal_items_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_options: {
        Row: {
          created_at: string
          id: string
          option_text: string
          order_index: number
          proposal_id: string
          requires_payment: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          option_text: string
          order_index?: number
          proposal_id: string
          requires_payment?: boolean | null
        }
        Update: {
          created_at?: string
          id?: string
          option_text?: string
          order_index?: number
          proposal_id?: string
          requires_payment?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_options_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_response_items: {
        Row: {
          created_at: string
          id: string
          item_id: string
          quantity: number
          response_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          quantity?: number
          response_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          quantity?: number
          response_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_response_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "proposal_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposal_response_items_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "proposal_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_responses: {
        Row: {
          approved: boolean
          attachment_path: string | null
          created_at: string
          id: string
          is_visible_to_owner: boolean
          mercadopago_payment_id: string | null
          note: string | null
          owner_id: string
          paid_at: string | null
          payment_amount_cents: number | null
          payment_status: string | null
          proposal_id: string
          quantity: number | null
          responded_at: string
          selected_option_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved: boolean
          attachment_path?: string | null
          created_at?: string
          id?: string
          is_visible_to_owner?: boolean
          mercadopago_payment_id?: string | null
          note?: string | null
          owner_id: string
          paid_at?: string | null
          payment_amount_cents?: number | null
          payment_status?: string | null
          proposal_id: string
          quantity?: number | null
          responded_at?: string
          selected_option_id?: string | null
        }
        Update: {
          approved?: boolean
          attachment_path?: string | null
          created_at?: string
          id?: string
          is_visible_to_owner?: boolean
          mercadopago_payment_id?: string | null
          note?: string | null
          owner_id?: string
          paid_at?: string | null
          payment_amount_cents?: number | null
          payment_status?: string | null
          proposal_id?: string
          quantity?: number | null
          responded_at?: string
          selected_option_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_responses_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposal_responses_selected_option_id_fkey"
            columns: ["selected_option_id"]
            isOneToOne: false
            referencedRelation: "proposal_options"
            referencedColumns: ["id"]
          },
        ]
      }
      proposals: {
        Row: {
          amount_cents: number | null
          category: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          deadline: string
          description: string
          has_attachments: boolean | null
          id: string
          payment_type: string | null
          property_id: string | null
          required_approvals: number | null
          status: string
          target_audience: string
          title: string
          unit_price_cents: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          deadline: string
          description: string
          has_attachments?: boolean | null
          id?: string
          payment_type?: string | null
          property_id?: string | null
          required_approvals?: number | null
          status?: string
          target_audience?: string
          title: string
          unit_price_cents?: number | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          deadline?: string
          description?: string
          has_attachments?: boolean | null
          id?: string
          payment_type?: string | null
          property_id?: string | null
          required_approvals?: number | null
          status?: string
          target_audience?: string
          title?: string
          unit_price_cents?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposals_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string | null
          endpoint: string
          id: string
          is_active: boolean | null
          owner_id: string
          p256dh: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string | null
          endpoint: string
          id?: string
          is_active?: boolean | null
          owner_id: string
          p256dh: string
          user_agent?: string | null
        }
        Update: {
          auth?: string
          created_at?: string | null
          endpoint?: string
          id?: string
          is_active?: boolean | null
          owner_id?: string
          p256dh?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_charge_runs: {
        Row: {
          charge_id: string | null
          created_at: string
          id: string
          period: string
          recurring_charge_id: string
        }
        ComputedFields: never
        Insert: {
          charge_id?: string | null
          created_at?: string
          id?: string
          period: string
          recurring_charge_id: string
        }
        Update: {
          charge_id?: string | null
          created_at?: string
          id?: string
          period?: string
          recurring_charge_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_charge_runs_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "charges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_charge_runs_recurring_charge_id_fkey"
            columns: ["recurring_charge_id"]
            isOneToOne: false
            referencedRelation: "recurring_charges"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_charges: {
        Row: {
          active: boolean
          amount_cents: number
          category: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_day: number
          end_date: string | null
          id: string
          last_generated_period: string | null
          management_contribution_cents: number
          notes: string | null
          owner_id: string
          property_id: string | null
          start_date: string
          title: string
          updated_at: string
          vendor_name: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          amount_cents?: number
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_day?: number
          end_date?: string | null
          id?: string
          last_generated_period?: string | null
          management_contribution_cents?: number
          notes?: string | null
          owner_id: string
          property_id?: string | null
          start_date?: string
          title: string
          updated_at?: string
          vendor_name?: string | null
        }
        Update: {
          active?: boolean
          amount_cents?: number
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_day?: number
          end_date?: string | null
          id?: string
          last_generated_period?: string | null
          management_contribution_cents?: number
          notes?: string | null
          owner_id?: string
          property_id?: string | null
          start_date?: string
          title?: string
          updated_at?: string
          vendor_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recurring_charges_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_charges_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_charges_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      response_templates: {
        Row: {
          category: string | null
          content: string
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean | null
          shortcut: string | null
          title: string
          updated_at: string
          usage_count: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          shortcut?: string | null
          title: string
          updated_at?: string
          usage_count?: number | null
        }
        Update: {
          category?: string | null
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          shortcut?: string | null
          title?: string
          updated_at?: string
          usage_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "response_templates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      routine_inspection_checklists: {
        Row: {
          ac_filters_cleaned: boolean | null
          ac_notes: string | null
          ac_working: string | null
          bathroom_notes: string | null
          bathroom_working: string | null
          batteries_replaced: boolean | null
          created_at: string
          curtains_rods_notes: string | null
          curtains_rods_working: string | null
          cutlery_notes: string | null
          cutlery_ok: string | null
          doors_locks_notes: string | null
          doors_locks_working: string | null
          furniture_notes: string | null
          furniture_working: string | null
          glasses_count: number | null
          id: string
          inspection_id: string
          kitchen_notes: string | null
          kitchen_working: string | null
          outlets_switches_notes: string | null
          outlets_switches_working: string | null
          pillows_count: number | null
          stove_oven_notes: string | null
          stove_oven_working: string | null
          tv_internet_notes: string | null
          tv_internet_working: string | null
        }
        ComputedFields: never
        Insert: {
          ac_filters_cleaned?: boolean | null
          ac_notes?: string | null
          ac_working?: string | null
          bathroom_notes?: string | null
          bathroom_working?: string | null
          batteries_replaced?: boolean | null
          created_at?: string
          curtains_rods_notes?: string | null
          curtains_rods_working?: string | null
          cutlery_notes?: string | null
          cutlery_ok?: string | null
          doors_locks_notes?: string | null
          doors_locks_working?: string | null
          furniture_notes?: string | null
          furniture_working?: string | null
          glasses_count?: number | null
          id?: string
          inspection_id: string
          kitchen_notes?: string | null
          kitchen_working?: string | null
          outlets_switches_notes?: string | null
          outlets_switches_working?: string | null
          pillows_count?: number | null
          stove_oven_notes?: string | null
          stove_oven_working?: string | null
          tv_internet_notes?: string | null
          tv_internet_working?: string | null
        }
        Update: {
          ac_filters_cleaned?: boolean | null
          ac_notes?: string | null
          ac_working?: string | null
          bathroom_notes?: string | null
          bathroom_working?: string | null
          batteries_replaced?: boolean | null
          created_at?: string
          curtains_rods_notes?: string | null
          curtains_rods_working?: string | null
          cutlery_notes?: string | null
          cutlery_ok?: string | null
          doors_locks_notes?: string | null
          doors_locks_working?: string | null
          furniture_notes?: string | null
          furniture_working?: string | null
          glasses_count?: number | null
          id?: string
          inspection_id?: string
          kitchen_notes?: string | null
          kitchen_working?: string | null
          outlets_switches_notes?: string | null
          outlets_switches_working?: string | null
          pillows_count?: number | null
          stove_oven_notes?: string | null
          stove_oven_working?: string | null
          tv_internet_notes?: string | null
          tv_internet_working?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "routine_inspection_checklists_inspection_id_fkey"
            columns: ["inspection_id"]
            isOneToOne: false
            referencedRelation: "cleaning_inspections"
            referencedColumns: ["id"]
          },
        ]
      }
      service_availability_reports: {
        Row: {
          created_at: string
          generated_at: string
          generated_by: string | null
          id: string
          report_data: NonNullable<Json>
          report_type: string
          shopping_list: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generated_at?: string
          generated_by?: string | null
          id?: string
          report_data: NonNullable<Json>
          report_type: string
          shopping_list?: Json | null
        }
        Update: {
          created_at?: string
          generated_at?: string
          generated_by?: string | null
          id?: string
          report_data?: NonNullable<Json>
          report_type?: string
          shopping_list?: Json | null
        }
        Relationships: []
      }
      service_providers: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
          notes: string | null
          phone: string | null
          specialty: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          phone?: string | null
          specialty?: string[] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          phone?: string | null
          specialty?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      system_config: {
        Row: {
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "system_config_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tarefas_rua: {
        Row: {
          anexos: string[]
          autor_id: string | null
          autor_nome: string | null
          created_at: string
          descricao: string
          id: string
          notificacao_em: string | null
          notificacao_erro: string | null
          notificacao_status: string | null
          property_id: string | null
          resolvido_em: string | null
          resolvido_por: string | null
          resolvido_por_nome: string | null
          responsavel_id: string | null
          responsavel_nome: string | null
          resposta: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anexos?: string[]
          autor_id?: string | null
          autor_nome?: string | null
          created_at?: string
          descricao: string
          id?: string
          notificacao_em?: string | null
          notificacao_erro?: string | null
          notificacao_status?: string | null
          property_id?: string | null
          resolvido_em?: string | null
          resolvido_por?: string | null
          resolvido_por_nome?: string | null
          responsavel_id?: string | null
          responsavel_nome?: string | null
          resposta?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          anexos?: string[]
          autor_id?: string | null
          autor_nome?: string | null
          created_at?: string
          descricao?: string
          id?: string
          notificacao_em?: string | null
          notificacao_erro?: string | null
          notificacao_status?: string | null
          property_id?: string | null
          resolvido_em?: string | null
          resolvido_por?: string | null
          resolvido_por_nome?: string | null
          responsavel_id?: string | null
          responsavel_nome?: string | null
          resposta?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tarefas_rua_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_rua_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_rua_resolvido_por_fkey"
            columns: ["resolvido_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_rua_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      team_chat_messages: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_chat_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_attachments: {
        Row: {
          created_at: string
          file_name: string | null
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          message_id: string
          mime_type: string | null
          name: string | null
          path: string
          size_bytes: number | null
          ticket_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          message_id: string
          mime_type?: string | null
          name?: string | null
          path: string
          size_bytes?: number | null
          ticket_id?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          message_id?: string
          mime_type?: string | null
          name?: string | null
          path?: string
          size_bytes?: number | null
          ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "ticket_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_attachments_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_messages: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          is_internal: boolean
          mentioned_user_ids: string[]
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          is_internal?: boolean
          mentioned_user_ids?: string[]
          ticket_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          is_internal?: boolean
          mentioned_user_ids?: string[]
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      tickets: {
        Row: {
          archived_at: string | null
          assigned_to: string | null
          blocked_dates_end: string | null
          blocked_dates_start: string | null
          charge_draft_amount_cents: number | null
          charge_draft_category: string | null
          charge_draft_management_contribution_cents: number | null
          charge_draft_title: string | null
          charge_sent_at: string | null
          cost_responsible: string | null
          created_at: string
          created_by: string
          description: string
          essential: boolean | null
          first_response_at: string | null
          guest_charge_dismiss_reason: string | null
          guest_charge_dismissed_at: string | null
          guest_charge_dismissed_by: string | null
          guest_checkout_date: string | null
          id: string
          kind: string | null
          natureza: string
          on_hold: boolean
          owner_action_due_at: string | null
          owner_decision: string | null
          owner_id: string
          priority: Database["public"]["Enums"]["ticket_priority"]
          product_link: string | null
          property_id: string | null
          scheduled_at: string | null
          service_provider_id: string | null
          sla_due_at: string | null
          status: Database["public"]["Enums"]["ticket_status"]
          subject: string
          ticket_type: Database["public"]["Enums"]["ticket_type"]
          unificado_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          assigned_to?: string | null
          blocked_dates_end?: string | null
          blocked_dates_start?: string | null
          charge_draft_amount_cents?: number | null
          charge_draft_category?: string | null
          charge_draft_management_contribution_cents?: number | null
          charge_draft_title?: string | null
          charge_sent_at?: string | null
          cost_responsible?: string | null
          created_at?: string
          created_by: string
          description: string
          essential?: boolean | null
          first_response_at?: string | null
          guest_charge_dismiss_reason?: string | null
          guest_charge_dismissed_at?: string | null
          guest_charge_dismissed_by?: string | null
          guest_checkout_date?: string | null
          id?: string
          kind?: string | null
          natureza?: string
          on_hold?: boolean
          owner_action_due_at?: string | null
          owner_decision?: string | null
          owner_id: string
          priority?: Database["public"]["Enums"]["ticket_priority"]
          product_link?: string | null
          property_id?: string | null
          scheduled_at?: string | null
          service_provider_id?: string | null
          sla_due_at?: string | null
          status?: Database["public"]["Enums"]["ticket_status"]
          subject: string
          ticket_type: Database["public"]["Enums"]["ticket_type"]
          unificado_em?: string | null
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          assigned_to?: string | null
          blocked_dates_end?: string | null
          blocked_dates_start?: string | null
          charge_draft_amount_cents?: number | null
          charge_draft_category?: string | null
          charge_draft_management_contribution_cents?: number | null
          charge_draft_title?: string | null
          charge_sent_at?: string | null
          cost_responsible?: string | null
          created_at?: string
          created_by?: string
          description?: string
          essential?: boolean | null
          first_response_at?: string | null
          guest_charge_dismiss_reason?: string | null
          guest_charge_dismissed_at?: string | null
          guest_charge_dismissed_by?: string | null
          guest_checkout_date?: string | null
          id?: string
          kind?: string | null
          natureza?: string
          on_hold?: boolean
          owner_action_due_at?: string | null
          owner_decision?: string | null
          owner_id?: string
          priority?: Database["public"]["Enums"]["ticket_priority"]
          product_link?: string | null
          property_id?: string | null
          scheduled_at?: string | null
          service_provider_id?: string | null
          sla_due_at?: string | null
          status?: Database["public"]["Enums"]["ticket_status"]
          subject?: string
          ticket_type?: Database["public"]["Enums"]["ticket_type"]
          unificado_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tickets_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_unificado_em_fkey"
            columns: ["unificado_em"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      viabilizacao_avisos: {
        Row: {
          created_at: string
          destino: string | null
          disparado_em: string | null
          enviado_em: string | null
          erro: string | null
          id: string
          lote_id: string | null
          referencia: string | null
          status: string
          tentativas: number
          ticket_id: string | null
          tipo: string
          viabilizacao_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destino?: string | null
          disparado_em?: string | null
          enviado_em?: string | null
          erro?: string | null
          id?: string
          lote_id?: string | null
          referencia?: string | null
          status?: string
          tentativas?: number
          ticket_id?: string | null
          tipo: string
          viabilizacao_id: string
        }
        Update: {
          created_at?: string
          destino?: string | null
          disparado_em?: string | null
          enviado_em?: string | null
          erro?: string | null
          id?: string
          lote_id?: string | null
          referencia?: string | null
          status?: string
          tentativas?: number
          ticket_id?: string | null
          tipo?: string
          viabilizacao_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "viabilizacao_avisos_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viabilizacao_avisos_viabilizacao_id_fkey"
            columns: ["viabilizacao_id"]
            isOneToOne: false
            referencedRelation: "viabilizacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      viabilizacoes: {
        Row: {
          anexos: string[]
          autor_id: string | null
          autor_nome: string | null
          avisar_proprietario: boolean
          concluida_em: string | null
          concluida_por_nome: string | null
          created_at: string
          endereco: string | null
          estreia_prevista: string | null
          etapa: string
          id: string
          nome: string
          observacoes: string | null
          property_id: string | null
          proprietario_email: string | null
          proprietario_nome: string | null
          proprietario_telefone: string | null
          updated_at: string
          visita_em: string | null
        }
        ComputedFields: never
        Insert: {
          anexos?: string[]
          autor_id?: string | null
          autor_nome?: string | null
          avisar_proprietario?: boolean
          concluida_em?: string | null
          concluida_por_nome?: string | null
          created_at?: string
          endereco?: string | null
          estreia_prevista?: string | null
          etapa?: string
          id?: string
          nome: string
          observacoes?: string | null
          property_id?: string | null
          proprietario_email?: string | null
          proprietario_nome?: string | null
          proprietario_telefone?: string | null
          updated_at?: string
          visita_em?: string | null
        }
        Update: {
          anexos?: string[]
          autor_id?: string | null
          autor_nome?: string | null
          avisar_proprietario?: boolean
          concluida_em?: string | null
          concluida_por_nome?: string | null
          created_at?: string
          endereco?: string | null
          estreia_prevista?: string | null
          etapa?: string
          id?: string
          nome?: string
          observacoes?: string | null
          property_id?: string | null
          proprietario_email?: string | null
          proprietario_nome?: string | null
          proprietario_telefone?: string | null
          updated_at?: string
          visita_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "viabilizacoes_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viabilizacoes_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: true
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_lembrete_config: {
        Row: {
          ativo: boolean
          atualizado_em: string
          atualizado_por: string | null
          id: boolean
          intervalo_dias: number
          max_lembretes: number
          max_por_dia: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          atualizado_em?: string
          atualizado_por?: string | null
          id?: boolean
          intervalo_dias?: number
          max_lembretes?: number
          max_por_dia?: number
        }
        Update: {
          ativo?: boolean
          atualizado_em?: string
          atualizado_por?: string | null
          id?: boolean
          intervalo_dias?: number
          max_lembretes?: number
          max_por_dia?: number
        }
        Relationships: []
      }
      whatsapp_videos: {
        Row: {
          concluido_em: string | null
          created_at: string
          criado_por: string | null
          criado_por_nome: string | null
          id: string
          teste: boolean
          texto: string
          titulo: string
          total: number
          video_path: string
        }
        ComputedFields: never
        Insert: {
          concluido_em?: string | null
          created_at?: string
          criado_por?: string | null
          criado_por_nome?: string | null
          id?: string
          teste?: boolean
          texto: string
          titulo: string
          total?: number
          video_path: string
        }
        Update: {
          concluido_em?: string | null
          created_at?: string
          criado_por?: string | null
          criado_por_nome?: string | null
          id?: string
          teste?: boolean
          texto?: string
          titulo?: string
          total?: number
          video_path?: string
        }
        Relationships: []
      }
      whatsapp_videos_envios: {
        Row: {
          created_at: string
          enviado_em: string | null
          erro: string | null
          id: string
          message_id: string | null
          nome: string | null
          owner_id: string | null
          status: string
          telefone: string | null
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          message_id?: string | null
          nome?: string | null
          owner_id?: string | null
          status?: string
          telefone?: string | null
          video_id: string
        }
        Update: {
          created_at?: string
          enviado_em?: string | null
          erro?: string | null
          id?: string
          message_id?: string | null
          nome?: string | null
          owner_id?: string | null
          status?: string
          telefone?: string | null
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_videos_envios_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_videos_envios_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_videos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      cleaning_block_alertas: {
        Row: {
          bloqueadas: string[] | null
          created_at: string | null
          divergencias: Json | null
          erro: string | null
          evento: string | null
          id: string | null
          liberadas: string[] | null
          property_id: number | null
          reservation_code: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          bloqueadas?: string[] | null
          created_at?: string | null
          divergencias?: Json | null
          erro?: string | null
          evento?: string | null
          id?: string | null
          liberadas?: string[] | null
          property_id?: number | null
          reservation_code?: string | null
          status?: string | null
        }
        Update: {
          bloqueadas?: string[] | null
          created_at?: string | null
          divergencias?: Json | null
          erro?: string | null
          evento?: string | null
          id?: string | null
          liberadas?: string[] | null
          property_id?: number | null
          reservation_code?: string | null
          status?: string | null
        }
        Relationships: []
      }
      hostex_reservations_proprietario: {
        Row: {
          booked_at: string | null
          channel_type: string | null
          check_in_date: string | null
          check_out_date: string | null
          currency: string | null
          guests: number | null
          interna: string | null
          nights: number | null
          property_id: string | null
          reservation_code: string | null
          status: string | null
          stay_status: string | null
          synced_at: string | null
          total_rate_cents: number | null
        }
        ComputedFields: never
        Insert: {
          booked_at?: string | null
          channel_type?: string | null
          check_in_date?: string | null
          check_out_date?: string | null
          currency?: string | null
          guests?: number | null
          interna?: string | null
          nights?: number | null
          property_id?: string | null
          reservation_code?: string | null
          status?: string | null
          stay_status?: string | null
          synced_at?: string | null
          total_rate_cents?: number | null
        }
        Update: {
          booked_at?: string | null
          channel_type?: string | null
          check_in_date?: string | null
          check_out_date?: string | null
          currency?: string | null
          guests?: number | null
          interna?: string | null
          nights?: number | null
          property_id?: string | null
          reservation_code?: string | null
          status?: string | null
          stay_status?: string | null
          synced_at?: string | null
          total_rate_cents?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "hostex_reservations_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      aplicar_saldo_credor: {
        Args: { p_charge_ids?: string[]; p_owner_id?: string }
        Returns: Json
      }
      can_view_ticket_type: {
        Args: {
          _ticket_type: Database["public"]["Enums"]["ticket_type"]
          _user_id: string
        }
        Returns: boolean
      }
      cobrancas_em_atraso: {
        Args: { p_owner?: string }
        Returns: {
          a_pagar_cents: number
          due_date: string
          id: string
          owner_id: string
          whatsapp_lembrete_enviado_em: string
          whatsapp_lembretes_enviados: number
        }[]
      }
      curadoria_por_link: {
        Args: { p_token: string }
        Returns: {
          html_path: string
          imovel: string
          titulo: string
        }[]
      }
      delete_financial_report: {
        Args: {
          p_actor_name: string
          p_actor_role: string
          p_report_id: string
        }
        Returns: undefined
      }
      disparar_avisos_viabilizacao: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      disparar_lembretes_atraso_whatsapp: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      disparar_verificacoes_limpeza: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      find_property_by_name_unaccent: {
        Args: { _name: string }
        Returns: {
          id: string
          name: string
          owner_id: string
        }[]
      }
      get_charge_mentionable_users: {
        Args: { _charge_id: string }
        Returns: {
          id: string
          name: string
          photo_url: string
          role: string
        }[]
      }
      get_inspection_mentionable_users: {
        Args: { _inspection_id: string }
        Returns: {
          id: string
          name: string
          photo_url: string
          role: string
        }[]
      }
      get_ticket_mentionable_users: {
        Args: { _ticket_id: string }
        Returns: {
          id: string
          name: string
          photo_url: string
          role: string
        }[]
      }
      has_property_access: {
        Args: { _property_id: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hostex_ultima_coleta: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      ia_agente_liberado: { Args: Record<PropertyKey, never>; Returns: boolean }
      invoke_charge_cron: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      is_admin_or_maintenance: { Args: { _user_id: string }; Returns: boolean }
      is_team_member: { Args: { _user_id: string }; Returns: boolean }
      janela_imoveis: {
        Args: Record<PropertyKey, never>
        Returns: {
          property_id: string
          proxima_entrada: string
          proximo_checkout: string
          saida: string
        }[]
      }
      limpeza_reprocessar: {
        Args: { p_property_id?: number; p_reservation_code: string }
        Returns: string
      }
      melhorias_imovel: { Args: { p_property_id: string }; Returns: Json }
      minhas_viabilizacoes: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          estreia_prevista: string
          etapa: string
          id: string
          nome: string
          property_id: string
          visita_em: string
        }[]
      }
      novidade_curtir: {
        Args: { p_curtir?: boolean; p_id: string }
        Returns: number
      }
      novidades_destinatarios: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          nome: string
          owner_id: string
          quer_email: boolean
          quer_whatsapp: boolean
          telefone: string
        }[]
      }
      novidades_editor: { Args: { p_user: string }; Returns: boolean }
      novidades_feed: { Args: { p_limite?: number }; Returns: Json }
      novidades_leitor: { Args: { p_user: string }; Returns: boolean }
      novidades_marcar_lidas: { Args: { p_ids: string[] }; Returns: number }
      novidades_nao_lidas: { Args: Record<PropertyKey, never>; Returns: Json }
      novidades_painel: { Args: Record<PropertyKey, never>; Returns: Json }
      novidades_pode_ver_arquivo: {
        Args: { p_nome: string; p_user: string }
        Returns: boolean
      }
      novidades_salvar_preferencias: {
        Args: { p_email: boolean; p_user_id?: string; p_whatsapp: boolean }
        Returns: Json
      }
      proprietarios_para_lembrete_atraso: {
        Args: { p_limite?: number }
        Returns: {
          owner_id: string
        }[]
      }
      relatorio_anual: {
        Args: { p_ano?: number; p_owner_id?: string; p_property_id?: string }
        Returns: Json
      }
      reservas_unificadas: {
        Args: Record<PropertyKey, never>
        Returns: {
          canal: string
          check_in: string
          check_out: string
          codigo: string
          fone: string
          fonte: string
          hospede: string
          hospedes: number
          limpeza_cents: number
          property_id: string
          reservado_em: string
          situacao: string
          taxa_canal_cents: number
          total_cents: number
        }[]
      }
      resultados_imovel: { Args: { p_property_id: string }; Returns: Json }
      set_session_context: {
        Args: { p_owner_id: string; p_role: string }
        Returns: undefined
      }
      unaccent: { Args: { "": string }; Returns: string }
      unificar_manutencoes: {
        Args: {
          p_amount_cents?: number
          p_cost_responsible?: string
          p_ids: string[]
          p_management_contribution_cents?: number
          p_natureza?: string
          p_subject: string
        }
        Returns: string
      }
      verificar_token_interno: { Args: { p_token: string }; Returns: boolean }
      viabilizacao_destino: {
        Args: { p_id: string }
        Returns: {
          email: string
          imovel: string
          nome: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "owner"
        | "agent"
        | "admin"
        | "pending_owner"
        | "cleaner"
        | "maintenance"
      contract_status:
        | "draft_rios"
        | "awaiting_owner"
        | "owner_filling"
        | "submitted"
        | "correction_requested"
        | "approved"
        | "generated"
        | "signed"
        | "cancelled"
      contract_submission_status:
        | "draft"
        | "submitted"
        | "approved"
        | "correction_requested"
        | "rejected"
      ticket_priority: "normal" | "urgente"
      ticket_status:
        | "novo"
        | "em_analise"
        | "aguardando_info"
        | "em_execucao"
        | "concluido"
        | "cancelado"
      ticket_type:
        | "duvida"
        | "manutencao"
        | "cobranca"
        | "bloqueio_data"
        | "financeiro"
        | "outros"
        | "informacao"
        | "conversar_hospedes"
        | "melhorias_compras"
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
      app_role: [
        "owner",
        "agent",
        "admin",
        "pending_owner",
        "cleaner",
        "maintenance",
      ],
      contract_status: [
        "draft_rios",
        "awaiting_owner",
        "owner_filling",
        "submitted",
        "correction_requested",
        "approved",
        "generated",
        "signed",
        "cancelled",
      ],
      contract_submission_status: [
        "draft",
        "submitted",
        "approved",
        "correction_requested",
        "rejected",
      ],
      ticket_priority: ["normal", "urgente"],
      ticket_status: [
        "novo",
        "em_analise",
        "aguardando_info",
        "em_execucao",
        "concluido",
        "cancelado",
      ],
      ticket_type: [
        "duvida",
        "manutencao",
        "cobranca",
        "bloqueio_data",
        "financeiro",
        "outros",
        "informacao",
        "conversar_hospedes",
        "melhorias_compras",
      ],
    },
  },
} as const
