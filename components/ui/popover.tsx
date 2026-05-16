'use client';

import * as React from "react"
import { cn } from "@/lib/utils"

export function Popover({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <div className="relative inline-block text-left">
      {React.Children.map(children, child => {
        if (React.isValidElement(child) && (child.type as any).displayName === "PopoverTrigger") {
          return React.cloneElement(child as any, { onClick: () => setIsOpen(!isOpen) });
        }
        if (isOpen && React.isValidElement(child) && (child.type as any).displayName === "PopoverContent") {
          return (
             <>
               <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
               {child}
             </>
          );
        }
        return null;
      })}
    </div>
  );
}

export function PopoverTrigger({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return <div onClick={onClick}>{children}</div>
}
(PopoverTrigger as any).displayName = "PopoverTrigger";

export function PopoverContent({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn(
      "absolute z-50 mt-2 w-72 rounded-md border bg-white p-4 shadow-md outline-none animate-in fade-in zoom-in-95 duration-200",
      className
    )}>
      {children}
    </div>
  )
}
(PopoverContent as any).displayName = "PopoverContent";

