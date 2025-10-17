import { getSuppliers } from "@/actions/supplier.action";
import prisma from "@/prisma/client";
import { addDays } from "date-fns/addDays";
import { endOfDay } from "date-fns/endOfDay";
import { startOfDay } from "date-fns/startOfDay";
import Filters from "./_components/filters";
import Reports from "./_components/reports";

export default async function WeeklyReport({
  searchParams,
}: {
  searchParams: Record<"supplier" | "startDate" | "endDate" | "groupId", string>;
}) {
  const suppliers = await getSuppliers();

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
      user: { select: { firstName: true, lastName: true, email: true } },
      menu: { include: { dish: { include: { supplier: true } } } },
    },
  });

  return (
    <div className="flex flex-col gap-6 p-7">
      <h1 className="text-4xl">Weekly Report</h1>

      <Filters suppliers={suppliers} orders={orders} startDate={startDate} endDate={endDate} />
      <Reports orders={orders} />
    </div>
  );
}
