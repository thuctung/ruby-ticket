import BookingSuccessController from "@/app-controler/booking-success";
import { getBookingDetail } from "@/lib/api-server/get-booking";
import { getOrderDetail } from "@/lib/api-server/get-order-detail";

export default async function BookingSuccessPage({
  params,
}: {
  params: Promise<{ lng: string; code: string }>;
}) {
  const { code } = await params;
  const { dataBooking, dataOrder } = await getBookingDetail(code);
  return (
    <BookingSuccessController
      code={decodeURIComponent(code)}
      orders={dataOrder}
      booking={dataBooking}
    />
  );
}
