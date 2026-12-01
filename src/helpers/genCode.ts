import { BEST_SELLER, TYPE_TRANSFER } from "@/commons/constant";
import { ResultListProductType } from "@/types/ticket";
import { customAlphabet } from "nanoid";

const key: string = process.env.NEXT_PUBLIC_GEN_CODE_TOPUP || "";

export const nanoid = customAlphabet(key, 12);

export const getCodeTopup = (prex = TYPE_TRANSFER.AFF) => `${prex}${nanoid()}`;

const PERSON_TYPE_ORDER = ["ADULT", "SENIORS", "CHILD", "U25"];

export const groupTickets = (tickets: any[], mapProductInSystem?: Map<string, any>) => {
  const nearlyTicket: any = [];

  const grouped = Object.entries(
    tickets.reduce(
      (acc, item) => {
        const mapProItem = mapProductInSystem ? mapProductInSystem.get(item.code) : {};
        const newItem = {
          ...item,
          site_code: item?.site?.code || item.site_code,
          description: mapProItem?.description || item.description,
          order: mapProItem?.order || item.order,
        };
        (acc[item.personType] ??= []).push(newItem);
        return acc;
      },
      {} as Record<string, typeof tickets>
    )
  )
    .map(([personType, items]: any) => {
      const res: ResultListProductType = {
        personType,
        ticket: items.sort((a: any, b: any) => a?.order - b?.order),
      };
      return res;
    })
    .sort((a, b) => {
      const aIndex = PERSON_TYPE_ORDER.indexOf(a.personType);
      const bIndex = PERSON_TYPE_ORDER.indexOf(b.personType);

      // Cả 2 đều không có trong danh sách => giữ nguyên thứ tự
      if (aIndex === -1 && bIndex === -1) return 0;

      // a là loại mới => xuống cuối
      if (aIndex === -1) return 1;

      // b là loại mới => xuống cuối
      if (bIndex === -1) return -1;

      return aIndex - bIndex;
    });
  if (nearlyTicket.length) {
    return [{ personType: BEST_SELLER, ticket: nearlyTicket }, ...grouped];
  }
  return grouped;
};
