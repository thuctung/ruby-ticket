import React from "react";

import { formatVND } from "@/helpers/money";
import { AgentPriceType, ProductBanaType } from "@/types/ticket";
import { getPriceAgentAndMultiple, PRODUCT_TYPE } from "../constants";
import { TICKET_THEME } from "./contants";
import { CATEGORY_STYLES } from "../Customer/type";

import { Minus, Plus } from "lucide-react";

interface Props {
  ticket: ProductBanaType;
  quantities: number;
  mapAgentPrice: Map<string, AgentPriceType>;
  formType: string;
  agentPriceDefault: number;
  setQty: (code: string, next: number) => void;
}

const TicketCard = React.memo(
  ({ ticket, setQty, quantities, formType, mapAgentPrice, agentPriceDefault }: Props) => {
    const style = CATEGORY_STYLES[ticket.personType] || {
      badgeBg: "bg-green-100",
      badgeText: "text-green-500",
      iconBg: "bg-green-400",
    };

    const handleChangeQuantity = (ticket: ProductBanaType, value: number, input = false) => {
      let num = quantities ?? 0;
      if (ticket.multiple > 1) {
        num += value;
      } else if (input) {
        num = value;
      } else {
        num += value;
      }
      setQty(ticket.code, num);
    };
    const theme =
      TICKET_THEME[ticket.personType as keyof typeof TICKET_THEME] ?? TICKET_THEME.default;
    return (
      <div
        className={`group relative mb-3 overflow-hidden rounded-2xl border ${theme.border} bg-gradient-to-br ${theme.bg} shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg`}
      >
        {/* Dải màu nhấn bên trái */}
        <div className={`absolute inset-y-0 left-0 w-1.5 ${theme.accent}`} />

        {/* Phần thông tin */}
        <div className="flex flex-col items-start justify-between gap-3 p-5 pl-6 md:flex-row md:items-center">
          <div className="min-w-0">
            <h3 className="text-lg font-bold leading-tight text-gray-900">{ticket.name}</h3>
            <span
              className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${theme.badgeBg} ${theme.badgeText}`}
            >
              {PRODUCT_TYPE[ticket.personType as keyof typeof PRODUCT_TYPE] || ticket.personType}
            </span>
          </div>

          <div className="flex shrink-0 flex-col-reverse items-start md:flex-col md:items-end">
            <div className="text-xl font-extrabold text-[#2d8020]">
              {formatVND(
                getPriceAgentAndMultiple(ticket, formType, mapAgentPrice, agentPriceDefault)
              )}
            </div>
            <div className="mt-0.5 text-xs font-medium text-gray-400 line-through">
              Giá công bố:{" "}
              {formatVND(
                ticket.multiple ? ticket.publicPrice / ticket.multiple : ticket.publicPrice
              )}
            </div>
            {ticket.multiple > 1 ? (
              <p className="mt-1 rounded-md bg-red-50 px-2 py-0.5 text-xs font-medium text-red-500">
                Số vé phải là bội của {ticket.multiple}
              </p>
            ) : null}
          </div>
        </div>

        {/* Đường răng cưa kiểu vé */}
        <div className="relative">
          <div
            className={`absolute -left-3 -top-3 h-6 w-6 rounded-full border bg-white ${theme.notch}`}
          />
          <div
            className={`absolute -right-3 -top-3 h-6 w-6 rounded-full border bg-white ${theme.notch}`}
          />
          <div className="mx-5 border-t-2 border-dashed border-gray-200" />
        </div>

        {/* Phần số lượng */}
        <div className="flex items-center justify-between gap-4 p-4 pl-6">
          <span className="text-sm font-medium text-gray-500">Số lượng</span>

          <div className="flex shrink-0 items-center gap-1 rounded-full border border-white bg-white/90 p-1 shadow-sm ring-1 ring-black/5 backdrop-blur-md">
            <button
              aria-label="Giảm số lượng"
              onClick={() => handleChangeQuantity(ticket, -ticket.multiple)}
              disabled={!quantities}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-gray-500 transition ${theme.btn} disabled:opacity-30 disabled:hover:bg-transparent`}
            >
              <Minus size={14} />
            </button>

            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={quantities ?? 0}
              disabled={ticket.multiple > 1}
              onChange={(e) => handleChangeQuantity(ticket, Number(e.target.value) || 0, true)}
              aria-label={`Số lượng ${ticket.name}`}
              className="h-7 w-10 bg-transparent text-center text-sm font-bold text-[#1C2620] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />

            <button
              aria-label="Tăng số lượng"
              onClick={() => handleChangeQuantity(ticket, ticket.multiple)}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-gray-500 transition ${theme.btn}`}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  }
);
export default TicketCard;
