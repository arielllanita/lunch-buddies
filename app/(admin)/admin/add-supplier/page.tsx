import AddSupplier from "./_components/add-supplier";
import dynamicNext from "next/dynamic";
import prisma from "@/prisma/client";

const ListSupplier = dynamicNext(() => import("./_components/list-supplier"), {
  ssr: false,
});

export const dynamic = "force-dynamic";

export default async function Page() {
  const suppliers = await prisma.supplier.findMany({
    where: {},
    orderBy: { name: "asc" },
  });

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddSupplier />
      <ListSupplier suppliers={suppliers} />
    </div>
  );
}
