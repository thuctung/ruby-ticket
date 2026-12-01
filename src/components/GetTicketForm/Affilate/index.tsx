"use client";

import { BOOKING_FORM_TYPE, BookingFormProps } from "../constants";
import SearchBar from "../Customer/SearchBar";
import OrderAffSummary from "./Summary";
import { useMemo, useState } from "react";
import TicketTabs from "../Customer/TicketTabs";
import TicketCardAff from "./TicketCardAff";

export default function AffilateBooking({
  siteCode,
  listSite,
  formData,
  listProduct,
  quantities,
  totalTickets,
  selectedLines,
  total,
  siteName,
  exportGuideTicket,
  mapAgentPrice,
  formType,
  currentSite,
  loading,
  agentPriceDefault,
  setExportGuideTicket,
  setFieldFormData,
  setSiteCode,
  setQty,
  handleBuyTicket,
}: BookingFormProps) {
  const [filter, setFilter] = useState("");

  const listType = useMemo(() => {
    const listPersonType: Map<string, string> = new Map();
    listProduct.forEach((item) => {
      listPersonType.set(item.personType, item.personType);
    });
    return Array.from(listPersonType.values());
  }, [listProduct]);

  const listProductFilter = useMemo(() => {
    return !filter
      ? listProduct
      : listProduct.filter((product) => product.personType === filter) || [];
  }, [listProduct, filter]);

  return (
    <div className="pt-16">
      <SearchBar
        listSite={listSite}
        siteCode={siteCode}
        setSiteCode={setSiteCode}
        dateUse={formData.date_use}
        setDateUse={(value) => setFieldFormData("date_use", value)}
      />
      {listProductFilter.length ? (
        <div className="mt-4">
          <TicketTabs
            formType={BOOKING_FORM_TYPE.AFFILATE}
            active={filter}
            onChange={setFilter}
            listType={listType}
          />
        </div>
      ) : null}

      <div className="mx-auto">
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] lg:items-start lg:gap-8">
          <div className="space-y-6 ">
            {listProductFilter.map((product) => (
              <div key={product.code}>
                <TicketCardAff
                  ticket={product}
                  quantities={quantities[product.code]}
                  formType={formType}
                  mapAgentPrice={mapAgentPrice}
                  setQty={setQty}
                  agentPriceDefault={agentPriceDefault}
                />
              </div>
            ))}
          </div>

          <OrderAffSummary
            siteName={siteName}
            dateUse={formData.date_use}
            selectedLines={selectedLines}
            quantities={quantities}
            onRemove={(code) => setQty(code, 0)}
            totalTickets={totalTickets}
            formType={formType}
            agentPriceDefault={agentPriceDefault}
            mapAgentPrice={mapAgentPrice}
            total={total}
            onBuyTicket={handleBuyTicket}
            loading={loading}
            exportGuideTicket={exportGuideTicket}
            setExportGuideTicket={setExportGuideTicket}
            setQty={setQty}
          />
        </div>
      </div>
    </div>
  );
}
