import * as React from "react";
import * as TogglePrimitive from "@radix-ui/react-toggle";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

/** Neubrutalism toggle chip: white when off, black with a blue shadow when on (.toggle in globals.css). */
const toggleVariants = cva("toggle", {
  variants: {
    variant: {
      default: "",
      outline: "",
    },
    size: { default: "h-9 px-3 text-xs", sm: "h-8 px-2.5 text-xs", lg: "h-10 px-4 text-sm" },
  },
  defaultVariants: { variant: "outline", size: "default" },
});

const Toggle = React.forwardRef<
  React.ElementRef<typeof TogglePrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>
>(({ className, variant, size, ...props }, ref) => (
  <TogglePrimitive.Root ref={ref} className={cn(toggleVariants({ variant, size, className }))} {...props} />
));
Toggle.displayName = TogglePrimitive.Root.displayName;

export { Toggle, toggleVariants };
