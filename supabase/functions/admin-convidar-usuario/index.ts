// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno, metodoNaoPermitido, semSessao, semValidacao } from "../_shared/envelope.ts";
import { exigirAdmin } from "../_shared/auth.ts";

/**
 * V008/V018: cria o usuario convidado em auth.users e registra o convite em
 * `convites_usuario`. Antes disso a tela /admin/usuarios tinha o botao
 * "Convidar Usuario" sem handler e nao existia nenhuma funcao capaz de criar
 * usuario — o unico caminho era o cadastro publico.
 *
 * So admin convida. O usuario criado recebe email confirmado (o convite em si
 * e entregue pelo Supabase, pelo Auth) e a senha inicial aleatoria fica
 * inutil: ele define a propria senha pelo fluxo de recuperacao.
 */
const ConvidarSchema = z.object({
  email: z.string().trim().email().max(255),
  nome: z.string().trim().min(2).max(120),
  role: z.enum(["operador", "supervisor", "admin"]).default("operador"),
});

function gerarSenha(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("") + "Aa1!";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    // A1 026: `has_role()` global deixava admin de QUALQUER tenant passar por esta guarda.
    // `exigirAdmin` confere o papel no tenant da propria sessao e ja devolve o tenantId.
    const aut = await exigirAdmin(req);
    if (aut instanceof Response) return aut;
    // Convite precisa de um humano identificado: chamada interna (service role) nao tem autor
    // nem tenant para vincular o convidado.
    if (!aut.userId || aut.interno) return semSessao(req);
    const ator = aut.userId;
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    let corpo: unknown;
    try {
      corpo = await req.json();
    } catch {
      return semValidacao(req, { corpo: ["JSON inválido"] });
    }
    const parsed = ConvidarSchema.safeParse(corpo);
    if (!parsed.success) {
      return semValidacao(req, parsed.error.flatten().fieldErrors as Record<string, unknown>);
    }
    const { email, nome, role } = parsed.data;
    const emailNormalizado = email.toLowerCase();

    const { data: convite, error: conviteErro } = await admin
      .from("convites_usuario")
      .insert({
        email: emailNormalizado,
        nome,
        role,
        papel_origem: "painel-admin",
        convidado_por: ator,
      })
      .select("id")
      .single();
    if (conviteErro) {
      if (conviteErro.code === "23505") {
        return new Response(
          JSON.stringify({ error: "Já existe um convite aberto para este e-mail." }),
          { status: 409, headers },
        );
      }
      throw conviteErro;
    }

    const { data: criado, error: authErro } = await admin.auth.admin.createUser({
      email: emailNormalizado,
      password: gerarSenha(),
      email_confirm: true,
      user_metadata: { nome, convite: true },
    });

    if (authErro || !criado?.user) {
      await admin
        .from("convites_usuario")
        .update({ erro: authErro?.message ?? "usuário não criado" })
        .eq("id", convite.id);
      return new Response(
        JSON.stringify({
          error:
            authErro?.message?.includes("already been registered")
              ? "Este e-mail já possui acesso."
              : (authErro?.message ?? "Não foi possível criar o usuário."),
        }),
        { status: 422, headers },
      );
    }

    const userId = criado.user.id;

    // Etapa 111: vincular o novo usuario ao mesmo tenant do admin que convidou.
    // handle_new_user nao insere em tenant_members, entao sem isso o usuario
    // fica sem tenant e cai no default — divergencia de isolamento.
    // A resolucao vem antes do papel: `has_role()` considera `tenant_id IS NULL`
    // como papel valido em QUALQUER tenant, entao gravar o papel sem tenant
    // transformava o convidado em supervisor/admin global.
    // O tenant vem da guarda (`effective_tenant_id` da sessao), o mesmo escopo em que o
    // papel de admin foi conferido — convidar para outro tenant deixaria de ser possivel.
    const tenantId: string = aut.tenantId!;

    // O trigger handle_new_user cria o profile; garantimos o papel pedido.
    const { error: papelGravado } = await admin.rpc("definir_papel_usuario", {
      _user_id: userId,
      _role: role,
    });
    if (papelGravado) {
      // definir_papel_usuario exige auth.uid(); no service role nao ha sessao,
      // entao a gravacao direta abaixo e o caminho efetivo.
      // Escopo por tenant: um delete sem tenant apagava os papeis do usuario
      // em todos os tenants dele.
      const remocao = admin.from("user_roles").delete().eq("user_id", userId);
      await (tenantId ? remocao.eq("tenant_id", tenantId) : remocao.is("tenant_id", null));
      await admin
        .from("user_roles")
        .insert({ user_id: userId, role, tenant_id: tenantId });
    }

    await admin.from("profiles").update({ nome }).eq("id", userId);

    if (tenantId) {
      await admin
        .from("tenant_members")
        .upsert({ tenant_id: tenantId, user_id: userId, papel: "member" });
    }
    await admin
      .from("convites_usuario")
      .update({ aceito_em: new Date().toISOString() })
      .eq("id", convite.id);

    return new Response(JSON.stringify({ user_id: userId, email: emailNormalizado, role }), {
      status: 201,
      headers,
    });
  } catch (error) {
    return erroInterno(req, error, "admin-convidar-usuario");
  }
});