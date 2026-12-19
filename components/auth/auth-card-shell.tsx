import { AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AuthCardShellProps {
  title: string;
  description: string;
  supabaseConfigured: boolean;
  setupNotice?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCardShell({
  title,
  description,
  supabaseConfigured,
  setupNotice = false,
  children,
  footer,
}: AuthCardShellProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandLogo href="/login" />
        </div>

        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="space-y-1.5 text-center">
            <CardTitle className="text-2xl font-bold text-foreground">
              {title}
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed text-muted-foreground">
              {description}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {(!supabaseConfigured || setupNotice) && (
              <div
                role="alert"
                className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900"
              >
                <div className="mb-1 flex items-center gap-1.5 font-semibold">
                  <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                  Supabase Environment Not Configured
                </div>
                Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
                and{" "}
                <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
                to <code className="font-mono">.env.local</code> to enable live
                authentication.
              </div>
            )}
            {children}
          </CardContent>

          {footer && (
            <CardFooter className="flex flex-col gap-3 border-t border-border/60 pt-5">
              {footer}
            </CardFooter>
          )}
        </Card>
      </div>
    </div>
  );
}
