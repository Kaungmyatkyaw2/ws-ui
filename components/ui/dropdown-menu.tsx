'use client';

import * as React from "react"
import { cn } from "@/lib/utils"

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <div className="relative inline-block text-left" onBlur={() => setTimeout(() => setIsOpen(false), 200)}>
      {React.Children.map(children, child => {
        if (React.isValidElement(child) && (child.type as any).displayName === "DropdownMenuTrigger") {
          return React.cloneElement(child as any, { onClick: () => setIsOpen(!isOpen) });
        }
        if (isOpen && React.isValidElement(child) && (child.type as any).displayName === "DropdownMenuContent") {
          return child;
        }
        return null;
      })}
    </div>
  );
}

export function DropdownMenuTrigger({ children, onClick, asChild }: { children: React.ReactNode; onClick?: () => void; asChild?: boolean }) {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as any, { onClick });
  }
  return <div onClick={onClick}>{children}</div>
}
(DropdownMenuTrigger as any).displayName = "DropdownMenuTrigger";

export function DropdownMenuContent({ className, children, align = "end" }: { className?: string; children: React.ReactNode; align?: "start" | "end" }) {
  return (
    <div className={cn(
      "absolute z-50 mt-2 w-56 rounded-md border bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none animate-in fade-in zoom-in-95 duration-200",
      align === "end" ? "right-0" : "left-0",
      className
    )}>
      <div className="py-1" role="menu" aria-orientation="vertical">
        {children}
      </div>
    </div>
  )
}
(DropdownMenuContent as any).displayName = "DropdownMenuContent";

export function DropdownMenuItem({ className, children, onClick }: { className?: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      className={cn(
        "flex w-full items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors",
        className
      )}
      onClick={onClick}
      role="menuitem"
    >
      {children}
    </button>
  )
}

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <div className={cn("-mx-1 my-1 h-px bg-slate-100", className)} />
}

