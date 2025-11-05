import { Separator } from "@/components/ui/separator";
import { isValidDateFormat } from "@/lib/utils";
import prisma from "@/prisma/client";
import { endOfDay } from "date-fns/endOfDay";
import { startOfDay } from "date-fns/startOfDay";
import { notFound, redirect } from "next/navigation";
import DatePick from "../_components/date_pick";
import DownloadXlsBtn from "../_components/download_xls_btn";
import InputSearch from "../_components/input_search";
import OrderList from "../_components/order_list";
import Overview from "../_components/overview";
import RefreshBtn from "../_components/refresh_btn";
import { structureTableData } from "../_helpers/structure_table_data";
import { getGroups } from "@/actions/group.action";

export default async function Page({
  params,
  searchParams: { query, groupId },
}: {
  params: { date: string };
  searchParams: Record<"query" | "groupId", string | undefined>;
}) {
  if (!isValidDateFormat(params.date)) notFound();

  const groups = await getGroups({ isActive: true }, { id: true, name: true });

  if (!groupId && groups.length > 0) {
    redirect(
      `/admin/order-summary/${params.date}?groupId=${groups[0].id}${(query && `&query=${encodeURIComponent(query)}`) || ""}`,
    );
  }

  const dateFilter = new Date(params.date);
  const appUrl = process.env.NEXTAUTH_URL ?? "";

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startOfDay(dateFilter), lte: endOfDay(dateFilter) },
      ...(query && {
        OR: [
          { menu: { dish: { name: { contains: query, mode: "insensitive" } } } },
          { menu: { dish: { supplier: { name: { contains: query, mode: "insensitive" } } } } },
          { user: { lastName: { contains: query, mode: "insensitive" } } },
          { user: { firstName: { contains: query, mode: "insensitive" } } },
        ],
      }),
      ...(groupId && { user: { groupId } }),
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
      menu: { include: { dish: { include: { supplier: true } } } },
    },
  });

  const structuredOrders = structureTableData(orders);

  return (
    <div className="flex flex-col gap-6 p-7">
      <h1 className="text-4xl">Order Summary</h1>

      <div className="flex flex-col lg:flex-row justify-between">
        <DatePick dateStr={params.date} />

        <div className="flex items-center justify-center gap-2">
          <InputSearch />
          <Separator className="mx-1" orientation="vertical" />
          <RefreshBtn />
          <Separator className="mx-1" orientation="vertical" />
          <DownloadXlsBtn data={structuredOrders} orders={orders} date={params.date} />
        </div>
      </div>

      <Overview orders={orders} />
      <OrderList orders={structuredOrders} appUrl={appUrl} groups={groups} />
    </div>
  );
}
