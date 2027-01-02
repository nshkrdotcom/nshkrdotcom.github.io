{{- $page := . -}}
{{- $dates := partial "document-dates.html" . -}}
# {{ .Title }}

- **Canonical URL:** {{ .RelPermalink | absURL }}
{{- if $dates.written }}
{{- with $dates.source }}
- **Source date:** {{ .Format "2006-01-02" }}
{{- end }}
- **Written:** {{ $dates.written.Format "2006-01-02" }} (reconstructed from the source record)
{{- end }}
{{- with $dates.published }}
- **Published:** {{ .Format "2006-01-02" }}
{{- end }}
{{- if and $dates.modified (or (and $dates.written (gt $dates.modified $dates.written)) (and (not $dates.written) $dates.published (gt $dates.modified $dates.published))) }}
- **Updated:** {{ $dates.modified.Format "2006-01-02" }}
{{- end }}
{{- $lead := .Description -}}
{{- if and .IsPage (eq .Section "blog") -}}{{- $lead = .Params.summary | default $lead -}}{{- end -}}
{{- with $lead }}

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
{{- if strings.Contains $raw "{{< exhibit" -}}
  {{- if strings.Contains $raw `{{< exhibit "vasweft-designs" >}}` -}}
    {{- $studies := slice -}}
    {{- range hugo.Data.vasweft.designs -}}
      {{- $studies = $studies | append (printf "**%s. %s** %s\n\n*What I'd need*  %s" .label .question .answer .needs) -}}
    {{- end -}}
    {{- $raw = replace $raw `{{< exhibit "vasweft-designs" >}}` (delimit $studies "\n\n") -}}
  {{- end -}}
  {{- if strings.Contains $raw `{{< exhibit "vasweft-packages" >}}` -}}
    {{- $rows := slice "| Program | Libraries |" "| --- | --- |" -}}
    {{- range hugo.Data.vasweft.builds -}}
      {{- $names := slice -}}
      {{- range .uses -}}
        {{- $names = $names | append (printf "`%s`" (index hugo.Data.vasweft.packages . 1)) -}}
      {{- end -}}
      {{- $rows = $rows | append (printf "| [%s](https://github.com/nshkrdotcom/vasweft/blob/bf4a3da/%s) | %s |" .label .path (delimit $names ", ")) -}}
    {{- end -}}
    {{- $raw = replace $raw `{{< exhibit "vasweft-packages" >}}` (delimit $rows "\n") -}}
  {{- end -}}
  {{- $raw = replaceRE `\{\{<\s*exhibit\s+"([^"]+)"\s*>\}\}` "*(Interactive diagram: $1, available on the web page)*\n" $raw -}}
{{- end -}}
{{- if gt (len (trim $raw "\n\r\t ")) 0 -}}
{{ $raw }}
{{- else -}}
{{- with .Plain -}}
{{ . }}
{{- end -}}
{{- end -}}
{{- end }}


{{ with index hugo.Data.related_guides .RelPermalink }}
## Related work
{{ range . }}{{ with site.GetPage . }}
- [{{ .Params.short_title | default .Title }}]({{ .RelPermalink | absURL }})
{{- end }}{{ end }}
{{ end }}
