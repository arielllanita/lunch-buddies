// See prisma generated types https://www.prisma.io/docs/orm/prisma-client/type-safety

"use server";

import prisma from "@/prisma/client";
import { Prisma } from "@prisma/client";
import { DefaultArgs } from "@prisma/client/runtime/library";

export async function getGroups(
  options?: Prisma.GroupWhereInput,
  select?: Prisma.GroupSelect<DefaultArgs>,
) {
  const groups = await prisma.group.findMany({ where: options, orderBy: { name: "asc" }, select });
  return groups;
}

type GroupCreate = Prisma.Args<typeof prisma.group, "create">["data"];

export async function addGroup(payload: GroupCreate) {
  const group = await prisma.group.create({ data: payload });
  return group;
}

type GroupUpdate = Prisma.Args<typeof prisma.group, "update">["data"];

export async function editGroup(data: GroupUpdate, id: string) {
  const group = await prisma.group.update({ where: { id }, data });
  return group;
}

// Alias of editGroup for convenience
export async function updateGroup(data: GroupUpdate, id: string) {
  return editGroup(data, id);
}

export async function deleteGroup(id: string) {
  const group = await prisma.group.update({ where: { id }, data: { isActive: false } });
  return group;
}
