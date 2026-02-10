"use client";

import ImageWithFallback from "@/components/image-with-fallback";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { cn, priceFormat } from "@/lib/utils";
import { sentenceCase } from "change-case";
import { Minus, Plus } from "lucide-react";
import { useContext, useState } from "react";
import { HomepageContext } from "../_context/homepage-context";
import { MenuToday } from "../_context/homepage-reducer";

export default function DishContainer({
  menu: { dish, quantity, totalOrder, id },
}: {
  menu: MenuToday;
}) {
  const { state } = useContext(HomepageContext);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const isFreeFirstOrder =
    (state.userGroup?.isFreeForFirstMainOrder && dish.type === "MAIN") ||
    (state.userGroup?.isFreeForFirstSideOrder && dish.type === "SIDE");

  const isOutOfStock = totalOrder === quantity;

  const isUserHasOrdered = state.orders.length > 0;

  const isPriceCrashOut =
    !isUserHasOrdered &&
    isFreeFirstOrder &&
    ((!state.isFreeMainDishInCart && dish.type === "MAIN") ||
      (!state.isFreeSideDishInCart && dish.type === "SIDE"));

  return (
    <>
      <article
        className={cn(
          "group flex flex-col rounded-lg border shadow-lg hover:shadow-xl overflow-hidden",
          isOutOfStock && "grayscale cursor-not-allowed",
        )}
        role="button"
        onClick={() => {
          if (isOutOfStock) return;
          setIsDialogOpen(true);
        }}
      >
        <div className="relative flex items-center justify-center h-[20rem] overflow-hidden">
          <ImageWithFallback
            src={`/api${dish.imgUrl}`}
            alt={dish.name}
            fill
            className="object-cover transition-transform duration-300 transform group-hover:scale-110"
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
              <div className="w-fit opacity-0 invisible transition-opacity duration-300 ease-in-out group-hover:opacity-100 group-hover:visible">
                <Button size={"icon"} className="rounded-full p-6">
                  <Plus />
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-black p-3 flex-1 flex flex-col justify-between">
          <h2 className="text-white font-bold text-lg">{dish.name}</h2>

          <div>
            <div className="flex items-center justify-between gap-1 mt-3">
              <span
                className={cn(
                  "text-primary font-bold text-sm 2xl:text-lg",
                  isPriceCrashOut && "line-through",
                )}
              >
                {priceFormat(dish.sellingPrice)}
              </span>

              {isFreeFirstOrder && (
                <span className="text-orange-500 italic font-bold text-sm 2xl:text-lg">
                  FREE for first order
                </span>
              )}

              <div className="flex items-center gap-1 text-white">
                <MenuCakeSvg />
                <span className="text-sm">{sentenceCase(dish.type)} Dish</span>
              </div>
            </div>

            <Progress
              value={quantity - totalOrder}
              max={quantity}
              className="h-2 w-[70%] mt-2 mb-1"
            />

            <div className="flex items-center justify-between">
              <span className="text-white text-xs">{quantity - totalOrder} meal/s left</span>
              <span className="self-end text-primary text-xs">Supplier: {dish.supplier.name}</span>
            </div>
          </div>
        </div>
      </article>

      <ViewOrderModal isOpen={state.orders.length > 0 && isDialogOpen} onClose={setIsDialogOpen} />

      <AddToCartBtn
        isDialogOpen={state.orders.length === 0 && isDialogOpen} // Open add to cart modal only if user has no placed order
        setIsDialogOpen={setIsDialogOpen}
        menu={{ dish, id, quantity }}
        isPriceCrashOut={isPriceCrashOut ?? false}
      />
    </>
  );
}

function ViewOrderModal(prop: { isOpen: boolean; onClose: (x: boolean) => void }) {
  const { dispatch } = useContext(HomepageContext);

  return (
    <Dialog open={prop.isOpen} onOpenChange={prop.onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>You have already submitted your order</DialogTitle>
          <DialogDescription>
            To view or update your order click the button below.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button
              className="w-full"
              onClick={() => {
                prop.onClose(false);
                dispatch({ type: "SET_OPEN_DIALOGS", payload: { order: true, cart: false } });
              }}
            >
              View My Order
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type AddToCartBtnProps = {
  menu: Pick<MenuToday, "id" | "dish" | "quantity">;
  isPriceCrashOut: boolean;
  isDialogOpen: boolean;
  setIsDialogOpen: (isOpen: boolean) => void;
};

function AddToCartBtn({ menu, isPriceCrashOut, isDialogOpen, setIsDialogOpen }: AddToCartBtnProps) {
  const { state, dispatch } = useContext(HomepageContext);

  const [orderNote, setOrderNote] = useState("");
  const [isNoteExpanded, setIsNoteExpanded] = useState(false);

  const isFreeForFirstMainOrder = state.userGroup?.isFreeForFirstMainOrder ?? false;
  const isFreeForFirstSideOrder = state.userGroup?.isFreeForFirstSideOrder ?? false;

  const onAddToCart = () => {
    const isFreeMainDishApplicable =
      menu.dish.type === "MAIN" && !state.isFreeMainDishInCart && isFreeForFirstMainOrder;

    const isFreeSideDishApplicable =
      menu.dish.type === "SIDE" && !state.isFreeSideDishInCart && isFreeForFirstSideOrder;

    const discount =
      isFreeMainDishApplicable || isFreeSideDishApplicable ? menu.dish.sellingPrice : 0;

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
    dispatch({ type: "SET_OPEN_DIALOGS", payload: { cart: true } });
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
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
              DISCLAIMER: The image above is for presentation purposes only. The actual food item
              may vary.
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
                  isPriceCrashOut && "line-through",
                )}
              >
                {priceFormat(menu.dish.sellingPrice)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1" role="button" onClick={onCollapseNote}>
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

function MenuCakeSvg() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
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
  );
}
