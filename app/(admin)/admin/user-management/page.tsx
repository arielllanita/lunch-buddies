import AddUser from "./_components/add_user";
import UserList from "./_components/user_list";
import prisma from "@/prisma/client";

export default async function UserManagement({
  searchParams: { query },
}: {
  searchParams: Record<"page" | "query", string>;
}) {
  const users = await prisma.user.findMany({
    where:
      typeof query !== "undefined"
        ? {
            OR: [
              { firstName: { contains: query, mode: "insensitive" } },
              { lastName: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
            ],
          }
        : {},
    orderBy: { lastName: "asc" },
  });

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddUser />
      <UserList users={users} />
    </div>
  );
}
