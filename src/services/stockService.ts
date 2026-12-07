import { supabase } from "@/integrations/supabase/client";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseFrom = (table: string) => any;
const from = (table: string) => (supabase.from as unknown as SupabaseFrom)(table);
export interface StockMovement {
  id: string;
  product_id: string;
  location_id?: string;
  type: "IN" | "OUT" | "TRANSFER" | "ADJUSTMENT";
  quantity: number;
  reference?: string;
  reason?: string;
  user_id: string;
  previous_qty: number;
  new_qty: number;
  created_at: string;
}
export const stockService = {
  async getMovements(productId?: string, dateRange?: { start: Date; end: Date }) {
    let query = from("stock_movements").select("*");
    if (productId) query = query.eq("product_id", productId);
    if (dateRange) {
      query = query
        .gte("created_at", dateRange.start.toISOString())
        .lte("created_at", dateRange.end.toISOString());
    }
    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []) as StockMovement[];
  },
  async createMovement(
    movement: Omit<StockMovement, "id" | "created_at" | "previous_qty" | "new_qty">
  ) {
    const { data: product } = await from("products")
      .select("stock_quantity")
      .eq("id", movement.product_id)
      .single();
    const previousQty = product?.stock_quantity || 0;
    let newQty: number;
    switch (movement.type) {
      case "IN":
        newQty = previousQty + movement.quantity;
        break;
      case "OUT":
        newQty = previousQty - movement.quantity;
        break;
      case "ADJUSTMENT":
        // quantity é um delta com sinal (positivo soma, negativo remove)
        newQty = previousQty + movement.quantity;
        break;
      case "TRANSFER":
        // transferência move estoque entre posições; o total do produto não muda
        newQty = previousQty;
        break;
      default:
        newQty = previousQty;
    }
    if (newQty < 0) throw new Error("Estoque insuficiente");
    await from("products").update({ stock_quantity: newQty }).eq("id", movement.product_id);
    const { data, error } = await from("stock_movements")
      .insert({ ...movement, previous_qty: previousQty, new_qty: newQty })
      .select()
      .single();
    if (error) throw error;
    return data as StockMovement;
  },
  async transfer(
    productId: string,
    fromLocationId: string,
    toLocationId: string,
    quantity: number,
    userId: string
  ) {
    const { data: fromStock } = await from("location_stock")
      .select("quantity")
      .eq("product_id", productId)
      .eq("location_id", fromLocationId)
      .single();
    if (!fromStock || fromStock.quantity < quantity)
      throw new Error("Estoque insuficiente na origem");
    await from("location_stock")
      .update({ quantity: fromStock.quantity - quantity })
      .eq("product_id", productId)
      .eq("location_id", fromLocationId);
    const { data: toStock } = await from("location_stock")
      .select("quantity")
      .eq("product_id", productId)
      .eq("location_id", toLocationId)
      .single();
    if (toStock) {
      await from("location_stock")
        .update({ quantity: toStock.quantity + quantity })
        .eq("product_id", productId)
        .eq("location_id", toLocationId);
    } else {
      await from("location_stock").insert({
        product_id: productId,
        location_id: toLocationId,
        quantity,
      });
    }
    return this.createMovement({
      product_id: productId,
      type: "TRANSFER",
      quantity,
      user_id: userId,
      reference: `${fromLocationId} -> ${toLocationId}`,
    });
  },
};
