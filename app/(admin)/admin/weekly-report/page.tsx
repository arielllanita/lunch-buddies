import { getGroups } from "@/actions/group.action";
import { JsonViewerContainer } from "@/components/json-viewer";
import { isValidDateFormat } from "@/lib/utils";
import prisma from "@/prisma/client";
import { addDays } from "date-fns/addDays";
import { endOfDay } from "date-fns/endOfDay";
import { startOfDay } from "date-fns/startOfDay";
import { redirect } from "next/navigation";
import Filters from "./_components/filters";
import Reports from "./_components/reports";

type Props = {
  searchParams: Record<"supplier" | "startDate" | "endDate" | "groupId", string>;
};

export const dynamic = "force-dynamic";

export default async function WeeklyReport({ searchParams }: Props) {
  const groups = await getGroups({ isActive: true }, { id: true, name: true });

  if (!searchParams.groupId && groups.length > 0) {
    const params = new URLSearchParams(searchParams);
    params.set("groupId", groups[0].id);
    // Cleanly set filters and handle invalid date formats
    ["supplier", "startDate", "endDate"].forEach((key) => {
      const value = searchParams[key as keyof typeof searchParams];
      if (["startDate", "endDate"].includes(key) && value && !isValidDateFormat(value)) {
        params.delete(key);
      } else if (value) {
        params.set(key, value);
      }
    });
    redirect(`/admin/weekly-report?${params.toString()}`);
  }

  const suppliers = await prisma.supplier.findMany({ where: { isActive: true } });

  const startDate = searchParams.startDate ? new Date(searchParams.startDate) : new Date();
  const endDate = searchParams.endDate ? new Date(searchParams.endDate) : addDays(startDate, 5);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startOfDay(startDate), lte: endOfDay(endDate) },
      menu: { dish: { supplierId: searchParams.supplier ?? suppliers?.[0]?.id } },
      ...(searchParams.groupId && { user: { groupId: searchParams.groupId } }),
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          group: {
            select: {
              id: true,
              name: true,
              isFreeForFirstMainOrder: true,
              isFreeForFirstSideOrder: true,
            },
          },
        },
      },
      menu: { include: { dish: { include: { supplier: true } } } },
    },
  });

  const isDev = process.env.NODE_ENV === "development";

  return (
    <div className="flex flex-col gap-6 p-7">
      <h1 className="text-4xl">Weekly Report</h1>

      <Filters
        suppliers={suppliers}
        orders={orders}
        startDate={startDate}
        endDate={endDate}
        groups={groups}
      />
      <Reports orders={orders} />

      {isDev && <JsonViewerContainer data={orders} title="Orders Data" />}
    </div>
  );
}
