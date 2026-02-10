import { Separator } from "@/components/ui/separator";
import prisma from "@/prisma/client";
import { endOfDay } from "date-fns/endOfDay";
import { format } from "date-fns/format";
import { startOfDay } from "date-fns/startOfDay";
import { redirect } from "next/navigation";
import DateRangePickerWrapper from "./_components/date-range-picker-wrapper";
import DownloadXlsBtn from "./_components/download-xls-btn";
import InputSearch from "./_components/input-search";
import OrderList from "./_components/order-list";
import Overview from "./_components/overview";
import RefreshBtn from "./_components/refresh-btn";
import { structureTableData } from "./_helpers/structure-table-data";

export default async function Page({
  searchParams: { query, groupId, startDate, endDate },
}: {
  searchParams: Record<"query" | "groupId" | "startDate" | "endDate", string | undefined>;
}) {
  // Set default dates: today as startDate, today as endDate
  const today = new Date();
  const defaultStartDate = startDate ? new Date(startDate) : today;
  const defaultEndDate = endDate ? new Date(endDate) : today;

  // Format dates for URL
  const startDateStr = startDate || format(defaultStartDate, "yyyy-MM-dd");
  const endDateStr = endDate || format(defaultEndDate, "yyyy-MM-dd");

  const groups = await prisma.group.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  // Redirect if dates are not in URL to set defaults
  if (!startDate || !endDate || !groupId) {
    const params = new URLSearchParams();
    params.set("startDate", startDateStr);
    params.set("endDate", endDateStr);
    if (!groupId && groups.length > 0) {
      params.set("groupId", groups[0].id);
    } else if (groupId) {
      params.set("groupId", groupId);
    }
    if (query) params.set("query", query);
    redirect(`/admin/order-summary?${params.toString()}`);
  }

  const appUrl = process.env.NEXTAUTH_URL ?? "";

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startOfDay(defaultStartDate), lte: endOfDay(defaultEndDate) },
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
        <DateRangePickerWrapper />

        <div className="flex items-end gap-2">
          <InputSearch />
          <Separator className="mx-1 h-10" orientation="vertical" />
          <RefreshBtn />
          <Separator className="mx-1 h-10" orientation="vertical" />
          <DownloadXlsBtn
            data={structuredOrders}
            orders={orders}
            startDate={startDateStr}
            endDate={endDateStr}
          />
        </div>
      </div>

      <Overview orders={orders} />
      <OrderList orders={structuredOrders} appUrl={appUrl} groups={groups} />
    </div>
  );
}
