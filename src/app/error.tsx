"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
        <AlertTriangle className="h-12 w-12" />
      </div>
      <h1 className="font-heading text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        An unexpected error occurred. Please try again.
        {error.digest && <span className="mt-1 block text-xs">Error ID: {error.digest}</span>}
      </p>
      <Button onClick={reset} className="mt-8">
        <RefreshCw className="me-2 h-4 w-4" /> Try Again
      </Button>
    </div>
  );
}
