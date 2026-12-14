import CartController from "@/app-controler/cart";
import { CART_TYPE } from "@/app-controler/cart/contants";

export default function CartPage() {
  return <CartController type={CART_TYPE.DEPOSIT} />;
}
