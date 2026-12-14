"use client";

import { useEffect, useRef, useState } from "react";
import {
  cancleBooking,
  customerCreateOrder,
  customerCreateOrderTicket,
  getTicketSunWorld,
  senMailOrderProductInSystem,
  updateStatusOrder,
} from "./api";
import {
  ProductSubmitType,
  SubmitSelectTicket,
  TicketReponseType,
  TicketResultQRType,
} from "@/types/ticket";
import BankTransferQR from "../affi/topup/components/qrToBank";
import { getBankInfo } from "@/helpers/getQRBank";
import { CommonType, QRBankResponseType } from "@/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  DB_TABLE_NAME,
  ERROR_MESSAGE,
  SITE_CODES,
  STATUS_COMMON_TYPE,
  TYPE_TRANSFER,
} from "@/commons/constant";
import { LodingMessage } from "@/components/ui/loading-message";
import { getCodeTopup } from "@/helpers/genCode";
import { BASIC_DATE_FORMAT, SERVER_DATE_FORMAT } from "@/helpers/dateTime";
import dayjs from "dayjs";
import { ClientOrderItem, CustomerOrderType, PayloadGetTicketSunType } from "./type";
import { downloadTicketPDF, generateThirdPartyCode } from "@/helpers/ticket";
import { toast } from "react-toastify";
import { useCommonStore } from "@/stores/useCommonStore";
import GetTicketForm from "@/components/GetTicketForm";
import { BOOKING_FORM_TYPE } from "@/components/GetTicketForm/constants";
import { SendTicketInSystemMailType } from "../affi/getTicket/type";
import { createTemplateTicketThanTaiMountain } from "../affi/getTicket/api";
import FooterFeatures from "./components/FooterFeatures";
import Hero from "./components/Hero";

const initOrderData = {
  dateUse: "",
  orderCode: "",
  orderId: "",
  siteCode: "",
  thirdPartyNum: "",
  formData: {},
  in_system: false,
};

