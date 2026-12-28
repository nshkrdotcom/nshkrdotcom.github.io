# {{ .Title }}

Canonical: {{ .Permalink }}

## {{ .Params.hero_lead }} {{ .Params.hero_accent }}

**NSHkr** (/ˈnɪʃ.kər/, "nish-ker")

{{ .Params.intro }}

[Field Log]({{ "/blog/" | absURL }}) · [Explore the ecosystem]({{ "/ecosystem/" | absURL }})

## The Grand Composition

**Research proposal · December 2026**

The Grand Composition proposes a software architecture built from independent libraries. It covers process management, interoperability, failure recovery, distributed execution, authorization, and scientific computing.

[Read The Grand Composition]({{ "/composition/" | absURL }})

## Recent writing
{{ with .Site.GetPage "/blog" }}{{ range first 3 .RegularPages.ByDate.Reverse }}
### [{{ .Title }}]({{ .Permalink }})

{{ if .Params.reconstructed }}Source date: {{ else }}Date: {{ end }}{{ partial "display-date.html" .Date }}{{ with .Params.reconstructed }} · Written {{ partial "display-date.html" . }}{{ end }}

{{ (.Params.summary | default .Description | default (.Summary | plainify)) | plainify }}
{{ end }}{{ end }}
[All writing]({{ "/blog/" | absURL }}) · [Reading paths]({{ "/blog/series/" | absURL }}) · [Chronological archive]({{ "/blog/archive/" | absURL }})

## Open-source projects
{{ with .Site.GetPage "/projects" }}{{ range .RegularPages.ByWeight }}
- [{{ .Params.short_title | default .Title }}]({{ .Permalink }}): {{ .Params.home_summary | default .Description }}
{{ end }}{{ end }}

[Research programs]({{ "/research/" | absURL }}): research in mechanistic interpretability, causal reasoning, attention architectures, and predictive coding.

## The complete lab register

The [full lab register]({{ "/lab/" | absURL }}) keeps seven frontiers, monthly dispatches, research programs, and the complete repository atlas.

- [Field log]({{ "/lab/#field-log" | absURL }})
- [Frontiers]({{ "/lab/#frontiers" | absURL }})
- [Research programs]({{ "/lab/#research" | absURL }})
- [Project tiers]({{ "/lab/#project-tiers" | absURL }})
- [Repository atlas]({{ "/lab/#atlas" | absURL }})

[For agents]({{ "/for-agents/" | absURL }}) · [RSS]({{ "/feed.xml" | absURL }})
