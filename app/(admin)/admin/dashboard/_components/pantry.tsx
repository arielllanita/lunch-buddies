"use client";

import { createMenu, getMenus, removeMenuByDate, updateMenu } from "@/actions/menu.actions";
import { DatePickerWithPresets } from "@/components/date-picker-with-presets";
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
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { capitalCase } from "change-case";
import { endOfDay } from "date-fns/endOfDay";
import { startOfDay } from "date-fns/startOfDay";
import { Minus, Plus } from "lucide-react";
import { Dispatch, useContext, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { DashboardContext } from "../_context/dashboard-context";
import { IDashboardAction, IDashboardState } from "../_context/dashboard-reducer";
import CutoffTime from "./cutoff";
import TimeSwitch from "./time-switch";
import { getGroups } from "@/actions/group.action";

export default function Pantry() {
  const { state, dispatch } = useContext(DashboardContext);

  const [date, setDate] = useState<Date | undefined>(new Date());

  const pantryFromDb = useRef<{ dishId: string; menuId: string }[]>([]);

  // Check if pantry is already set
  useEffect(() => {
    (async () => {
      if (!date) return;

      const menus = await getMenus({ date: { gte: startOfDay(date), lte: endOfDay(date) } });
      const isPantryAlreadyAdded = menus.length > 0;

      dispatch({ type: "IS_PANTRY_CLOSE", payload: isPantryAlreadyAdded });
      dispatch({ type: "CLEAR_PANTRY" });

      if (isPantryAlreadyAdded) {
        const dishes = menus.map((menu) => ({ ...menu.dish, dish_availability: menu.quantity }));
        pantryFromDb.current = menus.map((menu) => ({ dishId: menu.dish.id, menuId: menu.id }));
        dispatch({ type: "ADD_TO_PANTRY", payload: dishes });
      } else {
        pantryFromDb.current = [];
      }
    })();
  }, [date, dispatch, state.triggerFetch]);

  // Get group list
  useEffect(() => {
    (async () => {
      const res = await getGroups({ isActive: true });
      dispatch({ type: "ADD_GROUP", payload: res.map((x) => ({ id: x.id, name: x.name })) });
    })();
  }, [dispatch]);

  const handleUpdatePantry = () => {
    if (state.isPantryUpdating) dispatch({ type: "TRIGGER_FETCH" });
    dispatch({ type: "IS_PANTRY_UPDATING", payload: !state.isPantryUpdating });
    dispatch({ type: "IS_PANTRY_CLOSE", payload: !state.isPantryAlreadyAdded });
  };

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-4">
        <div className="flex justify-between">
          <h1 className="text-3xl">Pantry</h1>

          <div className="flex gap-2">
            <ClearPantryBtn state={state} dispatch={dispatch} date={date} />
            {(state.isPantryAlreadyAdded || state.isPantryUpdating) && (
              <Button
                variant={"outline"}
                className="border-primary text-primary hover:text-primary"
                onClick={handleUpdatePantry}
              >
                {state.isPantryUpdating ? "Cancel" : "Update"}
              </Button>
            )}
            <SubmitPantryBtn date={date} postAddedDishIds={pantryFromDb.current} />
          </div>
        </div>

        <div className="grid xl:grid-cols-3 gap-3">
          <DatePickerWithPresets date={date} setDate={setDate} />
          <CutoffTime />
          <TimeSwitch />
        </div>

        <ScrollArea className="h-[30rem]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Dish Name</TableHead>
                <TableHead></TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.pantry.map((dish) => {
                const isDishAlreadyAdded = pantryFromDb.current.some((x) => x.dishId === dish.id);

                return (
                  <TableRow
                    key={dish.id}
                    className={
                      state.isPantryAlreadyAdded
                        ? "text-muted-foreground hover:bg-card hover:cursor-not-allowed"
                        : ""
                    }
                  >
                    <TableCell className="w-[20%]">{capitalCase(`${dish.type} Dish`)}</TableCell>
                    <TableCell>{dish.name}</TableCell>
                    <TableCell className="w-[20%]">
                      <InputNumber
                        value={dish.dish_availability}
                        max={Infinity}
                        min={1}
                        onChange={(availability) => {
                          // if pantry is updating and value is less than the current availability
                          if (state.isPantryUpdating && availability < dish.dish_availability) {
                            // dont decrement if dish is already submitted
                            if (isDishAlreadyAdded) return;
                          }
                          dispatch({
                            type: "EDIT_PANTRY",
                            payload: { ...dish, dish_availability: availability },
                          });
                        }}
                        disabledDecrement={state.isPantryAlreadyAdded || isDishAlreadyAdded}
                        disabled={state.isPantryAlreadyAdded}
                      />
                    </TableCell>
                    <TableCell className="w-[10%]">
                      <Button
                        size={"icon"}
                        variant={"ghost"}
                        onClick={() => {
                          if (isDishAlreadyAdded) return;
                          dispatch({ type: "REMOVE_FROM_PANTRY", payload: dish.id });
                        }}
                        disabled={state.isPantryAlreadyAdded || isDishAlreadyAdded}
                      >
                        <Minus className="text-primary" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function ClearPantryBtn({
  state,
  dispatch,
  date,
}: {
  state: IDashboardState;
  dispatch: Dispatch<IDashboardAction>;
  date?: Date;
}) {
  const [isOpenDialog, setIsOpenDialog] = useState(false);

  async function clearPantry() {
    if (state.isPantryAlreadyAdded) {
      if (!date) {
        toast.error("Please set the date");
        setIsOpenDialog(false);
        return;
      }

      const menus = await removeMenuByDate(date);

      if (menus.count > 0) {
        toast.success("Pantry removed successfully!");
        dispatch({ type: "TRIGGER_FETCH" });
      }
    } else {
      dispatch({ type: "CLEAR_PANTRY" });
    }
    setIsOpenDialog(false);
  }

  return (
    <Dialog open={isOpenDialog} onOpenChange={setIsOpenDialog}>
      <Button variant={"outline"} onClick={() => setIsOpenDialog(true)}>
        Clear
      </Button>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Clear pantry</DialogTitle>
          <DialogDescription>
            Are you sure you want to clear the pantry?{" "}
            {state.isPantryAlreadyAdded && (
              <span className="font-bold">All existing orders will be deleted as well</span>
            )}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"ghost"}>Cancel</Button>
          </DialogClose>
          <Button variant={"destructive"} onClick={clearPantry}>
            Yes, Proceed
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SubmitPantryBtn({
  date,
  postAddedDishIds,
}: {
  date?: Date;
  postAddedDishIds: { dishId: string; menuId: string }[];
}) {
  const { state, dispatch } = useContext(DashboardContext);
  const [isOpenDialog, setIsOpenDialog] = useState(false);
  const [isPending, startTransition] = useTransition();

  function submitPantry() {
    if (state.pantry.length < 1) {
      toast.error("Please add dish to your pantry");
      setIsOpenDialog(false);
      return;
    }

    if (!date) {
      toast.error("Please set the date");
      setIsOpenDialog(false);
      return;
    }

    startTransition(async () => {
      const newDish = state.pantry.filter((x) => !postAddedDishIds.some((y) => y.dishId === x.id));
      const oldDish = postAddedDishIds.map((x) => ({
        id: x.menuId,
        dish_availability: state.pantry.find((y) => y.id === x.dishId)!.dish_availability,
      }));

      if (newDish.length > 0) {
        await createMenu(
          newDish.map((x) => ({
            dishId: x.id,
            quantity: x.dish_availability,
            remainingQuantity: x.dish_availability,
            date,
          })),
        );
      }

      if (oldDish.length > 0) {
        await updateMenu(oldDish.map((x) => ({ id: x.id, quantity: x.dish_availability })));
      }

      dispatch({ type: "IS_PANTRY_UPDATING", payload: false });
      dispatch({ type: "IS_PANTRY_CLOSE", payload: true });
      dispatch({ type: "TRIGGER_FETCH" });
      setIsOpenDialog(false);
    });
  }

  return (
    <AlertDialog open={isOpenDialog}>
      <Button onClick={() => setIsOpenDialog(true)} disabled={state.isPantryAlreadyAdded}>
        {state.isPantryUpdating ? "Update Pantry" : "Add to Pantry"} <Plus />
      </Button>

      <AlertDialogContent className="sm:max-w-[425px]">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {state.isPantryUpdating ? "Update Pantry" : "Add to Pantry"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure do you want to {state.isPantryUpdating ? "update" : "add"} these dishes on
            your pantry?
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => setIsOpenDialog(false)} disabled={isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction loading={isPending} onClick={submitPantry}>
            Yes, Proceed
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
