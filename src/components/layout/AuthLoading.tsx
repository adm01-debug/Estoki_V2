import { Box } from "lucide-react";

export function AuthLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <div className="flex animate-auth-fade flex-col items-center gap-4">
        <div className="relative">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-primary/60 shadow-glow">
            <Box className="h-7 w-7 text-primary-foreground" />
          </div>
          <div className="absolute -inset-2 animate-ping rounded-2xl bg-primary/20" />
        </div>
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-2 w-2 animate-auth-dot rounded-full bg-primary"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
