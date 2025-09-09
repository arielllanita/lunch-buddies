import OrderList from "@/app/(admin)/admin/order-summary/_components/order_list";
import { structureTableData } from "@/app/(admin)/admin/order-summary/_helpers/structure_table_data";
import { isValidDateFormat } from "@/lib/utils";
import prisma from "@/prisma/client";
import { endOfDay } from "date-fns/endOfDay";
import { startOfDay } from "date-fns/startOfDay";
import { notFound } from "next/navigation";

export default async function Page({ params }: { params: { date: string } }) {
  if (!isValidDateFormat(params.date)) return notFound();

  const dateFilter = new Date(params.date);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startOfDay(dateFilter), lte: endOfDay(dateFilter) },
    },
    orderBy: { menu: { dish: { name: "desc" } } },
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
      menu: { include: { dish: { include: { supplier: true } } } },
    },
  });

  const structuredOrders = structureTableData(orders);

  return (
    <div className="container flex flex-col gap-6 py-7 m-auto">
      <OrderList orders={structuredOrders} addShareButton={false} />
    </div>
  );
}
