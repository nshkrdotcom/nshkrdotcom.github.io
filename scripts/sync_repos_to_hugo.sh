#!/bin/bash

# Sync all repos from GitHub to Hugo data file with category-based organization
# Uses nshkr-* topic tags for categorization
# Repos with nshkr-archive are hidden from site
# Uncategorized repos appear in "Other Projects"

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
CATEGORY_CONFIG="${CATEGORY_CONFIG:-$PROJECT_DIR/config/nshkr_categories.json}"
DATA_FILE="${DATA_FILE:-$PROJECT_DIR/data/repos.yml}"
PORTFOLIO_FILE="${PORTFOLIO_FILE:-$PROJECT_DIR/data/portfolio.json}"
LOGOS_DIR="${LOGOS_DIR:-$PROJECT_DIR/static/logos}"
TMP_FILE=""
USER_REPOS_FILE=""
ORG_REPOS_FILE=""
DATA_TMP_FILE=""
PORTFOLIO_TMP_FILE=""
LOGO_CACHE_CHANGED=0
LOGO_RASTER_SIZE="${LOGO_RASTER_SIZE:-64}"

source "$PROJECT_DIR/scripts/lib/nshkr_categories.sh"
nshkr_load_category_config "$CATEGORY_CONFIG"

initialize_runtime() {
    TMP_FILE="$(mktemp)"
    USER_REPOS_FILE="$(mktemp)"
    ORG_REPOS_FILE="$(mktemp)"
    DATA_TMP_FILE="$(mktemp)"
    PORTFOLIO_TMP_FILE="$(mktemp)"
    LOGO_CACHE_CHANGED=0
    mkdir -p "$LOGOS_DIR"
}

cleanup() {
    rm -f "${TMP_FILE:-}"
    rm -f "${USER_REPOS_FILE:-}"
    rm -f "${ORG_REPOS_FILE:-}"
    rm -f "${DATA_TMP_FILE:-}"
    rm -f "${PORTFOLIO_TMP_FILE:-}"
}

fetch_portfolio() {
    if [[ -n "${PORTFOLIO_SOURCE:-}" ]]; then
        cp "$PORTFOLIO_SOURCE" "$PORTFOLIO_TMP_FILE"
    elif ! gh api -H 'Accept: application/vnd.github.raw+json' \
        'repos/nshkrdotcom/nshkrdotcom/contents/config/portfolio.json' > "$PORTFOLIO_TMP_FILE"; then
        echo "Using the tracked portfolio snapshot; the profile manifest is unavailable." >&2
        cp "$PORTFOLIO_FILE" "$PORTFOLIO_TMP_FILE"
    fi
    jq -e '.featured | type == "array"' "$PORTFOLIO_TMP_FILE" > /dev/null
}

cached_logo_paths() {
    [[ -f "$DATA_FILE" ]] || return 0
    awk -F'"' '
        /^    name: "/ { name=$2; owner="" }
        /^    org: "/  { owner=$2 }
        /^    logo: "/ && owner != "" && name != "" { print owner "/" name "\t" $2 }
    ' "$DATA_FILE"
}

# Hash a file for content-addressed logo filenames.
hash_file() {
    local file_path=$1

    if command -v sha256sum >/dev/null 2>&1; then
        sha256sum "$file_path" | awk '{print substr($1, 1, 12)}'
        return
    fi

    if command -v shasum >/dev/null 2>&1; then
        shasum -a 256 "$file_path" | awk '{print substr($1, 1, 12)}'
        return
    fi

    if command -v openssl >/dev/null 2>&1; then
        openssl dgst -sha256 "$file_path" | awk '{print substr($NF, 1, 12)}'
        return
    fi

    echo "Unable to hash logo content: no SHA-256 tool available" >&2
    return 1
}

