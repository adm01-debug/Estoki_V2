import { useState, useEffect, useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import {
  User,
  Mail,
  Shield,
  Save,
  Key,
  LogOut,
  Settings,
  Laptop,
  Globe,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { senhaAtendeRegras } from "@/components/auth/passwordRules";

type ActiveSession = {
  device: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
};

function getDeviceLabel(): string {
  if (typeof navigator === "undefined") return "Dispositivo desconhecido";
  const ua = navigator.userAgent;
  const navegador = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Navegador";
  const so = /Windows/.test(ua)
    ? "Windows"
    : /Android/.test(ua)
      ? "Android"
      : /iPhone|iPad|iOS/.test(ua)
        ? "iOS"
        : /Mac OS X/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "Sistema";
  return `${so} - ${navegador}`;
}

export default function ProfilePage() {
  const { t } = useTranslation();
  const { profile, role, user, signOut, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [nome, setNome] = useState(profile?.nome || "");
  const [saving, setSaving] = useState(false);
  // F231: "Alterar Senha" e "Encerrar todas as outras sessoes" eram botoes sem handler.
  const [senhaAberta, setSenhaAberta] = useState(false);
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [trocaSenha, setTrocaSenha] = useState(false);
  const [encerrandoSessoes, setEncerrandoSessoes] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setNome(profile?.nome || "");
    }
  }, [profile?.nome, isEditing]);

  // F231: a lista de "Sessoes ativas" era mock hardcoded (MacBook Pro - Chrome,
  // iPhone 15 - Safari, IPs inventados) exibida como se fosse dado real.
  // O Supabase nao expoe a lista de sessoes do usuario via client JS, entao
  // mostramos a sessao atual (real) + a acao de encerrar as demais.
  const activeSessions = useMemo<ActiveSession[]>(
    () => [
      {
        device: getDeviceLabel(),
        location: "Esta sessão",
        lastActive: "Agora",
        isCurrent: true,
      },
    ],
    []
  );

  const handleSave = async () => {
    if (!nome.trim()) {
      toast.error("O nome não pode estar vazio");
      return;
    }
    if (nome === profile?.nome) {
      setIsEditing(false);
      return;
    }
    setSaving(true);
    const { error } = await updateProfile({ nome: nome.trim() });
    setSaving(false);
    if (error) {
      toast.error("Erro ao salvar: " + error.message);
      return;
    }
    toast.success("Perfil atualizado com sucesso!");
    setIsEditing(false);
  };

  const handleAlterarSenha = async (e: React.FormEvent) => {
    e.preventDefault();
    // F270: antes so olhava tamanho minimo e trocava sem confirmar quem esta no teclado.
    // Agora exige a senha atual e a mesma politica forte do reset (F380).
    if (!senhaAtendeRegras(novaSenha)) {
      toast.error("A nova senha precisa atender aos 5 requisitos de segurança");
      return;
    }
    if (novaSenha !== confirmarSenha) {
      toast.error("As senhas não conferem");
      return;
    }
    if (!user?.email) {
      toast.error("Sessão sem e-mail não permite trocar a senha");
      return;
    }
    if (!senhaAtual) {
      toast.error("Informe a senha atual");
      return;
    }
    setTrocaSenha(true);
    const { error: erroAtual } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: senhaAtual,
    });
    if (erroAtual) {
      setTrocaSenha(false);
      toast.error("Senha atual incorreta");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: novaSenha });
    setTrocaSenha(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Senha alterada");
    setSenhaAberta(false);
    setSenhaAtual("");
    setNovaSenha("");
    setConfirmarSenha("");
  };

  // F231: o bloco "Autenticacao em Duas Etapas" mostrava badge "Ativo"
  // fixo sem nenhum MFA configurado. Agora reflete os fatores reais do
  // usuario no Supabase Auth e permite ativar (TOTP) e desativar.
  const [fatorMfa, setFatorMfa] = useState<{ id: string } | null>(null);
  const [mfaAberto, setMfaAberto] = useState(false);
  const [mfaFatorId, setMfaFatorId] = useState<string | null>(null);
  const [mfaQr, setMfaQr] = useState<string | null>(null);
  const [mfaSecret, setMfaSecret] = useState<string | null>(null);
  const [mfaCodigo, setMfaCodigo] = useState("");
  const [mfaOcupado, setMfaOcupado] = useState(false);

  const recarregarMfa = useCallback(async () => {
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) return;
    const totp = (data?.totp ?? []).find((f) => f.status === "verified");
    setFatorMfa(totp ? { id: totp.id } : null);
  }, []);

  useEffect(() => {
    void recarregarMfa();
  }, [recarregarMfa]);

  const handleAtivar2FA = async () => {
    setMfaOcupado(true);
    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: `Estoki ${new Date().toISOString().slice(0, 10)}`,
    });
    setMfaOcupado(false);
    if (error || !data) {
      toast.error("Não foi possível iniciar a ativação: " + (error?.message ?? ""));
      return;
    }
    setMfaFatorId(data.id);
    setMfaQr(data.totp.qr_code);
    setMfaSecret(data.totp.secret);
    setMfaCodigo("");
    setMfaAberto(true);
  };

  const handleConfirmar2FA = async () => {
    if (!mfaFatorId) return;
    if (!/^\d{6}$/.test(mfaCodigo.trim())) {
      toast.error("Informe o código de 6 dígitos do aplicativo autenticador");
      return;
    }
    setMfaOcupado(true);
    const { data: ch, error: erroCh } = await supabase.auth.mfa.challenge({
      factorId: mfaFatorId,
    });
    if (erroCh || !ch) {
      setMfaOcupado(false);
      toast.error("Não foi possível gerar o desafio: " + (erroCh?.message ?? ""));
      return;
    }
    const { error: erroVer } = await supabase.auth.mfa.verify({
      factorId: mfaFatorId,
      challengeId: ch.id,
      code: mfaCodigo.trim(),
    });
    setMfaOcupado(false);
    if (erroVer) {
      toast.error("Código inválido: " + erroVer.message);
      return;
    }
    toast.success("Autenticação em duas etapas ativada");
    setMfaAberto(false);
    setMfaFatorId(null);
    setMfaQr(null);
    setMfaSecret(null);
    await recarregarMfa();
  };

  const handleDesativar2FA = async () => {
    if (!fatorMfa) return;
    setMfaOcupado(true);
    const { error } = await supabase.auth.mfa.unenroll({ factorId: fatorMfa.id });
    setMfaOcupado(false);
    if (error) {
      toast.error("Não foi possível desativar: " + error.message);
      return;
    }
    toast.success("Autenticação em duas etapas desativada");
    await recarregarMfa();
  };

  const handleEncerrarOutrasSessoes = async () => {
    setEncerrandoSessoes(true);
    const { error } = await supabase.auth.signOut({ scope: "others" });
    setEncerrandoSessoes(false);
    if (error) {
      toast.error("Não foi possível encerrar as outras sessões: " + error.message);
      return;
    }
    toast.success("Todas as outras sessões foram encerradas");
  };

  const initials =
    profile?.nome
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <AppLayout title="Meu Perfil" showBack>
      <PageTransition>
        <div className="mx-auto max-w-[1200px] space-y-8 p-4 md:p-8">
          {/* Header do Perfil */}
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary via-primary/80 to-primary/60 p-8 shadow-2xl shadow-primary/20">
            <div className="absolute top-0 right-0 scale-150 rotate-12 p-8 opacity-10">
              <User className="h-48 w-48 text-white" />
            </div>
            <div className="relative z-10 flex flex-col items-center gap-8 md:flex-row">
              <Avatar className="h-32 w-32 border-4 border-white/20 shadow-2xl ring-4 ring-white/10">
                <AvatarImage src={user?.user_metadata?.avatar_url} />
                <AvatarFallback className="bg-white/20 text-4xl font-black text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-2 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
                  <h1 className="text-3xl font-black tracking-tight text-white">
                    {profile?.nome || "Usuário Estoki"}
                  </h1>
                  <Badge className="border-white/30 bg-white/20 px-3 font-black tracking-widest text-white uppercase">
                    {role === "admin"
                      ? "Administrador"
                      : role === "supervisor"
                        ? "Supervisor"
                        : "Operador"}
                  </Badge>
                </div>
                <p className="flex items-center justify-center gap-2 font-medium text-white/70 md:justify-start">
                  <Mail className="h-4 w-4" /> {user?.email}
                </p>
              </div>
              <div className="md:ml-auto">
                <Button
                  variant="outline"
                  className="h-11 gap-2 rounded-xl border-white/30 bg-white/10 text-xs font-black tracking-wider text-white uppercase hover:bg-white/20 hover:text-white"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Settings className="h-4 w-4" />
                  {isEditing ? "Cancelar Edição" : "Editar Perfil"}
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Informações da Conta */}
            <div className="space-y-6 lg:col-span-2">
              <Card className="glass-card overflow-hidden border-border/30 shadow-lg">
                <CardHeader className="border-b border-border/20 bg-muted/20">
                  <CardTitle className="text-lg font-black tracking-tight">
                    Informações Básicas
                  </CardTitle>
                  <CardDescription className="text-xs font-medium">
                    Gerencie os dados visíveis do seu perfil profissional
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 p-8">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label
                        htmlFor="nome"
                        className="text-[10px] font-black tracking-widest text-muted-foreground uppercase"
                      >
                        Nome Completo
                      </Label>
                      <div className="relative">
                        <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="nome"
                          disabled={!isEditing}
                          value={nome}
                          onChange={(e) => setNome(e.target.value)}
                          className="h-11 rounded-xl border-border/40 bg-muted/30 pl-10 font-bold transition-all focus:bg-background"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="email"
                        className="text-[10px] font-black tracking-widest text-muted-foreground uppercase"
                      >
                        E-mail Corporativo
                      </Label>
                      <div className="relative">
                        <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="email"
                          disabled
                          value={user?.email || ""}
                          className="h-11 rounded-xl border-border/20 bg-muted/20 pl-10 font-bold opacity-70"
                        />
                      </div>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="flex justify-end pt-4">
                      <Button
                        onClick={handleSave}
                        disabled={saving}
                        className="glow-button h-11 gap-2 rounded-xl px-8 text-xs font-black tracking-wider uppercase"
                      >
                        <Save className="h-4 w-4" /> {saving ? "Salvando..." : "Salvar Alterações"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="glass-card overflow-hidden border-border/30 shadow-lg">
                <CardHeader className="border-b border-border/20 bg-muted/20">
                  <CardTitle className="text-lg font-black tracking-tight">
                    Segurança e Acesso
                  </CardTitle>
                  <CardDescription className="text-xs font-medium">
                    Mantenha sua conta protegida com as melhores práticas
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 p-8">
                  <div className="group flex items-center justify-between rounded-2xl border border-border/30 bg-muted/20 p-4 transition-colors hover:bg-muted/40">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                        <Key className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-foreground">Alterar Senha</p>
                        <p className="text-xs font-medium text-muted-foreground">
                          Recomendado trocar a cada 90 dias
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-xl border-border/40 font-bold hover:bg-primary/5"
                      onClick={() => setSenhaAberta(true)}
                    >
                      Alterar
                    </Button>
                  </div>

                  <div className="group flex items-center justify-between rounded-2xl border border-border/30 bg-muted/20 p-4 transition-colors hover:bg-muted/40">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-success/20 bg-success/10 text-success">
                        <Shield className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-foreground">
                          Autenticação em Duas Etapas
                        </p>
                        <Badge
                          variant="outline"
                          className={cn(
                            "mt-1 text-[9px] font-black tracking-widest uppercase",
                            fatorMfa
                              ? "border-success/20 bg-success/10 text-success"
                              : "border-border/40 bg-muted/40 text-muted-foreground"
                          )}
                        >
                          {fatorMfa ? "Ativo" : "Inativo"}
                        </Badge>
                      </div>
                    </div>
                    {fatorMfa ? (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={mfaOcupado}
                        onClick={handleDesativar2FA}
                        className="h-9 rounded-xl border-border/40 font-bold hover:bg-destructive/5 hover:text-destructive"
                      >
                        Desativar
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        disabled={mfaOcupado}
                        onClick={handleAtivar2FA}
                        className="h-9 rounded-xl font-bold"
                      >
                        Ativar
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card overflow-hidden border-border/30 shadow-lg">
                <CardHeader className="border-b border-border/20 bg-muted/20">
                  <CardTitle className="text-lg font-black tracking-tight">
                    Dispositivos Conectados
                  </CardTitle>
                  <CardDescription className="text-xs font-medium">
                    Sessões ativas que acessaram sua conta recentemente
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-border/20">
                    {activeSessions.map((session, i) => (
                      <div
                        key={i}
                        className="group flex items-center justify-between p-6 transition-colors hover:bg-muted/5"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={cn(
                              "flex h-12 w-12 items-center justify-center rounded-2xl border",
                              session.isCurrent
                                ? "border-primary/20 bg-primary/10 text-primary"
                                : "border-border/20 bg-muted/30 text-muted-foreground"
                            )}
                          >
                            <Laptop className="h-6 w-6" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-black text-foreground">{session.device}</p>
                              {session.isCurrent && (
                                <Badge className="border-success/20 bg-success/10 text-[9px] font-black text-success uppercase">
                                  Atual
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-[10px] font-medium text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Globe className="h-3 w-3" /> {session.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" /> {session.lastActive}
                              </span>
                            </div>
                          </div>
                        </div>
                        {!session.isCurrent && (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={encerrandoSessoes}
                            onClick={handleEncerrarOutrasSessoes}
                            className="rounded-xl text-[10px] font-bold text-destructive uppercase opacity-0 transition-all group-hover:opacity-100"
                          >
                            Encerrar
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border/20 bg-muted/10 p-4">
                    <Button
                      variant="link"
                      className="w-full text-[10px] font-black tracking-widest text-primary uppercase"
                      onClick={handleEncerrarOutrasSessoes}
                      disabled={encerrandoSessoes}
                    >
                      {encerrandoSessoes ? "Encerrando..." : "Encerrar todas as outras sessões"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar do Perfil */}
            <div className="space-y-6">
              <Card className="glass-card overflow-hidden border-border/30 shadow-lg">
                <CardHeader className="border-b border-border/20 bg-muted/20">
                  <CardTitle className="text-base font-black tracking-tight">
                    Estatísticas Operacionais
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
                        Triagens Hoje
                      </span>
                      <span className="font-black text-primary">12</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
                        Acuracidade Média
                      </span>
                      <span className="font-black text-success">98.5%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
                        Tempo de Sessão
                      </span>
                      <span className="font-black text-foreground">2h 45m</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card overflow-hidden border-border/30 shadow-lg">
                <CardContent className="p-6">
                  <Button
                    variant="ghost"
                    className="h-12 w-full justify-start gap-3 rounded-xl text-xs font-black tracking-widest text-destructive uppercase hover:bg-destructive/10 hover:text-destructive"
                    onClick={signOut}
                  >
                    <LogOut className="h-5 w-5" />
                    Sair da Conta
                  </Button>
                </CardContent>
              </Card>

              <div className="space-y-1 text-center">
                <p className="text-[10px] font-bold tracking-widest uppercase">ESTOKI WMS v1.0.0</p>
                <p className="text-[9px] font-medium tracking-tight">
                  ID do Usuário: {user?.id.slice(0, 8)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </PageTransition>

      <Dialog
        open={senhaAberta}
        onOpenChange={(v) => {
          setSenhaAberta(v);
          if (!v) {
            setSenhaAtual("");
            setNovaSenha("");
            setConfirmarSenha("");
          }
        }}
      >
        <DialogContent aria-describedby={undefined} className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("perfil.alterarSenha")}</DialogTitle>
            <DialogDescription>
              A nova senha passa a valer imediatamente em todos os dispositivos.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAlterarSenha} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="senha-atual">Senha atual</Label>
              <Input
                id="senha-atual"
                type="password"
                autoComplete="current-password"
                required
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nova-senha">{t("perfil.novaSenha")}</Label>
              <Input
                id="nova-senha"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmar-senha">{t("perfil.confirmarNovaSenha")}</Label>
              <Input
                id="confirmar-senha"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSenhaAberta(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={trocaSenha}>
                {trocaSenha ? "Salvando..." : "Salvar senha"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={mfaAberto} onOpenChange={setMfaAberto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("perfil.mfaTitulo")}</DialogTitle>
            <DialogDescription>{t("perfil.mfaDescricao")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {mfaQr && (
              <div className="flex justify-center rounded-xl bg-white p-4">
                <img src={mfaQr} alt={t("perfil.mfaQrAlt")} className="h-48 w-48" />
              </div>
            )}
            {mfaSecret && (
              <div className="space-y-1">
                <Label>{t("perfil.mfaChaveManual")}</Label>
                <code className="block rounded-lg bg-muted px-3 py-2 text-xs break-all">
                  {mfaSecret}
                </code>
              </div>
            )}
            <div className="space-y-1">
              <Label htmlFor="mfa-codigo">{t("perfil.mfaCodigo")}</Label>
              <Input
                id="mfa-codigo"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={mfaCodigo}
                onChange={(e) => setMfaCodigo(e.target.value.replace(/\D/g, ""))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setMfaAberto(false);
                if (mfaFatorId) void supabase.auth.mfa.unenroll({ factorId: mfaFatorId });
                setMfaFatorId(null);
                setMfaQr(null);
                setMfaSecret(null);
              }}
            >
              Cancelar
            </Button>
            <Button type="button" disabled={mfaOcupado} onClick={handleConfirmar2FA}>
              {mfaOcupado ? "Validando..." : "Confirmar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
