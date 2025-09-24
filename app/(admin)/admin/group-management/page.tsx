import prisma from "@/prisma/client";
import AddGroup from "./_components/add_group";
import GroupList from "./_components/group_list";

export default async function Page() {
  const groups = await prisma.group.findMany();

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddGroup />
      <GroupList data={groups} />
    </div>
  );
}
