import { PHONE_ADMIN, PHONE_FILE_PDF, SITE_CODES, SITE_SUB_GROUP } from "@/commons/constant";
import { formatVND } from "@/helpers/money";
import { ProductSubmitType, TicketReponseType, TicketResultQRType } from "@/types/ticket";

import { jsPDF } from "jspdf";
import QRCodePDF from "qrcode";
import dayjs from "dayjs";
import { BASIC_DATE_FORMAT, FULL_DATE_FORMAT, FULL_DATE_TIME_FORMAT } from "@/helpers/dateTime";
import {
  BNC_NOTES,
  FOC_GUIDES,
  FOC_NOTES,
  getGuideByProductCode,
  LogoBySite,
  NOTES,
} from "@/app-controler/affi/getTicket/components/constants";
import { getPerSonTypeName } from "@/components/GetTicketForm/constants";
import { get } from "lodash";

let cachedFontBase64: string | null = null;

export async function getFontBase64Client() {
  if (cachedFontBase64) return cachedFontBase64;

  const res = await fetch("/font/Roboto-Regular.ttf");
  const buffer = await res.arrayBuffer();

  // convert 1 lần duy nhất
  let binary = "";
  const bytes = new Uint8Array(buffer);

  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }

  cachedFontBase64 = btoa(binary);

  return cachedFontBase64;
}
let cachedFontBold64: string | null = null;

export async function getFontBold64Client() {
  if (cachedFontBold64) return cachedFontBold64;

  const res = await fetch("/font/Roboto-Bold.ttf");
  const buffer = await res.arrayBuffer();

  // convert 1 lần duy nhất
  let binary = "";
  const bytes = new Uint8Array(buffer);

  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }

  cachedFontBold64 = btoa(binary);

  return cachedFontBold64;
}

