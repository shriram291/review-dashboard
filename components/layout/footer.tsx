"use client";

import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-muted bg-background py-6 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground font-medium">
        <div className="flex items-center gap-1.5">
          <span>© {new Date().getFullYear()} AliveCore, Inc.</span>
          <span>•</span>
          <span>Internal Tooling</span>
        </div>
        <div className="flex items-center gap-1">
          <span>Built with Next.js 16, Drizzle, and Tailwind CSS</span>
          <Heart className="size-3 text-red-500 fill-red-500" />
        </div>
      </div>
    </footer>
  );
}
