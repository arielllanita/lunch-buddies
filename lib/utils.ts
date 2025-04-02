import { clsx, type ClassValue } from "clsx";
import { isValid } from "date-fns/isValid";
import { format } from "date-fns/format";
import { parse } from "date-fns/parse";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isValidDateFormat(dateString: string, dateFormat = "yyyy-MM-dd") {
  const parsedDate = parse(dateString, dateFormat, new Date());

  return isValid(parsedDate) && dateString === format(parsedDate, dateFormat);
}

export function priceFormat(price: number) {
  const intl = new Intl.NumberFormat("en", { style: "currency", currency: "PHP" });
  return intl.format(price);
}
