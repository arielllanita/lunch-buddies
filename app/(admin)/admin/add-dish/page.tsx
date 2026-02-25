import prisma from "@/prisma/client";
import { $Enums, Prisma } from "@prisma/client";
import AddDish from "./_components/add-dish";
import DishList from "./_components/dish-list";

type PageProps = {
  searchParams: Record<
    "page" | "pageSize" | "dishType" | "query" | "isActive",
    string | undefined
  >;
};

export default async function Page({ searchParams }: PageProps) {
  const { query, dishType: type, page, pageSize, isActive: isActiveParam } = searchParams;
  const dishTypeValues = new Set(Object.values($Enums.DishType));
  const dishType =
    type && dishTypeValues.has(type as $Enums.DishType)
      ? (type as $Enums.DishType)
      : undefined;

  const isActiveFilter =
    isActiveParam === "true" ? true : isActiveParam === "false" ? false : undefined;

  const suppliers = await prisma.supplier.findMany({ where: { isActive: true } });

  const dishListFilter: Prisma.DishWhereInput = {
    ...(dishType && { type: dishType }),
    ...(isActiveFilter !== undefined && { isActive: isActiveFilter }),
    supplier: { isActive: true },
    ...(query && {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { tags: { contains: query, mode: "insensitive" } },
        { supplier: { name: { contains: query, mode: "insensitive" } } },
      ],
    }),
  };

  const dishes = await prisma.dish.findMany({
    where: dishListFilter,
    include: { supplier: true },
    orderBy: { createdAt: "desc" },
    take: pageSize ? parseInt(pageSize) : 10,
    skip: page ? (parseInt(page) - 1) * (pageSize ? parseInt(pageSize) : 10) : 0,
  });

  const totalDishes = await prisma.dish.count({ where: dishListFilter });

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddDish suppliers={suppliers} />
      <DishList dishes={dishes} suppliers={suppliers} totalDishes={totalDishes} />
    </div>
  );
}
