import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default: "bg-[#6366F1] text-[#ffffff] hover:bg-[#5558E0] rounded-full shadow-none border border-transparent font-medium",
        destructive:
          "bg-rose-600 text-white hover:bg-rose-700 rounded-full",
        outline:
          "border border-[#E8E8F0] bg-transparent text-[#E8E8F0] hover:bg-[#1C1C2E] rounded-full",
        secondary:
          "bg-[#1C1C2E] text-[#E8E8F0] hover:bg-[#323244] rounded-full border border-[#2A2A3D]/20",
        ghost: "bg-transparent text-[#E8E8F0] hover:bg-[#1C1C2E] rounded-full border border-transparent",
        link: "text-[#E8E8F0] underline-offset-4 hover:underline p-0 h-auto bg-transparent border-none rounded-none",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 rounded-full px-4 text-xs",
        lg: "h-12 rounded-full px-7 text-base",
        icon: "h-10 w-10 rounded-full p-0 flex items-center justify-center",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };


