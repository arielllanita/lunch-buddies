import { structureTableData } from "@/app/(admin)/admin/order-summary/_helpers/structure-table-data";
import { isValidDateFormat } from "@/lib/utils";
import prisma from "@/prisma/client";
import { endOfDay } from "date-fns/endOfDay";
import { format } from "date-fns/format";
import { startOfDay } from "date-fns/startOfDay";
import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import PageClient from "./page.client";

type PageProps = {
  searchParams: Record<"startDate" | "endDate" | "groupId", string | undefined>;
};

export async function generateMetadata(
  { searchParams: { startDate = "", endDate = "", groupId = "" } }: PageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  if (!isValidDateFormat(startDate) || !isValidDateFormat(endDate) || !groupId) return {};

  const startDateFormatted = format(new Date(startDate), "yyyy-MM-dd");
  const endDateFormatted = format(new Date(endDate), "yyyy-MM-dd");

  const previousMetadata = await parent;

  return {
    title: "Innovuze Lunch Buddies",
    description: `Order summary for ${startDateFormatted} to ${endDateFormatted}`,
    openGraph: {
      type: "website",
      title: "Innovuze Lunch Buddies",
      description: `Order summary for ${startDateFormatted} to ${endDateFormatted}`,
      url: `${process.env.NEXTAUTH_URL}/supplier/order-summary?startDate=${startDate}&endDate=${endDate}&groupId=${groupId}`,
      images: previousMetadata.openGraph?.images ?? [],
    },
  };
}

export default async function Page({
  searchParams: { startDate = "", endDate = "", groupId },
}: PageProps) {
  if (!isValidDateFormat(startDate) || !isValidDateFormat(endDate) || !groupId) notFound();

  const startDateFilter = new Date(startDate);
  const endDateFilter = new Date(endDate);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startOfDay(startDateFilter), lte: endOfDay(endDateFilter) },
      user: { groupId },
    },
    orderBy: { menu: { dish: { name: "desc" } } },
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
      menu: { include: { dish: { include: { supplier: true } } } },
    },
  });

  const structuredOrders = structureTableData(orders);

  return <PageClient orders={structuredOrders} />;
}
