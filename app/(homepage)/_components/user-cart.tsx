"use client";

import { getMenuToday } from "@/actions/menu.actions";
import { createOrder, getUserOrders } from "@/actions/order.actions";
import InputNumber from "@/components/input-number";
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
import { useContext, useState, useTransition } from "react";
import { toast } from "sonner";
import { HomepageContext } from "../homepage/_context/homepage-context";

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

        <DialogContent
          position={isMobile ? "default" : "tr"}
          size={"lg"}
          className="p-0 max-h-[90vh]"
        >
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
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {state.cart.map((menu) => (
                        <TableRow key={menu.id}>
                          <TableCell className="w-[27%] py-2 sm:py-4">
                            <div className="flex flex-col">
                              <span className="text-sm">{menu.dish.name}</span>
                              <span className="text-primary text-xs">
                                {capitalCase(menu.dish.type)} Dish
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-2 sm:py-4">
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
                          <TableCell className="py-2 sm:py-4">
                            {priceFormat(menu.dish.sellingPrice)}
                          </TableCell>
                          <TableCell className="py-2 sm:py-4 pr-0">
                            <span
                              className={cn(
                                menu.discount === menu.dish.sellingPrice &&
                                  "text-primary font-bold",
                              )}
                            >
                              {priceFormat(menu.discount)}{" "}
                              {menu.discount === menu.dish.sellingPrice && "(Free)"}
                            </span>
                          </TableCell>
                          <TableCell className="py-2 sm:py-4 pl-0">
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
                </div>

                {/* Mobile: Card view */}
                <div className="block sm:hidden max-h-[40vh] overflow-y-auto">
                  {state.cart.map((menu) => (
                    <div key={menu.id} className="border-b p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-medium">{menu.dish.name}</span>
                          <span className="text-primary text-xs">
                            {capitalCase(menu.dish.type)} Dish
                          </span>
                        </div>
                        <Button
                          size={"icon"}
                          variant={"ghost"}
                          className="shrink-0"
                          onClick={() => dispatch({ type: "REMOVE_TO_CART", payload: menu.id })}
                        >
                          <Trash2 className="text-primary" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between gap-4 mt-3">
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
                        <div className="flex flex-col items-end text-sm">
                          <span>{priceFormat(menu.dish.sellingPrice)}</span>
                          <span
                            className={cn(
                              menu.discount === menu.dish.sellingPrice && "text-primary font-bold",
                            )}
                          >
                            {priceFormat(menu.discount)}{" "}
                            {menu.discount === menu.dish.sellingPrice && "(Free)"}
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

              <DialogFooter className="px-3 pb-6 pt-0 gap-2 sm:gap-0 shrink-0">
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
            </div>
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
          {isOrderSubmitSuccess ? <CheckSvg /> : <QuestionSvg />}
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

const CheckSvg = () => (
  <svg width="91" height="91" viewBox="0 0 91 91" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M35.8029 58.9467L20.8033 43.9463L15.5 49.2496L35.8029 69.5533L77.0527 28.3034L71.7494 23.0001L35.8029 58.9467Z"
      fill="#8CC640"
    />
  </svg>
);

const QuestionSvg = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="91" height="90" viewBox="0 0 91 90" fill="none">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M45.5 7.5C24.7893 7.5 8 24.2893 8 45C8 65.7107 24.7893 82.5 45.5 82.5C66.2107 82.5 83 65.7107 83 45C83 24.2893 66.2107 7.5 45.5 7.5ZM15.5 45C15.5 61.5685 28.9315 75 45.5 75C62.0685 75 75.5 61.5685 75.5 45C75.5 28.4315 62.0685 15 45.5 15C28.9315 15 15.5 28.4315 15.5 45Z"
      fill="#8CC640"
    />
    <path
      d="M42.459 62.5466C42.459 60.8465 43.8372 59.4683 45.5373 59.4683C47.2375 59.4683 48.6157 60.8465 48.6157 62.5466C48.6157 64.2468 47.2375 65.625 45.5373 65.625C43.8372 65.625 42.459 64.2468 42.459 62.5466ZM46.5634 24.375C57.6455 24.8265 62.4478 35.9907 55.9216 44.3228C54.1978 46.375 51.4478 47.7295 50.0522 49.4944C49.3402 50.3692 48.9811 51.3145 48.8 52.2955C48.4913 53.9674 47.2375 55.3638 45.5373 55.3638C43.8372 55.3638 42.4262 53.9843 42.5021 52.2859C42.5977 50.1468 42.9055 48.323 43.8955 46.9086C45.25 44.8563 48 43.625 49.7239 42.2705C54.7724 37.6325 53.459 31.1063 46.5634 30.5728C44.2454 30.5728 42.1999 31.8773 41.1511 33.8158C40.3421 35.3111 39.0285 36.7705 37.3284 36.7705C35.6282 36.7705 34.2109 35.3713 34.626 33.7226C35.9799 28.3457 40.8305 24.375 46.5634 24.375Z"
      fill="#8CC640"
    />
  </svg>
);
