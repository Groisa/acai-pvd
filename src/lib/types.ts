// src/types/supabase.ts

export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            categories: {
                Row: {
                    id: number
                    name: string
                    created_at: string
                }
                Insert: {
                    id?: number
                    name: string
                    created_at?: string
                }
                Update: {
                    id?: number
                    name?: string
                    created_at?: string
                }
                Relationships: []
            }
            inventory_items: {
                Row: {
                    id: number
                    name: string
                    sale_price: number
                    current_stock: number
                    category_id: number | null
                    created_at: string
                    last_update: string
                    sold_by_weight: boolean // <-- CAMPO ADICIONADO
                }
                Insert: {
                    id?: number
                    name: string
                    sale_price?: number
                    current_stock?: number
                    category_id?: number | null
                    created_at?: string
                    last_update?: string
                    sold_by_weight?: boolean // <-- CAMPO ADICIONADO
                }
                Update: {
                    id?: number
                    name?: string
                    sale_price?: number
                    current_stock?: number
                    category_id?: number | null
                    created_at?: string
                    last_update?: string
                    sold_by_weight?: boolean // <-- CAMPO ADICIONADO
                }
                Relationships: [
                    {
                        foreignKeyName: "inventory_items_category_id_fkey"
                        columns: ["category_id"]
                        isOneToOne: false
                        referencedRelation: "categories"
                        referencedColumns: ["id"]
                    },
                ]
            }
            service_orders: {
                Row: {
                    id: number
                    created_at: string
                    total_value: number
                    payment_method: string | null
                    items: Json | null
                    status: string | null
                }
                Insert: {
                    id?: number
                    created_at?: string
                    total_value: number
                    payment_method?: string | null
                    items?: Json | null
                    status?: string | null
                }
                Update: {
                    id?: number
                    created_at?: string
                    total_value?: number
                    payment_method?: string | null
                    items?: Json | null
                    status?: string | null
                }
                Relationships: []
            },

            cash_register_shifts: {
                Row: {
                    id: number
                    opened_at: string
                    closed_at: string | null
                    opening_balance: number
                    closing_balance: number | null
                    total_sales: number | null
                    total_withdrawals: number | null
                    status: string
                }
                Insert: {
                    id?: number
                    opened_at?: string
                    closed_at?: string | null
                    opening_balance: number
                    closing_balance?: number | null
                    total_sales?: number | null
                    total_withdrawals?: number | null
                    status?: string
                }
                Update: {
                    id?: number
                    opened_at?: string
                    closed_at?: string | null
                    opening_balance?: number
                    closing_balance?: number | null
                    total_sales?: number | null
                    total_withdrawals?: number | null
                    status?: string
                }
                Relationships: []
            }
            cash_register_withdrawals: {
                Row: {
                    id: number
                    shift_id: number
                    created_at: string
                    amount: number
                    reason: string | null
                }
                Insert: {
                    id?: number
                    shift_id: number
                    created_at?: string
                    amount: number
                    reason?: string | null
                }
                Update: {
                    id?: number
                    shift_id?: number
                    created_at?: string
                    amount?: number
                    reason?: string | null
                }
                Relationships: [
                    {
                        foreignKeyName: "cash_register_withdrawals_shift_id_fkey"
                        columns: ["shift_id"]
                        isOneToOne: false
                        referencedRelation: "cash_register_shifts"
                        referencedColumns: ["id"]
                    },
                ]
            }

        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            decrement_stock_from_sale: {
                Args: {
                    sale_items: Json
                }
                Returns: undefined
            },
            increment_stock_from_sale: {
                Args: {
                    sale_items: Json
                }
                Returns: undefined
            },
            get_sales_report: { 
                Args: {
                    start_date: string,
                    end_date: string
                }
                Returns: Json
            }
        },
        Enums: {
            [_ in never]: never
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}