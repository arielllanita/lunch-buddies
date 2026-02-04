import { getGroups } from "@/actions/group.action";
import AddGroup from "./_components/add_group";
import GroupList from "./_components/group_list";

export const dynamic = "force-dynamic";

export default async function Page() {
  const groups = await getGroups();

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddGroup />
      <GroupList data={groups} />
    </div>
  );
}