rasterize_svg_logo() {
    local input_path=$1
    local output_path=$2
    local converted=""

    if [[ -z "$LOGO_RASTER_SIZE" || ! "$LOGO_RASTER_SIZE" =~ ^[0-9]+$ ]]; then
        echo "Invalid LOGO_RASTER_SIZE: ${LOGO_RASTER_SIZE:-<unset>}" >&2
        return 1
    fi

    if command -v rsvg-convert >/dev/null 2>&1; then
        converted="$(mktemp "${output_path}.rsvg.XXXXXX.png")"
        if rsvg-convert \
            --keep-aspect-ratio \
            --background-color none \
            --width "$LOGO_RASTER_SIZE" \
            --height "$LOGO_RASTER_SIZE" \
            --output "$converted" \
            "$input_path" >/dev/null 2>&1; then
            chmod 644 "$converted"
            mv "$converted" "$output_path"
            return 0
        fi
        rm -f "$converted"
    fi

    echo "No compatible SVG rasterizer available. Install librsvg2-bin." >&2
    return 1
}

normalize_logo_extension() {
    local source_path=${1,,}

    case "$source_path" in
        *.svg) echo "svg" ;;
        *.png) echo "png" ;;
        *.jpg|*.jpeg) echo "jpg" ;;
        *.webp) echo "webp" ;;
        *.gif) echo "gif" ;;
        *) return 1 ;;
    esac
}

