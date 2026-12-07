import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-primary-fill text-primary-foreground hover:bg-primary-fill/90",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border-2 bg-transparent shadow-xs hover:bg-accent/10 dark:bg-transparent dark:border-foreground/70 dark:hover:bg-foreground/10",
        secondary:
          "bg-secondary-fill text-secondary-foreground hover:bg-secondary-fill/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
        // Light mode: solid black. Dark mode: inverts to a warm off-white pill (foreground token).
        black:
          "bg-black text-white hover:bg-black/70 dark:bg-foreground dark:text-background dark:hover:bg-foreground/85",
        // Light mode: solid white. Dark mode: soft off-white outline, the pair to the inverted `black` variant.
        white:
          "bg-white text-black hover:bg-white/70 dark:bg-transparent dark:text-foreground dark:ring-2 dark:ring-inset dark:ring-foreground/70 dark:hover:bg-foreground/10",
      },
      size: {
        default: "h-9 px-6 py-2 has-[>svg]:px-3",
        sm: "h-8 gap-1.5 px-4 has-[>svg]:px-2.5",
        lg: "h-14 px-10 sm:px-14 has-[>svg]:px-4",
        xl: "px-12 py-5 has-[>svg]:px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
