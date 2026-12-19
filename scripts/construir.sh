#!/bin/sh
# Constrói o site: a proposta D «Mistura», na raiz. Até 19 dez havia propostas para escolher (a A «Borboleta» na raiz e
# a B, a C e a D em /propostas/b/, /propostas/c/ e /propostas/d/); a cliente escolheu a D. O código da A, da B e da C fica
# em src/ e assets/css/, mas já não se constrói; os endereços antigos /propostas/… vão para os mesmos sítios na raiz
# (scripts/preparar-cloudflare.sh).
#   sh scripts/construir.sh                                          pré-visualização local (http://127.0.0.1:8991)
#   sh scripts/construir.sh "" https://<endereço>                  o CI (o endereço vem da variável SITE_URL)
set -e
cd "$(dirname "$0")/.."
B="${1:-}"
S="${2:-http://127.0.0.1:8991}"
V="$(date +%s | tail -c 7)"
node src/build.mjs --variante=d --base="$B" --base-img="$B" --site="$S" --saida=_site --versao="$V"
