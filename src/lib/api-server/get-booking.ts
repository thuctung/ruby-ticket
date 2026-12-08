import apiServer from "@/axios/apiServer";
import { GET_RESERVATION_DETAIL } from "@/commons/apiURL";

export const getBookingDetail = async (orderCode: string) => {
  try {
    const { data } = await apiServer.post(GET_RESERVATION_DETAIL, { orderCode });
    return data;
  } catch (error) {
    return {};
  }
};
