import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { DB_TABLE_NAME } from "@/commons/constant";
import { ResvertionSubmitType } from "@/app-controler/cart/types";

export async function POST(request: Request) {
  const {
    order_id,
    deposit_percent,
    total_amount,
    deposit_amount,
    remaining_amount,
    status,
  }: ResvertionSubmitType = await request.json();

  const { data, error } = await supabaseAdmin.rpc(DB_TABLE_NAME.FUNC_CUSTOMER_TICKET_RESERVATION, {
    p_order_id: order_id,
    p_deposit_percent: deposit_percent,
    p_total_amount: total_amount,
    p_deposit_amount: deposit_amount,
    p_remaining_amount: remaining_amount,
    p_status: status,
    p_customer_note: `Khách đặt cọc ${deposit_percent}%`,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ data }, { status: 200 });
}
