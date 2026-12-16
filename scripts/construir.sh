#!/bin/sh
# Constrói as propostas num só site: A na raiz, B, C e D em /propostas/b/, /propostas/c/ e /propostas/d/
# (os ficheiros partilhados — letras, marca, CSS e JS — ficam só na A; as outras usam-nos de lá).
#   sh scripts/construir.sh                                          pré-visualização local (http://127.0.0.1:8991)
#   sh scripts/construir.sh "" https://<endereço>                  o CI (o endereço vem da variável SITE_URL)
set -e
cd "$(dirname "$0")/.."
B="${1:-}"
S="${2:-http://127.0.0.1:8991}"
V="$(date +%s | tail -c 7)"
P="{\"a\":\"$B\",\"b\":\"$B/propostas/b\",\"c\":\"$B/propostas/c\",\"d\":\"$B/propostas/d\"}"
node src/build.mjs --variante=a --base="$B" --base-img="$B" --site="$S" --propostas="$P" --saida=_site --versao="$V"
[ -f src/b.mjs ] && node src/build.mjs --variante=b --base="$B/propostas/b" --base-img="$B" --site="$S" --propostas="$P" --saida=_site/propostas/b --versao="$V"
[ -f src/c.mjs ] && node src/build.mjs --variante=c --base="$B/propostas/c" --base-img="$B" --site="$S" --propostas="$P" --saida=_site/propostas/c --versao="$V"
[ -f src/d.mjs ] && node src/build.mjs --variante=d --base="$B/propostas/d" --base-img="$B" --site="$S" --propostas="$P" --saida=_site/propostas/d --versao="$V"
true
