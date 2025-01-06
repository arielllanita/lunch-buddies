import { Separator } from "@/components/ui/separator";
import { isValidDateFormat } from "@/lib/utils";
import { notFound } from "next/navigation";
import DatePick from "../_components/date_pick";
import DownloadXlsBtn from "../_components/download_xls_btn";
import InputSearch from "../_components/input_search";
import OrderList from "../_components/order_list";
import Overview from "../_components/overview";
import RefreshBtn from "../_components/refresh_btn";
import { getOrderSummary } from "@/actions/order.actions";
import { structureTableData } from "../_helpers/structure_table_data";

export default async function Page({
  params,
  searchParams,
}: {
  params: { date: string };
  searchParams: { query: string };
}) {
  if (!isValidDateFormat(params.date)) return notFound();

  const dateFilter = new Date(params.date);

  // TODO: ADD searchParams.query TO FILTER
  const orders = await getOrderSummary({ endDate: dateFilter, startDate: dateFilter });
  const structuredOrders = structureTableData(orders);

  return (
    <div className="flex flex-col gap-6 p-7">
      <h1 className="text-4xl">Order Summary</h1>

      <div className="flex justify-between">
        <DatePick dateStr={params.date} />

        <div className="flex items-center gap-2">
          <InputSearch />
          <Separator className="mx-1" orientation="vertical" />
          <RefreshBtn />
          <Separator className="mx-1" orientation="vertical" />
          <DownloadXlsBtn data={structuredOrders} orders={orders} date={params.date} />
        </div>
      </div>

      <Overview orders={orders} />
      <OrderList orders={structuredOrders} />
    </div>
  );
}
