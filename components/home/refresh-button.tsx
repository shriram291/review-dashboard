"use client";

import { RefreshCw } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { refreshReviewsAction } from "@/actions/reviewActions";
import { Button } from "@/components/ui/button";

export default function RefreshButton() {
  const [isPending, startTransition] = React.useTransition();

  const handleRefresh = () => {
    startTransition(async () => {
      try {
        const result = await refreshReviewsAction();

        if (result.success) {
          if (result.insertedCount > 0) {
            toast.success(
              `Successfully synced! Ingested ${result.insertedCount} new reviews.`,
              {
                description: `Total checked: ${result.totalFetched} reviews.`,
              },
            );
          } else {
            toast.info("Database is up-to-date.", {
              description: "No new reviews were found on Amazon.",
            });
          }

          if (result.fallbackCount > 0) {
            toast.warning("Some sources returned fallback data.", {
              description: `${result.fallbackCount} product(s) used mock data due to Amazon blocking.`,
            });
          }
        } else {
          toast.error("Review synchronization failed.", {
            description: result.warnings[0] || "Unknown error occurred.",
          });
        }
      } catch (error) {
        toast.error("An error occurred during synchronization.", {
          description:
            (error as Error).message || "Failed to trigger server action.",
        });
      }
    });
  };

  return (
    <Button
      onClick={handleRefresh}
      disabled={isPending}
      className="gap-2 shadow-sm font-medium"
      variant="default"
    >
      <RefreshCw
        data-icon="inline-start"
        className={`size-4 ${isPending ? "animate-spin" : ""}`}
      />
      {isPending ? "Syncing..." : "Sync Reviews"}
    </Button>
  );
}
