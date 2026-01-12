import AddSupplier from "./_components/add_supplier";
import dynamic from "next/dynamic";
import prisma from "@/prisma/client";

const ListSupplier = dynamic(() => import("./_components/list_supplier"), {
  ssr: false,
});

export default async function Page() {
  const suppliers = await prisma.supplier.findMany({ where: { isActive: true } });

  console.log("suppliers", suppliers);

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddSupplier />
      <ListSupplier suppliers={suppliers} />
    </div>
  );
}
