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

function getDuplicateErrorMessage(target: string[] | undefined): string {
  if (!target?.length)
    return "Oops! This name or email is already been used. Please provide a different name or email.";
  const hasName = target.includes("name");
  const hasEmail = target.includes("email");
  if (hasName && hasEmail)
    return "Oops! This name and email are already been used. Please provide different values.";
  if (hasName) return "Oops! This name is already been used. Please provide a different name.";
  if (hasEmail) return "Oops! This email is already been used. Please provide a different email.";
  return "Oops! This name or email is already been used. Please provide a different name or email.";
}

export async function addGroup(payload: GroupCreate) {
  try {
    const group = await prisma.group.create({ data: payload });
    return group;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const target = error.meta?.target as string[] | undefined;
      throw new Error(getDuplicateErrorMessage(target));
    }
    throw error;
  }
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
