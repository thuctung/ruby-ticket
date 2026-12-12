import { get } from "lodash";

export const getOrderDataAndItems = (order: any) => {
  const orderItems = order.order_items.map((item: any) => ({
    productCode: item.product_code,
    siteCode: item.siteCode,
    quantity: item.quantity,
    usageDate: item.date_use,
    usageDateTo: item.usageDateTo,
    performanceId: item.performanceId,
    productsName: item.product_name,
    unitPrice: item.unitPrice,
    publicPrice: item.publicPrice,
    siteName: item.siteName,
    personType: item.personType,
    restaurantName: item.restaurantName,
    time: item.time,
  }));

  const orderData = {
    siteCode: order.site_code,
    orderId: order.id,
    dateUse: get(orderItems, [0, "usageDate"]),
    formData: {
      email: order.user_email,
      fullName: order.fullname,
      phone: order.phone,
    },
    thirdPartyNum: order.third_party_number,
    siteName: get(orderItems, [0, "siteName"]),
    products: orderItems,
    paymentCode: order.payment_code,
    in_system: order.in_system,
  };

  return { orderData, orderItems };
};