sanitize_repo_relative_path() {
    local path=$1

    path="${path//$'\r'/}"
    path="${path%%#*}"
    path="${path%%\?*}"

    while [[ "$path" == ./* ]]; do
        path="${path#./}"
    done

    case "$path" in
        ""|/*|http://*|https://*|data:*|mailto:*|*://*)
            return 1
            ;;
    esac

    printf '%s\n' "$path"
}

logo_candidate_score() {
    local lower_path=${1,,}
    local score=20

    case "$lower_path" in
        assets/*|logo/*|logos/*|static/logo/*|static/logos/*)
            score=0
            ;;
        docs/_static/*|docs/static/*|doc/_static/*|doc/static/*|images/*|img/*)
            score=6
            ;;
        docs/*|doc/*)
            score=8
            ;;
        static/*)
            score=4
            ;;
    esac

    case "$lower_path" in
        *logo*)
            score=$((score - 3))
            ;;
    esac

    case "$lower_path" in
        *.svg)
            score=$((score - 2))
            ;;
        *.png)
            score=$((score - 1))
            ;;
    esac

    printf '%s\n' "$score"
}

logo_basename_matches_repo_name() {
    local repo_name=${1,,}
    local path=${2,,}
    local basename=""
    local -a repo_stems=()
    local stem=""

    basename=$(basename "$path")
    repo_stems=("$repo_name")
    if [[ "$repo_name" == *"_"* ]]; then
        repo_stems+=("${repo_name//_/-}")
    fi
    if [[ "$repo_name" == *"-"* ]]; then
        repo_stems+=("${repo_name//-/_}")
    fi

    for stem in "${repo_stems[@]}"; do
        case "$basename" in
            "${stem}.svg"|"${stem}.png"|"${stem}.jpg"|"${stem}.jpeg"|"${stem}.webp"|"${stem}.gif"|\
            "${stem}_logo.svg"|"${stem}_logo.png"|"${stem}_logo.jpg"|"${stem}_logo.jpeg"|"${stem}_logo.webp"|"${stem}_logo.gif"|\
            "${stem}-logo.svg"|"${stem}-logo.png"|"${stem}-logo.jpg"|"${stem}-logo.jpeg"|"${stem}-logo.webp"|"${stem}-logo.gif")
                return 0
                ;;
        esac
    done

    return 1
}

logo_path_in_ignored_context() {
    local lower_path=${1,,}

    case "$lower_path" in
        test/*|tests/*|test_apps/*|example/*|examples/*|demo/*|demos/*|fixture/*|fixtures/*|vendor/*|deps/*|node_modules/*|.github/*|\
        */test/*|*/tests/*|*/test_apps/*|*/example/*|*/examples/*|*/demo/*|*/demos/*|*/fixture/*|*/fixtures/*|*/vendor/*|*/deps/*|*/node_modules/*|*/.github/*)
            return 0
            ;;
    esac

    return 1
}

logo_path_is_preferred_dir() {
    local lower_path=${1,,}

    case "$lower_path" in
        assets/*|logo/*|logos/*|static/logo/*|static/logos/*|docs/_static/*|docs/static/*|doc/_static/*|doc/static/*|img/*|images/*)
            return 0
            ;;
    esac

    return 1
}

logo_path_has_logo_hint() {
    local basename=${1,,}

    basename=$(basename "$basename")
    [[ "$basename" == *logo* ]]
}

logo_tree_candidate_score() {
    local repo_name=$1
    local candidate_path=$2
    local preferred_path=${3:-}
    local lower_path=${candidate_path,,}
    local score=20

    if [[ -n "$preferred_path" ]] && [[ "$lower_path" == "${preferred_path,,}" ]]; then
        printf '%s\n' "-100"
        return 0
    fi

    if logo_path_in_ignored_context "$lower_path"; then
        return 1
    fi

    if logo_basename_matches_repo_name "$repo_name" "$lower_path"; then
        if logo_path_is_preferred_dir "$lower_path"; then
            score=0
        else
            score=4
        fi
    elif logo_path_is_preferred_dir "$lower_path" && logo_path_has_logo_hint "$lower_path"; then
        score=10
    else
        return 1
    fi

    case "$lower_path" in
        assets/*|logo/*|logos/*|static/logo/*|static/logos/*)
            score=$((score - 2))
            ;;
        docs/_static/*|docs/static/*|doc/_static/*|doc/static/*)
            score=$((score + 1))
            ;;
        img/*|images/*)
            score=$((score + 2))
            ;;
    esac

    case "$(basename "$lower_path")" in
        logo.svg|logo.png|logo.jpg|logo.jpeg|logo.webp|logo.gif)
            score=$((score + 2))
            ;;
    esac

    case "$lower_path" in
        *.svg)
            score=$((score - 1))
            ;;
        *.jpg|*.jpeg)
            score=$((score + 1))
            ;;
        *.gif)
            score=$((score + 2))
            ;;
    esac

    printf '%s\n' "$score"
}

select_logo_path_from_repo_tree_paths() {
    local repo_name=$1
    local preferred_path=${2:-}
    local best_path=""
    local best_score=999
    local candidate=""
    local sanitized=""
    local score=""

    while IFS= read -r candidate; do
        [[ -n "$candidate" ]] || continue
        sanitized=$(sanitize_repo_relative_path "$candidate" 2>/dev/null || true)
        [[ -n "$sanitized" ]] || continue
        normalize_logo_extension "$sanitized" >/dev/null 2>&1 || continue
        score=$(logo_tree_candidate_score "$repo_name" "$sanitized" "$preferred_path" 2>/dev/null || true)
        [[ -n "$score" ]] || continue
        if [[ -z "$best_path" ]] || [[ "$score" -lt "$best_score" ]]; then
            best_path="$sanitized"
            best_score="$score"
        fi
    done

    printf '%s\n' "$best_path"
}

prune_stale_cached_logos() {
    local repo_name=$1
    local keep_basename=${2:-}
    local candidate=""

    while IFS= read -r -d '' candidate; do
        if [[ -n "$keep_basename" ]] && [[ "$(basename "$candidate")" == "$keep_basename" ]]; then
            continue
        fi
        rm -f "$candidate"
        LOGO_CACHE_CHANGED=1
    done < <(
        find "$LOGOS_DIR" -maxdepth 1 -type f \
            \( -name "${repo_name}.svg" -o -name "${repo_name}.png" -o -name "${repo_name}.jpg" -o -name "${repo_name}.jpeg" -o -name "${repo_name}.webp" -o -name "${repo_name}.gif" -o -name "${repo_name}-????????????.*" \) \
            -print0
    )
}

manifest_logo_basenames() {
    local manifest_file=$1

    grep -oE 'logo: "/logos/[^"]+"' "$manifest_file" 2>/dev/null \
        | sed -E 's/.*\/logos\/([^"]+)".*/\1/' \
        | sed '/^$/d'
}

prune_unreferenced_cached_logos() {
    local manifest_file=$1
    local logo_file=""
    local basename=""
    declare -A referenced_logos=()

    while IFS= read -r basename; do
        [[ -n "$basename" ]] || continue
        referenced_logos["$basename"]=1
    done < <(manifest_logo_basenames "$manifest_file")

    while IFS= read -r -d '' logo_file; do
        basename=$(basename "$logo_file")
        if [[ -z "${referenced_logos[$basename]+x}" ]]; then
            rm -f "$logo_file"
            LOGO_CACHE_CHANGED=1
        fi
    done < <(find "$LOGOS_DIR" -maxdepth 1 -type f -print0)
}

validate_referenced_logo_assets() {
    local manifest_file=$1
    local basename=""
    local -a missing=()

    while IFS= read -r basename; do
        [[ -n "$basename" ]] || continue
        if [[ ! -f "$LOGOS_DIR/$basename" ]]; then
            missing+=("$basename")
        fi
    done < <(manifest_logo_basenames "$manifest_file")

    if ((${#missing[@]} > 0)); then
        echo "Referenced logos are missing from $LOGOS_DIR:" >&2
        printf '  %s\n' "${missing[@]}" >&2
        return 1
    fi
}

cache_logo_artifact() {
    local repo_name=$1
    local source_path=$2
    local temp_path=$3
    local ext=""
    local content_hash=""
    local versioned_name=""
    local final_path=""
    local raster_output=""
    ext=$(normalize_logo_extension "$source_path") || {
        rm -f "$temp_path"
        return 1
    }

    content_hash=$(hash_file "$temp_path") || {
        rm -f "$temp_path"
        return 1
    }

    versioned_name="${repo_name}-${content_hash}.${ext}"
    final_path="$LOGOS_DIR/$versioned_name"

    if [[ "$ext" == "svg" ]]; then
        raster_output="${repo_name}-${content_hash}.png"
        versioned_name="$raster_output"
        final_path="$LOGOS_DIR/$versioned_name"

        if [[ ! -f "$final_path" ]]; then
            if rasterize_svg_logo "$temp_path" "$final_path"; then
                rm -f "$temp_path"
                LOGO_CACHE_CHANGED=1
            else
                echo "Failed to rasterize SVG logo: $source_path (keeping original SVG)" >&2
                versioned_name="${repo_name}-${content_hash}.svg"
                final_path="$LOGOS_DIR/$versioned_name"
                if [[ ! -f "$final_path" ]]; then
                    mv "$temp_path" "$final_path"
                    LOGO_CACHE_CHANGED=1
                else
                    rm -f "$temp_path"
                fi
            fi
        else
            rm -f "$temp_path"
        fi
    else
        if [[ ! -f "$final_path" ]]; then
            mv "$temp_path" "$final_path"
            LOGO_CACHE_CHANGED=1
        else
            rm -f "$temp_path"
        fi
    fi

    prune_stale_cached_logos "$repo_name" "$versioned_name"
    printf '/logos/%s\n' "$versioned_name"
}

download_github_raw_file() {
    local owner=$1
    local repo_name=$2
    local remote_path=$3
    local dest_path=$4
    local branch=${5:-main}
    local normalized_path=""
    local encoded_path=""
    local url=""

    normalized_path=$(sanitize_repo_relative_path "$remote_path") || return 1
    encoded_path="${normalized_path// /%20}"
    url="https://raw.githubusercontent.com/${owner}/${repo_name}/${branch}/${encoded_path}"

    if curl -fsSL --retry 3 --retry-delay 1 --retry-all-errors --max-time 20 "$url" -o "$dest_path" 2>/dev/null && [[ -s "$dest_path" ]]; then
        return 0
    fi

    rm -f "$dest_path"
    return 1
}

extract_logo_path_from_readme_content() {
    local readme_content=$1
    local best_path=""
    local best_score=999
    local candidate=""
    local sanitized=""
    local score=""

    while IFS= read -r candidate; do
        [[ -n "$candidate" ]] || continue
        sanitized=$(sanitize_repo_relative_path "$candidate" 2>/dev/null || true)
        [[ -n "$sanitized" ]] || continue
        normalize_logo_extension "$sanitized" >/dev/null 2>&1 || continue
        score=$(logo_candidate_score "$sanitized")
        if [[ -z "$best_path" ]] || [[ "$score" -lt "$best_score" ]]; then
            best_path="$sanitized"
            best_score="$score"
        fi
    done < <(
        printf '%s\n' "$readme_content" \
            | grep -oiP 'src=["'"'"'][^"'"'"']+\.(svg|png|jpe?g|webp|gif)(?:\?[^"'"'"']*)?(?:#[^"'"'"']*)?["'"'"']' \
            | sed -E 's/^src=["'"'"'](.*)["'"'"']$/\1/I' || true
        printf '%s\n' "$readme_content" \
            | grep -oP '!\[[^]]*\]\([^)]+\.(svg|png|jpe?g|webp|gif)(?:\?[^)]*)?(?:#[^)]*)?\)' \
            | sed -E 's/^!\[[^]]*\]\((.*)\)$/\1/' || true
        printf '%s\n' "$readme_content" \
            | grep -oiP '^\s*\.\.\s+(?:image|figure)::\s+\K[^[:space:]]+\.(svg|png|jpe?g|webp|gif)(?:\?[^[:space:]]*)?(?:#[^[:space:]]*)?' || true
    )

    printf '%s\n' "$best_path"
}

cache_remote_logo_candidate() {
    local repo_name=$1
    local owner=$2
    local branch=$3
    local remote_path=$4
    local cache_key=$5
    local temp_path=""

    temp_path=$(mktemp)
    if download_github_raw_file "$owner" "$repo_name" "$remote_path" "$temp_path" "$branch"; then
        cache_logo_artifact "$cache_key" "$remote_path" "$temp_path"
        return 0
    fi

    rm -f "$temp_path"
    return 1
}

fetch_repo_readme_content() {
    local owner=$1
    local repo_name=$2
    local branch=${3:-main}
    local readme_payload=""

    readme_payload=$(gh api "repos/${owner}/${repo_name}/readme?ref=${branch}" 2>/dev/null || true)
    if [[ -z "$readme_payload" ]]; then
        printf '\n'
        return
    fi

    printf '%s' "$readme_payload" | jq -r '.content // empty | gsub("\n"; "") | @base64d'
}

find_logo_path_in_repo_tree() {
    local owner=$1
    local repo_name=$2
    local branch=${3:-main}
    local preferred_path=${4:-}
    local tree_payload=""

    tree_payload=$(gh api "repos/${owner}/${repo_name}/git/trees/${branch}?recursive=1" 2>/dev/null || true)
    if [[ -z "$tree_payload" ]]; then
        printf '\n'
        return
    fi

    printf '%s' "$tree_payload" \
        | jq -r '.tree[]? | select(.type == "blob") | .path | gsub("^\\./"; "")' \
        | select_logo_path_from_repo_tree_paths "$repo_name" "$preferred_path"
}

# Fetch and cache the authoritative logo from the repo default branch.
# Returns the versioned Hugo asset path (for example, /logos/repo-abc123def456.svg).
fetch_logo_remote() {
    local repo_name=$1
    local owner=$2
    local branch=${3:-main}
    local cache_key=$4
    local readme_content=""
    local logo_path=""
    local resolved_path=""

    readme_content=$(fetch_repo_readme_content "$owner" "$repo_name" "$branch")
    if [[ -n "$readme_content" ]]; then
        logo_path=$(extract_logo_path_from_readme_content "$readme_content")
    fi

    resolved_path=$(find_logo_path_in_repo_tree "$owner" "$repo_name" "$branch" "$logo_path")
    if [[ -n "$resolved_path" ]] && cache_remote_logo_candidate "$repo_name" "$owner" "$branch" "$resolved_path" "$cache_key"; then
        return
    fi

    printf '\n'
}

# Resolve the logo from the remote default branch so cache invalidation works
# the same way in local runs and CI.
extract_logo() {
    local repo_name=$1
    local owner=$2
    local branch=${3:-main}
    local cache_key=$4
    local logo_path=""

    logo_path=$(fetch_logo_remote "$repo_name" "$owner" "$branch" "$cache_key")
    if [[ -n "$logo_path" ]]; then
        printf '%s\n' "$logo_path"
        return
    fi

    prune_stale_cached_logos "$cache_key"
    printf '\n'
}

# Fetch all public repos with topics from both accounts (handles pagination)
fetch_repos() {
    local owner=$1
    local type=$2  # "users" or "orgs"
    local output_file=$3
    local endpoint="${type}/${owner}/repos?per_page=100&type=public"
    local attempt

    for attempt in 1 2 3; do
        if gh api --paginate "$endpoint" | jq -ce '
            .[] | {
                name: .name,
                full_name: .full_name,
                html_url: .html_url,
                description: (.description // ""),
                stars: .stargazers_count,
                language: (.language // ""),
                topics: (.topics // []),
                private: .private,
                disabled: .disabled,
                fork: .fork,
                archived: .archived,
                owner: .owner.login,
                default_branch: .default_branch,
                created_at: (.created_at // ""),
                pushed_at: (.pushed_at // "")
            }
        ' > "$output_file"; then
            if [[ -s "$output_file" ]] && jq -se '
                length > 0 and all(.[]; (
                    type == "object" and
                    (.name | type == "string") and
                    (.owner | type == "string") and
                    (.topics | type == "array")
                ))
            ' "$output_file" > /dev/null; then
                return 0
            fi

            echo "Invalid repo payload received from ${endpoint} (attempt ${attempt})" >&2
            sed -n '1,10p' "$output_file" >&2 || true
        fi

        if [[ "$attempt" -lt 3 ]]; then
            sleep "$attempt"
        fi
    done

    echo "Failed to fetch valid repo data from ${endpoint}" >&2
    return 1
}

main() {
    local cat=""
    local cat_name=""
    local count=""
    local logo_path=""
    local owner=""
    local branch=""
    local repo_name=""
    local repos_in_cat=""
    local total=""
    local uncat=""
    local metadata_only=false
    local full_name=""
    local logo_key=""
    local cached_logo=""
    local generated_at=""
    local asset_updated_at=""
    # Weights are 1-based: Hugo's `default` treats 0 as empty, so a weight-0 category
    # would fall through to the 999 fallback and sort last instead of first.
    local weight=1
    local -a DISCOVERED_CATEGORIES=()
    local -a ORDERED_CATEGORIES=()
    local -A logo_paths=()

    if [[ "${1:-}" == "--metadata-only" && "$#" -eq 1 ]]; then
        metadata_only=true
    elif [[ "$#" -ne 0 ]]; then
        echo "Usage: $0 [--metadata-only]" >&2
        return 2
    fi

    initialize_runtime
    trap cleanup EXIT
    fetch_portfolio
    generated_at="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    asset_updated_at="$generated_at"
    if [[ "$metadata_only" == true ]]; then
        asset_updated_at=""
        while IFS=$'\t' read -r full_name cached_logo; do
            logo_paths["${full_name,,}"]="$cached_logo"
        done < <(cached_logo_paths)
        if [[ -f "$DATA_FILE" ]]; then
            asset_updated_at=$(awk '
                /^# Last asset update: / { print $5; found=1; exit }
                /^# Last updated: / { previous=$4 }
                END { if (!found) print previous }
            ' "$DATA_FILE")
        fi
        asset_updated_at="${asset_updated_at:-1970-01-01T00:00:00Z}"
    fi

    echo "Syncing repositories to Hugo data..."
    echo "Fetching repos from GitHub..."

    fetch_repos "nshkrdotcom" "users" "$USER_REPOS_FILE"
    fetch_repos "North-Shore-AI" "orgs" "$ORG_REPOS_FILE"
    jq -s --arg archive "$NSHKR_ARCHIVE_SLUG" --arg uncategorized "$NSHKR_UNCATEGORIZED_SLUG" \
        --slurpfile portfolio "$PORTFOLIO_TMP_FILE" '
        $portfolio[0] as $policy |
        ($policy.featured | map(select(.evidence.result == "pass" and
            (.evidence.check | type == "string" and length > 0) and
            ((.evidence.checked_at | try fromdateiso8601 catch null) as $checked | $checked != null and $checked <= now) and
            ((.evidence.expires_at | try fromdateiso8601 catch null) > now)) | .repo | ascii_downcase)) as $featured |
        map(
            (.full_name | ascii_downcase) as $id |
            (.owner | ascii_downcase) as $owner |
            select(.private == false and .disabled != true and
                (.topics | index($archive) | not) and
                ((.topics | map(select(startswith("nshkr-") and . != $archive)) | length) > 0) and
                (.fork == false or $id == "nshkrdotcom/jido_integration")) |
            . + {
            id: $id,
            tier: $policy.tiers[$id],
            description: ($policy.descriptions[$id] // .description),
            featured: (.archived == false and ($featured | index($id) != null)),
            experimental: ($policy.tiers[$id] == null and (($policy.regular // []) | index($id) | not) and
                ((.topics | index("experimental")) != null or
                 .language == "Elixir" or $owner == "north-shore-ai")),
            category: (
                (.topics | map(select(startswith("nshkr-") and . != $archive)) | sort | first) //
                $uncategorized
            )
        }) |
        group_by(.name | ascii_downcase) |
        map(length as $count | .[] | . + {
            logo_key: (if $count == 1 then .name else "\(.owner)--\(.name)" end)
        }) |
        sort_by(-.stars, .name)
    ' "$USER_REPOS_FILE" "$ORG_REPOS_FILE" > "$TMP_FILE"

    echo "Generating Hugo data file..."

    mapfile -t DISCOVERED_CATEGORIES < <(jq -r '.[].category' "$TMP_FILE" | sort -u)
    mapfile -t ORDERED_CATEGORIES < <(printf '%s\n' "${DISCOVERED_CATEGORIES[@]}" | nshkr_build_ordered_topics)

    cat > "$DATA_TMP_FILE" << 'HEADER'
# Auto-generated repository data with category-based organization
# Last updated: TIMESTAMP
# Last asset update: ASSET_TIMESTAMP
# Do not edit manually - managed by scripts/sync_repos_to_hugo.sh
# Categories are controlled via GitHub topics (nshkr-*)
# Pinned category metadata lives in config/nshkr_categories.json
# Use scripts/MANAGE_REPO_TOPICS.sh to manage categories

HEADER

    sed -i -e "s/^# Last updated: TIMESTAMP/# Last updated: $generated_at/" \
        -e "s/ASSET_TIMESTAMP/$asset_updated_at/" "$DATA_TMP_FILE"

    echo "categories:" >> "$DATA_TMP_FILE"
    for cat in "${ORDERED_CATEGORIES[@]}"; do
        cat_name=$(nshkr_display_name_for_topic "$cat")
        printf '  %s:\n    name: "%s"\n    slug: "%s"\n    weight: %s\n' \
            "$cat" "$cat_name" "$cat" "$weight" >> "$DATA_TMP_FILE"
        weight=$((weight + 1))
    done
    printf '  %s:\n    name: "%s"\n    slug: "%s"\n    weight: 999\n\nrepos:\n' \
        "$NSHKR_UNCATEGORIZED_SLUG" "$NSHKR_UNCATEGORIZED_NAME" "$NSHKR_UNCATEGORIZED_SLUG" >> "$DATA_TMP_FILE"

    for cat in "${ORDERED_CATEGORIES[@]}" "$NSHKR_UNCATEGORIZED_SLUG"; do
        repos_in_cat=$(jq -r --arg cat "$cat" '.[] | select(.category == $cat)' "$TMP_FILE")

        if [[ -n "$repos_in_cat" ]]; then
            jq -r --arg cat "$cat" '
                .[] | select(.category == $cat) |
                [.id, .name, .owner, .default_branch, .logo_key] | @tsv
            ' "$TMP_FILE" | while IFS=$'\t' read -r full_name repo_name owner branch logo_key; do
                if [[ "$metadata_only" == true ]]; then
                    logo_path="${logo_paths[$full_name]:-}"
                else
                    logo_path=$(extract_logo "$repo_name" "$owner" "$branch" "$logo_key")
                fi

                jq -r --arg id "$full_name" --arg logo "$logo_path" '
                    .[] | select(.id == $id) |
                    "  " + (.id | @json) + ":\n" +
                    "    name: \"" + .name + "\"\n" +
                    "    org: \"" + .owner + "\"\n" +
                    "    stars: " + (.stars | tostring) + "\n" +
                    "    category: \"" + .category + "\"\n" +
                    "    description: " + (.description | @json) + "\n" +
                    "    url: \"" + .html_url + "\"\n" +
                    (if $logo != "" then "    logo: \"" + $logo + "\"\n" else "" end) +
                    (if .language != "" then "    language: \"" + .language + "\"\n" else "" end) +
                    (if .created_at != "" then "    created_at: \"" + .created_at + "\"\n" else "" end) +
                    (if .pushed_at != "" then "    pushed_at: \"" + .pushed_at + "\"\n" else "" end) +
                    (if .experimental and (.featured | not) then "    experimental: true\n" else "" end) +
                    (if .tier then "    tier: " + (.tier | tostring) + "\n" else "" end) +
                    (if .featured then "    featured: true\n" else "" end) +
                    (if .archived then "    archived: true\n" else "" end)
                ' "$TMP_FILE" >> "$DATA_TMP_FILE"
            done
        fi
    done

    local expected actual
    expected=$(jq -r --arg archive "$NSHKR_ARCHIVE_SLUG" '
        select(.private == false and .disabled != true) |
        .full_name as $name |
        select(.fork == false or ($name | ascii_downcase) == "nshkrdotcom/jido_integration") |
        select(all(.topics[]?; . != $archive)) |
        select((.topics | map(select(startswith("nshkr-") and . != $archive)) | length) > 0) |
        $name | ascii_downcase
    ' "$USER_REPOS_FILE" "$ORG_REPOS_FILE" | sort -u)
    actual=$(sed -n 's@^  "\([^"]*/[^"]*\)":$@\1@p' "$DATA_TMP_FILE" | sort)
    diff -u --label 'eligible GitHub repositories' --label 'generated atlas' \
        <(printf '%s\n' "$expected") <(printf '%s\n' "$actual")

    prune_unreferenced_cached_logos "$DATA_TMP_FILE"
    validate_referenced_logo_assets "$DATA_TMP_FILE"

    if ! cmp -s "$PORTFOLIO_TMP_FILE" "$PORTFOLIO_FILE"; then
        mv "$PORTFOLIO_TMP_FILE" "$PORTFOLIO_FILE"
    fi

    if [[ -f "$DATA_FILE" ]] && [[ "$LOGO_CACHE_CHANGED" -eq 0 ]] && \
        diff -q <(sed '/^# Last \(updated\|asset update\):/d' "$DATA_FILE") \
            <(sed '/^# Last \(updated\|asset update\):/d' "$DATA_TMP_FILE") >/dev/null; then
        echo "No changes detected. Skipping update."
        return 0
    fi

    mv "$DATA_TMP_FILE" "$DATA_FILE"

    echo ""
    echo "Sync complete!"
    echo ""
    echo "Summary:"
    total=$(jq 'length' "$TMP_FILE")
    echo "  Total repos: $total"
    echo ""
    echo "By category:"
    for cat in "${ORDERED_CATEGORIES[@]}"; do
        count=$(jq --arg cat "$cat" '[.[] | select(.category == $cat)] | length' "$TMP_FILE")
        if [[ "$count" -gt 0 ]]; then
            echo "  $(nshkr_display_name_for_topic "$cat"): $count"
        fi
    done
    uncat=$(jq --arg uncategorized "$NSHKR_UNCATEGORIZED_SLUG" '[.[] | select(.category == $uncategorized)] | length' "$TMP_FILE")
    if [[ "$uncat" -gt 0 ]]; then
        echo "  ${NSHKR_UNCATEGORIZED_NAME}: $uncat"
    fi

    echo ""
    echo "Data written to: $DATA_FILE"
}

if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
    main "$@"
fi
