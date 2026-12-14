import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { DB_TABLE_NAME, STATUS_COMMON_TYPE } from "@/commons/constant";

export async function POST(request: Request) {
  const { orderCode }: any = await request.json();

  const [resOrder, resBooking] = await Promise.all([
    supabaseAdmin
      .from(DB_TABLE_NAME.VIEW_TICKET_SALE_SUMARY)
      .select("*")
      .eq("order_id", orderCode)
      .eq("status", STATUS_COMMON_TYPE.DEPOSIT),
    supabaseAdmin
      .from(DB_TABLE_NAME.TICET_RESERVATION)
      .select("*")
      .eq("order_id", orderCode)
      .eq("status", STATUS_COMMON_TYPE.ONHOLD)
      .maybeSingle(),
  ]);
  const { data: dataOrder, error: errorOrder } = resOrder;
  const { data: dataBooking, error: errorBooking } = resBooking;

  if (errorOrder || errorBooking) {
    return NextResponse.json(
      { error: `errorOrder: ${errorOrder?.message}, errorBooking: ${errorBooking?.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ dataOrder, dataBooking }, { status: 200 });
}
