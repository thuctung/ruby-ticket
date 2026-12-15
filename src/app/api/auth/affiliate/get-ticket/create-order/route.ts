import { NextResponse } from "next/server";

import { supabaseAdmin } from "@/lib/supabase/server";
import { DB_TABLE_NAME, ROLES } from "@/commons/constant";
import { ParamCreateTicketAgentType } from "@/types/ticket";

export async function POST(req: Request) {
  const body: ParamCreateTicketAgentType = await req.json();
  const {
    user_id,
    products,
    total_amount,
    date_use,
    email,
    side_code,
    thirdPartyNumber,
    in_system,
  } = body;

  const { data, error } = await supabaseAdmin.rpc(DB_TABLE_NAME.FUNC_CREATE_ORDER_PENDING, {
    p_user_id: user_id,
    p_list_ticket_submit: products,
    p_total_amount: total_amount,
    p_user_email: email,
    p_date_use: date_use,
    p_order_des: "Rút vé",
    p_payment_method: ROLES.AFFILIATE,
    p_side_code: side_code,
    p_third_party_num: thirdPartyNumber,
    p_in_system: in_system,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const orderId = data.order_id;

  return NextResponse.json({ order_id: orderId }, { status: 200 });
}
