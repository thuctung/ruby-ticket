import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { DB_TABLE_NAME } from "@/commons/constant";

export async function POST(request: Request) {
  const { orderId }: any = await request.json();
  const { data, error } = await supabaseAdmin
    .from(DB_TABLE_NAME.ORDERS_ITEMS)
    .select(`*`)
    .eq("order_id", orderId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ data }, { status: 200 });
}
