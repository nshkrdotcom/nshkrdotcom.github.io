# {{ .Title }}

- **Canonical URL:** {{ .RelPermalink | absURL }}
{{- with .Description }}

> {{ . }}
{{- end }}
{{- with .Params.archive_note }}

> {{ . }}
{{- end }}

{{- $raw := trim .RawContent "\n\r\t " -}}
{{- if gt (len $raw) 0 }}

{{ $raw }}
{{- end }}
{{- if gt (len .Pages) 0 }}

## Entries
{{ $entries := .Pages.ByDate.Reverse }}{{ if eq .Section "projects" }}{{ $entries = .RegularPages.ByWeight }}{{ end }}
{{ range $entries }}
- [{{ .Title }}](https://nshkr.com{{ .RelPermalink }}){{ if not .Date.IsZero }} ({{ .Date.Format "2006-01-02" }}){{ end }}{{ with .Description }} — {{ . }}{{ else }}{{ with .Params.summary }} — {{ . }}{{ else }}{{ with .Summary }} — {{ . | plainify | replaceRE `\s+` " " | strings.TrimSpace | truncate 240 }}{{ end }}{{ end }}{{ end }}
{{- end }}
{{- end }}


{{ with index hugo.Data.related_guides .RelPermalink }}
## Continue the investigation
{{ range . }}{{ with site.GetPage . }}
- [{{ .Params.short_title | default .Title }}]({{ .RelPermalink | absURL }})
{{- end }}{{ end }}
{{ end }}
