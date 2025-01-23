import { getUsers } from "@/actions/user.action";
import AddUser from "./_components/add_user";
import UserList from "./_components/user_list";

export default async function UserManagement() {
  const users = await getUsers();

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddUser />
      <UserList users={users} />
    </div>
  );
}
