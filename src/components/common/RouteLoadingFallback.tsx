import { forwardRef, memo } from "react";
import {
  DashboardSkeleton,
  TableSkeleton,
  FormSkeleton,
  ListSkeleton,
  CardSkeleton,
  EstoqueSkeleton,
  SkeletonPulse,
} from "./PageSkeleton";
import { LoadingFallback } from "./LoadingFallback";

type PageType = "dashboard" | "estoque" | "hub" | "table" | "form" | "list" | "card" | "default";

interface RouteLoadingFallbackProps {
  type?: PageType;
}

/**
 * Route-specific loading fallback that shows contextual skeletons
 * based on the type of page being loaded.
 */
import { motion } from "framer-motion";

export const RouteLoadingFallback = memo(
  forwardRef<HTMLDivElement, RouteLoadingFallbackProps>(function RouteLoadingFallback(
    { type = "default" },
    ref
  ) {
    const content = (() => {
      switch (type) {
        case "dashboard":
          return <DashboardSkeleton />;
        case "hub":
          return (
            <div className="space-y-6 p-4 md:p-6 lg:p-8">
              <div className="mb-6 flex items-center justify-between">
                <div className="space-y-2">
                  <SkeletonPulse className="h-8 w-48" />
                  <SkeletonPulse className="h-4 w-64" />
                </div>
                <SkeletonPulse className="h-10 w-40 rounded-xl" />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <SkeletonPulse className="h-32 rounded-xl" />
                <SkeletonPulse className="h-32 rounded-xl" />
                <SkeletonPulse className="h-32 rounded-xl" />
              </div>
              <div className="space-y-4 pt-4">
                <SkeletonPulse className="h-6 w-32" />
                {Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonPulse key={i} className="h-20 w-full rounded-xl" />
                ))}
              </div>
            </div>
          );
        case "estoque":
          return <EstoqueSkeleton />;
        case "table":
          return <TableSkeleton />;
        case "form":
          return <FormSkeleton />;
        case "list":
          return (
            <div className="p-4">
              <ListSkeleton />
            </div>
          );
        case "card":
          return (
            <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 lg:grid-cols-3">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          );
        default:
          return <LoadingFallback />;
      }
    })();

    // U-064: `type` vem de prop e nao muda em vida — AnimatePresence aqui nunca
    // teve o que animar na saida; so o motion.div de entrada importa.
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, scale: 0.995 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: 0.2,
          ease: "easeOut",
        }}
        className="w-full will-change-transform"
      >
        {content}
      </motion.div>
    );
  })
);
