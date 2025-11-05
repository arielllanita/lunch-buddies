import OrderList from "@/app/(admin)/admin/order-summary/_components/order_list";
import { structureTableData } from "@/app/(admin)/admin/order-summary/_helpers/structure_table_data";
import { isValidDateFormat } from "@/lib/utils";
import prisma from "@/prisma/client";
import { endOfDay } from "date-fns/endOfDay";
import { format } from "date-fns/format";
import { startOfDay } from "date-fns/startOfDay";
import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";

type PageProps = { params: { date: string } };

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  if (!isValidDateFormat(params.date)) return {};

  const date = format(params.date, "MMMM d, yyyy");
  const previousMetadata = await parent;

  return {
    title: "Innovuze Lunch Buddies",
    description: `Order summary for ${date}`,
    openGraph: {
      type: "website",
      title: "Innovuze Lunch Buddies",
      description: `Order summary for ${date}`,
      url: `${process.env.NEXTAUTH_URL}/supplier/order-summary/${params.date}`,
      images: previousMetadata.openGraph?.images ?? [],
    },
  };
}

export default async function Page({ params }: PageProps) {
  if (!isValidDateFormat(params.date)) notFound();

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

  const appUrl = process.env.NEXTAUTH_URL!;

  return (
    <div className="container flex flex-col gap-6 py-7 m-auto">
      <OrderList orders={structuredOrders} addShareButton={false} appUrl={appUrl} />
    </div>
  );
}
