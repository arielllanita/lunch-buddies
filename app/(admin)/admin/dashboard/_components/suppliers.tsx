"use client";

import { getDish } from "@/actions/dish.actions";
import { getSuppliers } from "@/actions/supplier.action";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { capitalCase } from "change-case";
import { debounce } from "lodash";
import { Plus, Search } from "lucide-react";
import { ChangeEvent, useContext, useEffect, useState } from "react";
import { DashboardContext } from "../_context/dashboard-context";

export default function Suppliers() {
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [dishNameFilter, setDishNameFilter] = useState<string>();

  const { state, dispatch } = useContext(DashboardContext);

  // Fetch suppliers
  useEffect(() => {
    (async () => {
      const suppliers = await getSuppliers({ isActive: true });
      dispatch({ type: "ADD_SUPPLIER", payload: suppliers });
    })();
  }, [dispatch]);

  // Reset selected supplier filter when pantry is updating
  useEffect(() => {
    if (state.pantry.length > 0) {
      setSelectedSupplier(state.pantry[0].supplierId);
    } else {
      setSelectedSupplier("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isPantryUpdating, state.isPantryAlreadyAdded]);

  // Fetch dish by supplier and dish name
  useEffect(() => {
    (async () => {
      if (!selectedSupplier) {
        dispatch({ type: "CLEAR_DISH" });
        return;
      }

      const res = await getDish({
        isActive: true,
        supplierId: selectedSupplier,
        supplier: { isActive: true },
        ...(dishNameFilter ? { name: { contains: dishNameFilter, mode: "insensitive" } } : {}),
      });

      dispatch({ type: "ADD_DISH", payload: res });
    })();
  }, [dispatch, selectedSupplier, dishNameFilter]);

  const handleSupplierChange = (value: string) => {
    setSelectedSupplier(value);
    dispatch({ type: "CLEAR_PANTRY" });
  };

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-4">
        <h1 className="text-3xl">Suppliers</h1>

        <div className="grid md:grid-cols-2 gap-3">
          <Select
            value={selectedSupplier}
            onValueChange={handleSupplierChange}
            disabled={state.isPantryAlreadyAdded || state.isPantryUpdating}
          >
            <SelectTrigger>
              <SelectValue placeholder="Supplier name" />
            </SelectTrigger>
            <SelectContent>
              {state.suppliers.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative">
            <div className="flex justify-center items-center w-10 h-full absolute left-0 top-0">
              <Search className="h-4 w-4 text-primary" />
            </div>

            <Input
              type="search"
              placeholder="Search"
              className="pl-10"
              onChange={debounce(function (e: ChangeEvent<HTMLInputElement>) {
                const value = e.target.value.trim() || undefined;
                setDishNameFilter(value);
              }, 1500)}
              disabled={state.isPantryAlreadyAdded}
            />
          </div>
        </div>

        <ScrollArea className="h-[30rem]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Dish Name</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.dishes.map((d) => (
                <TableRow key={d.id}>
                  <TableCell>{capitalCase(`${d.type} Dish`)}</TableCell>
                  <TableCell>{d.name}</TableCell>
                  <TableCell className="w-[10%]">
                    <Button
                      size={"icon"}
                      variant={"ghost"}
                      onClick={() => {
                        dispatch({
                          type: "ADD_TO_PANTRY",
                          payload: { ...d, dish_availability: 10 },
                        });
                      }}
                      disabled={state.isPantryAlreadyAdded}
                    >
                      <Plus className="text-primary" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
