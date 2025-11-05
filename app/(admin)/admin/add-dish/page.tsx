import { getSuppliers } from "@/actions/supplier.action";
import DishList from "./_components/dish_list";
import AddDish from "./_components/add_dish";
import prisma from "@/prisma/client";
import { $Enums } from "@prisma/client";

type PageProps = {
  searchParams: Record<"page" | "page_size" | "dishType" | "query", string | undefined>;
};

export default async function Page({ searchParams }: PageProps) {
  const { page = 0, page_size = 10, query } = searchParams;
  const dishType = searchParams.dishType as $Enums.DishType;

  const suppliers = await getSuppliers();

  const dishes = await prisma.dish.findMany({
    // skip: (Number(page) + 1) * Number(page_size),
    // take: Number(page_size),
    where: {
      type: dishType,
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { tags: { contains: query, mode: "insensitive" } },
        { supplier: { name: { contains: query, mode: "insensitive" } } },
      ],
    },
    include: { supplier: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddDish suppliers={suppliers} />
      <DishList dishes={dishes} suppliers={suppliers} />
      {/* <pre>{JSON.stringify(dishes, null, 2)}</pre> */}
    </div>
  );
}
