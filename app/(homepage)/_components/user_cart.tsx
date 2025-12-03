"use client";

import { getMenuToday } from "@/actions/menu.actions";
import { createOrder, getUserOrders } from "@/actions/order.actions";
import InputNumber from "@/components/input_number";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn, priceFormat } from "@/lib/utils";
import { capitalCase } from "change-case";
import { sumBy } from "lodash";
import { ChevronRight, ShoppingCart, Trash2 } from "lucide-react";
import Image from "next/image";
import { useContext, useState, useTransition } from "react";
import { toast } from "sonner";
import { HomepageContext } from "../homepage/_context/homepage.context";

export default function UserCart() {
  const isMobile = useIsMobile();

  const { state, dispatch } = useContext(HomepageContext);

  const [isOrderConfirmAlertOpen, setIsOrderConfirmAlertOpen] = useState(false);

  const totalCost = sumBy(state.cart, (o) => o.dish.sellingPrice * o.orderQuantity);
  const totalDiscount = sumBy(state.cart, "discount");
  const totalAmountDue = totalCost - totalDiscount;

  return (
    <>
      <Dialog
        open={state.dialogs.cart}
        onOpenChange={(open) => {
          dispatch({ type: "SET_OPEN_DIALOGS", payload: { cart: open, order: false } });
        }}
      >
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

        <DialogContent position={isMobile ? "default" : "tr"} className="p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>
              <div className="flex items-center gap-2">
                <ShoppingCart />
                <span>My Cart</span>
              </div>
            </DialogTitle>
            <DialogDescription />
          </DialogHeader>

          {state.cart.length < 1 ? (
            <>
              {state.orders.length > 0 ? (
                <DialogFooter className="px-3 pb-2 pt-0">
                  <Button
                    className="w-full"
                    onClick={() =>
                      dispatch({ type: "SET_OPEN_DIALOGS", payload: { order: true, cart: false } })
                    }
                  >
                    View my Order
                  </Button>
                </DialogFooter>
              ) : (
                <p className="px-6 pb-6 text-center text-muted-foreground">No items in cart</p>
              )}
            </>
          ) : (
            <>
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
                      <TableCell>{priceFormat(menu.dish.sellingPrice)}</TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            menu.discount === menu.dish.sellingPrice && "text-primary font-bold",
                          )}
                        >
                          {priceFormat(menu.discount)}{" "}
                          {menu.discount === menu.dish.sellingPrice && "(Free)"}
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
                  <p className="font-bold text-right text-primary">{priceFormat(totalDiscount)}</p>
                </div>
                <div className="col-start-1 col-end-5 mt-3">
                  <Separator />
                </div>
              </div>

              <div className="flex items-center justify-between px-3">
                <p>Total Amount Due</p>
                <p className="font-bold text-2xl">{priceFormat(totalAmountDue)}</p>
              </div>

              <DialogFooter className="px-3 pb-6 pt-0">
                <DialogClose asChild>
                  <Button
                    variant={"outline"}
                    className="w-full sm:w-2/5 border-primary text-primary hover:text-primary hover:bg-secondary/10"
                  >
                    Continue Order
                  </Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button
                    className="w-full"
                    disabled={state.cart.length === 0}
                    onClick={() => {
                      dispatch({
                        type: "SET_OPEN_DIALOGS",
                        payload: { cart: false, order: false },
                      });
                      setIsOrderConfirmAlertOpen(true);
                    }}
                  >
                    Confirm my Orders <ChevronRight />
                  </Button>
                </DialogClose>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <OrderConfirmation
        isAlertOpen={isOrderConfirmAlertOpen}
        onClose={() => setIsOrderConfirmAlertOpen(false)}
      />
    </>
  );
}

type OrderConfirmationProps = {
  isAlertOpen: boolean;
  onClose: () => void;
};

function OrderConfirmation({ isAlertOpen, onClose }: OrderConfirmationProps) {
  const { state, dispatch, socket } = useContext(HomepageContext);

  const [isPending, startTransition] = useTransition();
  const [isOrderSubmitSuccess, setIsOrderSubmitSuccess] = useState(false);

  function submitOrders() {
    const payload = state.cart.map((order) => ({
      menuId: order.id,
      orderQuantity: order.orderQuantity,
      note: order.note,
    }));

    startTransition(async () => {
      const { status, msg } = await createOrder(payload);

      if (status === "success") {
        const updatedMenu = await getMenuToday();
        socket!.emit("fetch_menu_today", updatedMenu);

        const userOrders = await getUserOrders();
        dispatch({ type: "FETCH_USER_ORDER", payload: userOrders });

        setIsOrderSubmitSuccess(true);
        dispatch({ type: "CLEAR_CART" });

        setTimeout(() => {
          onClose();
        }, 2000);
        setTimeout(() => {
          setIsOrderSubmitSuccess(false);
        }, 2200);
      } else {
        onClose();
        toast.error(msg);
      }
    });
  }

  return (
    <AlertDialog open={isAlertOpen}>
      <AlertDialogContent
        onCloseAutoFocus={() => {
          document.body.style.pointerEvents = "auto";
        }}
      >
        <div className="flex justify-center">
          <Image
            src={isOrderSubmitSuccess ? "/svg/check.svg" : "/svg/question-help.svg"}
            width={50}
            height={50}
            alt="Question"
            className="w-auto h-auto"
          />
        </div>

        <AlertDialogHeader className="space-y-0">
          <AlertDialogTitle className="text-center">
            {isOrderSubmitSuccess
              ? "Your order has been successfully confirmed"
              : "Do you wish to continue your orders?"}
          </AlertDialogTitle>
          {!isOrderSubmitSuccess && (
            <AlertDialogDescription className="text-center text-destructive">
              No cancellation of orders once confirmed!
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        {!isOrderSubmitSuccess && (
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending} onClick={onClose}>
              Cancel Order
            </AlertDialogCancel>
            <AlertDialogAction loading={isPending} onClick={submitOrders}>
              Confirm my Orders <ChevronRight />
            </AlertDialogAction>
          </AlertDialogFooter>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
