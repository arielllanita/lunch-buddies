"use client";

import { DishWIthSupplier, deleteDish, updateDish } from "@/actions/dish.actions";
import { ServerDataTable } from "@/components/server-data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { TagsInput } from "@/components/input-tags";
import { zodResolver } from "@hookform/resolvers/zod";
import { Supplier } from "@prisma/client";
import { ColumnDef } from "@tanstack/react-table";
import { capitalCase } from "change-case";
import { format } from "date-fns/format";
import { Filter, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { formSchema } from "../_utils/form-schema";
import ImgUpload, { ImgUploadRef } from "./img-upload";
import { priceFormat } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type Props = {
  dishes: DishWIthSupplier[];
  suppliers: Supplier[];
  totalDishes: number;
};

export default function DishList({ dishes, suppliers, totalDishes }: Props) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const DISH_SEARCH_KEY = "dishType";

  const querySearch = (value: string) => {
    const params = new URLSearchParams(searchParams);

    if (value === "ALL") {
      params.delete(DISH_SEARCH_KEY);
    } else {
      params.set(DISH_SEARCH_KEY, value);
    }
    params.set("page", "1");

    router.replace(`${pathname}?${params.toString()}`);
    router.refresh();
  };

  const columns: ColumnDef<(typeof dishes)[number]>[] = [
    {
      accessorKey: "name",
      header: "Dish Name",
      cell: ({ row }) => {
        const defaultImgUrl = "/images/default-dish-img.jpg";

        return (
          <div className="flex items-center gap-3">
            <Avatar>
              {row.original.imgUrl !== defaultImgUrl && (
                <AvatarImage src={`${row.original.imgUrl}`} alt={row.original.name} />
              )}
              <AvatarFallback className="text-xs">
                {row.original.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <p>{row.original.name}</p>
          </div>
        );
      },
    },
    {
      accessorKey: "type",
      header: "Dish Type",
      cell: ({ row }) => `${capitalCase(row.getValue("type"))} Dish`,
    },
    {
      accessorKey: "supplier.name",
      header: "Supplier",
    },
    {
      accessorKey: "actualCost",
      header: "Actual Cost",
      cell: ({ row }) => priceFormat(row.original.actualCost),
    },
    {
      accessorKey: "sellingPrice",
      header: "Selling Price",
      cell: ({ row }) => priceFormat(row.original.sellingPrice),
    },
    {
      accessorKey: "isActive",
      header: () => <StatusFilter />,
      cell: ({ row }) => {
        const data = row.original;
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${data.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
          >
            {data.isActive ? "Active" : "Inactive"}
          </span>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Date Added",
      cell: ({ row }) => {
        const date = row.original.createdAt;
        return format(date, "yyyy-MM-dd");
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const dish = row.original;

        return (
          <div className="flex justify-end">
            <EditDishBtn dish={dish} suppliers={suppliers} />
            <DeleteDishBtn dish={dish} />
          </div>
        );
      },
    },
  ];

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex justify-between mb-4">
          <h1 className="text-3xl">Dish Menu</h1>
          <div className="flex items-center gap-3">
            <Label className="font-normal">View by:</Label>
            <Select
              defaultValue={searchParams.get(DISH_SEARCH_KEY) ?? ""}
              onValueChange={querySearch}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All Dish" />
              </SelectTrigger>
              <SelectContent>
                {["ALL", "MAIN", "SIDE", "EXTRA"].map((type) => (
                  <SelectItem key={type} value={type}>
                    {capitalCase(`${type} Dish`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <ServerDataTable columns={columns} data={dishes} totalCount={totalDishes} />
      </CardContent>
    </Card>
  );
}

type FilterUpdateArgs = {
  searchParams: ReturnType<typeof useSearchParams>;
  pathname: string;
  router: ReturnType<typeof useRouter>;
  key: string;
  value: string;
};

const updateSearchParam = ({ searchParams, pathname, router, key, value }: FilterUpdateArgs) => {
  const params = new URLSearchParams(searchParams);

  if (value) {
    params.set(key, value);
  } else {
    params.delete(key);
  }
  params.delete("page");

  const query = params.toString();
  router.replace(query ? `${pathname}?${query}` : pathname);
  router.refresh();
};

function StatusFilter() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const current = searchParams.get("isActive");
  const value = current === "true" || current === "false" ? current : "";

  const updateStatus = (nextValue: string) => {
    updateSearchParam({
      searchParams,
      pathname,
      router,
      key: "isActive",
      value: nextValue,
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center gap-2 hover:bg-inherit hover:text-inherit"
        >
          Status
          <Filter className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-40">
        <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={value} onValueChange={updateStatus}>
          <DropdownMenuRadioItem value="">All</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="true">Active</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="false">Inactive</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function EditDishBtn({ dish, suppliers }: { dish: DishWIthSupplier; suppliers: Supplier[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const imgUploadRef = useRef<ImgUploadRef>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dish_name: dish.name,
      dish_type: dish.type,
      supplier: dish.supplierId,
      tags: dish.tags
        ? dish.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
      isActive: dish.isActive,
      price: dish.sellingPrice,
      actualCost: dish.actualCost,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const formData = new FormData();
    formData.append("imgFile", imgUploadRef.current?.imgFile ?? "");
    formData.append("oldImgUrl", dish.imgUrl);
    formData.append("name", values.dish_name);
    formData.append("type", values.dish_type);
    formData.append("supplierId", values.supplier);
    formData.append("tags", values.tags.join(","));
    formData.append("isActive", String(values.isActive));
    formData.append("price", `${values.price}`);
    formData.append("actualCost", `${values.actualCost}`);

    startTransition(async () => {
      const updatedDish = await updateDish(dish.id, formData);
      toast.success(`${updatedDish.name} has been updated successfully!`);
      router.refresh();
    });
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"ghost"} size={"icon"}>
          <Pencil className="text-primary" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Update {dish.name}</DialogTitle>
          <DialogDescription>
            Make changes to dish here. Click update when you&apos;re done.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-4">
              <ImgUpload ref={imgUploadRef} />

              <FormField
                control={form.control}
                name="dish_name"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Dish name</FormLabel>
                    <FormControl>
                      <Input type="text" placeholder="Dish name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dish_type"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Dish type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Dish Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="MAIN">Main Dish</SelectItem>
                        <SelectItem value="SIDE">Side Dish</SelectItem>
                        <SelectItem value="EXTRA">Extra Order</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="supplier"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormLabel>Supplier</FormLabel>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Supplier" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {suppliers.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Selling Price</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Price" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="actualCost"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Actual Cost</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Actual Cost" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <TagsInput value={field.value} onValueChange={field.onChange} maxItems={3} />
                    </FormControl>
                    <FormDescription>Max 3 tags. Press Enter to add.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex-1 flex items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Status</FormLabel>
                      <FormDescription>
                        Deactivate this dish to prevent it from being added to the menu.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant={"ghost"} disabled={isPending}>
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" loading={isPending}>
                  Update
                </Button>
              </DialogFooter>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDishBtn({ dish }: { dish: DishWIthSupplier }) {
  const router = useRouter();

  const removeHandler = async () => {
    const result = await deleteDish(dish.id);

    if (result?.error) {
      toast.error(result.error);
      return;
    }

    toast.success(`${dish.name} has been archived`);
    router.refresh();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"ghost"} size={"icon"}>
          <Trash2 className="text-primary" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <div className="flex justify-center">
          <Image
            src={"/svg/question-help-danger.svg"}
            width={50}
            height={50}
            alt="Question"
            className="w-auto h-auto"
          />
        </div>

        <DialogHeader>
          <DialogTitle className="text-center">
            Are you sure want to archive {dish.name}?
          </DialogTitle>
          <DialogDescription className="text-destructive text-center">
            This dish will be archived.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"ghost"}>Cancel</Button>
          </DialogClose>
          <Button variant={"destructive"} onClick={removeHandler}>
            Yes, Archive
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
