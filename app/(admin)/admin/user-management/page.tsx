import { $Enums, Prisma } from "@prisma/client";
import AddUser from "./_components/add_user";
import UserList from "./_components/user_list";
import prisma from "@/prisma/client";

type PageProps = {
  searchParams: Record<
    "page" | "query" | "groupId" | "pageSize" | "isActive" | "role",
    string | undefined
  >;
};

export default async function UserManagement(props: PageProps) {
  const { searchParams } = props;

  const isActive =
    searchParams.isActive === "true" ? true : searchParams.isActive === "false" ? false : undefined;
  const roleValues = new Set(Object.values($Enums.Role));
  const role =
    searchParams.role && roleValues.has(searchParams.role as $Enums.Role)
      ? (searchParams.role as $Enums.Role)
      : undefined;

  const userListFilter: Prisma.UserWhereInput = {
    ...(typeof isActive === "boolean" && { isActive }),
    ...(role && { role }),
    ...(searchParams.query && {
      OR: [
        { firstName: { contains: searchParams.query, mode: "insensitive" } },
        { lastName: { contains: searchParams.query, mode: "insensitive" } },
        { email: { contains: searchParams.query, mode: "insensitive" } },
      ],
    }),
    ...(searchParams.groupId && { groupId: searchParams.groupId }),
  };

  const users = await prisma.user.findMany({
    where: userListFilter,
    include: { group: { select: { id: true, name: true } } },
    orderBy: { lastName: "asc" },
    take: searchParams.pageSize ? parseInt(searchParams.pageSize) : 10,
    skip: searchParams.page
      ? (parseInt(searchParams.page) - 1) *
        (searchParams.pageSize ? parseInt(searchParams.pageSize) : 10)
      : 0,
  });

  const totalUserCount = await prisma.user.count({ where: userListFilter });

  const groups = await prisma.group.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="flex flex-col gap-6 p-7">
      <AddUser groups={groups} />
      <UserList users={users} groups={groups} totalUsers={totalUserCount} />
    </div>
  );
}
