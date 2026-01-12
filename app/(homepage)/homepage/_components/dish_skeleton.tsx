import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function DishCardSkeleton() {
  return (
    <article className="group rounded-lg border shadow-lg overflow-hidden">
      {/* Image Section */}
      <div className="relative h-[20rem] bg-slate-200">
        <Skeleton className="w-full h-full" />

        {/* Tag Skeletons */}
        <div className="absolute left-3 top-3 flex flex-col space-y-2">
          <Skeleton className="h-9 w-20 rounded-xl" />
          <Skeleton className="h-9 w-16 rounded-xl" />
        </div>
      </div>

      {/* Footer Section */}
      <div className="bg-black p-3">
        {/* Title Skeleton */}
        <Skeleton className="h-6 w-3/4 mb-3 bg-slate-700" />

        {/* Price and Type Row */}
        <div className="flex items-center justify-between gap-1 mt-3">
          <Skeleton className="h-5 w-20 bg-slate-700" />
          <Skeleton className="h-5 w-24 bg-slate-700" />
        </div>

        {/* Progress Bar */}
        <Skeleton className="h-2 w-[70%] mt-2 mb-1 bg-slate-700" />

        {/* Meals Left and Supplier Row */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-24 bg-slate-700" />
          <Skeleton className="h-4 w-32 bg-slate-700" />
        </div>
      </div>
    </article>
  );
}

export function DishSectionSkeleton({
  title,
  subtitle,
  className,
  count = 6,
}: {
  title: string;
  subtitle: string;
  className?: string;
  count?: number;
}) {
  return (
    <section className={cn("px-5 sm:px-16 py-5", className)}>
      {/* Section Header */}
      <h2 className="text-3xl font-bold">{title}</h2>
      <p className="text-primary mb-5">{subtitle}</p>

      {/* Skeleton Grid */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
        {Array.from({ length: count }).map((_, index) => (
          <DishCardSkeleton key={index} />
        ))}
      </div>
    </section>
  );
}
