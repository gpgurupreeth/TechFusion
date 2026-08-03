import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-[12px] border border-[#70707d]/30 bg-[#1e1e2a] px-4 py-3 text-sm text-[#ededf3] placeholder:text-[#c3c3cc]/60 focus-visible:outline-none focus-visible:border-[#5266eb] focus-visible:ring-1 focus-visible:ring-[#5266eb] disabled:cursor-not-allowed disabled:opacity-50 resize-none transition-colors",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };


