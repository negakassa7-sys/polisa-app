import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  accepted_terms: boolean;
  created_at: string;
  updated_at: string;
};

export type Document = {
  id: string;
  user_id: string;
  document_type: 'pension' | 'insurance' | 'savings';
  file_name: string;
  file_url: string | null;
  upload_date: string;
  status: 'pending' | 'processed' | 'error';
  created_at: string;
};

export type AnalysisResult = {
  id: string;
  document_id: string;
  user_id: string;
  management_fee_percentage: number;
  premium_fee?: number | null;
  asset_fee?: number | null;
  monthly_cost: number;
  market_average: number;
  is_high_fee: boolean;
  lifetime_loss_30_years: number;
  fee_breakdown: {
    managementFee: number;
    depositFee: number;
    administrationFee: number;
    [key: string]: number;
  };
  created_at: string;
};
