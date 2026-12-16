---
name: pendientes
description: Pendientes abiertos de Mirrorshade Terminal (al 2026-12-16)
metadata:
  type: project
---

# Pendientes

- **Probar en la UI** (lo hace el usuario): autocompletado remoto (ssh, docker/kubectl exec), fish,
  splits, búsqueda ⌘F, drag&drop, links ⌘+clic, reordenar pestañas arrastrando, íconos de pestaña,
  buscador de pestañas (⌘⇧F), selector de fuentes y ligaduras, mover el panel de Ajustes, «✦ Arreglar» tras error (⌘⇧X), fantasma de siguiente comando (historial e IA local), completado de make/ssh/compose/tags/remotes/brew.
- **fish** sin probar (no estaba instalado).
- **Firma y notarización**: requiere cuenta de Apple Developer.
- **RAM** en reposo ~105 MB (meta original 80 MB).
- **Specs de withfig/autocomplete**: requieren evaluar JS; hoy hay 43 specs propias.
- **Parche de xterm WebGL**: revisar al subir de `@xterm/addon-webgl@0.19.0`.
- **e2e de IA** para `Fix`/`Next`: correr `cd src-tauri && cargo test -- --ignored` con Ollama + `qwen2.5-coder:7b` (no corrido aún).
