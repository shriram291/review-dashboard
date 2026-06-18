"use client";

import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface AnalyzeButtonProps {
  onComplete: () => void;
}

export function AnalyzeButton({ onComplete }: AnalyzeButtonProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/v1/reviews/analyze", { method: "POST" });
      const data = await res.json();

      if (res.status === 429) {
        toast.warning(
          data.error || "Rate limit exceeded. Wait a minute and try again."
        );
        return;
      }

      if (!res.ok) {
        toast.error(data.error || "Failed to analyze reviews");
        return;
      }

      if (data.analyzed === 0 && !data.total) {
        toast.info("All reviews already have sentiment analysis.");
      } else if (data.analyzed > 0) {
        toast.success(data.message);
        onComplete();
      } else {
        toast.warning("No reviews could be analyzed. Check server logs.");
      }
    } catch {
      toast.error("Failed to connect to the analysis service.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Button
      onClick={handleAnalyze}
      disabled={isAnalyzing}
      variant="outline"
      className="gap-2"
    >
      {isAnalyzing ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="h-4 w-4" />
      )}
      {isAnalyzing ? "Analyzing..." : "Analyze Sentiment"}
    </Button>
  );
}
