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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      applications: {
        Row: {
          application_date: string | null
          application_number: string | null
          created_at: string
          documents: Json
          expected_result_date: string | null
          id: string
          notes: string | null
          scheme_id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          application_date?: string | null
          application_number?: string | null
          created_at?: string
          documents?: Json
          expected_result_date?: string | null
          id?: string
          notes?: string | null
          scheme_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          application_date?: string | null
          application_number?: string | null
          created_at?: string
          documents?: Json
          expected_result_date?: string | null
          id?: string
          notes?: string | null
          scheme_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_scheme_id_fkey"
            columns: ["scheme_id"]
            isOneToOne: false
            referencedRelation: "schemes"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
        }
        Insert: {
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      citizen_documents: {
        Row: {
          confidence: number | null
          created_at: string
          doc_type: string
          error_message: string | null
          extracted_data: Json
          file_name: string
          file_path: string
          file_size: number
          id: string
          is_demo: boolean
          mime_type: string
          status: string
          updated_at: string
          user_id: string
          warnings: string[]
        }
        Insert: {
          confidence?: number | null
          created_at?: string
          doc_type?: string
          error_message?: string | null
          extracted_data?: Json
          file_name: string
          file_path: string
          file_size?: number
          id?: string
          is_demo?: boolean
          mime_type: string
          status?: string
          updated_at?: string
          user_id: string
          warnings?: string[]
        }
        Update: {
          confidence?: number | null
          created_at?: string
          doc_type?: string
          error_message?: string | null
          extracted_data?: Json
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          is_demo?: boolean
          mime_type?: string
          status?: string
          updated_at?: string
          user_id?: string
          warnings?: string[]
        }
        Relationships: []
      }
      profiles: {
        Row: {
          academic_level: string | null
          annual_income: number | null
          area_type: string | null
          bpl: boolean | null
          business_status: string | null
          course: string | null
          created_at: string
          crop_type: string | null
          date_of_birth: string | null
          disability: boolean | null
          district: string | null
          education_status: string | null
          employment_status: string | null
          ex_serviceman: boolean | null
          existing_benefits: string[] | null
          family_size: number | null
          farmer_category: string | null
          full_name: string | null
          gender: string | null
          has_bank_account: boolean | null
          has_electricity: boolean | null
          has_lpg: boolean | null
          has_toilet: boolean | null
          has_water: boolean | null
          highest_qualification: string | null
          housing_status: string | null
          id: string
          income_source: string | null
          irrigation: string | null
          is_student: boolean | null
          job_type: string | null
          land_ownership: boolean | null
          land_size_acres: number | null
          livestock: boolean | null
          marital_status: string | null
          minority: boolean | null
          occupation: string | null
          onboarding_complete: boolean
          onboarding_step: number
          percentage: number | null
          phone: string | null
          ration_card_type: string | null
          social_category: string | null
          special_circumstances: string[] | null
          state: string | null
          updated_at: string
        }
        Insert: {
          academic_level?: string | null
          annual_income?: number | null
          area_type?: string | null
          bpl?: boolean | null
          business_status?: string | null
          course?: string | null
          created_at?: string
          crop_type?: string | null
          date_of_birth?: string | null
          disability?: boolean | null
          district?: string | null
          education_status?: string | null
          employment_status?: string | null
          ex_serviceman?: boolean | null
          existing_benefits?: string[] | null
          family_size?: number | null
          farmer_category?: string | null
          full_name?: string | null
          gender?: string | null
          has_bank_account?: boolean | null
          has_electricity?: boolean | null
          has_lpg?: boolean | null
          has_toilet?: boolean | null
          has_water?: boolean | null
          highest_qualification?: string | null
          housing_status?: string | null
          id: string
          income_source?: string | null
          irrigation?: string | null
          is_student?: boolean | null
          job_type?: string | null
          land_ownership?: boolean | null
          land_size_acres?: number | null
          livestock?: boolean | null
          marital_status?: string | null
          minority?: boolean | null
          occupation?: string | null
          onboarding_complete?: boolean
          onboarding_step?: number
          percentage?: number | null
          phone?: string | null
          ration_card_type?: string | null
          social_category?: string | null
          special_circumstances?: string[] | null
          state?: string | null
          updated_at?: string
        }
        Update: {
          academic_level?: string | null
          annual_income?: number | null
          area_type?: string | null
          bpl?: boolean | null
          business_status?: string | null
          course?: string | null
          created_at?: string
          crop_type?: string | null
          date_of_birth?: string | null
          disability?: boolean | null
          district?: string | null
          education_status?: string | null
          employment_status?: string | null
          ex_serviceman?: boolean | null
          existing_benefits?: string[] | null
          family_size?: number | null
          farmer_category?: string | null
          full_name?: string | null
          gender?: string | null
          has_bank_account?: boolean | null
          has_electricity?: boolean | null
          has_lpg?: boolean | null
          has_toilet?: boolean | null
          has_water?: boolean | null
          highest_qualification?: string | null
          housing_status?: string | null
          id?: string
          income_source?: string | null
          irrigation?: string | null
          is_student?: boolean | null
          job_type?: string | null
          land_ownership?: boolean | null
          land_size_acres?: number | null
          livestock?: boolean | null
          marital_status?: string | null
          minority?: boolean | null
          occupation?: string | null
          onboarding_complete?: boolean
          onboarding_step?: number
          percentage?: number | null
          phone?: string | null
          ration_card_type?: string | null
          social_category?: string | null
          special_circumstances?: string[] | null
          state?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      saved_schemes: {
        Row: {
          created_at: string
          id: string
          scheme_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          scheme_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          scheme_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_schemes_scheme_id_fkey"
            columns: ["scheme_id"]
            isOneToOne: false
            referencedRelation: "schemes"
            referencedColumns: ["id"]
          },
        ]
      }
      schemes: {
        Row: {
          active: boolean
          application_process: string[] | null
          area_requirement: string | null
          benefit_amount: string | null
          benefit_type: string | null
          benefits: string | null
          category_requirement: string[] | null
          category_slug: string
          created_at: string
          deadline: string | null
          department: string | null
          description: string
          disability_required: boolean | null
          documents_required: string[] | null
          education_requirement: string | null
          employment_requirement: string | null
          farmer_required: boolean | null
          gender: string | null
          government_level: string
          id: string
          income_limit: number | null
          is_demo: boolean
          last_verified: string | null
          max_age: number | null
          min_age: number | null
          name: string
          occupation: string[] | null
          official_source: string | null
          official_url: string | null
          slug: string
          state: string | null
          student_required: boolean | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          application_process?: string[] | null
          area_requirement?: string | null
          benefit_amount?: string | null
          benefit_type?: string | null
          benefits?: string | null
          category_requirement?: string[] | null
          category_slug: string
          created_at?: string
          deadline?: string | null
          department?: string | null
          description: string
          disability_required?: boolean | null
          documents_required?: string[] | null
          education_requirement?: string | null
          employment_requirement?: string | null
          farmer_required?: boolean | null
          gender?: string | null
          government_level?: string
          id?: string
          income_limit?: number | null
          is_demo?: boolean
          last_verified?: string | null
          max_age?: number | null
          min_age?: number | null
          name: string
          occupation?: string[] | null
          official_source?: string | null
          official_url?: string | null
          slug: string
          state?: string | null
          student_required?: boolean | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          application_process?: string[] | null
          area_requirement?: string | null
          benefit_amount?: string | null
          benefit_type?: string | null
          benefits?: string | null
          category_requirement?: string[] | null
          category_slug?: string
          created_at?: string
          deadline?: string | null
          department?: string | null
          description?: string
          disability_required?: boolean | null
          documents_required?: string[] | null
          education_requirement?: string | null
          employment_requirement?: string | null
          farmer_required?: boolean | null
          gender?: string | null
          government_level?: string
          id?: string
          income_limit?: number | null
          is_demo?: boolean
          last_verified?: string | null
          max_age?: number | null
          min_age?: number | null
          name?: string
          occupation?: string[] | null
          official_source?: string | null
          official_url?: string | null
          slug?: string
          state?: string | null
          student_required?: boolean | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
