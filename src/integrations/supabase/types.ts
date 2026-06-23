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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      alertas: {
        Row: {
          criado_em: string
          equipamento_id: string | null
          id: string
          material_id: string | null
          mensagem: string
          owner_id: string
          resolvido: boolean
          tipo: Database["public"]["Enums"]["alerta_tipo"]
        }
        Insert: {
          criado_em?: string
          equipamento_id?: string | null
          id?: string
          material_id?: string | null
          mensagem: string
          owner_id: string
          resolvido?: boolean
          tipo: Database["public"]["Enums"]["alerta_tipo"]
        }
        Update: {
          criado_em?: string
          equipamento_id?: string | null
          id?: string
          material_id?: string | null
          mensagem?: string
          owner_id?: string
          resolvido?: boolean
          tipo?: Database["public"]["Enums"]["alerta_tipo"]
        }
        Relationships: [
          {
            foreignKeyName: "alertas_equipamento_id_fkey"
            columns: ["equipamento_id"]
            isOneToOne: false
            referencedRelation: "equipamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materiais"
            referencedColumns: ["id"]
          },
        ]
      }
      consumo_materiais: {
        Row: {
          custo_no_momento: number
          id: string
          material_id: string
          owner_id: string
          quantidade: number
          tatuagem_id: string
        }
        Insert: {
          custo_no_momento?: number
          id?: string
          material_id: string
          owner_id: string
          quantidade: number
          tatuagem_id: string
        }
        Update: {
          custo_no_momento?: number
          id?: string
          material_id?: string
          owner_id?: string
          quantidade?: number
          tatuagem_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consumo_materiais_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materiais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumo_materiais_tatuagem_id_fkey"
            columns: ["tatuagem_id"]
            isOneToOne: false
            referencedRelation: "tatuagens"
            referencedColumns: ["id"]
          },
        ]
      }
      equipamentos: {
        Row: {
          criado_em: string
          data_compra: string | null
          id: string
          marca: string | null
          modelo: string | null
          nome: string
          observacoes: string | null
          owner_id: string
          serial: string | null
          status: Database["public"]["Enums"]["equipamento_status"]
          tipo: Database["public"]["Enums"]["equipamento_tipo"]
        }
        Insert: {
          criado_em?: string
          data_compra?: string | null
          id?: string
          marca?: string | null
          modelo?: string | null
          nome: string
          observacoes?: string | null
          owner_id: string
          serial?: string | null
          status?: Database["public"]["Enums"]["equipamento_status"]
          tipo?: Database["public"]["Enums"]["equipamento_tipo"]
        }
        Update: {
          criado_em?: string
          data_compra?: string | null
          id?: string
          marca?: string | null
          modelo?: string | null
          nome?: string
          observacoes?: string | null
          owner_id?: string
          serial?: string | null
          status?: Database["public"]["Enums"]["equipamento_status"]
          tipo?: Database["public"]["Enums"]["equipamento_tipo"]
        }
        Relationships: []
      }
      lista_compras: {
        Row: {
          comprado: boolean
          criado_em: string
          id: string
          material_id: string
          owner_id: string
          quantidade_sugerida: number
        }
        Insert: {
          comprado?: boolean
          criado_em?: string
          id?: string
          material_id: string
          owner_id: string
          quantidade_sugerida?: number
        }
        Update: {
          comprado?: boolean
          criado_em?: string
          id?: string
          material_id?: string
          owner_id?: string
          quantidade_sugerida?: number
        }
        Relationships: [
          {
            foreignKeyName: "lista_compras_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materiais"
            referencedColumns: ["id"]
          },
        ]
      }
      manutencoes: {
        Row: {
          criado_em: string
          custo: number
          data: string
          descricao: string | null
          equipamento_id: string
          id: string
          owner_id: string
          tipo: string
        }
        Insert: {
          criado_em?: string
          custo?: number
          data?: string
          descricao?: string | null
          equipamento_id: string
          id?: string
          owner_id: string
          tipo: string
        }
        Update: {
          criado_em?: string
          custo?: number
          data?: string
          descricao?: string | null
          equipamento_id?: string
          id?: string
          owner_id?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "manutencoes_equipamento_id_fkey"
            columns: ["equipamento_id"]
            isOneToOne: false
            referencedRelation: "equipamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      materiais: {
        Row: {
          atualizado_em: string
          categoria: Database["public"]["Enums"]["categoria_material"]
          configuracao: string | null
          cor: string | null
          criado_em: string
          custo_unitario: number
          espessura: string | null
          estoque_minimo: number
          id: string
          lote: string | null
          marca: string | null
          modelo: string | null
          nome: string
          observacoes: string | null
          owner_id: string
          quantidade_atual: number
          unidade: Database["public"]["Enums"]["unidade_medida"]
          validade: string | null
          volume_ml: number | null
        }
        Insert: {
          atualizado_em?: string
          categoria: Database["public"]["Enums"]["categoria_material"]
          configuracao?: string | null
          cor?: string | null
          criado_em?: string
          custo_unitario?: number
          espessura?: string | null
          estoque_minimo?: number
          id?: string
          lote?: string | null
          marca?: string | null
          modelo?: string | null
          nome: string
          observacoes?: string | null
          owner_id: string
          quantidade_atual?: number
          unidade?: Database["public"]["Enums"]["unidade_medida"]
          validade?: string | null
          volume_ml?: number | null
        }
        Update: {
          atualizado_em?: string
          categoria?: Database["public"]["Enums"]["categoria_material"]
          configuracao?: string | null
          cor?: string | null
          criado_em?: string
          custo_unitario?: number
          espessura?: string | null
          estoque_minimo?: number
          id?: string
          lote?: string | null
          marca?: string | null
          modelo?: string | null
          nome?: string
          observacoes?: string | null
          owner_id?: string
          quantidade_atual?: number
          unidade?: Database["public"]["Enums"]["unidade_medida"]
          validade?: string | null
          volume_ml?: number | null
        }
        Relationships: []
      }
      movimentacoes_estoque: {
        Row: {
          criado_em: string
          id: string
          material_id: string
          motivo: string | null
          owner_id: string
          quantidade: number
          referencia_tatuagem_id: string | null
          tipo: Database["public"]["Enums"]["movimentacao_tipo"]
        }
        Insert: {
          criado_em?: string
          id?: string
          material_id: string
          motivo?: string | null
          owner_id: string
          quantidade: number
          referencia_tatuagem_id?: string | null
          tipo: Database["public"]["Enums"]["movimentacao_tipo"]
        }
        Update: {
          criado_em?: string
          id?: string
          material_id?: string
          motivo?: string | null
          owner_id?: string
          quantidade?: number
          referencia_tatuagem_id?: string | null
          tipo?: Database["public"]["Enums"]["movimentacao_tipo"]
        }
        Relationships: [
          {
            foreignKeyName: "movimentacoes_estoque_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materiais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_estoque_referencia_tatuagem_id_fkey"
            columns: ["referencia_tatuagem_id"]
            isOneToOne: false
            referencedRelation: "tatuagens"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          criado_em: string
          estudio: string | null
          id: string
          nome: string | null
        }
        Insert: {
          criado_em?: string
          estudio?: string | null
          id: string
          nome?: string | null
        }
        Update: {
          criado_em?: string
          estudio?: string | null
          id?: string
          nome?: string | null
        }
        Relationships: []
      }
      tatuagens: {
        Row: {
          cliente: string
          criado_em: string
          custo_materiais: number
          data: string
          duracao_horas: number
          id: string
          observacoes: string | null
          owner_id: string
          projeto: string | null
          valor_cobrado: number
        }
        Insert: {
          cliente: string
          criado_em?: string
          custo_materiais?: number
          data?: string
          duracao_horas?: number
          id?: string
          observacoes?: string | null
          owner_id: string
          projeto?: string | null
          valor_cobrado?: number
        }
        Update: {
          cliente?: string
          criado_em?: string
          custo_materiais?: number
          data?: string
          duracao_horas?: number
          id?: string
          observacoes?: string | null
          owner_id?: string
          projeto?: string | null
          valor_cobrado?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      registrar_tatuagem: {
        Args: {
          p_cliente: string
          p_data: string
          p_duracao: number
          p_itens: Json
          p_observacoes: string
          p_projeto: string
          p_valor: number
        }
        Returns: string
      }
    }
    Enums: {
      alerta_tipo: "estoque_baixo" | "tinta_vencendo" | "equipamento_revisao"
      categoria_material:
        | "agulha"
        | "cartucho"
        | "tinta"
        | "descartavel"
        | "outro"
      equipamento_status:
        | "funcionando"
        | "manutencao_preventiva"
        | "manutencao_corretiva"
        | "defeito"
        | "aposentada"
      equipamento_tipo: "maquina" | "fonte" | "outro"
      movimentacao_tipo: "entrada" | "saida" | "ajuste"
      unidade_medida: "un" | "ml" | "par"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      alerta_tipo: ["estoque_baixo", "tinta_vencendo", "equipamento_revisao"],
      categoria_material: [
        "agulha",
        "cartucho",
        "tinta",
        "descartavel",
        "outro",
      ],
      equipamento_status: [
        "funcionando",
        "manutencao_preventiva",
        "manutencao_corretiva",
        "defeito",
        "aposentada",
      ],
      equipamento_tipo: ["maquina", "fonte", "outro"],
      movimentacao_tipo: ["entrada", "saida", "ajuste"],
      unidade_medida: ["un", "ml", "par"],
    },
  },
} as const
