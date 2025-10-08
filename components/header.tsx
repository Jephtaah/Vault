"use client";

import Link from "next/link";
import { UserButton, SignedOut, SignInButton } from "@clerk/nextjs";
import { ThemeToggler } from "@/components/theme-toggler";
import { Button } from "@/components/ui/button";
export function Header() {
  return (
    <div className="flex justify-between items-center px-8 py-4 border-b border-border bg-background">
      <Link
        href="/"
        className="text-lg font-bold text-foreground hover:text-primary transition-colors"
      >
        <h1>Vault</h1>
      </Link>
      <div className="flex items-center gap-4">
        <ThemeToggler />
        <UserButton afterSignOutUrl="/" />
        <SignedOut>
          <Button variant="default" asChild>
            <SignInButton fallbackRedirectUrl="/dashboard" mode="modal">
              Sign In
            </SignInButton>
          </Button>
        </SignedOut>
      </div>
    </div>
  );
}
