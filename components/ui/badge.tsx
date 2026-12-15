import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

/** Flat, outlined label. Black text on every fill; white text only on black. */
const badgeVariants = cva(
  "inline-flex items-center gap-1 border-2 border-black px-2 py-0.5 text-xs font-bold uppercase tracking-wide",
  {
    variants: {
      variant: {
        default: "bg-nb-yellow text-black",
        secondary: "bg-nb-paper text-black",
        outline: "bg-white text-black normal-case tracking-normal",
        dark: "bg-black text-white",
        blue: "bg-nb-blue text-black",
        red: "bg-nb-red text-black",
        green: "bg-nb-green text-black",
        orange: "bg-nb-orange text-black",
      },
    },
    defaultVariants: { variant: "secondary" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
