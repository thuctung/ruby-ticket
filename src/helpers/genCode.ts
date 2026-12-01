import { TYPE_TRANSFER } from "@/commons/constant";
import { customAlphabet } from "nanoid";

const key: string = process.env.NEXT_PUBLIC_GEN_CODE_TOPUP || "";

export const nanoid = customAlphabet(key, 12);

export const getCodeTopup = (prex = TYPE_TRANSFER.AFF) => `${prex}${nanoid()}`;

export const groupTickets = (tickets: any[], mapProductInSystem?: Map<string, any>) => {
  return tickets
    .map((item) => {
      const mapProItem = mapProductInSystem ? mapProductInSystem.get(item.code) : {};
      return {
        ...item,
        site_code: item?.site?.code || item.site_code,
        description: mapProItem?.description || item.description,
        order: mapProItem?.order || item.order,
      };
    })
    .sort((a, b) => (a.order || 0) - (b.order || 0));
};
