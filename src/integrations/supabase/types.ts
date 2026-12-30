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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_access: {
        Row: {
          access_level: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_level?: string
          user_id: string
        }
        Update: {
          access_level?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_invitations: {
        Row: {
          access_level: string
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          access_level: string
          created_at?: string
          email: string
        }
        Update: {
          access_level?: string
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      agency_activity: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity: string
          entity_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity: string
          entity_id: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity?: string
          entity_id?: string
          id?: string
        }
        Relationships: []
      }
      agency_media: {
        Row: {
          bucket: string
          created_at: string
          folder: string
          id: string
          mime_type: string
          name: string
          path: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          created_at?: string
          folder?: string
          id?: string
          mime_type: string
          name: string
          path: string
        }
        Update: {
          bucket?: string
          created_at?: string
          folder?: string
          id?: string
          mime_type?: string
          name?: string
          path?: string
        }
        Relationships: []
      }
      agency_packages: {
        Row: {
          description_ar: string | null
          description_en: string | null
          enabled: boolean
          features_ar: string[] | null
          features_en: string[] | null
          id: string
          monthly_aed: number
          name_ar: string | null
          name_en: string | null
          setup_aed: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          description_ar?: string | null
          description_en?: string | null
          enabled?: boolean
          features_ar?: string[] | null
          features_en?: string[] | null
          id: string
          monthly_aed?: number
          name_ar?: string | null
          name_en?: string | null
          setup_aed: number
          updated_at?: string
        }
        Update: {
          description_ar?: string | null
          description_en?: string | null
          enabled?: boolean
          features_ar?: string[] | null
          features_en?: string[] | null
          id?: string
          monthly_aed?: number
          name_ar?: string | null
          name_en?: string | null
          setup_aed?: number
          updated_at?: string
        }
        Relationships: []
      }
      agency_subscriptions: {
        Row: {
          expires_on: string
          notes: string
          order_id: string
          renewal_due_on: string
        }
        ComputedFields: never
        Insert: {
          expires_on: string
          notes?: string
          order_id: string
          renewal_due_on: string
        }
        Update: {
          expires_on?: string
          notes?: string
          order_id?: string
          renewal_due_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "agency_subscriptions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "payment_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_settings: {
        Row: {
          id: boolean
          instagram: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          instagram?: string
          whatsapp: string
        }
        Update: {
          id?: boolean
          instagram?: string
          whatsapp?: string
        }
        Relationships: []
      }
      payment_config: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      payment_orders: {
        Row: {
          admin_option: string | null
          amount_fils: number
          business_name: string
          created_at: string
          currency: string
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          id: string
          internal_notes: string
          lang: string
          last_error: string | null
          material_paths: string[]
          materials_date: string | null
          monthly_aed: number
          order_message: string
          package_id: string | null
          paid_at: string | null
          payment_status: string
          project_details: string | null
          project_status: string
          reference: string
          services: string[]
          setup_total_aed: number
          site_type: string
          status_updated_at: string
          test_mode: boolean
          ziina_payment_intent_id: string | null
          ziina_redirect_url: string | null
          ziina_status: string | null
        }
        ComputedFields: never
        Insert: {
          admin_option?: string | null
          amount_fils: number
          business_name: string
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          internal_notes?: string
          lang?: string
          last_error?: string | null
          material_paths?: string[]
          materials_date?: string | null
          monthly_aed?: number
          order_message: string
          package_id?: string | null
          paid_at?: string | null
          payment_status?: string
          project_details?: string | null
          project_status?: string
          reference: string
          services?: string[]
          setup_total_aed: number
          site_type: string
          status_updated_at?: string
          test_mode: boolean
          ziina_payment_intent_id?: string | null
          ziina_redirect_url?: string | null
          ziina_status?: string | null
        }
        Update: {
          admin_option?: string | null
          amount_fils?: number
          business_name?: string
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          internal_notes?: string
          lang?: string
          last_error?: string | null
          material_paths?: string[]
          materials_date?: string | null
          monthly_aed?: number
          order_message?: string
          package_id?: string | null
          paid_at?: string | null
          payment_status?: string
          project_details?: string | null
          project_status?: string
          reference?: string
          services?: string[]
          setup_total_aed?: number
          site_type?: string
          status_updated_at?: string
          test_mode?: boolean
          ziina_payment_intent_id?: string | null
          ziina_redirect_url?: string | null
          ziina_status?: string | null
        }
        Relationships: []
      }
      server_access: {
        Row: {
          id: boolean
          secret_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          secret_hash: string
          updated_at?: string
        }
        Update: {
          id?: boolean
          secret_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      website_requests: {
        Row: {
          accepted_terms: boolean
          annual_subscription: number
          business: string
          created_at: string
          details: NonNullable<Json>
          first_payment: number
          id: string
          items: NonNullable<Json>
          language: string
          reply_contact: string
          setup_total: number
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted_terms: boolean
          annual_subscription: number
          business: string
          created_at?: string
          details: NonNullable<Json>
          first_payment: number
          id: string
          items?: NonNullable<Json>
          language: string
          reply_contact: string
          setup_total: number
          status?: string
        }
        Update: {
          accepted_terms?: boolean
          annual_subscription?: number
          business?: string
          created_at?: string
          details?: NonNullable<Json>
          first_payment?: number
          id?: string
          items?: NonNullable<Json>
          language?: string
          reply_contact?: string
          setup_total?: number
          status?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      agency_access: { Args: Record<PropertyKey, never>; Returns: string }
      agency_customers: {
        Args: { page_offset?: number; search_text?: string }
        Returns: Json
      }
      agency_statistics: { Args: Record<PropertyKey, never>; Returns: Json }
      apply_agency_invitation: {
        Args: { target_email: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_trusted_server: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
