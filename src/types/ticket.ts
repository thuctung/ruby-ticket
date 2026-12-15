export type CategorySubmitType = {
  code: string;
  name: string;
  en?: string;
  zh?: string;
  ko?: string;
};

export interface SiteType {
  code: string;
  status: string;
  name: string;
  in_system: boolean;
  pre_price: number;
  exp?: string;
}

export interface LocationType {
  code: string;
  en?: string;
  ko?: string;
  zh?: string;
  name: string;
}
export interface SiteExperienceType {
  code: string;
  status: string;
  name: string;
  pre_price: number;
  en?: string;
  ko?: string;
  zh?: string;
  description_vi?: string;
  description_zh?: string;
  description_en?: string;
  description_ko?: string;
  location?: LocationType;
  link_image_site: any[];
}

export type TicketType = {
  id: string;
  ticket_type_code: string;
  catogory: string;
};

export type TicketByLocationType = {
  name: string;
  code: string;
};

export type AgentPriceType = {
  agent_code: string;
  price: number;
  product_code: string;
  site_code: string;
  type: string;
};

export type ProductType = {
  id: string;
  ticket_type_code: string;
  price: number;
  stock?: number;
  ticket_name: string;
  category?: string;
  category_code?: string;
  category_name?: string;
  code: string;
  base_price?: number;
  agent_code?: string;
  agent_prices?: AgentPriceType[];
};

export interface PersonType extends SiteType {}

export type ItemSelectType = {
  name: string;
  total: number;
  quantity: number;
  code: string;
  id: string;
  price: number;
};

export type ResultTicketSlectedType = {
  listItemSelect: ItemSelectType[];
  total: number;
};

export type TicketResultQRType = {
  productName: string;
  productCode: string;
  siteCode: string;
  unitPrice: number;
  productGroup: string;
  isFaceIdRequired: string;

  ticketNumber: string;
  validDateFrom: string;
  validDateTo: string;
  verifyCode: string;
  orderCode: string;
  orderId: string;
  date_use: string;
  pnr: string;
  publicPrice: number;
  restaurantName: string;
  siteName: string;
  personType: string;
  time: string;
  status: string;
  floorName: string;
  tableNum: string;
  secName: string;
  secNum: number;
  reservationNo: string;
  showTime?: string;
};

export type PromotionType = {
  promo_name: string;
  status?: string;
  promo_value?: number;
  type?: string;
  code: string;
};

export type PriceCustomerType = {
  ticket_variant_code: string;
  price: number;
};

export type ResumSelectedType = {
  base_price: number;
  finalprice: number;
  totalPriceTicket: number;
  ticketName: string;
  numerTicet: number;
  ticket_variant_code: string;
  date_use: string;
};

export type DataFormTicketSubmit = {
  total_amount: number;
  listTicket: ResumSelectedType[];
  formData?: any;
  date_use: string;
};

export type TicketSubmitAgentType = {
  quantity: number;
  price: number;
  product_code: string;
  product_name: string;
};

export type ParamCreateTicketAgentType = {
  user_id: string;
  products: ProductSubmitType[];
  total_amount: number;
  date_use: string;
  email: string;
  side_code: string;
  thirdPartyNumber: string;
  in_system: boolean;
};

export type TicketTypeLocation = {
  location_code: string;
  ticket_variants: ProductType[];
};

type PricePolicyType = {
  publicPrice: number;
  unitPrice: number;
  usageDate: string;
  validDateTo: string;
  validDateFrom: string;
};

type PerformancesType = {
  endDate: string;
  performanceId: string;
  startDate: string;
};

export interface ProductBanaType {
  closeTime: string;
  code: string;
  id?: number;
  name: string;
  personType: string;
  pricePolicy?: PricePolicyType;
  restaurantName?: string;
  publicPrice: number;
  unitPrice: number;
  performances?: PerformancesType[];
  multiple: number;
  site?: SiteType;
  site_code: string;
  openTime?: string;
  description?: string;
  order?: number;
  status?: boolean;
  category?: string;
  min_quantity?: number;
  pinalPrice?: number;
  showTime?: string;
}

export type ProductSubmitType = {
  productCode: string;
  siteCode: string;
  quantity: number;
  usageDate: string;
  usageDateTo: string;
  performanceId: string;
  productsName: string;
  price: number;
  unitPrice: number;
  publicPrice: number;
  siteName: string;
  personType: string;
  restaurantName?: string;
  time: string;
  showTime?: string;
};

export type SubmitSelectTicket = {
  products: ProductSubmitType[];
  totalMoney: number;
  date_use: string;
  siteCode: string;
  formData?: object;
  verifyCode?: string;
  haveFOC: boolean;
  in_system: boolean;
  siteName: string;
  callback?: Function;
};

export type TicketInItemType = {
  ticketNumber: string;
  validDateFrom: string;
  validDateTo: string;
  verifyCode: string;
  status: string;
  floorName: string;
  tableNum: string;
  secName: string;
  secNum: number;
  reservationNo: string;
};

export type TicketItemReponseType = {
  isFaceIdRequired: number;
  productCode: string;
  productGroup: string;
  productName: string;
  siteCode: string;
  unitPrice: number;
  tickets: TicketInItemType[];
  quantity: number;
  usageDate: string;
};

export type TicketReponseType = {
  totalTicket: number;
  thirdPartyNumber: string;
  referenceCode: string;
  orderStatus: string;
  orderCode: string;
  items: TicketItemReponseType[];
  pnr: string;
  totalOrderPrice: number;
};

export type ResTicketFormatType = {
  customerTickets: TicketResultQRType[];
  focTickets: TicketResultQRType[];
};

export type ProductInCartType = {
  product: ProductBanaType;
  quantity: number;
};

export type LanguageType = {
  en: string;
  ko: string;
  vi: string;
  zh: string;
  name: string;
};

export interface SiteType {
  code: string;
  status: string;
  name: string;
  in_system: boolean;
  pre_price: number;
  exp?: string;
  price_agent_default?: number;
  percent_customer_default?: number;
  en?: string;
  ko?: string;
  zh?: string;
  location_code?: string;
  location: LanguageType;
  company_code?: string;
}
