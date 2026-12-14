import { NextResponse } from "next/server";
import sunWorldApi from "@/axios/sunworldApi";
import { CreateOrderSunGroupPayload } from "@/app-controler/affi/getTicket/type";
import { TicketResultQRType } from "@/types/ticket";
import { rebuildDataTicket } from "@/helpers/ticket";
import { DB_TABLE_NAME, STATUS_COMMON_TYPE } from "@/commons/constant";
import { getTicketFOCAndCutomer } from "@/app-controler/checkout-client/contants";
import { supabaseAdmin } from "@/lib/supabase/server";

import { get } from "lodash";
import { updateOrderError } from "@/helpers/update-status-order";

export async function POST(req: Request) {
  const body: CreateOrderSunGroupPayload = await req.json();
  const { date_use, order_id, thirdPartyNumber, products, email, phone, fullname, haveFOC } = body;

  try {
    let sunRes;
    try {
      sunRes = await sunWorldApi.post(`/v2/order/create`, {
        thirdPartyNumber,
        products,
        email,
        phone,
        fullname,
      });
    } catch (err: any) {
      const status = err.response?.status;
      const detail = err.response?.data;

      const tag = !err.response
        ? "SUNWORLD-NO_RESPONSE"
        : status >= 500
          ? `SUNWORLD-5XX-${status}`
          : `SUNWORLD-4XX-${status}`;

      await updateOrderError(order_id, tag);
      return NextResponse.json(
        {
          data: { focTickets: [], customerTickets: [] },
          messages: detail?.messages?.[0] || "Lỗi khi tạo vé",
        },
        { status: 200 }
      );
    }

    const { result, messages, success } = sunRes.data;

    if (success) {
      const { data, error } = await supabaseAdmin.rpc(DB_TABLE_NAME.FUNC_COMPLETE_ORDER, {
        p_order_id: order_id,
        p_provider_order_code: result.orderCode,
        p_tickets: [],
        p_reference_code: result.referenceCode,
      });

      if (data) {
        const ticketBuild: TicketResultQRType[] = rebuildDataTicket(
          result,
          order_id,
          date_use,
          products
        );
        const siteName: any = get(ticketBuild, [0, "siteName"]);
        await Promise.allSettled([
          supabaseAdmin.from(DB_TABLE_NAME.TICKETS).insert(ticketBuild).select(),
          supabaseAdmin.from(DB_TABLE_NAME.EMAIL_QUEUE).insert({
            email: email,
            order_id: order_id,
            site_name: siteName || "",
            order_code: result.orderCode,
            status: STATUS_COMMON_TYPE.PENDING,
            is_send_foc: haveFOC,
          }),
        ]);
        const { focTickets, customerTickets } = getTicketFOCAndCutomer(ticketBuild);

        return NextResponse.json(
          { data: { focTickets, customerTickets, result }, messages: "" },
          { status: 200 }
        );
      } else {
        // LỖI TỪ DATABASE LƯU ORDER
        const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
        await updateOrderError(order_id, `DATABASE-${errorMessage}`, result.orderCode);
        return NextResponse.json(
          {
            data: { focTickets: [], customerTickets: [] },
            messages: "Lỗi khi lưu thông tin vé. Vui lòng liên hệ hỗ trợ",
          },
          { status: 200 }
        );
      }
    } else {
      // LỖI TỪ SUNWORD
      const resMess = messages?.[0] || "Lỗi khi tạo vé";
      await updateOrderError(order_id, `SUNWORLD-${resMess}`);
      return NextResponse.json(
        { data: { focTickets: [], customerTickets: [] }, messages: resMess },
        { status: 200 }
      );
    }
  } catch (error) {
    // LỖI CỦA FUNCION
    const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
    await updateOrderError(order_id, `INSYSTEM-${errorMessage}`);
    return NextResponse.json(error, { status: 500 });
  }
}
