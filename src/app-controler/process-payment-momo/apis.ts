import api from "@/axios";
import {
  CUSTOMER_CLAIM_ORDER,
  GET_ORDER_ITEMS,
  ORDER_ITEM_AFTER_PAYMENT,
  UPDATE_PAYMENT_STATUS,
} from "@/commons/apiURL";
import { useCommonStore } from "@/stores/useCommonStore";
import { CommonType, UpdatePaymentStatusType } from "@/types";
import { get } from "lodash";
const { setToastMessage }: CommonType | any = useCommonStore.getState();

export const getOrderItem = async (orderCode: string) => {
  try {
    const { data }: any = await api.post(ORDER_ITEM_AFTER_PAYMENT, { orderCode });
    return get(data, "data");
  } catch (e) {
    setToastMessage("Có lỗi xảy ra! Thử lại sau");
  }
};

export const claimOrder = async (orderCode: string) => {
  try {
    const { data }: any = await api.post(CUSTOMER_CLAIM_ORDER, { orderCode });
    return data;
  } catch (e) {
    setToastMessage("Có lỗi xảy ra! Thử lại sau");
  }
};

export const updatePaymentStatus = async (payload: UpdatePaymentStatusType) => {
  try {
    const { data }: any = await api.post(UPDATE_PAYMENT_STATUS, payload);
    return get(data, "data");
  } catch (e) {
    setToastMessage("Có lỗi xảy ra! Thử lại sau");
  }
};

export const getOrderItems = async (orderId: string) => {
  try {
    const { data }: any = await api.post(GET_ORDER_ITEMS, { orderId });
    if (data && data.length) {
      const groupedData = Object.values(
        (data ?? []).reduce(
          (acc: any, item: any) => {
            const key = item.product_code;

            if (!acc[key]) {
              acc[key] = item;
            } else {
              acc[key].quantity += Number(item.quantity || 0);
            }
            return acc;
          },
          {} as Record<string, (typeof data)[number]>
        )
      );
      return groupedData;
    }
    return [];
  } catch (e) {
    setToastMessage("Có lỗi xảy ra! Thử lại sau");
  }
};
