import { ReactNode } from "react";
import { cn } from "@/lib/utils";

const BentoGrid = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[22rem] grid-cols-3 gap-4",
        className,
      )}
    >
      {children}
    </div>
  );
};

const BentoCard = ({
  name,
  className,
  background,
  icon,
  description,
}: {
  name: string;
  className?: string;
  background?: ReactNode;
  icon: ReactNode;
  description: string;
}) => (
  <div
    className={cn(
      "group relative col-span-3 flex flex-col justify-between overflow-hidden rounded-xl",
      "bg-[#13131F]/60 backdrop-blur-md border border-[#2A2A3D]",
      "hover:border-[#6366F1]/40 hover:shadow-[0_0_24px_rgba(99,102,241,0.1)]",
      "transition-all duration-300",
      className,
    )}
  >
    {background && <div>{background}</div>}
    <div className="pointer-events-none z-10 flex transform-gpu flex-col gap-3 p-6 transition-all duration-300 group-hover:-translate-y-4">
      <div className="h-12 w-12 origin-left transform-gpu text-[#6366F1] transition-all duration-300 ease-in-out group-hover:scale-75">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-[#E8E8F0]">
        {name}
      </h3>
      <p className="max-w-lg text-[#8888A0] text-sm leading-relaxed">{description}</p>
    </div>

    <div className="pointer-events-none absolute inset-0 transform-gpu transition-all duration-300 group-hover:bg-[#6366F1]/[.03]" />
  </div>
);

export { BentoCard, BentoGrid };
