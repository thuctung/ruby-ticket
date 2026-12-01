import api from "@/axios";
import {
  GET_CATEGORY,
  GET_PRICE_AGENT_DEFAULT,
  GET_PRODOCT_BY_SITE,
  SUN_GET_PRODOCT_LIST,
} from "@/commons/apiURL";
import { BASIC_DATE_FORMAT, SERVER_DATE_FORMAT } from "@/helpers/dateTime";
import { groupTickets } from "@/helpers/genCode";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { useCommonStore } from "@/stores/useCommonStore";
import { CommonType } from "@/types";
import dayjs from "dayjs";
import { get } from "lodash";
import { toMapProductsByCode } from "./contants";

const { setToastMessage, setGlobalLoading }: CommonType | any = useCommonStore.getState();

export const getListAgentPriceDefaultBySite = async (site_code: string, agent_code: string) => {
  try {
    const { data }: any = await api.post(GET_PRICE_AGENT_DEFAULT, { site_code, agent_code });
    if (data.data.length) {
      return get(data, ["data", 0, "price"]);
    }
    return 0;
  } catch (error) {
    setToastMessage("Có lỗi xảy ra");
  }
};

export const getListCategory = async (loading = true) => {
  try {
    if (loading) {
      setGlobalLoading(true);
    }
    const { data }: any = await api.get(GET_CATEGORY);
    return data;
  } catch (error) {
    setToastMessage("Có lỗi xảy ra");
  } finally {
    if (loading) {
      setGlobalLoading(false);
    }
  }
};

export const getProductAndDesc = async (siteCode: string, date: string) => {
  try {
    setGlobalLoading(true);
    const [resSun, resSystem] = await Promise.all([
      api.post(SUN_GET_PRODOCT_LIST, {
        siteCodes: siteCode,
        date,
      }),
      api.post(GET_PRODOCT_BY_SITE, {
        siteCode,
      }),
    ]);

    const { data, errors }: any = resSun;

    const mapProductInSystem = toMapProductsByCode(get(resSystem, ["data", "data"]) || []);

    if (data.errors[0]) {
      setToastMessage(data.messages[0]);
      return [];
    }

    if (data.result.length === 0) {
      setToastMessage(
        `SAP không cấu hình mở bán cho sản phẩm vào ngày ${dayjs(date, SERVER_DATE_FORMAT).format(BASIC_DATE_FORMAT)}`
      );
    }
    console.log("mapProductInSystem", groupTickets(data.result, mapProductInSystem));
    return groupTickets(data.result, mapProductInSystem);
  } catch (e) {
    setToastMessage("Có lỗi xảy ra! Thử lại sau");
  } finally {
    setGlobalLoading(false);
  }
};
