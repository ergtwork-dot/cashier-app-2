// Types for the Supabase schema in supabase/migrations.
// Regenerate after schema changes with:
//   supabase gen types typescript --project-id <project-ref> > src/lib/database.types.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      cashiers: {
        Row: {
          id: number
          name: string
          active: boolean
          created_at: string
        }
        Insert: {
          name: string
          active?: boolean
          created_at?: string
        }
        Update: {
          name?: string
          active?: boolean
          created_at?: string
        }
        Relationships: []
      }
      cash_reports: {
        Row: {
          id: number
          client_id: string
          report_date: string
          counter: number
          cashier_name: string
          first_deposit: number
          second_deposit: number
          third_deposit: number
          coins: number
          debit: number
          visa: number
          cheque: number
          gift_cert: number
          gcash: number
          cod: number
          senior: number
          zreading: number
          total_inputs: number
          difference: number
          saved_at: string
          uploaded_at: string
        }
        Insert: {
          client_id: string
          report_date: string
          counter: number
          cashier_name: string
          first_deposit?: number
          second_deposit?: number
          third_deposit?: number
          coins?: number
          debit?: number
          visa?: number
          cheque?: number
          gift_cert?: number
          gcash?: number
          cod?: number
          senior?: number
          zreading: number
          saved_at: string
          uploaded_at?: string
        }
        Update: Partial<Database['public']['Tables']['cash_reports']['Insert']>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

export type CashReportInsert = Database['public']['Tables']['cash_reports']['Insert']
