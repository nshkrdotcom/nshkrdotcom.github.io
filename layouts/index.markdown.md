# {{ .Title }}

Canonical: {{ .Permalink }}

## {{ .Params.hero_lead }} {{ .Params.hero_accent }}

{{ .Params.intro }}

[Read the writing]({{ "/blog/" | absURL }}) · [Explore the ecosystem]({{ "/ecosystem/" | absURL }})

## The Grand Composition

**Research proposal · December 2026**

Build for the round trip. A Python scorer works on a laptop. Move it across two sites, lose its controller, and the next program has to establish what happened before it tries again.

The proposed architecture follows that work across language bindings, process owners, agents, and research infrastructure. Each part should remain useful on its own.

[Read the proposal and its bounded model]({{ "/composition/" | absURL }})

## Recent writing
{{ with .Site.GetPage "/blog" }}{{ range first 3 .RegularPages.ByDate.Reverse }}
### [{{ .Title }}]({{ .Permalink }})

{{ if .Params.reconstructed }}Source date: {{ else }}Date: {{ end }}{{ .Date.Format "January 2, 2006" }}{{ with .Params.reconstructed }} · Written {{ time.Format "January 2, 2006" . }}{{ end }}

{{ (.Params.summary | default .Description | default (.Summary | plainify)) | plainify }}
{{ end }}{{ end }}
[All writing]({{ "/blog/" | absURL }}) · [Reading paths]({{ "/blog/series/" | absURL }}) · [Chronological archive]({{ "/blog/archive/" | absURL }})

## Useful pieces
{{ with .Site.GetPage "/projects" }}{{ range .RegularPages.ByWeight }}
- [{{ .Params.short_title | default .Title }}]({{ .Permalink }}): {{ .Params.home_summary | default .Description }}
{{ end }}{{ end }}

[Research and its evidence]({{ "/research/" | absURL }}): experiments in model behavior, causal interventions, and verification, with their results and limits.

## The working record

The [full lab register]({{ "/lab/" | absURL }}) keeps seven frontiers, monthly dispatches, research programs, and the complete repository atlas.

- [Field log]({{ "/lab/#field-log" | absURL }})
- [Frontiers]({{ "/lab/#frontiers" | absURL }})
- [Research programs]({{ "/lab/#research" | absURL }})
- [Project tiers]({{ "/lab/#project-tiers" | absURL }})
- [Repository atlas]({{ "/lab/#atlas" | absURL }})

The homepage workspace image is a [generated illustration]({{ "/colophon/#workspace-image" | absURL }}).

[For agents]({{ "/for-agents/" | absURL }}) · [RSS]({{ "/feed.xml" | absURL }})
