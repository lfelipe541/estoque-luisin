import { supabase } from "@/integrations/supabase/client";
// Untyped client until types are regenerated. Tables are validated by RLS + DB schema.
export const db = supabase as unknown as {
  from: (table: string) => any;
  rpc: (fn: string, args: any) => Promise<any>;
  auth: typeof supabase.auth;
};