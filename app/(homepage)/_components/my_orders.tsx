"use client";

import { getMenuToday } from "@/actions/menu.actions";
import { getUserOrders, removeOrder } from "@/actions/order.actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover-dialog";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, priceFormat } from "@/lib/utils";
import { capitalCase } from "change-case";
import { sumBy } from "lodash";
import { Check, Frown, ShoppingCart, Trash2 } from "lucide-react";
import { useContext, useState } from "react";
import { toast } from "sonner";
import { HomepageContext } from "../homepage/_context/homepage.context";
import Image from "next/image";

export default function MyOrders({
  isDialogOpen,
  setDialogState,
}: {
  isDialogOpen: boolean;
  setDialogState: (b: boolean) => void;
}) {
  const { state } = useContext(HomepageContext);

  const totalDiscount = sumBy(state.orders, "discount");
  const totalCost = sumBy(state.orders, "total") + totalDiscount;
  const totalAmountDue = totalCost - totalDiscount;

  return (
    <Dialog open={isDialogOpen}>
      <DialogContent className="p-0" showCloseBtn={false}>
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>
            <div className="flex items-center gap-2">
              <Image
                src={"/images/purchase-order.png"}
                height={24}
                width={24}
                alt="Purchased orders"
              />
              <span>My Order</span>
            </div>
          </DialogTitle>
          <DialogDescription />
        </DialogHeader>

        {state.orders.length > 0 ? (
          <div className="flex flex-col gap-3">
            <Table>
              <TableHeader className="bg-transparent">
                <TableRow>
                  <TableHead className="text-black font-bold">Order</TableHead>
                  <TableHead className="text-black font-bold">Quantity</TableHead>
                  <TableHead className="text-black font-bold">Price</TableHead>
                  <TableHead className="text-black font-bold">Discount</TableHead>
                  <TableHead></TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">{order.menu.dish.name}</span>
                        <span className="text-primary text-xs">
                          {capitalCase(order.menu.dish.type)} Dish
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{order.quantity}</TableCell>
                    <TableCell>{priceFormat(order.dishPrice)}</TableCell>
                    <TableCell>
                      <span className={cn(order.discount > 0 && "text-primary")}>
                        {priceFormat(order.discount)} {order.discount > 0 && "(Free)"}
                      </span>
                    </TableCell>
                    <TableCell className="px-0 text-center">
                      <Check className="text-primary w-5 h-5" />
                    </TableCell>
                    <TableCell className="px-0">
                      <DeleteOrderBtn orderId={order.id} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="grid grid-cols-4 px-3 mt-3">
              <div className="col-start-3">
                <p className="text-right">Total cost:</p>
              </div>
              <div className="col-start-4">
                <p className="font-bold text-right">{priceFormat(totalCost)}</p>
              </div>
              <div className="col-start-3">
                <p className="text-right">Discount:</p>
              </div>
              <div className="col-start-4">
                <p className="font-bold text-right text-primary">{priceFormat(totalDiscount)}</p>
              </div>
              <div className="col-start-1 col-end-5 mt-3">
                <Separator />
              </div>
            </div>

            <div className="flex items-center justify-between px-3">
              <p>Total Amount Due</p>
              <p className="font-bold text-3xl">{priceFormat(totalAmountDue)}</p>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="flex justify-center">
              <Frown className="text-primary" size={30} />
            </div>
            <p className="text-lg">You have no active orders.</p>
            <p className="text-base">Looks like you haven&apos;t placed any orders yet</p>
          </div>
        )}

        <DialogFooter className="p-6 pt-0">
          <Button onClick={() => setDialogState(false)} className="w-full">
            Back to Home
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteOrderBtn({ orderId }: { orderId: string }) {
  const { dispatch, socket } = useContext(HomepageContext);

  const [isOpen, setIsOpen] = useState(false);

  async function onDelete() {
    const { status, msg } = await removeOrder(orderId);

    if (status === "success") {
      const updatedMenu = await getMenuToday();
      socket!.emit("fetch_menu_today", updatedMenu);

      const userOrders = await getUserOrders();
      dispatch({ type: "FETCH_USER_ORDER", payload: userOrders });

      toast.success(msg);
    } else {
      toast.error(msg);
    }
    setIsOpen(false);
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger>
        <Trash2 className="text-primary w-5 h-5" />
      </PopoverTrigger>
      <PopoverContent>
        <div className="grid">
          Are you sure you want to delete this order?
          <div className="flex justify-end gap-3">
            <Button variant={"ghost"} onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button variant={"destructive"} onClick={onDelete}>
              Delete
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
