"use client";

import { cn } from "@/lib/utils";
import React, { useContext } from "react";
import { HomepageContext } from "./_context/homepage.context";
import { IHomepageState } from "./_context/homepage.reducer";
import DishContainer from "./_components/dish_container";
import { DishSectionSkeleton } from "./_components/dish_skeleton";

export default function PageClient() {
  const { state } = useContext(HomepageContext);

  // Show skeleton loading state
  if (state.isLoading) {
    return (
      <>
        <DishSectionSkeleton title="Main Dish" subtitle="with Rice" count={3} />
        <DishSectionSkeleton
          title="Extra Dish"
          className="bg-slate-50"
          subtitle="Loading..."
          count={3}
        />
      </>
    );
  }

  const getDishByType = (type: string) => state.menu.filter(({ dish }) => dish.type === type);

  const mainDish = getDishByType("MAIN");
  const sideDish = getDishByType("SIDE");
  const extraDish = getDishByType("EXTRA");

  return (
    <>
      <DishSection dishes={mainDish}>
        <h2 className="text-3xl font-bold">Main Dish</h2>
        <p className="text-primary mb-5">with Rice</p>
      </DishSection>

      <DishSection dishes={sideDish} className="bg-slate-50">
        <h2 className="text-3xl font-bold">Side Dish</h2>
        <p className="text-primary mb-5">{sideDish.length} meal/s listed</p>
      </DishSection>

      <DishSection dishes={extraDish} className={sideDish.length < 1 ? "bg-slate-50" : ""}>
        <h2 className="text-3xl font-bold">Extra Dish</h2>
        <p className="text-primary mb-5">{extraDish.length} meal/s listed</p>
      </DishSection>
    </>
  );
}

type DishSectionProps = React.HTMLAttributes<HTMLElement> & {
  dishes: IHomepageState["menu"];
};

function DishSection({ className, dishes, children, ...props }: DishSectionProps) {
  if (dishes.length < 1) return null;

  return (
    <section className={cn("px-5 sm:px-16 py-5", className)} {...props}>
      {children}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
        {dishes.map((menu) => (
          <DishContainer key={menu.id} menu={menu} />
        ))}
      </div>
    </section>
  );
}
