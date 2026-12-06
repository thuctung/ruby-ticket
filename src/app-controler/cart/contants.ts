export const CART_TYPE = {
  CART: "CART",
  DEPOSIT: "DEPOSIT",
};

export const getMoneyDiposit = (percent: number, amount: number) => {
  return amount - amount * ((100 - percent) / 100);
};
