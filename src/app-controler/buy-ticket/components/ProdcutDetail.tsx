"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Clock3, Info, Soup, X } from "lucide-react";
import { ProductBanaType } from "@/types/ticket";
import { getGuideByProductCode } from "@/app-controler/affi/getTicket/components/constants";

type Props = {
  product: ProductBanaType;
  onClose: () => void;
};

// Tách "Tiếng Việt / English" theo dấu "/" đầu tiên
const splitDescription = (desc?: string) => {
  if (!desc) return [];
  return desc
    .split(/\/n(?=\s|\\|$)|\\r\\n|\\n|\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
};

export default function ProductDetailModal({ product, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const texts = getGuideByProductCode(product.site_code, product.code);
  const guides = Array.isArray(texts) ? texts.filter((t) => typeof t === "string" && t) : [];
  const descLines = splitDescription(product.description);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl"
      >
        {/* Header - ruby */}
        <div className="relative shrink-0 bg-gradient-to-br from-[#7f0f26] via-[#9b111e] to-[#c2185b] px-5 pb-4 pt-5 text-white">
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X size={18} />
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Info size={14} />
            Chi tiết vé
          </span>

          <h3 className="mt-3 pr-10 font-display text-base font-bold uppercase leading-snug sm:text-lg">
            {product.name}
          </h3>

          {(product.restaurantName || product.openTime || product.closeTime) && (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-white/90">
              {product.restaurantName && (
                <span className="inline-flex items-center gap-1.5">
                  <Soup size={14} />
                  {product.restaurantName}
                </span>
              )}
              {(product.openTime || product.closeTime) && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 size={14} />
                  {product.openTime || "--:--"} - {product.closeTime || "--:--"}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Nội dung cuộn được */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-rose-50/40 p-5">
          {descLines.length > 0 && (
            <ul className="space-y-2.5 rounded-2xl border border-rose-100 bg-white p-4 shadow-sm">
              {descLines.map((line, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-700">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#9b111e]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}

          {guides.length > 0 && (
            <ul className="space-y-2 rounded-2xl border border-rose-100 bg-rose-50/70 p-4">
              {guides.map((text, i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-700">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#9b111e]" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
