import { getSuppliers } from "@/actions/supplier.action";
import DishList from "./_components/dish_list";
import AddDish from "./_components/add_dish";
import prisma from "@/prisma/client";
import { $Enums } from "@prisma/client";

export default async function Page({
  searchParams: { page, page_size, dishType },
}: {
  searchParams: Record<"page" | "page_size" | "dishType", string | undefined>;
}) {
  const suppliers = await getSuppliers();

  console.log("params", { page, page_size });

  // TODO: CONTINUE WITH skip and take
  const dishes = await prisma.dish.findMany({
    // skip:  page * page_size,
    where: { type: dishType as $Enums.DishType | undefined },
    include: { supplier: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddDish suppliers={suppliers} />
      <DishList dishes={dishes} suppliers={suppliers} />
    </div>
  );
}
