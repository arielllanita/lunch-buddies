"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "./ui/button";

type InputNumberProps = {
  value: number;
  onChange: (value: number) => void;
  max: number;
  min: number;
  disabledIncrement?: boolean;
  disabledDecrement?: boolean;
  disabled?: boolean;
};

export default function InputNumber({
  value,
  onChange,
  max,
  min,
  disabledIncrement = false,
  disabledDecrement = false,
  disabled = false,
}: InputNumberProps) {
  const onClickHandle = (type: "increment" | "decrement") => {
    const currentValue = type === "increment" ? value + 1 : value - 1;

    if (
      (type === "decrement" && currentValue < min) ||
      (type === "increment" && currentValue > max)
    ) {
      return;
    }

    onChange(currentValue);
  };

  return (
    <div className="flex items-center gap-0 w-fit border bg-background">
      <Button
        size={"icon"}
        variant={"outline"}
        className="rounded-none border-r border-y-0 border-l-0"
        onClick={() => onClickHandle("decrement")}
        disabled={disabledDecrement || disabled}
      >
        <Minus />
      </Button>
      <div className="px-4">
        <span>{value}</span>
      </div>
      <Button
        size={"icon"}
        variant={"outline"}
        className="rounded-none border-l border-y-0 border-r-0"
        onClick={() => onClickHandle("increment")}
        disabled={disabledIncrement || disabled}
      >
        <Plus />
      </Button>
    </div>
  );
}
