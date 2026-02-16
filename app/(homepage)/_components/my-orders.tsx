"use client";

import { getMenuToday } from "@/actions/menu.actions";
import { getUserOrders, removeOrder } from "@/actions/order.actions";
import CartCheckIcon from "@/components/cart-check";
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
import { Check, Frown, Trash2 } from "lucide-react";
import { useContext, useState } from "react";
import { toast } from "sonner";
import { HomepageContext } from "../homepage/_context/homepage-context";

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
      <DialogContent
        className="p-0 max-h-[90vh]"
        showCloseBtn={false}
        size={"lg"}
      >
        <DialogHeader className="p-4 sm:p-6 pb-0">
          <DialogTitle>
            <div className="flex items-center gap-2">
              <CartCheckIcon />
              <span>My Order</span>
            </div>
          </DialogTitle>
          <DialogDescription />
        </DialogHeader>

        {state.orders.length > 0 ? (
          <div className="flex flex-col min-h-0 overflow-hidden">
            {/* Scrollable content - enables sticky summary on mobile */}
            <div className="max-h-[min(65vh,calc(100svh-14rem))] overflow-y-auto sm:max-h-none sm:overflow-visible">
              {/* Desktop: Table view */}
              <div className="hidden sm:block">
                <Table>
                  <TableHeader className="bg-transparent">
                    <TableRow>
                      <TableHead className="text-black font-bold">Order</TableHead>
                      <TableHead className="text-black font-bold">Quantity</TableHead>
                      <TableHead className="text-black font-bold">Price</TableHead>
                      <TableHead className="text-black font-bold">Discount</TableHead>
                      <TableHead className="w-0"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {state.orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="w-[27%] py-2 sm:py-4">
                          <div className="flex flex-col">
                            <span className="text-sm">{order.menu.dish.name}</span>
                            <span className="text-primary text-xs">
                              {capitalCase(order.menu.dish.type)} Dish
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="py-2 sm:py-4">{order.quantity}</TableCell>
                        <TableCell className="py-2 sm:py-4">
                          {priceFormat(order.dishPrice)}
                        </TableCell>
                        <TableCell className="py-2 sm:py-4 pr-0">
                          <span
                            className={cn(
                              order.discount > 0 && "text-primary font-bold",
                            )}
                          >
                            {priceFormat(order.discount)}{" "}
                            {order.discount > 0 && "(Free)"}
                          </span>
                        </TableCell>
                        <TableCell className="py-2 sm:py-4 pl-0 flex items-center">
                          <Button variant="ghost" size="icon" className="rounded-full">
                            <Check className="text-primary w-5 h-5" />
                          </Button>
                          <DeleteOrderBtn orderId={order.id} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile: Card view */}
              <div className="block sm:hidden max-h-[40vh] overflow-y-auto">
                {state.orders.map((order) => (
                  <div key={order.id} className="border-b p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-medium">{order.menu.dish.name}</span>
                        <span className="text-primary text-xs">
                          {capitalCase(order.menu.dish.type)} Dish
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button variant="ghost" size="icon" className="rounded-full h-8 w-8">
                          <Check className="text-primary w-4 h-4" />
                        </Button>
                        <DeleteOrderBtn orderId={order.id} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-4 mt-3">
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">Quantity</span>
                        <span className="text-sm font-medium">{order.quantity}</span>
                      </div>
                      <div className="flex flex-col items-end text-sm">
                        <span>{priceFormat(order.dishPrice)}</span>
                        <span
                          className={cn(
                            order.discount > 0 && "text-primary font-bold",
                          )}
                        >
                          {priceFormat(order.discount)}{" "}
                          {order.discount > 0 && "(Free)"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary section - sticky on mobile */}
              <div className="sticky bottom-0 bg-white border-t pt-2 sm:static sm:border-t-0 sm:pt-0">
                <div className="grid grid-cols-4 px-3">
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
                    <p className="font-bold text-right text-primary">
                      -{priceFormat(totalDiscount)}
                    </p>
                  </div>
                  <div className="col-start-1 col-end-5 mt-3">
                    <Separator />
                  </div>
                </div>
                <div className="flex items-center justify-between px-3 py-3 sm:py-5">
                  <p>Total Amount Due</p>
                  <p className="font-bold text-2xl">{priceFormat(totalAmountDue)}</p>
                </div>
              </div>
            </div>

            <DialogFooter className="px-3 pb-6 pt-0 shrink-0">
              <Button onClick={() => setDialogState(false)} className="w-full">
                Back to Home
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <>
          <div className="text-center py-8 px-4">
            <div className="flex justify-center mb-4">
              <Frown className="text-primary" size={30} />
            </div>
            <p className="text-lg font-medium">You have no active orders.</p>
            <p className="text-sm sm:text-base text-muted-foreground mt-1">
              Looks like you haven&apos;t placed any orders yet
            </p>
          </div>
          <DialogFooter className="p-6 pt-0">
            <Button onClick={() => setDialogState(false)} className="w-full">
              Back to Home
            </Button>
          </DialogFooter>
          </>
        )}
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
    <Popover open={isOpen} onOpenChange={setIsOpen} modal={true}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 sm:h-10 sm:w-10">
          <Trash2 className="text-primary w-4 h-4 sm:w-5 sm:h-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end">
        <div className="space-y-4">
          <p className="text-sm sm:text-base">Are you sure you want to delete this order?</p>
          <div className="flex justify-end gap-3">
            <Button
              variant={"ghost"}
              onClick={() => setIsOpen(false)}
              className="text-sm sm:text-base"
            >
              Cancel
            </Button>
            <Button variant={"destructive"} onClick={onDelete} className="text-sm sm:text-base">
              Delete
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
