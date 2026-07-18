"use client";

import Link from "next/link";
import { SearchX, ArrowLeft, Briefcase } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center space-y-6">
        {/* Logo */}
        <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-primary/10 text-primary mb-2">
          <SearchX className="size-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-5xl font-bold tracking-tight text-foreground">404</h1>
          <h2 className="text-lg font-semibold text-foreground">Page not found</h2>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
            Check the URL or head back to the dashboard.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Briefcase className="size-4" />
            Go to Dashboard
          </Link>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-muted text-muted-foreground text-sm font-medium hover:text-foreground hover:bg-muted/80 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Go Back
          </button>
        </div>

        {/* Decorative element */}
        <div className="relative pt-6">
          <div className="absolute inset-x-0 top-3 h-px bg-border" />
          <span className="relative inline-block px-3 text-[10px] text-muted-foreground bg-background">
            JobTracker
          </span>
        </div>
      </div>
    </div>
  );
}
