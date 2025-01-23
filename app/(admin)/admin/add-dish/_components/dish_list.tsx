"use client";

import { DishWIthSupplier, deleteDish, updateDish } from "@/actions/dish.actions";
import ClientPagination from "@/components/client_pagination";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePaginator } from "@/hooks/use-paginator";
import { Supplier } from "@prisma/client";
import { capitalCase } from "change-case";
import { format } from "date-fns/format";
import { isNaN } from "lodash";
import { Save, SquarePen, Trash, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

export default function DishList({
  dishes,
  suppliers,
}: {
  dishes: DishWIthSupplier[];
  suppliers: Supplier[];
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const itemsPerPage = 10;
  const clientPaginator = usePaginator(dishes, itemsPerPage);

  const DISH_SEARCH_KEY = "dishType";

  const querySearch = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);

    if (value === "ALL") {
      params.delete(DISH_SEARCH_KEY);
    } else {
      params.set(key, value);
    }

    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex justify-between mb-4">
          <h1 className="text-3xl">Dish Menu</h1>

          <div className="flex items-center gap-3">
            <Label className="font-normal">View by:</Label>
            <Select
              defaultValue={searchParams.get(DISH_SEARCH_KEY) ?? ""}
              onValueChange={(type) => querySearch(DISH_SEARCH_KEY, type)}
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
                {}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Dish Name</TableHead>
              <TableHead>Dish Type</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Date added</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clientPaginator.itemsOnPage.map((dish) => (
              <Row key={dish.id} dish={dish} suppliers={suppliers} />
            ))}
          </TableBody>
        </Table>

        <ClientPagination
          {...clientPaginator}
          arrayLength={dishes.length}
          itemsPerPage={itemsPerPage}
        />
      </CardContent>
    </Card>
  );
}

function Row({ dish, suppliers }: { dish: DishWIthSupplier; suppliers: Supplier[] }) {
  const [isEditMode, setIsEditMode] = useState(false);

  if (isEditMode) {
    return (
      <EditingRow dish={dish} cancelEditing={() => setIsEditMode(false)} suppliers={suppliers} />
    );
  }

  return (
    <TableRow>
      <TableCell>{dish.name}</TableCell>
      <TableCell>{capitalCase(`${dish.type} Dish`)}</TableCell>
      <TableCell>{dish.supplier.name}</TableCell>
      <TableCell>&#x20B1;{dish.price.toFixed(2)}</TableCell>
      <TableCell>{format(dish.createdAt, "yyyy-MM-dd")}</TableCell>
      <TableCell>
        <div className="flex justify-end gap-3">
          <Button variant={"outline"} size={"icon"} onClick={() => setIsEditMode(true)}>
            <SquarePen />
          </Button>

          <DeleteDishBtn dish={dish} />
        </div>
      </TableCell>
    </TableRow>
  );
}

type EditingRowProps = {
  dish: DishWIthSupplier;
  cancelEditing: () => void;
  suppliers: Supplier[];
};

// TODO: IMPLEMENT FORM CHECKING WITH ZOD
const formSchema = z.object({
  dish_name: z.string().min(1, { message: "Required" }),
  dish_type: z.string({ required_error: "Please select dish type" }),
  supplier: z.string({ required_error: "Please select a supplier" }),
  price: z.preprocess(
    (val) => {
      return typeof val === "string" && val
        ? parseFloat(val)
        : typeof val === "number"
        ? val
        : undefined;
    },
    z
      .number()
      .positive("Price must be greater than 0")
      .refine((val) => /^\d+(\.\d{1,2})?$/.test(String(val)), {
        message: "Price must have at most two decimal places",
      })
  ),
});

function EditingRow({ dish, cancelEditing, suppliers }: EditingRowProps) {
  const router = useRouter();

  const [dishUpdateData, setDishUpdateData] = useState({
    name: dish.name,
    price: dish.price,
    supplierId: dish.supplierId,
    type: dish.type,
  });

  const changeHandler = (key: keyof typeof dishUpdateData, value: string) => {
    setDishUpdateData((x) => ({ ...x, [key]: value }));
  };

  const saveHandler = async () => {
    const obj = {
      name: dishUpdateData.name.trim(),
      price: Number(dishUpdateData.price),
      supplierId: dishUpdateData.supplierId,
      type: dishUpdateData.type,
    };

    if (obj.name === "" || isNaN(obj.price) || obj.price < 1) return;
    obj.price = Number(obj.price.toFixed(2));

    await updateDish(dish.id, obj);

    toast.success(`${dish.name} has been updated successfully!`);
    cancelEditing();
    router.refresh();
  };

  return (
    <TableRow>
      <TableCell>
        <Input
          type="text"
          value={dishUpdateData.name}
          onChange={(e) => changeHandler("name", e.target.value)}
          required
        />
      </TableCell>
      <TableCell>
        <Select value={dishUpdateData.type} onValueChange={(type) => changeHandler("type", type)}>
          <SelectTrigger>
            <SelectValue placeholder="Supplier name" />
          </SelectTrigger>
          <SelectContent>
            {["MAIN", "SIDE", "EXTRA"].map((type) => (
              <SelectItem key={type} value={type}>
                {capitalCase(`${type} Dish`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell>
        <Select
          value={dishUpdateData.supplierId}
          onValueChange={(id) => changeHandler("supplierId", id)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Supplier name" />
          </SelectTrigger>
          <SelectContent>
            {suppliers.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell>
        <Input
          type="number"
          value={dishUpdateData.price}
          min={1}
          onChange={(e) => changeHandler("price", e.target.value)}
          required
        />
      </TableCell>
      <TableCell>{format(dish.createdAt, "yyyy-MM-dd")}</TableCell>

      <TableCell>
        <div className="flex justify-end gap-4">
          <Button variant={"outline"} size={"icon"} onClick={saveHandler}>
            <Save className="text-primary" />
          </Button>

          <Button variant={"outline"} size={"icon"} onClick={cancelEditing}>
            <X />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

function DeleteDishBtn({ dish }: { dish: DishWIthSupplier }) {
  const router = useRouter();

  const removeHandler = async () => {
    await deleteDish(dish.id);

    toast.success(`${dish.name} has been deleted`);
    router.refresh();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"outline"} size={"icon"}>
          <Trash className="text-destructive" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Are you sure want to delete {dish.name}?</DialogTitle>
          <DialogDescription>
            <span>
              This dish and all of its menus will be deleted immediately. You can&apos;t undo this
              action.
            </span>
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"ghost"}>Cancel</Button>
          </DialogClose>
          <Button variant={"destructive"} onClick={removeHandler}>
            Yes, Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
