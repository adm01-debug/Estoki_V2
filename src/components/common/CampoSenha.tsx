import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Campo de senha com o botão de mostrar e ocultar que só o login tinha. */
export function CampoSenha({
  id,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "type"> & { id: string }) {
  const { t } = useTranslation();
  const [visivel, setVisivel] = useState(false);
  return (
    <div className="relative">
      <Input
        {...props}
        id={id}
        type={visivel ? "text" : "password"}
        className={cn("pr-10", className)}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute top-0 right-0 h-full px-3 text-muted-foreground hover:bg-transparent"
        aria-label={t(visivel ? "senha.ocultar" : "senha.mostrar")}
        onClick={() => setVisivel((v) => !v)}
      >
        {visivel ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </Button>
    </div>
  );
}
