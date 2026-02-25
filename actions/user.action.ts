// See prisma generated types https://www.prisma.io/docs/orm/prisma-client/type-safety

"use server";

import { auth_options } from "@/lib/auth-options";
import prisma from "@/prisma/client";
import { $Enums, Prisma, type User } from "@prisma/client";
import bcrypt from "bcrypt";
import { getServerSession } from "next-auth";

type UserCreate = Prisma.Args<typeof prisma.user, "create">["data"];

function getCreateUserErrorMessage(error: Prisma.PrismaClientKnownRequestError): string {
  if (error.code === "P2002") {
    const target = error.meta?.target as string[] | undefined;
    if (target?.includes("email")) {
      return "A user with this email already exists. Please use a different email address or reactivate the existing user from the user list if deactivated.";
    }
    return "A record with these values already exists. Please provide different values.";
  }
  return "Failed to create user. Please try again.";
}

export async function createUser(payload: UserCreate): Promise<User> {
  const hashedPw = await bcrypt.hash(payload.password, 10);
  const data = { ...payload, password: hashedPw };

  try {
    const user = await prisma.user.create({ data });
    return user;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      throw new Error(getCreateUserErrorMessage(error));
    }
    throw error;
  }
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { group: { select: { isActive: true } } },
  });
  if (!user) return null;

  const isCorrectPassword = await bcrypt.compare(password, user.password);

  if (isCorrectPassword) {
    const { password, ...rest } = user;
    return rest;
  } else {
    return null;
  }
}

export async function removeUser(id: string) {
  const user = await prisma.user.delete({ where: { id } });
  return user;
}

export async function getUsers() {
  const users = await prisma.user.findMany({ orderBy: { lastName: "asc" } });
  return users;
}

export async function updatePasswordWithOld(oldPw: string, newPw: string) {
  const session = await getServerSession(auth_options);
  const userId = session!.user.id as string;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { password: true } });
  if (!user) return { success: false };

  const isCorrectPassword = await bcrypt.compare(oldPw, user.password);
  if (!isCorrectPassword) return { success: false };

  const hashedPw = await bcrypt.hash(newPw, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPw },
  });

  return { success: true };
}

export async function updatePasswordById(pw: string, userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { password: true } });
  if (!user) return { success: false };

  const hashedPw = await bcrypt.hash(pw, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPw },
  });

  return { success: true };
}

export async function updatePwAndRole(
  id: string,
  data: { password?: string; role: $Enums.Role; groupId?: string; isActive?: boolean },
) {
  // TODO: Update session user if they update their own data

  const hashedPw = data.password ? await bcrypt.hash(data.password, 10) : "";
  const obj: any = { role: data.role };
  if (data.groupId) {
    obj.group = { connect: { id: data.groupId } };
  }
  if (data.password) {
    obj.password = hashedPw;
  }
  if (data.isActive) {
    obj.isActive = data.isActive;
  }
  await prisma.user.update({ where: { id }, data: obj });
}

export async function deactivateUser(id: string) {
  await prisma.user.update({ where: { id }, data: { isActive: false } });
}

export async function getUserGroup() {
  const session = await getServerSession(auth_options);
  const userId = session!.user.id as string;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      group: {
        select: {
          id: true,
          name: true,
          isFreeForFirstMainOrder: true,
          isFreeForFirstSideOrder: true,
        },
      },
    },
  });

  return user?.group;
}
