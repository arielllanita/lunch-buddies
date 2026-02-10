// See prisma generated types https://www.prisma.io/docs/orm/prisma-client/type-safety

"use server";

import { dishImageRemove, dishImageUpdate, dishImageUpload } from "@/lib/dish-image";
import prisma from "@/prisma/client";
import { DishType, Prisma } from "@prisma/client";

export async function getDish(where?: Prisma.DishWhereInput) {
  const dishes = await prisma.dish.findMany({ where, orderBy: { createdAt: "desc" } });
  return dishes;
}

export type DishWIthSupplier = Prisma.DishGetPayload<{ include: { supplier: true } }>;

export async function getDishAndSupplier(
  where?: Prisma.DishWhereInput,
): Promise<DishWIthSupplier[]> {
  const dishes = await prisma.dish.findMany({
    where,
    include: { supplier: true },
    orderBy: { createdAt: "desc" },
  });
  return dishes;
}

type UpdateDish = Prisma.Args<typeof prisma.dish, "update">["data"];

export async function updateDish(id: string, formData: FormData) {
  let imgUrl = formData.get("imgFile") ?? "";
  const oldImgUrl = formData.get("oldImgUrl") as string;
  const name = formData.get("name") as string;
  const type = formData.get("type") as DishType;
  const supplierId = formData.get("supplierId") as string;
  const tags = formData.get("tags") as string;
  const sellingPrice = Number(formData.get("price"));
  const actualCost = Number(formData.get("actualCost"));

  if (imgUrl) {
    imgUrl = await dishImageUpdate(oldImgUrl, imgUrl as File);
  }

  const dish = await prisma.dish.update({
    where: { id },
    data: { ...(imgUrl ? { imgUrl } : {}), name, type, supplierId, tags, sellingPrice, actualCost },
  });

  return dish;
}

export async function deleteDish(id: string) {
  // const dish = await prisma.dish.delete({ where: { id } });
  // await dishImageRemove(dish.imgUrl);
  // return dish;
  await prisma.dish.update({
    where: { id },
    data: { isActive: false },
  });
}

export async function createDish(formData: FormData) {
  const img = formData.get("imgFile") as File;
  const name = formData.get("name") as string;
  const type = formData.get("type") as DishType;
  const supplierId = formData.get("supplierId") as string;
  const tags = formData.get("tags") as string;
  const sellingPrice = Number(formData.get("price"));
  const actualCost = Number(formData.get("actualCost"));
  const imgUrl = await dishImageUpload(img);

  const dish = await prisma.dish.create({
    data: { name, sellingPrice, tags, type, supplierId, imgUrl, actualCost },
  });
  return dish;
}
