import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/ui/status-badge";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandLogo href="/dashboard" />
        </div>

        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="space-y-2 text-center">
            <div className="flex justify-center">
              <StatusBadge label="Milestone 1 UI Placeholder" tone="info" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">
              Family Sign In
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              Individual authentication for Father, Mother, and Son will be
              enabled in a future milestone.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                disabled
                className="h-11 bg-muted/40 text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                disabled
                className="h-11 bg-muted/40 text-base"
              />
            </div>

            <div className="rounded-xl border border-border bg-secondary/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-foreground">
                <Lock className="size-3.5 text-primary" aria-hidden="true" />
                Project Foundation Only
              </div>
              This feature will be available in a later development milestone.
              No credentials are collected or stored yet.
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-3">
            <Button
              type="button"
              disabled
              size="lg"
              className="min-h-11 w-full text-base"
            >
              Sign In (Coming Soon)
            </Button>

            <Button
              render={<Link href="/dashboard" />}
              variant="ghost"
              size="lg"
              className="min-h-11 w-full text-sm text-muted-foreground"
            >
              <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
              Back to Home
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
