import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User, Palette, Type } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useFontScale } from "@/hooks/useFontScale";
import { ESCALAS_FONTE, type EscalaFonte } from "@/lib/fontScale";

export interface PreferenciasUsuario {
  nome: string;
  tema: "light" | "dark" | "system";
  idioma: string;
  formatoData: string;
  paginacaoPadrao: number;
  exibirValores: boolean;
  /**
   * Som curto ao abrir tela pelo menu. Opt-in (ver `lib/navigation/navPrefs`) e
   * opcional: config salva antes desta preferencia nao tem o campo.
   */
  navSound?: boolean;
}

interface Props {
  preferencias: PreferenciasUsuario;
  theme: string | null | undefined;
  onChange: (updates: Partial<PreferenciasUsuario>) => void;
  onThemeChange: (v: "light" | "dark" | "system") => void;
}

const ROTULO_ESCALA: Record<EscalaFonte, string> = {
  md: "acessibilidade.fonte.confortavel",
  lg: "acessibilidade.fonte.grande",
  xl: "acessibilidade.fonte.muitoGrande",
};

export function PreferenciasCard({ preferencias, theme, onChange, onThemeChange }: Props) {
  const { t } = useTranslation();
  // U-107: aplica na hora, como o tema — nao depende do "Salvar" da pagina.
  const { escala, definirEscala } = useFontScale();

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <User className="h-5 w-5 text-primary" />
          Preferências do Usuário
        </CardTitle>
        <CardDescription>Personalize sua experiência no sistema</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="nome-do-operador" className="text-sm">
            Nome do Operador
          </Label>
          <Input
            id="nome-do-operador"
            value={preferencias.nome}
            onChange={(e) => onChange({ nome: e.target.value })}
            placeholder="Seu nome"
            maxLength={50}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="tema" className="flex items-center gap-2 text-sm">
              <Palette className="h-4 w-4" />
              Tema
            </Label>
            <Select
              value={theme || "system"}
              onValueChange={(v: "light" | "dark" | "system") => onThemeChange(v)}
            >
              <SelectTrigger id="tema">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Claro</SelectItem>
                <SelectItem value="dark">Escuro</SelectItem>
                <SelectItem value="system">Sistema</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="formato-de-data" className="text-sm">
              Formato de Data
            </Label>
            <Select
              value={preferencias.formatoData}
              onValueChange={(v) => onChange({ formatoData: v })}
            >
              <SelectTrigger id="formato-de-data">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="itens-por-pagina" className="text-sm">
            Itens por Página
          </Label>
          <Select
            value={preferencias.paginacaoPadrao.toString()}
            onValueChange={(v) => onChange({ paginacaoPadrao: Number(v) })}
          >
            <SelectTrigger id="itens-por-pagina">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10 itens</SelectItem>
              <SelectItem value="20">20 itens</SelectItem>
              <SelectItem value="50">50 itens</SelectItem>
              <SelectItem value="100">100 itens</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="escala-de-texto" className="flex items-center gap-2 text-sm">
            <Type className="h-4 w-4" aria-hidden="true" />
            {t("acessibilidade.fonte.rotulo")}
          </Label>
          <Select value={escala} onValueChange={(v: EscalaFonte) => definirEscala(v)}>
            <SelectTrigger id="escala-de-texto">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ESCALAS_FONTE.map((valor) => (
                <SelectItem key={valor} value={valor}>
                  {t(ROTULO_ESCALA[valor])}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">{t("acessibilidade.fonte.descricao")}</p>
        </div>
        <Separator />
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-medium">Exibir Valores</span>
            <p className="text-xs text-muted-foreground">Mostrar valores monetários nas telas</p>
          </div>
          <Switch
            aria-label="Exibir Valores"
            checked={preferencias.exibirValores}
            onCheckedChange={(c) => onChange({ exibirValores: c })}
          />
        </div>
        <Separator />
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-medium">{t("navegacao.somNavegacao")}</span>
            <p className="text-xs text-muted-foreground">{t("navegacao.somNavegacaoDescricao")}</p>
          </div>
          <Switch
            aria-label={t("navegacao.somNavegacao")}
            checked={preferencias.navSound ?? false}
            onCheckedChange={(c) => onChange({ navSound: c })}
          />
        </div>
      </CardContent>
    </Card>
  );
}
