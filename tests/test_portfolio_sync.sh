#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
mkdir "$scratch/bin" "$scratch/logos"

cat > "$scratch/bin/gh" <<'MOCK'
#!/usr/bin/env bash
set -euo pipefail
case "$*" in
    *users/nshkrdotcom/repos*)
        printf '%s\n' '[{"full_name":"nshkrdotcom/experimental_demo","name":"experimental_demo","html_url":"https://github.com/nshkrdotcom/experimental_demo","private":false,"archived":false,"fork":false,"language":"Elixir","stargazers_count":999,"default_branch":"main","owner":{"login":"nshkrdotcom"},"topics":["nshkr-ai-infra"]},{"full_name":"nshkrdotcom/untagged_demo","name":"untagged_demo","html_url":"https://github.com/nshkrdotcom/untagged_demo","private":false,"archived":false,"fork":false,"language":"Elixir","stargazers_count":5,"default_branch":"main","owner":{"login":"nshkrdotcom"},"topics":[]}]' \
                      '[{"full_name":"nshkrdotcom/featured_demo","name":"featured_demo","html_url":"https://github.com/nshkrdotcom/featured_demo","private":false,"archived":false,"fork":false,"language":"Elixir","stargazers_count":39,"default_branch":"main","owner":{"login":"nshkrdotcom"},"topics":["experimental","nshkr-devtools"]}]'
        ;;
    *orgs/North-Shore-AI/repos*)
        printf '%s\n' '[{"full_name":"North-Shore-AI/org_demo","name":"org_demo","html_url":"https://github.com/North-Shore-AI/org_demo","private":false,"archived":false,"fork":false,"language":"Python","stargazers_count":0,"default_branch":"main","owner":{"login":"North-Shore-AI"},"topics":["nshkr-research"]},{"full_name":"North-Shore-AI/featured_demo","name":"featured_demo","html_url":"https://github.com/North-Shore-AI/featured_demo","private":false,"archived":false,"fork":false,"language":"Elixir","stargazers_count":900,"default_branch":"main","owner":{"login":"North-Shore-AI"},"topics":["nshkr-ai-infra"]}]'
        ;;
    *) printf '%s\n' "$*" >> "$REQUEST_LOG"; exit 1 ;;
esac
MOCK
chmod +x "$scratch/bin/gh"
cat > "$scratch/policy.json" <<'JSON'
{"featured":[{"repo":"nshkrdotcom/featured_demo","hex":"featured_demo","summary":"Example","evidence":{"result":"pass","check":"Fixture","checked_at":"1999-01-01T00:00:00Z","expires_at":"2099-01-01T00:00:00Z"}},{"repo":"nshkrdotcom/experimental_demo","hex":"experimental_demo","summary":"Expired","evidence":{"result":"pass","check":"Fixture","checked_at":"1999-01-01T00:00:00Z","expires_at":"2000-01-01T00:00:00Z"}}]}
JSON
cat > "$scratch/repos.yml" <<'YAML'
# Last updated: 2026-11-23T03:22:28Z
# Last asset update: 2026-11-22T01:22:28Z
repos:
  experimental_demo:
    name: "experimental_demo"
    org: "nshkrdotcom"
    logo: "/logos/experimental_demo-aaaaaaaaaaaa.png"
YAML
touch "$scratch/logos/experimental_demo-aaaaaaaaaaaa.png"

PATH="$scratch/bin:$PATH" REQUEST_LOG="$scratch/unexpected-requests" LOGOS_DIR="$scratch/logos" \
    DATA_FILE="$scratch/repos.yml" PORTFOLIO_FILE="$scratch/portfolio.json" PORTFOLIO_SOURCE="$scratch/policy.json" \
    bash "$root/scripts/sync_repos_to_hugo.sh" --metadata-only
test ! -e "$scratch/unexpected-requests"
cmp "$scratch/policy.json" "$scratch/portfolio.json"
grep -Fq 'logo: "/logos/experimental_demo-aaaaaaaaaaaa.png"' "$scratch/repos.yml"
grep -Fxq '# Last asset update: 2026-11-22T01:22:28Z' "$scratch/repos.yml"
awk '
    /^  "[^"]+":$/ { key=$0; gsub(/^  "|":$/, "", key); present[key]=1 }
    /^    experimental: true$/ { experimental[key]=1 }
    END {
        exit !(experimental["nshkrdotcom/experimental_demo"] && experimental["north-shore-ai/org_demo"] &&
            experimental["north-shore-ai/featured_demo"] && present["nshkrdotcom/featured_demo"] &&
            !experimental["nshkrdotcom/featured_demo"] && !present["nshkrdotcom/untagged_demo"])
    }
' "$scratch/repos.yml"
