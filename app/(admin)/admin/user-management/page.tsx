import AddUser from "./_components/add_user";
import UserList from "./_components/user_list";
import prisma from "@/prisma/client";

export default async function UserManagement({
  searchParams: { query, groupId },
}: {
  searchParams: Record<"page" | "query" | "groupId", string | undefined>;
}) {
  const users = await prisma.user.findMany({
    where: {
      isActive: true,
      ...(query && {
        OR: [
          { firstName: { contains: query, mode: "insensitive" } },
          { lastName: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
        ],
      }),
      ...(groupId && { groupId }),
    },
    include: { group: { select: { id: true, name: true } } },
    orderBy: { lastName: "asc" },
  });

  const groups = await prisma.group.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddUser groups={groups} />
      <UserList users={users} groups={groups} />
    </div>
  );
}
