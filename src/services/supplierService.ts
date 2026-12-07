import { supabase } from "@/integrations/supabase/client";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseFrom = (table: string) => any;
const from = (table: string) => (supabase.from as unknown as SupabaseFrom)(table);
export const supplierService = {
  async getAll() {
    const { data, error } = await from("suppliers").select("*");
    if (error) throw error;
    return data;
  },
  async getById(id: string) {
    const { data, error } = await from("suppliers").select("*").eq("id", id).single();
    if (error) throw error;
    return data;
  },
  async create(item: Record<string, unknown>) {
    const { data, error } = await from("suppliers").insert(item).select().single();
    if (error) throw error;
    return data;
  },
  async update(id: string, updates: Record<string, unknown>) {
    const { data, error } = await from("suppliers").update(updates).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },
  async delete(id: string) {
    const { error } = await from("suppliers").delete().eq("id", id);
    if (error) throw error;
  },
};