export const downloadTicketPDF = async (
  tickets: TicketResultQRType[],
  focTicket: TicketResultQRType[]
) => {
  const PAGE_W = 250;
  const PAGE_H = 700;
  const pdf = new jsPDF({
    unit: "px",
    format: [PAGE_W, PAGE_H],
  });

  const finalList = [...tickets, ...focTicket];
  console.log("finalList", finalList);

  const fontBase64 = await getFontBase64Client();
  const fontBold = await getFontBold64Client();

  pdf.addFileToVFS("Roboto-Regular.ttf", fontBase64);
  pdf.addFont("Roboto-Regular.ttf", "Roboto", "normal");

  pdf.addFileToVFS("Roboto-Bold.ttf", fontBold);
  pdf.addFont("Roboto-Bold.ttf", "Roboto", "bold");

  // Load logos
  const rubyLogo = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = "/logo.png";
  });
  const logo = LogoBySite[finalList[0].siteCode as keyof typeof LogoBySite] ?? LogoBySite.HLS;

  const sunWorldLogo = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = logo;
  });

  // Colors dùng xuyên suốt (theo đúng mẫu thiết kế)
  const RED_BRIGHT = [200, 20, 24] as const; // dải tiêu đề / nút "Mã vé" / footer
  const RED_DARK = [120, 14, 14] as const; // badge "MÃ ĐƠN"
  const RED_LABEL = [180, 20, 24] as const; // chữ label màu đỏ
  const TEXT_DARK = [40, 30, 30] as const;
  const TEXT_GUIDE = [70, 55, 55] as const;

  let indexTicket = 0;
  let indexFOCTicket = 0;

  for (let i = 0; i < finalList.length; i++) {
    if (i > 0) pdf.addPage();

    const t = finalList[i];

    const isFOCTicket = t.unitPrice === 0;

    isFOCTicket ? indexFOCTicket++ : indexTicket++;

    let y = 14;

    // Khung viền ngoài bo góc
    pdf.setDrawColor(225, 190, 190);
    pdf.setLineWidth(1);
    pdf.roundedRect(8, 8, PAGE_W - 16, PAGE_H - 16, 10, 10);

    // ===== HEADER: 2 logo =====
    pdf.addImage(sunWorldLogo, "PNG", 18, y, 70, 22);
    pdf.addImage(rubyLogo, "PNG", PAGE_W - 50, y, 32, 24);

    y += 24;

    // ===== TITLE BAR (đỏ) — hỗ trợ xuống dòng =====
    pdf.setFont("Roboto", "bold");
    pdf.setFontSize(11);
    const titleLines = pdf.splitTextToSize(t.productName, PAGE_W - 40);
    const lineHeight = 13;
    const titleBarPadding = 8;
    const titleBarH = titleLines.length * lineHeight + titleBarPadding * 2 - 4;

    pdf.setTextColor(0, 0, 0);
    titleLines.forEach((line: string, idx: number) => {
      pdf.text(line, PAGE_W / 2, y + titleBarPadding + 6 + idx * lineHeight, {
        align: "center",
      });
    });

    y += titleBarH + 10;
    const leftX = 18;
    const rightX = PAGE_W - 18;

    // ===== Site Name
    pdf.setFontSize(10);
    pdf.setTextColor(...RED_LABEL);
    pdf.setFont("Roboto", "normal");
    pdf.text("Site:", leftX, y);
    pdf.setTextColor(...TEXT_DARK);
    pdf.setFontSize(11);
    pdf.setFont("Roboto", "bold");
    pdf.text(get(SITE_SUB_GROUP, t.siteCode), leftX + 18, y);

    // ===== SHOW TIME =====
    if (t.showTime) {
      y += 12;
      pdf.setTextColor(...RED_LABEL);
      pdf.setFont("Roboto", "normal");
      pdf.setFontSize(10);
      pdf.text("Thời gian/Time:", leftX, y);
      pdf.setTextColor(...TEXT_DARK);

      pdf.setFontSize(11);
      pdf.setFont("Roboto", "bold");
      pdf.text(t.showTime, leftX + 54, y);
    }

    // đối tượng
    if (!isFOCTicket) {
      y += 12;
      pdf.setTextColor(...RED_LABEL);
      pdf.setFont("Roboto", "normal");
      pdf.text("Đối tượng/Type:", leftX, y);
      pdf.setTextColor(...TEXT_DARK);
      pdf.setFont("Roboto", "bold");
      pdf.text(getPerSonTypeName(t.personType), leftX + 59, y);
    }
    y += 12;

    // ===== NGÀY SỬ DỤNG / Giá
    pdf.setFontSize(10);
    pdf.setTextColor(...RED_LABEL);
    pdf.setFont("Roboto", "normal");
    pdf.text("Ngày sử dụng/ Use date", leftX, y);
    if (t.publicPrice) pdf.text("Giá/Price", rightX - 67, y);

    y += 10;

    pdf.setTextColor(...TEXT_DARK);
    pdf.setFont("Roboto", "bold");
    pdf.setFontSize(11);
    pdf.text(
      `${dayjs(t.validDateFrom, FULL_DATE_TIME_FORMAT).format(BASIC_DATE_FORMAT)}/${dayjs(t.validDateTo, FULL_DATE_TIME_FORMAT).format(BASIC_DATE_FORMAT)}` ||
        "",
      leftX,
      y
    );
    if (t.publicPrice) pdf.text(isFOCTicket ? "0 ₫" : formatVND(t.publicPrice), rightX - 67, y);

    // ===== RES NO =====
    if (t.reservationNo) {
      pdf.setFontSize(10);
      y += 14;
      pdf.setTextColor(...RED_LABEL);
      pdf.text("Mã đặt chỗ/Res No:", leftX, y);
      pdf.setTextColor(...TEXT_DARK);
      pdf.text(t.reservationNo, leftX + 66, y);
    }

    pdf.setFontSize(13);

    // ===== FLOOR =====
    if (t.floorName) {
      y += 14;
      pdf.setTextColor(...RED_LABEL);
      pdf.text("Tầng/Floor:", leftX, y);
      pdf.setTextColor(...TEXT_DARK);
      pdf.text(t.floorName, leftX + 52, y);
    }
    // ===== ZONE =====
    if (t.secName) {
      y += 14;
      pdf.setTextColor(...RED_LABEL);
      pdf.text("Zone: ", leftX, y);
      pdf.setTextColor(...TEXT_DARK);
      pdf.text(t.secName, leftX + 27, y);
    }

    // ===== TABLE =====
    if (t.tableNum) {
      y += 14;
      pdf.setTextColor(...RED_LABEL);
      pdf.text("Bàn/Table:", leftX, y);
      pdf.setTextColor(...TEXT_DARK);
      pdf.text(t.tableNum + "", leftX + 49, y);
    }

    // Nhà Hàng
    if (t.restaurantName) {
      y += 12;
      pdf.setTextColor(...RED_LABEL);
      pdf.setFontSize(10);
      pdf.setFont("Roboto", "normal");
      pdf.text("Khu vực/Restaurant:", leftX, y);

      pdf.setFontSize(11);
      pdf.setTextColor(...TEXT_DARK);
      pdf.setFont("Roboto", "bold");
      pdf.text(t.restaurantName, leftX + 71, y, { align: "left" });
    }

    y += 10;

    // ===== QR BOX =====
    const qrBoxH = 96;
    pdf.setDrawColor(...RED_BRIGHT);
    pdf.setLineWidth(1.2);
    pdf.roundedRect(18, y, PAGE_W - 36, qrBoxH, 8, 8);

    const qr = await QRCodePDF.toDataURL(isFOCTicket ? t.verifyCode : t.ticketNumber);
    pdf.addImage(qr, "PNG", 20, y + 10, 80, 80);

    pdf.setTextColor(...RED_LABEL);
    pdf.setFont("Roboto", "normal");
    pdf.setFontSize(7);
    pdf.text("SỐ / SERIAL", 104, y + 22);

    pdf.setTextColor(...TEXT_DARK);
    pdf.setFont("Roboto", "bold");
    pdf.setFontSize(11);

    if (isFOCTicket) {
      pdf.text(`${indexFOCTicket}/${focTicket.length}`, 104, y + 34);
    } else {
      pdf.text(`${indexTicket}/${tickets.length}`, 104, y + 34);
    }

    pdf.setFillColor(...RED_BRIGHT);
    pdf.roundedRect(104, y + 46, PAGE_W - 36 - 96, 28, 5, 5, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFont("Roboto", "normal");
    pdf.setFontSize(6);
    pdf.text("Media Code", 104 + (PAGE_W - 36 - 96) / 2, y + 57, {
      align: "center",
    });
    pdf.setFont("Roboto", "bold");
    pdf.setFontSize(9);
    pdf.text(isFOCTicket ? t.verifyCode : t.ticketNumber, 104 + (PAGE_W - 36 - 96) / 2, y + 68, {
      align: "center",
    });

    y += qrBoxH + 16;

    // ===== MÃ ĐƠN (trái) / ORDER (phải) =====

    pdf.setTextColor(...RED_LABEL);
    pdf.setFont("Roboto", "normal");
    pdf.setFontSize(7);
    pdf.text("MÃ ĐƠN", leftX, y);
    pdf.text("MÃ BOOKING", rightX - 40, y, { align: "right" });

    y += 6;

    pdf.setFont("Roboto", "bold");
    pdf.setFillColor(...RED_DARK);
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(10);

    pdf.roundedRect(leftX, y, 90, 18, 4, 4, "F");
    pdf.text(String(t.orderCode), leftX + 45, y + 12, { align: "center" });

    pdf.setFillColor(...RED_DARK);
    pdf.roundedRect(rightX - 70, y, 70, 18, 4, 4, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.text(String(t.pnr), rightX - 10, y + 12, { align: "right" });

    y += 30;

    // ===== HƯỚNG DẪN / INSTRUCTIONS =====
    pdf.setTextColor(...RED_LABEL);
    pdf.setFont("Roboto", "bold");
    pdf.setFontSize(9);
    pdf.text("HƯỚNG DẪN SỬ DỤNG/USER GUIDE:", 18, y);

    y += 10;

    const funcRenderTexts = (texts: string[] | any) => {
      if (texts?.length) {
        pdf.setFont("Roboto", "normal");
        pdf.setTextColor(...TEXT_GUIDE);
        pdf.setFontSize(8);
        pdf.setLineHeightFactor(1.5);
        texts?.forEach((g: string, index: number) => {
          const lines = pdf.splitTextToSize(`${g}`, PAGE_W - 36);
          pdf.text(lines, 18, y);
          const dimensions = pdf.getTextDimensions(lines);
          y += dimensions.h + 5;
        });
      }
    };

    if (isFOCTicket) {
      funcRenderTexts(FOC_GUIDES);
    } else {
      const guides = getGuideByProductCode(t.siteCode, t.productCode);
      if (guides) {
        funcRenderTexts(guides);
      }
    }

    y += 5;

    // ===== NOTE =====
    pdf.setTextColor(...RED_LABEL);
    pdf.setFont("Roboto", "bold");
    pdf.setFontSize(9);
    pdf.text("LƯU Ý/NOTE:", 18, y);

    y += 10;
    pdf.setFont("Roboto", "normal");

    if (isFOCTicket) {
      funcRenderTexts(FOC_NOTES);
    } else if (t.siteCode === SITE_CODES.BANAHILL) {
      funcRenderTexts(BNC_NOTES);
    } else {
      funcRenderTexts(NOTES);
    }

    // ===== FOOTER =====
    const r = 2;
    pdf.setFillColor(...RED_BRIGHT);
    // pdf.roundedRect(8, PAGE_H - 34, PAGE_W - 16, 26, r, r, "F");
    pdf.rect(8, PAGE_H - 44, PAGE_W - 16, r, "F");
    pdf.setTextColor(0, 0, 0);
    pdf.setFont("Roboto", "normal");
    pdf.setFontSize(12);
    pdf.text("RUBY TRAVEL", PAGE_W / 2 - 28, PAGE_H - 22, { align: "center" });

    pdf.setFont("Roboto", "normal");
    pdf.setFontSize(9);
    pdf.text(`· Hotline: ${PHONE_FILE_PDF}`, PAGE_W / 2 + 36, PAGE_H - 22, {
      align: "center",
    });
  }

  pdf.save(`${dayjs(new Date()).format(FULL_DATE_FORMAT)}.pdf`);
};

export const rebuildDataTicket = (
  finalList: TicketReponseType,
  orderId: string | null,
  date_use: string,
  productSelected?: ProductSubmitType[]
) => {
  const result: TicketResultQRType[] | any = finalList.items.flatMap((item) =>
    item.tickets.map((ticketChild) => {
      let ticketItemSelect = null;
      if (productSelected?.length) {
        ticketItemSelect = productSelected.find(
          (proSelect) => item.productCode === proSelect.productCode
        );
      }

      return {
        productName: item.productName,
        productCode: item.productCode,
        siteCode: item.siteCode,
        unitPrice: item.unitPrice,
        productGroup: item.productGroup,
        isFaceIdRequired: item.isFaceIdRequired,

        ticketNumber: ticketChild.ticketNumber,
        validDateFrom: ticketChild.validDateFrom,
        validDateTo: ticketChild.validDateTo,
        status: ticketChild.status,
        verifyCode: ticketChild.verifyCode,
        orderCode: finalList.orderCode,
        orderId,
        date_use,
        pnr: finalList.pnr,

        publicPrice: ticketItemSelect?.publicPrice || 0,
        siteName: ticketItemSelect?.siteName || "",
        restaurantName: ticketItemSelect?.restaurantName,
        personType: ticketItemSelect?.personType,
        time: ticketItemSelect?.time,
        showTime: ticketItemSelect?.showTime,
        reservationNo: ticketChild.reservationNo,
        secNum: ticketChild.secNum,
        secName: ticketChild.secName,
        tableNum: ticketChild.tableNum,
        floorName: ticketChild.floorName,
      };
    })
  );

  return result;
};

export const year2Digit = new Date().getFullYear().toString().slice(-2);

export const generateThirdPartyCode = (in_system: boolean): string => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const length = in_system ? 7 : 14;
  const randomValues = crypto.getRandomValues(new Uint32Array(length));
  const code = Array.from(randomValues, (value) => {
    return chars[value % chars.length];
  }).join("");

  if (in_system) {
    return `${year2Digit}RUBY${code}`;
  }
  return code;
};

export const generateThirdPartyCodeRefund = (siteCode: string): string => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const length = 14;
  const randomValues = crypto.getRandomValues(new Uint32Array(length));
  const code = Array.from(randomValues, (value) => {
    return chars[value % chars.length];
  }).join("");

  return `RF_${siteCode}_${code}`;
};
