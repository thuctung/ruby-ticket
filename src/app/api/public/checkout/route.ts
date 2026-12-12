import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { DB_TABLE_NAME } from "@/commons/constant";
import { ClientOrderItem } from "@/app-controler/checkout-client/type";

export async function POST(request: Request) {
  const {
    userEmail,
    totalAmount,
    dateUse,
    phone,
    fullname,
    thirdPartyNum,
    listTicketSubmit,
    siteCode,
    paymentCode,
    orderCode,
    paymentType,
    need_payment,
    in_system,
  }: ClientOrderItem = await request.json();

  const { data, error } = await supabaseAdmin.rpc(DB_TABLE_NAME.FUNC_CUSTOMER_BUY_TICKET, {
    c_total_amount: totalAmount,
    c_user_email: userEmail,
    c_phone: phone,
    c_fullname: fullname,
    c_payment_code: paymentCode,
    c_site_code: siteCode,
    c_third_party_num: thirdPartyNum,
    c_date_use: dateUse,
    c_order_code: orderCode,
    list_ticket_submit: listTicketSubmit,
    c_payment_type: paymentType,
    c_need_payment: need_payment,
    c_in_system: in_system,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ data }, { status: 200 });
}
