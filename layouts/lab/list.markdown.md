{{- $fp := hugo.Data.frontpage -}}
{{- $id := $fp.identity -}}
{{- $stats := $fp.stats -}}
# {{ .Title }}

{{ $id.subtitle }}

- **Canonical URL:** https://nshkr.com/lab/
- **Markdown Index:** https://nshkr.com/lab/index.md
- **Agent Index:** https://nshkr.com/llms.txt · https://nshkr.com/for-agents/
- **RSS Feed:** https://nshkr.com/feed.xml

## Live Lab Snapshot

- **Public repositories:** {{ $stats.public_repos }} (across `nshkrdotcom` and `North-Shore-AI`)
- **Maintained & tiered libraries:** {{ $stats.tiered_repos }} ({{ $stats.total_stars }} GitHub stars)
- **Active frontiers:** {{ $stats.domains }}
- **Open research programs:** {{ $stats.research_programs }}
- **Private systems builds documented:** {{ $stats.private_builds }}
- **Field Log span:** {{ $stats.span_start }} to {{ $stats.span_end }} ({{ $stats.months_active }} monthly chapters)
{{- with $stats.latest_push_repo }}
- **Latest public push:** [{{ . }}]({{ $stats.latest_push_url }}) ({{ $stats.latest_push_date }})
{{- end }}

## Principles
{{ range $fp.principles }}
### {{ .title }}

{{ .body }}
{{ end }}
## Seven Frontiers
{{ range $idx, $d := $fp.domains }}
### {{ add $idx 1 }}. {{ $d.title }} ({{ $d.repo_count }} repos{{ with $d.languages }} · {{ delimit . " / " }}{{ end }})

{{ $d.tagline }}

- **Status:** {{ $d.status_note }}
{{- with $d.highlights }}
- **Highlights:** {{ range $i, $h := . }}{{ if $i }}, {{ end }}[{{ $h.name }}]({{ $h.url }}){{ if gt $h.stars 0 }} (★ {{ $h.stars }}){{ end }}{{ end }}
{{- end }}
{{- range $d.private_notes }}
- **Private build ({{ .month_label }}):** {{ .title }} — {{ .summary }}
{{- end }}
{{ end }}
## Recent Field Log Chapters
{{ range first 6 $fp.timeline }}
### {{ .label }} — {{ .title }} ({{ .total_count }} {{ if eq .total_count 1 }}project{{ else }}projects{{ end }})
{{- with .dispatch }}

{{ . }}
{{- end }}
{{ range .items }}
- {{ if eq .kind "private" }}**{{ .name }}**{{ else }}[{{ .name }}]({{ .url }}){{ end }} ({{ .badge }}{{ with .language }}, {{ . }}{{ end }}{{ if gt .stars 0 }}, ★ {{ .stars }}{{ end }}){{ with .description }} — {{ . }}{{ end }}
{{- end }}
{{ end }}
## Curated Project Tiers
{{- $repos := slice -}}
{{- range hugo.Data.repos.repos -}}
  {{- if .tier -}}{{ $repos = $repos | append . }}{{- end -}}
{{- end -}}
{{- range $index, $label := slice "Recently maintained" "Regular projects" "Other projects" -}}
  {{- $tier := add $index 1 -}}
  {{- with where $repos "tier" $tier }}

### Tier {{ $tier }} · {{ $label }}
{{ range sort . "stars" "desc" }}
- [{{ .name }}]({{ .url }}){{ if gt .stars 0 }} (★ {{ .stars }}){{ end }}{{ with .description }} — {{ . }}{{ end }}
{{- end }}
  {{- end -}}
{{- end }}

## Recent Writing
{{ range first 10 (site.GetPage "/blog").RegularPages.ByDate.Reverse }}
- [{{ .Title }}](https://nshkr.com{{ .RelPermalink }}) ({{ .Date.Format "2006-01-02" }}){{ with .Description }} — {{ . }}{{ else }}{{ with .Summary }} — {{ . | plainify | replaceRE `\s+` " " | strings.TrimSpace | truncate 200 }}{{ end }}{{ end }}
{{- end }}

## Canonical Pages & Machine-Readable Endpoints

- [Home](https://nshkr.com/)
- [The Grand Composition](https://nshkr.com/composition/)
- [Selected software](https://nshkr.com/projects/)
- [Research](https://nshkr.com/research/)

- [Blog](https://nshkr.com/blog/) ([Markdown](https://nshkr.com/blog/index.md))
- [Blog Series](https://nshkr.com/blog/series/) ([Markdown](https://nshkr.com/blog/series/index.md))
- [Blog Archive](https://nshkr.com/blog/archive/) ([Markdown](https://nshkr.com/blog/archive/index.md))
- [Ecosystem](https://nshkr.com/ecosystem/) ([Markdown](https://nshkr.com/ecosystem/index.md))
- [ASKA Architecture](https://nshkr.com/aska/) ([Markdown](https://nshkr.com/aska/index.md))
- [ChronoLedger](https://nshkr.com/chronoledger/) ([Markdown](https://nshkr.com/chronoledger/index.md))
- [Hackerspace](https://nshkr.com/hackerspace/) ([Markdown](https://nshkr.com/hackerspace/index.md))
- [For Agents](https://nshkr.com/for-agents/) ([Markdown](https://nshkr.com/for-agents/index.md))
- [llms.txt](https://nshkr.com/llms.txt) · [ai.txt](https://nshkr.com/ai.txt) · [agents.txt](https://nshkr.com/agents.txt)
- [GitHub (nshkrdotcom)](https://github.com/nshkrdotcom) · [North Shore AI](https://github.com/North-Shore-AI)
