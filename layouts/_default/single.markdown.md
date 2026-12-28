{{- $page := . -}}
# {{ .Title }}

- **Canonical URL:** https://nshkr.com{{ .RelPermalink }}
{{- if not .Date.IsZero }}
- **Published:** {{ .Date.Format "2006-01-02" }}
{{- end -}}
{{- if and (not .Lastmod.IsZero) (ne (.Lastmod.Format "2006-01-02") (.Date.Format "2006-01-02")) }}
- **Updated:** {{ .Lastmod.Format "2006-01-02" }}
{{- end -}}
{{- with .Description }}

> {{ . }}
{{- end }}

{{ $raw := trim .RawContent "\n\r\t " -}}
{{- if strings.Contains $raw "{{< reading-index series >}}" -}}
{{- $posts := (site.GetPage "/blog").RegularPages.ByDate -}}
{{- range slice "machine" "workshop" "model" "proof" -}}
{{- $s := index hugo.Data.paths . }}
## {{ $s.title }}

{{ $s.lead }}
{{ range where $posts "Params.path_key" . }}
- [{{ .Title }}](https://nshkr.com{{ .RelPermalink }}) ({{ .Date.Format "2006-01-02" }}){{ with .Params.summary }} — {{ . }}{{ end }}
{{- end }}
{{ end -}}
{{- else if strings.Contains $raw "{{< reading-index archive >}}" -}}
{{- $posts := (site.GetPage "/blog").RegularPages.ByDate.Reverse -}}
{{- range $posts.GroupByDate "January 2006" }}
## {{ .Key }}
{{ range .Pages }}
- [{{ .Title }}](https://nshkr.com{{ .RelPermalink }}) ({{ .Date.Format "2006-01-02" }}){{ with .Params.summary }} — {{ . }}{{ end }}
{{- end }}
{{ end -}}
{{- else -}}
{{- if strings.Contains $raw "{{< include-section" -}}
  {{- range findRE `\{\{<\s*include-section\s+"([^"]+)"\s*>\}\}` $raw -}}
    {{- $match := . -}}
    {{- $secPath := replaceRE `\{\{<\s*include-section\s+"([^"]+)"\s*>\}\}` "$1" $match -}}
    {{- with site.GetPage $secPath -}}
      {{- $raw = replace $raw $match (trim .RawContent "\n\r\t ") -}}
    {{- end -}}
  {{- end -}}
{{- end -}}
{{- if strings.Contains $raw "{{< plate" -}}
  {{- $raw = replaceRE `\{\{<\s*plate\s+"([^"]+)"\s+"([^"]+)"\s+"([^"]+)"\s+"([^"]+)"[^>]*>\}\}` "**Plate $1:** $2 -> $3 -> $4\n" $raw -}}
  {{- $raw = replace $raw "{{< /plate >}}" "" -}}
{{- end -}}
{{- if gt (len (trim $raw "\n\r\t ")) 0 -}}
{{ $raw }}
{{- else -}}
{{- with .Plain -}}
{{ . }}
{{- end -}}
{{- end -}}
{{- end }}
