import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageTransition } from "@/components/layout/PageTransition";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/common/AsyncStates";
import {
  Search,
  UserPlus,
  Shield,
  Mail,
  CheckCircle2,
  MoreVertical,
  Edit,
  Trash2,
  UserX,
  MonitorSmartphone,
  LogOut,
  Loader2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { highestRole, type AppRoleValue } from "@/utils/role";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

interface UserProfile {
  id: string;
  nome: string | null;
  email: string | null;
  role?: string;
  status?: "ativo" | "inativo";
  last_login?: string;
  desativado_em?: string | null;
  warehouse_id?: string | null;
}

// Contrato de `auth-session-list` (supabase/functions/auth-session-list/index.ts).
interface SessaoUsuario {
  id: string;
  criada_em: string;
  atualizada_em: string | null;
  expira_em: string | null;
  aal: string | null;
  ip: string | null;
  user_agent: string | null;
  propria: boolean;
}

// .limit(500) era um teto silencioso: ao passar de 500 usuarios, os demais
// desapareciam da gestao de cargos sem nenhum aviso na tela.
const PAGINA_USUARIOS = 500;

async function buscarTodasAsPaginas<T>(
  montar: (inicio: number, fim: number) => PromiseLike<{ data: T[] | null; error: unknown }>
): Promise<T[]> {
  const acumulado: T[] = [];
  for (let inicio = 0; ; inicio += PAGINA_USUARIOS) {
    const { data, error } = await montar(inicio, inicio + PAGINA_USUARIOS - 1);
    if (error) throw error;
    const lote = data ?? [];
    acumulado.push(...lote);
    if (lote.length < PAGINA_USUARIOS) return acumulado;
  }
}

async function fetchUsers(): Promise<UserProfile[]> {
  const profiles = await buscarTodasAsPaginas<UserProfile>((inicio, fim) =>
    supabase.from("profiles").select("*").order("id").range(inicio, fim)
  );

  const roles = await buscarTodasAsPaginas<{ user_id: string; role: string }>((inicio, fim) =>
    supabase.from("user_roles").select("user_id, role").order("user_id").range(inicio, fim)
  );

  const rolesByUser = new Map<string, string[]>();
  for (const r of roles) {
    const list = rolesByUser.get(r.user_id) ?? [];
    list.push(r.role);
    rolesByUser.set(r.user_id, list);
  }

  return profiles.map((p) => ({
    ...p,
    role: highestRole(rolesByUser.get(p.id) ?? []) || "operador",
    // V008: antes era "ativo" fixo; agora o status vem do banco (desativado_em).
    status: (p.desativado_em ? "inativo" : "ativo") as "ativo" | "inativo",
  }));
}

export default function UsersPage() {
  // F075: trocar o proprio cargo e o caminho mais curto para um admin se rebaixar
  // e trancar o sistema. A linha do proprio usuario continua visivel; o que se
  // bloqueia e a edicao do proprio papel.
  const { t } = useTranslation();
  const { user: usuarioLogado } = useAuth();
  const souEu = (id: string) => id === usuarioLogado?.id;
  const [searchTerm, setSearchTerm] = useState("");
  const [roleUser, setRoleUser] = useState<UserProfile | null>(null);
  const [selectedRole, setSelectedRole] = useState<AppRoleValue>("operador");
  const [savingRole, setSavingRole] = useState(false);
  // V008/V018: "Convidar Usuário", "Editar" e "Desativar" eram itens sem handler.
  const [conviteAberto, setConviteAberto] = useState(false);
  const [convite, setConvite] = useState({ nome: "", email: "", role: "operador" as AppRoleValue });
  const [enviandoConvite, setEnviandoConvite] = useState(false);
  const [edicao, setEdicao] = useState<{ user: UserProfile; nome: string; email: string } | null>(
    null
  );
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [statusUser, setStatusUser] = useState<UserProfile | null>(null);
  const [salvandoStatus, setSalvandoStatus] = useState(false);
  // Sessoes reais (`auth.sessions`): antes a unica tela de seguranca mostrava `login_logs`, que e
  // historico, nao sessao viva. Sem isso nao existia como encerrar o acesso de um usuario agora.
  const [sessoesUser, setSessoesUser] = useState<UserProfile | null>(null);
  const [sessoes, setSessoes] = useState<SessaoUsuario[]>([]);
  const [carregandoSessoes, setCarregandoSessoes] = useState(false);
  const [revogandoSessao, setRevogandoSessao] = useState<string | null>(null);
  const [encerrandoTodas, setEncerrandoTodas] = useState(false);
  const queryClient = useQueryClient();

  const {
    data: users = [],
    isLoading: loading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["users-list"],
    queryFn: fetchUsers,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: false,
  });

  const openRoleDialog = (user: UserProfile) => {
    setRoleUser(user);
    setSelectedRole((user.role as AppRoleValue) ?? "operador");
  };

  const handleAssignRole = async () => {
    if (!roleUser) return;
    // Guarda de UI nao basta: o dialogo pode ficar aberto quando a lista recarrega.
    if (souEu(roleUser.id)) {
      toast({
        title: "Ação bloqueada",
        description: "Você não pode alterar o seu próprio cargo. Peça a outro administrador.",
        variant: "destructive",
      });
      return;
    }
    setSavingRole(true);
    try {
      // F001/035: a troca de papel e transacional e auditada no banco.
      // A RPC definir_papel_usuario substitui o papel numa unica transacao,
      // exige admin ativo e grava role_grant/role_revoke em audit_log. O
      // caminho antigo (select -> insert -> delete pelo cliente) deixava o
      // usuario sem papel entre as chamadas e nao gerava trilha.
      const { error: rpcError } = await supabase.rpc("definir_papel_usuario", {
        _user_id: roleUser.id,
        _role: selectedRole,
      });

      if (rpcError) throw rpcError;

      toast({ title: "Cargo alterado", description: `Papel atualizado para ${selectedRole}.` });
      await queryClient.invalidateQueries({ queryKey: ["users-list"] });
      setRoleUser(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao alterar cargo.";
      toast({ title: "Erro", description: message, variant: "destructive" });
    } finally {
      setSavingRole(false);
    }
  };

  const handleEnviarConvite = async () => {
    const nome = convite.nome.trim();
    const email = convite.email.trim();
    if (nome.length < 2 || !email.includes("@")) {
      toast({
        title: t("usuarios.dadosIncompletosTitulo"),
        description: t("usuarios.dadosIncompletosDescricao"),
        variant: "destructive",
      });
      return;
    }
    setEnviandoConvite(true);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("admin-convidar-usuario", {
        body: { nome, email, role: convite.role },
      });
      if (fnError) throw fnError;
      if (data?.error) throw new Error(data.error);
      toast({
        title: t("usuarios.conviteEnviadoTitulo"),
        description: t("usuarios.conviteEnviadoDescricao", {
          email,
          role: convite.role,
        }),
      });
      await queryClient.invalidateQueries({ queryKey: ["users-list"] });
      setConviteAberto(false);
      setConvite({ nome: "", email: "", role: "operador" });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t("usuarios.erroConvidar");
      toast({ title: t("usuarios.erroTitulo"), description: message, variant: "destructive" });
    } finally {
      setEnviandoConvite(false);
    }
  };

  const handleSalvarEdicao = async () => {
    if (!edicao) return;
    const nome = edicao.nome.trim();
    if (nome.length < 2) {
      toast({
        title: t("usuarios.nomeInvalidoTitulo"),
        description: t("usuarios.nomeInvalidoDescricao"),
        variant: "destructive",
      });
      return;
    }
    setSalvandoEdicao(true);
    try {
      const { error: rpcError } = await supabase.rpc("editar_usuario", {
        _user_id: edicao.user.id,
        _nome: nome,
        _email: edicao.email.trim() || undefined,
        _warehouse_id: edicao.user.warehouse_id ?? undefined,
      });
      if (rpcError) throw rpcError;
      toast({ title: t("usuarios.atualizadoTitulo"), description: nome });
      await queryClient.invalidateQueries({ queryKey: ["users-list"] });
      setEdicao(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t("usuarios.erroEditar");
      toast({ title: t("usuarios.erroTitulo"), description: message, variant: "destructive" });
    } finally {
      setSalvandoEdicao(false);
    }
  };

  const handleDefinirStatus = async () => {
    if (!statusUser) return;
    const ativar = statusUser.status !== "ativo";
    setSalvandoStatus(true);
    try {
      const { error: rpcError } = await supabase.rpc("definir_status_usuario", {
        _user_id: statusUser.id,
        _ativo: ativar,
      });
      if (rpcError) throw rpcError;
      toast({
        title: ativar ? t("usuarios.acessoReativadoTitulo") : t("usuarios.acessoDesativadoTitulo"),
        description: statusUser.nome || statusUser.email || statusUser.id,
      });
      await queryClient.invalidateQueries({ queryKey: ["users-list"] });
      setStatusUser(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t("usuarios.erroStatus");
      toast({ title: t("usuarios.erroTitulo"), description: message, variant: "destructive" });
    } finally {
      setSalvandoStatus(false);
    }
  };

  const carregarSessoes = async (user: UserProfile) => {
    setCarregandoSessoes(true);
    setSessoes([]);
    try {
      // A edge exige admin do tenant; a lista vem de `public.sessoes_do_usuario`, que e quem tem
      // permissao para ler `auth.sessions`.
      const { data, error: fnError } = await supabase.functions.invoke("auth-session-list", {
        body: { userId: user.id, limit: 50 },
      });
      if (fnError) throw fnError;
      if (data?.error) throw new Error(String(data.error));
      setSessoes((data?.sessoes ?? []) as SessaoUsuario[]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao carregar sessões.";
      toast({ title: "Erro ao carregar sessões", description: message, variant: "destructive" });
      setSessoesUser(null);
    } finally {
      setCarregandoSessoes(false);
    }
  };

  const abrirSessoes = (user: UserProfile) => {
    setSessoesUser(user);
    void carregarSessoes(user);
  };

  const revogarSessao = async (sessionId: string) => {
    if (!sessoesUser) return;
    setRevogandoSessao(sessionId);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("auth-session-revoke", {
        body: { userId: sessoesUser.id, sessionId },
      });
      if (fnError) throw fnError;
      if (data?.error) throw new Error(String(data.error));
      toast({
        title: "Sessão encerrada",
        description: `${Number(data?.revogadas ?? 1)} sessão(ões) encerrada(s).`,
      });
      await carregarSessoes(sessoesUser);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao encerrar a sessão.";
      toast({ title: "Erro", description: message, variant: "destructive" });
    } finally {
      setRevogandoSessao(null);
    }
  };

  const encerrarTodasSessoes = async () => {
    if (!sessoesUser) return;
    setEncerrandoTodas(true);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("auth-session-revoke", {
        body: { userId: sessoesUser.id, all: true },
      });
      if (fnError) throw fnError;
      if (data?.error) throw new Error(String(data.error));
      toast({
        title: "Acesso encerrado",
        description: `${Number(data?.revogadas ?? 0)} sessão(ões) encerrada(s).`,
      });
      await carregarSessoes(sessoesUser);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao encerrar as sessões.";
      toast({ title: "Erro", description: message, variant: "destructive" });
    } finally {
      setEncerrandoTodas(false);
    }
  };

  if (isError) {
    return (
      <AppLayout title={t("usuarios.titulo")} showBack>
        <PageTransition>
          <div className="p-6">
            <ErrorState
              message={`Erro ao carregar usuários: ${String((error as Error)?.message ?? error)}`}
              onRetry={() => void refetch()}
            />
          </div>
        </PageTransition>
      </AppLayout>
    );
  }

  const filteredUsers = users.filter(
    (u) =>
      u.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case "admin":
        return (
          <Badge className="border-red-500/20 bg-red-500/10 text-red-500">Administrador</Badge>
        );
      case "supervisor":
        return (
          <Badge className="border-blue-500/20 bg-blue-500/10 text-blue-500">Supervisor</Badge>
        );
      default:
        return <Badge variant="secondary">Operador</Badge>;
    }
  };

  return (
    <AppLayout title={t("usuarios.titulo")} showBack>
      <PageTransition>
        <div className="space-y-6 p-4">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div className="relative w-full md:w-96">
              <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
              <Input
                aria-label={t("usuarios.buscarAria")}
                placeholder={t("usuarios.buscarPlaceholder")}
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button className="w-full gap-2 md:w-auto" onClick={() => setConviteAberto(true)}>
              <UserPlus className="h-4 w-4" />
              {t("usuarios.convidar")}
            </Button>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Todos os Usuários</CardTitle>
              <CardDescription>Gerencie acessos e permissões dos colaboradores</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="space-y-4 p-8">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuário</TableHead>
                      <TableHead>Nível de Acesso</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                        Ações
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                              {user.nome?.charAt(0) || user.email?.charAt(0)}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium">{user.nome || "Sem nome"}</span>
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Mail className="h-3 w-3" /> {user.email}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getRoleBadge(user.role)}</TableCell>
                        <TableCell>
                          {user.status === "ativo" ? (
                            <div className="flex items-center gap-1 text-success">
                              <CheckCircle2 className="h-4 w-4" />
                              <span className="text-xs font-medium">
                                {t("usuarios.statusAtivo")}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <UserX className="h-4 w-4" />
                              <span className="text-xs font-medium">
                                {t("usuarios.statusDesativado")}
                              </span>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button aria-label="Mais ações" variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                className="gap-2"
                                onSelect={() =>
                                  setEdicao({
                                    user,
                                    nome: user.nome ?? "",
                                    email: user.email ?? "",
                                  })
                                }
                              >
                                <Edit className="h-4 w-4" /> Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="gap-2 text-primary"
                                disabled={souEu(user.id)}
                                title={
                                  souEu(user.id)
                                    ? "Você não pode alterar o seu próprio cargo"
                                    : undefined
                                }
                                onSelect={() => openRoleDialog(user)}
                              >
                                <Shield className="h-4 w-4" /> Alterar Cargo
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="gap-2"
                                onSelect={() => abrirSessoes(user)}
                              >
                                <MonitorSmartphone className="h-4 w-4" /> Sessões Ativas
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="gap-2 text-destructive"
                                disabled={souEu(user.id)}
                                title={
                                  souEu(user.id) ? t("usuarios.selfDesativarBloqueado") : undefined
                                }
                                onSelect={() => !souEu(user.id) && setStatusUser(user)}
                              >
                                <Trash2 className="h-4 w-4" />
                                {user.status === "ativo"
                                  ? t("usuarios.desativar")
                                  : t("usuarios.reativar")}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredUsers.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                          Nenhum usuário encontrado.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        <Dialog open={!!roleUser} onOpenChange={(open) => !open && setRoleUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Alterar Cargo</DialogTitle>
              <DialogDescription>
                Defina o nível de acesso de {roleUser?.nome || roleUser?.email || "este usuário"}.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Select
                value={selectedRole}
                onValueChange={(value) => setSelectedRole(value as AppRoleValue)}
              >
                <SelectTrigger aria-label="Selecione o cargo" className="w-full">
                  <SelectValue placeholder="Selecione o cargo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="operador">Operador</SelectItem>
                  <SelectItem value="supervisor">Supervisor</SelectItem>
                  <SelectItem value="admin">Administrador</SelectItem>
                </SelectContent>
              </Select>
              <Button
                className="w-full"
                onClick={handleAssignRole}
                disabled={savingRole || !roleUser || souEu(roleUser.id)}
              >
                {savingRole ? "Salvando..." : "Salvar Cargo"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={conviteAberto} onOpenChange={(open) => !open && setConviteAberto(false)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("usuarios.convidarTitulo")}</DialogTitle>
              <DialogDescription>{t("usuarios.convidarDescricao")}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                aria-label={t("usuarios.nomeAria")}
                placeholder={t("usuarios.nomePlaceholder")}
                value={convite.nome}
                onChange={(e) => setConvite((c) => ({ ...c, nome: e.target.value }))}
              />
              <Input
                aria-label={t("usuarios.emailAria")}
                type="email"
                placeholder={t("usuarios.emailPlaceholder")}
                value={convite.email}
                onChange={(e) => setConvite((c) => ({ ...c, email: e.target.value }))}
              />
              <Select
                value={convite.role}
                onValueChange={(value) =>
                  setConvite((c) => ({ ...c, role: value as AppRoleValue }))
                }
              >
                <SelectTrigger aria-label={t("usuarios.cargoAria")} className="w-full">
                  <SelectValue placeholder={t("usuarios.cargoPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="operador">Operador</SelectItem>
                  <SelectItem value="supervisor">Supervisor</SelectItem>
                  <SelectItem value="admin">Administrador</SelectItem>
                </SelectContent>
              </Select>
              <Button className="w-full" onClick={handleEnviarConvite} disabled={enviandoConvite}>
                {enviandoConvite ? t("usuarios.enviandoConvite") : t("usuarios.enviarConvite")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={!!edicao} onOpenChange={(open) => !open && setEdicao(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("usuarios.editarTitulo")}</DialogTitle>
              <DialogDescription>{t("usuarios.editarDescricao")}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                aria-label={t("usuarios.nomeAria")}
                placeholder={t("usuarios.nomePlaceholder")}
                value={edicao?.nome ?? ""}
                onChange={(e) =>
                  setEdicao((prev) => (prev ? { ...prev, nome: e.target.value } : prev))
                }
              />
              <Input
                aria-label={t("usuarios.emailAria")}
                type="email"
                placeholder={t("usuarios.emailPlaceholder")}
                value={edicao?.email ?? ""}
                onChange={(e) =>
                  setEdicao((prev) => (prev ? { ...prev, email: e.target.value } : prev))
                }
              />
              <Button className="w-full" onClick={handleSalvarEdicao} disabled={salvandoEdicao}>
                {salvandoEdicao ? t("usuarios.aplicando") : t("usuarios.salvarAlteracoes")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={!!statusUser} onOpenChange={(open) => !open && setStatusUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {statusUser?.status === "ativo"
                  ? t("usuarios.desativarTitulo")
                  : t("usuarios.reativarTitulo")}
              </DialogTitle>
              <DialogDescription>
                {statusUser?.status === "ativo"
                  ? t("usuarios.desativarDescricao")
                  : t("usuarios.reativarDescricao")}
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">
                {statusUser?.nome || statusUser?.email || statusUser?.id}
              </p>
              <Button
                className="w-full"
                variant={statusUser?.status === "ativo" ? "destructive" : "default"}
                onClick={handleDefinirStatus}
                disabled={salvandoStatus}
              >
                {salvandoStatus
                  ? t("usuarios.aplicando")
                  : statusUser?.status === "ativo"
                    ? t("usuarios.confirmarDesativacao")
                    : t("usuarios.confirmarReativacao")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={!!sessoesUser} onOpenChange={(open) => !open && setSessoesUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Sessões Ativas</DialogTitle>
              <DialogDescription>
                Dispositivos com acesso em nome de{" "}
                {sessoesUser?.nome || sessoesUser?.email || "este usuário"}. Encerrar aqui derruba o
                acesso na hora.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {carregandoSessoes ? (
                <div className="space-y-2">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : sessoes.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Nenhuma sessão ativa. O usuário precisa entrar de novo para aparecer aqui.
                </p>
              ) : (
                <ul className="space-y-2">
                  {sessoes.map((sessao) => (
                    <li
                      key={sessao.id}
                      className="flex items-start justify-between gap-3 rounded-lg border p-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-medium">
                            {sessao.user_agent || "Dispositivo não identificado"}
                          </span>
                          {sessao.aal === "aal2" && (
                            <Badge className="border-green-500/20 bg-green-500/10 text-green-600">
                              MFA
                            </Badge>
                          )}
                          {sessao.propria && <Badge variant="secondary">Esta sessão</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {sessao.ip || "IP desconhecido"} · iniciada em{" "}
                          {new Date(sessao.criada_em).toLocaleString()}
                          {sessao.expira_em
                            ? ` · expira em ${new Date(sessao.expira_em).toLocaleString()}`
                            : ""}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="shrink-0 gap-1 text-destructive"
                        disabled={sessao.propria || revogandoSessao === sessao.id}
                        title={
                          sessao.propria
                            ? "Esta é a sua sessão atual — encerrar derrubaria você"
                            : "Encerrar esta sessão"
                        }
                        onClick={() => void revogarSessao(sessao.id)}
                      >
                        {revogandoSessao === sessao.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <LogOut className="h-4 w-4" />
                        )}
                        Encerrar
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <Button
                className="w-full"
                variant="destructive"
                onClick={() => void encerrarTodasSessoes()}
                disabled={carregandoSessoes || encerrandoTodas || sessoes.length === 0}
              >
                {encerrandoTodas ? "Encerrando..." : "Encerrar todas as sessões"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageTransition>
    </AppLayout>
  );
}
