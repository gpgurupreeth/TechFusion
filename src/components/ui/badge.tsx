import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#6366F1]",
  {
    variants: {
      variant: {
        default:
          "border border-transparent bg-[#6366F1] text-white",
        secondary:
          "border border-[#2A2A3D]/30 bg-[#1C1C2E] text-[#E8E8F0]",
        destructive:
          "border border-transparent bg-rose-950/60 text-rose-300",
        outline: "border border-[#2A2A3D]/40 text-[#E8E8F0]",
        for: "border border-emerald-500/30 bg-emerald-950/40 text-emerald-300 font-medium",
        against: "border border-rose-500/30 bg-rose-950/40 text-rose-300 font-medium",
        neutral: "border border-amber-500/30 bg-amber-950/40 text-amber-300 font-medium",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };


