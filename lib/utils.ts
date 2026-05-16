import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, locale: string = 'en'): string {
  const formatter = new Intl.NumberFormat(locale === 'my' ? 'my-MM' : 'en-US', {
    style: 'decimal',
    minimumFractionDigits: 0,
  });
  const suffix = locale === 'my' ? ' ကျပ်' : ' Ks';
  return `${formatter.format(amount)}${suffix}`;
}

export function formatPhone(phone: string): string {
  // Simple format +95 9XXX XXXXXX
  return phone.replace(/(\+95)(\d)(\d{3})(\d+)/, "$1 $2 $3 $4");
}
