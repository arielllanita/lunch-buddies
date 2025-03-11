"use client";

import ImageWithFallback from "@/components/image_with_fallback";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { sentenceCase } from "change-case";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import Image from "next/image";
import { useContext, useState } from "react";
import { HomepageContext } from "../_context/homepage.context";
import { MenuToday } from "../_context/homepage.reducer";

export default function DishContainer({
  menu: { dish, quantity, totalOrder, id },
}: {
  menu: MenuToday;
}) {
  const { state } = useContext(HomepageContext);

  const isFreeFirstOrder =
    (dish.supplier.isFreeMainDish && dish.type === "MAIN") ||
    (dish.supplier.isFreeSideDish && dish.type === "SIDE");

  const isOutOfStock = totalOrder === quantity;

  const isUserHasOrdered = state.orders.length > 0;

  const isPriceCrashOut =
    !isUserHasOrdered &&
    isFreeFirstOrder &&
    ((!state.isFreeMainDishInCart && dish.type === "MAIN") ||
      (!state.isFreeSideDishInCart && dish.type === "SIDE"));

  return (
    <article
      className={cn(
        "rounded-lg border overflow-hidden",
        isOutOfStock && "grayscale cursor-not-allowed"
      )}
    >
      <div className="group relative flex items-center justify-center h-[20rem] overflow-hidden">
        <ImageWithFallback
          src={`/api${dish.imgUrl}`}
          alt={dish.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          fallbackSrc="/images/default-dish-img.jpg"
        />

        <div className="absolute left-3 top-3 flex flex-col space-y-2">
          {dish.tags.split(",").map((item) => {
            const tag = item.trim();
            if (tag === "") return null;
            return (
              <p
                key={tag}
                className="bg-primary text-primary-foreground px-3 py-2 rounded-xl opacity-75 w-fit"
              >
                {tag}
              </p>
            );
          })}
        </div>

        <div className="absolute z-40">
          {isOutOfStock ? (
            <SoldOutBanner />
          ) : (
            <AddToCartBtn menu={{ dish, id, quantity }} isPriceCrashOut={isPriceCrashOut} />
          )}
        </div>
      </div>

      <div className="bg-black p-3">
        <h2 className="text-white font-bold text-lg">{dish.name}</h2>

        <div className="flex items-center justify-between gap-1 mt-3">
          <p
            className={cn(
              "text-primary font-bold text-sm 2xl:text-lg",
              isPriceCrashOut && "line-through"
            )}
          >
            &#8369;{dish.price.toFixed(2)}
          </p>

          {isFreeFirstOrder && (
            <p className="text-orange-500 italic font-bold text-sm 2xl:text-lg">
              FREE for first order
            </p>
          )}

          <div className="flex items-center gap-1 text-white">
            <svg
              width="11"
              height="11"
              viewBox="0 0 11 11"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 3C6.82843 3 7.5 2.32843 7.5 1.5C7.5 0.671573 6.82843 0 6 0C5.17157 0 4.5 0.671573 4.5 1.5C4.5 2.32843 5.17157 3 6 3Z"
                fill="white"
              />
              <path
                d="M0.75 4.5C0.335786 4.5 0 4.83579 0 5.25C0 5.66421 0.335786 6 0.75 6H11.25C11.6642 6 12 5.66421 12 5.25C12 4.83579 11.6642 4.5 11.25 4.5H0.75Z"
                fill="white"
              />
              <path
                d="M0 8.25C0 7.83579 0.335786 7.5 0.75 7.5H11.25C11.6642 7.5 12 7.83579 12 8.25C12 8.66421 11.6642 9 11.25 9H0.75C0.335786 9 0 8.66421 0 8.25Z"
                fill="white"
              />
              <path
                d="M0.75 10.5C0.335786 10.5 0 10.8358 0 11.25C0 11.6642 0.335786 12 0.75 12H11.25C11.6642 12 12 11.6642 12 11.25C12 10.8358 11.6642 10.5 11.25 10.5H0.75Z"
                fill="white"
              />
            </svg>
            <span className="text-sm">{sentenceCase(dish.type)} Dish</span>
          </div>
        </div>

        <Progress value={quantity - totalOrder} max={quantity} className="h-2 w-[70%] mt-2 mb-1" />

        <div className="flex items-center justify-between">
          <span className="text-white text-xs">{quantity - totalOrder} meal/s left</span>

          <span className="self-end text-primary text-xs">Supplier: {dish.supplier.name}</span>
        </div>
      </div>
    </article>
  );
}

function AddToCartBtn({
  menu,
  isPriceCrashOut,
}: {
  menu: Pick<MenuToday, "id" | "dish" | "quantity">;
  isPriceCrashOut: boolean;
}) {
  const { state, dispatch } = useContext(HomepageContext);

  const [orderNote, setOrderNote] = useState("");
  const [isNoteExpanded, setIsNoteExpanded] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewCartOpen, setIsViewCartOpen] = useState(false);

  const onAddToCart = () => {
    const isFreeMainDishApplicable =
      menu.dish.type === "MAIN" && !state.isFreeMainDishInCart && menu.dish.supplier.isFreeMainDish;

    const isFreeSideDishApplicable =
      menu.dish.type === "SIDE" && !state.isFreeSideDishInCart && menu.dish.supplier.isFreeSideDish;

    const discount = isFreeMainDishApplicable || isFreeSideDishApplicable ? menu.dish.price : 0;

    dispatch({
      type: "ADD_TO_CART",
      payload: {
        dish: menu.dish,
        id: menu.id,
        note: orderNote,
        orderQuantity: 1,
        quantity: menu.quantity,
        discount,
      },
    });

    onDialogClose();
    setIsViewCartOpen(true);
  };

  const onCollapseNote = () => {
    setIsNoteExpanded((x) => !x);
    setOrderNote("");
  };

  const onDialogClose = () => {
    setOrderNote("");
    setIsNoteExpanded(false);
    setIsDialogOpen(false);
  };

  return (
    <>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <div className="w-fit opacity-0 invisible transition-opacity duration-300 ease-in-out group-hover:opacity-100 group-hover:visible">
            <Button size={"icon"} className="rounded-full p-6">
              <Plus />
            </Button>
          </div>
        </DialogTrigger>
        <DialogContent className="p-0 border-none overflow-hidden">
          <div className="relative h-[20rem] overflow-hidden">
            <ImageWithFallback
              src={`/api${menu.dish.imgUrl}`}
              alt={menu.dish.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              fallbackSrc="/images/default-dish-img.jpg"
            />
          </div>

          <div className="p-6 pt-0 grid gap-4">
            <Alert className="bg-[color:#F3F9EC] border-none rounded-none">
              <AlertDescription>
                DISCLAIMER: Image on above are for presentation purposes only. Actual food item may
                vary.
              </AlertDescription>
            </Alert>

            <div className="flex flex-col sm:flex-row items-center">
              <div className="grow">
                <DialogHeader>
                  <DialogTitle>{menu.dish.name}</DialogTitle>
                  <DialogDescription />
                </DialogHeader>
              </div>

              <div className="flex-none">
                <span
                  className={cn(
                    "text-primary font-bold text-base",
                    isPriceCrashOut && "line-through"
                  )}
                >
                  &#8369;{menu.dish.price.toFixed(2)}
                </span>
              </div>
            </div>

            <div
              className="flex items-center gap-1 cursor-pointer"
              role="button"
              onClick={onCollapseNote}
            >
              {isNoteExpanded ? (
                <Minus size={18} className="text-muted-foreground" />
              ) : (
                <Plus size={18} className="text-muted-foreground" />
              )}
              <span className="text-sm text-muted-foreground">Special instructions (optional)</span>
            </div>
            {isNoteExpanded && (
              <Textarea
                onChange={(e) => setOrderNote(e.target.value)}
                value={orderNote}
                placeholder="Special requests are subject to the restaurant's approval. Tell us here!"
              />
            )}
            <DialogFooter>
              <DialogClose asChild>
                <Button variant={"outline"}>Cancel</Button>
              </DialogClose>

              <Button onClick={onAddToCart}>
                Add to My Cart <Plus />
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <ViewCartOrContinueOrder isOpen={isViewCartOpen} onClose={() => setIsViewCartOpen(false)} />
    </>
  );
}

function ViewCartOrContinueOrder(props: { isOpen: boolean; onClose: () => void }) {
  const { dispatch } = useContext(HomepageContext);

  const onViewCart = () => {
    props.onClose();
    dispatch({ type: "SET_OPEN_DIALOGS", payload: { cart: true } });
  };

  return (
    <AlertDialog open={props.isOpen} onOpenChange={props.onClose}>
      <AlertDialogContent className="border-none">
        <div className="flex justify-center">
          <Image
            src={"/svg/check.svg"}
            width={50}
            height={50}
            alt="Question"
            className="w-auto h-auto"
          />
        </div>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center">
            Your order has been successfully added to your cart!
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            Ready to check out or continue shopping?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            onClick={props.onClose}
            className="border-primary text-primary hover:text-primary hover:bg-secondary/10"
          >
            Continue Order
          </AlertDialogCancel>
          <AlertDialogAction onClick={onViewCart}>
            View My Cart <ShoppingCart />
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SoldOutBanner() {
  return (
    <div className="rounded-full py-16 px-3 bg-primary text-center">
      <h1 className="text-3xl font-bold text-white">SOLD OUT</h1>
      <p className="italic text-white">This item is out of stock</p>
    </div>
  );
}
