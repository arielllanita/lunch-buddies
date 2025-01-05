"use client";

import { getMenuToday } from "@/actions/menu.actions";
import { createOrder, getUserOrders } from "@/actions/order.actions";
import InputNumber from "@/components/input_number";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { capitalCase } from "change-case";
import { sumBy } from "lodash";
import { ChevronRight, ShoppingCart, Trash2 } from "lucide-react";
import { useContext, useState, useTransition } from "react";
import { toast } from "sonner";
import { HomepageContext } from "../homepage/_context/homepage.context";

export default function UserCart() {
  const { state, dispatch, socket } = useContext(HomepageContext);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCartSubmitting, cartSubmitTransition] = useTransition();

  const totalCost = sumBy(state.cart, (o) => o.dish.price * o.orderQuantity);
  const totalDiscount = sumBy(state.cart, "discount");
  const totalAmountDue = totalCost - totalDiscount;

  function onCartSubmit() {
    cartSubmitTransition(async () => {
      const payload = state.cart.map((item) => ({
        menuId: item.id,
        orderQuantity: item.orderQuantity,
        note: item.note,
      }));

      const { status, msg } = await createOrder(payload);

      if (status === "success") {
        const updatedMenus = await getMenuToday();
        socket!.emit("fetch_menu_today", updatedMenus);

        const userOrders = await getUserOrders();
        dispatch({ type: "FETCH_USER_ORDER", payload: userOrders });

        toast.success(msg);
        dispatch({ type: "CLEAR_CART" });
      } else {
        toast.error(msg);
      }

      setIsDialogOpen(false);
    });
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <div className="relative cursor-pointer" role="button" title="My Cart">
          {state.cart.length > 0 && (
            <Badge className="absolute -left-2 -top-2 bg-orange-500 hover:bg-orange-500 px-1 py-0 rounded-full">
              {state.cart.length}
            </Badge>
          )}
          <ShoppingCart className="text-primary" />
        </div>
      </DialogTrigger>

      <DialogContent className="left-[50%] lg:left-[70%] xl:left-[80%] 2xl:left-[84%] top-[23rem] p-0 max-w-lg md:max-w-xl">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>
            <div className="flex items-center gap-2">
              <ShoppingCart /> <span>My Cart</span>
            </div>
          </DialogTitle>
          <DialogDescription />
        </DialogHeader>

        <ScrollArea className="h-[20rem]">
          <Table>
            <TableHeader className="bg-transparent">
              <TableRow>
                <TableHead className="text-black font-bold">Order</TableHead>
                <TableHead className="text-black font-bold">Quantity</TableHead>
                <TableHead className="text-black font-bold">Price</TableHead>
                <TableHead className="text-black font-bold">Discount</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.cart.map((menu) => (
                <TableRow key={menu.id}>
                  <TableCell className="w-[27%]">
                    <div className="flex flex-col">
                      <span className="text-sm">{menu.dish.name}</span>
                      <span className="text-primary text-xs">
                        {capitalCase(menu.dish.type)} Dish
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <InputNumber
                      value={menu.orderQuantity}
                      onChange={(value) => {
                        dispatch({
                          type: "EDIT_CART",
                          payload: { ...menu, orderQuantity: value },
                        });
                      }}
                      max={
                        menu.quantity -
                        (state.menu.find(({ id }) => id === menu.id)?.totalOrder ?? 0)
                      }
                      min={1}
                    />
                  </TableCell>
                  <TableCell>&#x20B1;{menu.dish.price.toFixed(2)}</TableCell>
                  <TableCell>
                    <span className={cn(menu.discount === menu.dish.price && "text-primary")}>
                      &#x20B1;{menu.discount.toFixed(2)}{" "}
                      {menu.discount === menu.dish.price && "(Free)"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      size={"icon"}
                      variant={"ghost"}
                      onClick={() => dispatch({ type: "REMOVE_TO_CART", payload: menu.id })}
                    >
                      <Trash2 className="text-primary" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>

        <div className="grid grid-cols-4 px-3">
          <div className="col-start-3">
            <p className="text-right">Total cost:</p>
          </div>
          <div className="col-start-4">
            <p className="font-bold text-right">&#x20B1;{totalCost.toFixed(2)}</p>
          </div>
          <div className="col-start-3">
            <p className="text-right">Discount:</p>
          </div>
          <div className="col-start-4">
            <p className="font-bold text-right text-primary">&#x20B1;{totalDiscount.toFixed(2)}</p>
          </div>
          <div className="col-start-1 col-end-5 mt-3">
            <Separator />
          </div>
        </div>

        <div className="flex items-center justify-between px-3">
          <p>Total Amount Due</p>
          <p className="font-bold text-2xl">&#x20B1;{totalAmountDue.toFixed(2)}</p>
        </div>

        <DialogFooter className="px-6 pb-6 pt-0">
          <Button
            className="w-full"
            disabled={state.cart.length === 0}
            loading={isCartSubmitting}
            onClick={onCartSubmit}
          >
            Confirm my Orders <ChevronRight />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
