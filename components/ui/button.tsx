import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

/**
 * Neubrutalism button. The look lives in globals.css (.button and its
 * colour modifiers: thick black border, hard offset shadow, lift on hover,
 * press-down on active); this component only picks the variant and size.
 * Black text on every colour fill, white text only on the black default.
 */
const buttonVariants = cva("button whitespace-nowrap text-sm", {
  variants: {
    variant: {
      default: "",
      dark: "",
      secondary: "button-yellow",
      yellow: "button-yellow",
      outline: "button-white",
      blue: "button-blue",
      red: "button-red",
      green: "button-green",
      ghost: "button-ghost",
    },
    size: {
      default: "h-11 px-4",
      sm: "h-9 border-[3px] px-3 text-xs",
      lg: "h-12 px-6 text-base",
      icon: "h-10 w-10 border-[3px] p-0",
      iconLg: "h-12 w-12 border-[3px] p-0 text-lg",
      iconXl: "h-16 w-16 p-0 text-xl",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
