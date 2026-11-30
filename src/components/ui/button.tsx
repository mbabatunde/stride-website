import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[transform,background-color,color,box-shadow] duration-200 ease-[var(--ease-out-quint)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-accent-fill text-on-accent shadow-[0_8px_24px_-8px_rgb(43_75_255/0.6)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-8px_rgb(43_75_255/0.7)]",
        secondary: "bg-surface text-foreground ring-1 ring-border hover:bg-surface-raised",
        ghost: "text-foreground hover:bg-surface-raised",
      },
      size: {
        default: "min-h-11 px-5 text-[0.9375rem]",
        sm: "min-h-11 px-4 text-sm",
        lg: "min-h-14 px-7 text-base",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { buttonVariants };
