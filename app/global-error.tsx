"use client";

import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ChevronDown, ChevronUp, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const isDevelopment = process.env.NODE_ENV === "development";

  return (
    <html>
      <body className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-2xl space-y-4">
          <Alert variant="destructive" className="border-destructive">
            <AlertTriangle className="h-5 w-5" />
            <AlertTitle className="text-lg font-semibold">Something went wrong!</AlertTitle>
            <AlertDescription className="mt-2 space-y-3">
              <p>
                An unexpected error occurred. Please try again, or contact support if the problem
                persists.
              </p>

              {error.message && (
                <div className="mt-3">
                  <p className="font-medium text-sm mb-1">Error Message:</p>
                  <p className="text-sm font-mono bg-destructive/10 p-2 rounded border border-destructive/20 break-words">
                    {error.message}
                  </p>
                </div>
              )}

              {error.digest && (
                <div className="mt-2">
                  <p className="font-medium text-sm mb-1">Error ID:</p>
                  <p className="text-sm font-mono bg-destructive/10 p-2 rounded border border-destructive/20">
                    {error.digest}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Please include this ID when contacting support.
                  </p>
                </div>
              )}

              {(isDevelopment || showDetails) && error.stack && (
                <div className="mt-3">
                  <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="flex items-center gap-2 text-sm font-medium hover:underline"
                  >
                    {showDetails ? (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        Hide Stack Trace
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        Show Stack Trace
                      </>
                    )}
                  </button>
                  {showDetails && (
                    <pre className="mt-2 text-xs font-mono bg-destructive/10 p-3 rounded border border-destructive/20 overflow-auto max-h-64 whitespace-pre-wrap break-words">
                      {error.stack}
                    </pre>
                  )}
                </div>
              )}

              {!isDevelopment && !error.stack && (
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="flex items-center gap-2 text-sm font-medium hover:underline mt-2"
                >
                  {showDetails ? (
                    <>
                      <ChevronUp className="h-4 w-4" />
                      Hide Details
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-4 w-4" />
                      Show Details
                    </>
                  )}
                </button>
              )}

              <div className="space-y-3 pt-2">
                <div className="flex flex-wrap gap-3">
                  <Button onClick={() => reset()} className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => (window.location.href = "/")}
                    className="gap-2"
                  >
                    Go to Homepage
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Still having issues?{" "}
                  <button
                    onClick={() => window.location.reload()}
                    className="underline hover:text-foreground transition-colors font-medium"
                  >
                    Reload the page
                  </button>
                </p>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      </body>
    </html>
  );
}
