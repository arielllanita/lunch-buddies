import { clsx, type ClassValue } from "clsx";
import { isValid } from "date-fns/isValid";
import { format } from "date-fns/format";
import { parse } from "date-fns/parse";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Validate date string format for yyyy-MM-dd
 */
export function isValidDateFormat(dateString: string) {
  const parsedDate = parse(dateString, "yyyy-MM-dd", new Date());

  return isValid(parsedDate) && dateString === format(parsedDate, "yyyy-MM-dd");
}

export function priceFormat(price: number) {
  const intl = new Intl.NumberFormat("en", { style: "currency", currency: "PHP" });
  return intl.format(price);
}