export default function CheckoutControlerPage() {
  const clientSupbase = createSupabaseBrowserClient();
  const timeCancelOrderRef = useRef<NodeJS.Timeout | null>(null);
  const [loadingMessage, setLoadingMessage] = useState("");
  const { showConfirm }: CommonType | any = useCommonStore.getState();

  const [openQR, setOpenQR] = useState(false);

  const chanenSupbase = useRef<any>(null);

  const [currentOrderData, setCurrentOrderData] = useState<any>(initOrderData);

  const [customerEmail, setCustomerEmail] = useState("");

  const [productSelected, setProductSelected] = useState<ProductSubmitType[]>([]);

  const [qrPaymant, setQRPayment] = useState<QRBankResponseType>({
    qr: "",
    code: "",
    amount: 0,
  });

  const handleDoneQR = () => {
    setOpenQR(false);
  };

  const cancleOrderTimeout = async (
    orderId: string,
    desc = ERROR_MESSAGE.PAYMENT_TIMEOUT,
    showMesage = true
  ) => {
    await updateStatusOrder({
      orderId: orderId,
      status: STATUS_COMMON_TYPE.CANCELED,
      description: desc,
      status_payment: STATUS_COMMON_TYPE.ERROR,
    });
    if (timeCancelOrderRef.current) {
      clearTimeout(timeCancelOrderRef.current);
      timeCancelOrderRef.current = null;
    }
    setCurrentOrderData(initOrderData);

    if (showMesage) {
      setLoadingMessage("");
      toast.error("Đơn hàng đã hủy do hết thời gian thanh toán");
    }
    handleDoneQR();
  };

  const confirmBuyTicket = (values: SubmitSelectTicket) => {
    showConfirm({
      message: "Thông tin mua vé đã đúng, xác nhận mua vé?",
      okFunc: async () => handleBuyTicket(values),
      textOk: "Mua",
      onCancle: () => {
        if (values.callback) values.callback(false);
      },
    });
  };

  const handleBuyTicket = async (values: SubmitSelectTicket) => {
    const { formData, totalMoney, siteCode, products, date_use, in_system, siteName, callback } =
      values;
    const paymentCode = getCodeTopup(TYPE_TRANSFER.CUSTOMER);
    const thirdPartyNum = generateThirdPartyCode(in_system);
    const { email, phone, fullname }: any = formData;
    setProductSelected(products);
    setCustomerEmail(email);

    const paramCreateOrder: CustomerOrderType = {
      email,
      phone,
      fullname,
      products,
      thirdPartyNumber: thirdPartyNum,
    };
    let passProcess = true;
    let dataOrderSunWorld: TicketReponseType | any = {};

    // STEP 1: CREATE ORDER WITH SUN WORLD
    if (siteCode === SITE_CODES.BANAHILL) {
      dataOrderSunWorld = await customerCreateOrder(paramCreateOrder);
      if (!dataOrderSunWorld) {
        passProcess = false;
      }
    }

    // SUCCESS OF SUN WORLD
    if (passProcess) {
      // STEP 2: SAVE ORDER IN DATABASE WITH STATUS "pending" (WAIT PAYMENT)
      const dataSubmit: ClientOrderItem = {
        userEmail: email,
        totalAmount: totalMoney,
        dateUse: dayjs(date_use, BASIC_DATE_FORMAT).format(SERVER_DATE_FORMAT),
        phone,
        fullname: fullname,
        thirdPartyNum,
        listTicketSubmit: products,
        siteCode,
        paymentType: "qr",
        paymentCode,
        orderCode: dataOrderSunWorld.orderCode || thirdPartyNum, // in system user thirdPartyNum for ordercde
        need_payment: totalMoney,
        in_system,
      };
      const orderID = await customerCreateOrderTicket(dataSubmit);

      // CREATE ORDER SUCCESS: SHOW QR PAYMENT AND LISTEN PAYMENT CHANNEL (chanenSupbase.current)
      if (orderID) {
        const qrLink = getBankInfo(totalMoney, paymentCode);
        setQRPayment({
          qr: qrLink,
          code: paymentCode,
          amount: totalMoney,
        });
        setOpenQR(true);

        setCurrentOrderData({
          orderCode: dataOrderSunWorld.orderCode,
          products,
          orderId: orderID,
          dateUse: date_use,
          siteCode,
          formData,
          thirdPartyNum,
          in_system,
          paymentCode,
          siteName,
        });
        if (callback) callback(true);

        // CANCLE ORDER TIMEOUT :
        timeCancelOrderRef.current = setTimeout(() => cancleOrderTimeout(orderID), 10 * 60 * 1000); // 10m
      }
    }
    if (callback) callback();
  };

  const sendMailTicketInSystem = async () => {
    const { siteCode, orderId, dateUse, formData, thirdPartyNum, siteName, products, paymentCode } =
      currentOrderData;
    const payload: SendTicketInSystemMailType = {
      orderCode: thirdPartyNum,
      dateUse,
      email: formData.email,
      phone: formData.phone,
      fullName: formData.fullname,
      paymentCode,
      siteName,
      listTicket: products.map((item: ProductSubmitType) => ({
        name: item.productsName,
        quantity: item.quantity,
      })),
    };

    const senTicket =
      siteCode === SITE_CODES.NUITHANTAI
        ? createTemplateTicketThanTaiMountain
        : senMailOrderProductInSystem;

    const data = await senTicket(payload);
    const payloadUpdate = {
      orderId: orderId,
      status_payment: STATUS_COMMON_TYPE.SUCCESS,
      status: STATUS_COMMON_TYPE.ERROR,
      description: "Lỗi đặt vé từ khách lẻ",
    };
    if (data) {
      payloadUpdate.status = STATUS_COMMON_TYPE.SUCCESS;
      payloadUpdate.description = "";
      toast.success("Đặt vé thành công");
      setCurrentOrderData(initOrderData);
    } else {
      toast.error("Có lỗi xảy ra, liên hệ để được hỗ trợ");
    }
    updateStatusOrder(payloadUpdate);
  };

  const confirmBookingSunworld = async () => {
    const { orderCode, orderId, dateUse } = currentOrderData;
    const paramGetTicket: PayloadGetTicketSunType = {
      orderCode,
      productSelected,
      orderId,
      dateUse,
      customerEmail,
    };

    const ticketCustomer: TicketResultQRType[] = await getTicketSunWorld(paramGetTicket, true);
    if (ticketCustomer?.length) {
      downloadTicketPDF(ticketCustomer, []);
      setProductSelected([]);
      setCustomerEmail("");
      setCurrentOrderData(initOrderData);
      toast.success(`Vé đã được gửi qua email: ${customerEmail}`);
    }
  };

  const getTicketSuccess = async () => {
    handleDoneQR();
    if (timeCancelOrderRef.current) {
      clearTimeout(timeCancelOrderRef.current);
      timeCancelOrderRef.current = null;
    }
    const { in_system } = currentOrderData;
    if (in_system) {
      sendMailTicketInSystem();
      return;
    } else {
      confirmBookingSunworld();
    }
  };

  const handleCancleBooking = async () => {
    await cancleBooking(currentOrderData.orderCode);
    cancleOrderTimeout(currentOrderData.orderId, ERROR_MESSAGE.USER_CANCLE, false);
    handleDoneQR();
  };

  useEffect(() => {
    if (qrPaymant?.code) {
      chanenSupbase.current = clientSupbase
        .channel(`check-payment-${qrPaymant.code}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: DB_TABLE_NAME.ORDERS,
            filter: `payment_code=eq.${qrPaymant.code}`,
          },
          (payload) => {
            if (payload.new.status_payment === STATUS_COMMON_TYPE.SUCCESS) {
              toast.success("Thanh toán thành công!");
              clientSupbase.removeChannel(chanenSupbase.current);
              getTicketSuccess();
            } else if (payload.new.status_payment === STATUS_COMMON_TYPE.ERROR) {
              toast.error("Thanh toán thất bại! Vui lòng thử lại hoặc liên hệ bộ phận hỗ trợ");
              handleDoneQR();
            }
          }
        )
        .subscribe((status, err) => {});

      return () => {
        clientSupbase.removeChannel(chanenSupbase.current);
      };
    }
  }, [qrPaymant?.code]);

  return (
    <main className="min-h-screen flex flex-col bg-background text-foreground">
      <div className="min-h-screen bg-[#f7f7f8]">
        <Hero />
        <GetTicketForm onBuyTicket={confirmBuyTicket} formType={BOOKING_FORM_TYPE.CUSTOMER} />
        <FooterFeatures />
      </div>
      {openQR && (
        <BankTransferQR
          dataQR={qrPaymant}
          isOpen={openQR}
          onDone={handleDoneQR}
          onCancle={handleCancleBooking}
          mesage="Vui lòng đợi khi thanh toán và không tắt trình duyệt"
        />
      )}
      <LodingMessage loading={Boolean(loadingMessage)} messsage={loadingMessage} />
    </main>
  );
}
