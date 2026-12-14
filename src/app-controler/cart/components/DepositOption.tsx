import { useTranslation } from "@/lib/i18n/client";
import { formatVND } from "@/lib/money";
import { CalendarClock, Check, Info } from "lucide-react";
import { getMoneyDiposit } from "../contants";

const DEPOSIT_OPTIONS = [30, 50] as const;

type DepositProps = {
  value: number;
  amount: number;
  onSelect: (p: number) => void;
  label: string;
};

const Deposit = (props: DepositProps) => {
  const { t } = useTranslation();
  return (
    <>
      <section
        aria-labelledby="deposit-level-title"
        className="rounded-3xl border border-[#9B1030]/15 bg-white p-5 sm:p-6"
      >
        <h2 id="deposit-level-title" className="font-display text-xl font-extrabold text-[#5C0A1B]">
          {t("deposit.choose_level", "Chọn mức cọc")}
        </h2>
        <p className="mt-1 text-sm text-[#2B0A12]/70">
          {t("deposit.choose_level_desc", "Cọc một phần để giữ vé, phần còn lại thanh toán sau.")}
        </p>

        <div
          role="radiogroup"
          aria-labelledby="deposit-level-title"
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          {DEPOSIT_OPTIONS.map((p) => (
            <DepositOption
              key={p}
              {...props}
              selected={p === props.value}
              percent={p}
              label={t("deposit.percent_of_total", "Tổng {{amount}} chọn cọc:", {
                amount: formatVND(props.amount),
              })}
            />
          ))}
        </div>
      </section>

      {/* Thông tin & điều khoản cọc */}
      <section
        aria-label={t("deposit.info_title", "Thông tin cọc vé")}
        className="space-y-3 rounded-3xl border border-[#F3DDB0] bg-[#FFF9EC] p-5 sm:p-6"
      >
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#5C0A1B]">
          <Info size={18} aria-hidden="true" />
          {t("deposit.info_title", "Thông tin cọc vé")}
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#2B0A12]/80">
          <li>{t("deposit.info_1", "Tiền cọc giúp giữ chỗ cho các vé trong đơn của bạn.")}</li>
          <li>
            {t(
              "deposit.info_2",
              "Có thể nhận vé tại quày rồi thanh toán phần còn lại hoặc thanh toán online"
            )}
          </li>
          <li>
            {t(
              "deposit.info_2",
              "Số tiền còn lại cần thanh toán đủ trước hạn để nhận vé chính thức."
            )}
          </li>
          <li>
            {t(
              "deposit.info_3",
              "Quá hạn thanh toán phần còn lại, đơn có thể bị hủy và tiền cọc không được hoàn."
            )}
          </li>
        </ul>
      </section>
    </>
  );
};

type DepositOptionProps = {
  percent: number;
  selected: boolean;
  amount: number;
  onSelect: (p: number) => void;
  label: string;
};

const DepositOption = ({ percent, amount, selected, onSelect, label }: DepositOptionProps) => {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(percent)}
      className={[
        "relative flex flex-col items-start gap-1 rounded-2xl border-2 px-5 py-4 text-left transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B1030]",
        selected
          ? "border-[#9B1030] bg-[#F7DDE3]"
          : "border-[#9B1030]/20 bg-white hover:border-[#9B1030]/60",
      ].join(" ")}
    >
      <span
        aria-hidden="true"
        className={[
          "absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors",
          selected
            ? "border-[#9B1030] bg-[#9B1030] text-white"
            : "border-[#9B1030]/30 text-transparent",
        ].join(" ")}
      >
        <Check size={14} strokeWidth={3} />
      </span>

      <span className="font-display text-4xl font-extrabold text-[#5C0A1B]">{percent}%</span>
      <span className="text-sm text-[#2B0A12]/70">{label}</span>
      <span className="mt-1 text-lg font-bold text-[#9B1030]">
        {formatVND(getMoneyDiposit(percent, amount))}
      </span>
    </button>
  );
};

export default Deposit;
