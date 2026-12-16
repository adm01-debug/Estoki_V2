#!/usr/bin/env python3
"""Dominio de producao de cada projeto da conta Vercel, a partir da resposta de /v9/projects.

Ler os dominios da API em vez de manter uma lista a mao: em 16/12/2026 a lista do
vigia apontava `promo-design-v2` para `supply.gift.app.br` (o dominio e do Design,
mas o nome engana) e deixava o Promo Supply sem ninguem medindo.

Regras, na ordem:
  1. apelido proprio (ex.: estoki.gift.app.br) vence o generico `.vercel.app`,
     porque o generico responde 503 quando o projeto e pausado enquanto o proprio
     continua servindo — foi assim que o vigia nasceu (ver cabecalho do workflow);
  2. sem apelido proprio, o `.vercel.app` de producao;
  3. projeto sem nenhum apelido de producao nao entra (nada a medir).

Uso: dominios.py <projetos.json>   ->   uma linha "nome|https://dominio"
"""
import json
import sys

# Projetos que existem na conta mas nao sao sistema de cliente: medi-los faria o
# vigia acusar queda todos os dias e esconder uma pausa de verdade. Cada um aqui
# e uma decisao, com o porque.
DESATIVADOS = {
    # 16/12/2026: ultimo deploy em ERROR, `supabasesnapshot.vercel.app` e
    # `supabase-snapshot.vercel.app` respondem 404. Resto de ferramenta interna.
    "supabase_snapshot",
}


def dominio(projeto):
    alvos = (projeto.get("targets") or {}).get("production") or {}
    # O alias de branch (`-git-main-`, `-git-juca1-`) muda a cada branch e o
    # coringa (`*.dominio`) nem resolve por curl: os dois saem da escolha.
    apelidos = [
        a
        for a in (alvos.get("alias") or [])
        if a and not a.startswith("*.") and "-git-" not in a
    ]
    proprios = [a for a in apelidos if not a.endswith(".vercel.app")]
    if proprios:
        return sorted(proprios)[0]
    genericos = [a for a in apelidos if a.endswith(".vercel.app")]
    if genericos:
        return sorted(genericos)[0]
    return None


def main():
    with open(sys.argv[1], encoding="utf-8") as arquivo:
        projetos = json.load(arquivo).get("projects", [])
    for projeto in sorted(projetos, key=lambda p: p["name"]):
        if projeto["name"] in DESATIVADOS:
            continue
        host = dominio(projeto)
        if host:
            print(f"{projeto['name']}|https://{host}")


if __name__ == "__main__":
    main()
