# NSHkr.com

Hugo portfolio for featured Elixir libraries, research, and experimental projects from [nshkrdotcom](https://github.com/nshkrdotcom) and [North Shore AI](https://github.com/North-Shore-AI).

**Live site:** https://nshkr.com

Equations use `$...$` or `\(...\)` inline and `$$...$$` or `\[...\]`
for display math. Hugo preserves TeX with Goldmark passthrough and renders it
to HTML and MathML at build time using KaTeX. No front matter flag is needed,
including on section pages. Use `&#36;` for literal dollar signs when a
paragraph contains multiple prices, so they are not interpreted as math.
Run `python3 tests/test_math_rendering.py` to verify rendering.

## How It Works

```
GitHub Repos (nshkrdotcom + North-Shore-AI)
    │
    │  Scheduled and manual GitHub Actions
    ▼
┌─────────────────────────────────────┐
│  scripts/sync_repos_to_hugo.sh      │
│  - Fetches repos via GitHub API     │
│  - Filters by nshkr-* topics        │
│  - Refreshes files under data/      │
└─────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────┐
│  Hugo Build                         │
│  - Reads the portfolio snapshot     │
│  - Renders layouts/index.html       │
│  - Outputs to public/               │
└─────────────────────────────────────┘
    │
    ▼
GitHub Pages → https://nshkr.com
```

### Featured and experimental projects

The [profile repository](https://github.com/nshkrdotcom/nshkrdotcom) owns
`config/portfolio.json`. The site sync copies it to `data/portfolio.json` and
combines it with live stars, languages, and topics from both owners. The tracked
snapshot lets Hugo build locally. During coordinated local changes, run
`PORTFOLIO_SOURCE=../nshkrdotcom/config/portfolio.json ./scripts/sync_repos_to_hugo.sh --metadata-only`.

### Repository categories

Repos are categorized using GitHub topics with the `nshkr-` prefix:
- `nshkr-crucible` → Crucible Framework
- `nshkr-distributed` → Distributed Systems
- `nshkr-ml` → Machine Learning
- etc.

Known categories live in `config/nshkr_categories.json` and keep their pinned
display order. Any other `nshkr-*` topic is still treated as a real category:
the slug is split on `-`, titleized with acronym-aware casing, and appended
after the known categories automatically.

Repos with `nshkr-archive` topic are hidden from the site.

Use `scripts/MANAGE_REPO_TOPICS.sh` to manage topics on your repos.

### Category Display Order

Categories are displayed in the pinned order defined in `config/nshkr_categories.json`, with arbitrary discovered `nshkr-*` categories appended afterward. Within each category, repos are sorted by star count descending.

### Logo Extraction

The sync script resolves logos directly from each repo's GitHub default branch:
- Parses `README.md` and `README.rst` image references first, including `docs/` and `docs/_static/` assets, then falls back to logo-like files discovered in the repo tree
- Caches the downloaded asset under `static/logos/{repo}-{sha12}.{ext}`
- Prunes stale cached variants automatically when the source image changes or disappears

This keeps logo extraction consistent in local runs and CI and guarantees cache-busting whenever the source logo content changes.

For freshness, the site now does two things:
- accepts optional `repository_dispatch` events from source repos
- checks for source README and logo changes twice an hour and syncs logo assets when needed
- refreshes the manifest, stars, and topics every six hours using cached logos

## Local Development

### Prerequisites

- [Hugo](https://gohugo.io/installation/) (extended version)
- [GitHub CLI](https://cli.github.com/) (`gh`) - for syncing repos
- [jq](https://stedolan.github.io/jq/) - JSON processor

```bash
# Ubuntu/Debian
sudo apt install hugo gh jq
gh auth login

# macOS
brew install hugo gh jq
gh auth login
```

### Clone

Set up SSH config for multiple GitHub accounts (if needed):

```
# ~/.ssh/config
Host github-nshkrdotcom
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_rsa_nshkrdotcom
    IdentitiesOnly yes
```

Clone with submodules:

```bash
git clone --recurse-submodules -j8 git@github-nshkrdotcom:nshkrdotcom/nshkrdotcom.github.io.git
cd nshkrdotcom.github.io
```

### Run Locally

```bash
# Verify the sync harness
./tests/test_sync_repos_to_hugo.sh

# Sync latest repo data (optional)
./scripts/sync_repos_to_hugo.sh

# Start dev server
hugo server

# Build for production
hugo --minify
```

## CI/CD Pipeline

`.github/workflows/sync-and-deploy.yml` runs automatically:

| Trigger | Action |
|---------|--------|
| Twice an hour | Check recent source README and logo pushes and sync on relevant changes |
| Every six hours | Refresh portfolio metadata using the cached logos |
| Repository dispatch | Sync after source README, logo, or portfolio manifest changes when a cross-repo token is configured |
| Push to main | Rebuild and deploy |
| Manual dispatch | Sync + rebuild + deploy |

### Jobs

1. **Sync** - Validates the harness, accepts repository dispatch events, detects recent source changes on schedule, runs `sync_repos_to_hugo.sh`, commits if data changed
2. **Build** - Hugo builds with `--minify`
3. **Deploy** - Pushes to GitHub Pages

## Key Files

| File | Purpose |
|------|---------|
| `data/repos.yml` | Auto-generated repo data (don't edit manually) |
| `data/portfolio.json` | Tracked copy of the profile manifest |
| `layouts/index.html` | Homepage template |
| `scripts/sync_repos_to_hugo.sh` | Fetches repos from GitHub API |
| `scripts/MANAGE_REPO_TOPICS.sh` | Interactive tool to manage repo topics |
| `config.toml` | Hugo configuration |

## Adding/Updating Repos

1. Create or update your repo on GitHub
2. Add appropriate `nshkr-*` topic to categorize it
3. Set featured projects in the profile manifest, or add the `experimental` topic where applicable
4. Wait for the scheduled refresh, or run `./scripts/sync_repos_to_hugo.sh --metadata-only` locally

## Theme

Uses the [mainroad](https://github.com/Vimux/Mainroad) theme as a submodule with custom homepage template override.

## License

MIT
