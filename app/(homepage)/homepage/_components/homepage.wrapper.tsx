"use client";

import React, { useContext } from "react";
import { HomepageContext } from "../_context/homepage.context";
import DishContainer from "./dish_container";
import { cn } from "@/lib/utils";

export default function HomepageWrapper() {
  const { state } = useContext(HomepageContext);

  const mainDish = state.menu.filter(({ dish: { type } }) => type === "MAIN");
  const sideDish = state.menu.filter(({ dish: { type } }) => type === "SIDE");
  const extraDish = state.menu.filter(({ dish: { type } }) => type === "EXTRA");

  return (
    <>
      {mainDish.length > 0 && (
        <section className="px-5 sm:px-16 py-5">
          <h2 className="text-3xl font-bold">Main Dish</h2>
          <p className="text-primary mb-5">with Rice</p>

          <GridWrapper>
            {mainDish.map((menu) => (
              <DishContainer key={menu.id} menu={menu} />
            ))}
          </GridWrapper>
        </section>
      )}

      {sideDish.length > 0 && (
        <section className="px-5 sm:px-16 py-5 bg-slate-50">
          <h2 className="text-3xl font-bold">Side Dish</h2>
          <p className="text-primary mb-5">{sideDish.length} meal/s listed</p>

          <GridWrapper>
            {sideDish.map((menu) => (
              <DishContainer key={menu.id} menu={menu} />
            ))}
          </GridWrapper>
        </section>
      )}

      {extraDish.length > 0 && (
        <section className={cn("px-5 sm:px-16 py-5", sideDish.length < 1 && "bg-slate-50")}>
          <h2 className="text-3xl font-bold">Extra Dish</h2>
          <p className="text-primary mb-5">{extraDish.length} meal/s listed</p>

          <GridWrapper>
            {extraDish.map((menu) => (
              <DishContainer key={menu.id} menu={menu} />
            ))}
          </GridWrapper>
        </section>
      )}
    </>
  );
}

function GridWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
      {children}
    </div>
  );
}
