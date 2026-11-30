<script lang="ts">
  import type { TabIcon } from "./tabIcons";

  let { icon, size = 15, busy = false }: { icon: TabIcon; size?: number; busy?: boolean } = $props();
</script>

<!-- Own stroke drawings (no third-party logos); color comes from the theme. -->
<span class="icon k-{icon.kind}" class:claude={icon.tool === "claude"} class:busy title={icon.label}>
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label={icon.label}>
    {#if icon.kind === "terminal" || icon.kind === "shell"}
      <rect x="3" y="4" width="18" height="16" rx="2.5"></rect>
      <polyline points="7 9.5 10 12 7 14.5"></polyline>
      <line x1="12" y1="15" x2="16.5" y2="15"></line>
    {:else if icon.kind === "ai"}
      <path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"></path>
      <path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"></path>
    {:else if icon.kind === "remote"}
      <circle cx="12" cy="12" r="9"></circle>
      <path d="M3 12h18"></path>
      <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"></path>
    {:else if icon.kind === "container"}
      <path d="M21 7.5l-9-4.5-9 4.5v9l9 4.5 9-4.5z"></path>
      <path d="M3 7.5l9 4.5 9-4.5"></path>
      <path d="M12 12v9"></path>
    {:else if icon.kind === "git"}
      <circle cx="6" cy="5.5" r="2"></circle>
      <circle cx="6" cy="18.5" r="2"></circle>
      <circle cx="18" cy="7.5" r="2"></circle>
      <path d="M6 7.5v9"></path>
      <path d="M18 9.5c0 4-3 5.5-7 6.2L8 16.5"></path>
    {:else if icon.kind === "editor"}
      <path d="M4 20h4L19.5 8.5l-4-4L4 16z"></path>
      <path d="M13.5 6.5l4 4"></path>
    {:else if icon.kind === "server"}
      <rect x="3" y="4" width="18" height="7" rx="1.8"></rect>
      <rect x="3" y="13" width="18" height="7" rx="1.8"></rect>
      <line x1="7" y1="7.5" x2="7.01" y2="7.5"></line>
      <line x1="7" y1="16.5" x2="7.01" y2="16.5"></line>
    {:else if icon.kind === "test"}
      <path d="M9 3h6"></path>
      <path d="M10 3v6l-5.6 9.6A1.6 1.6 0 0 0 5.8 21h12.4a1.6 1.6 0 0 0 1.4-2.4L14 9V3"></path>
      <path d="M7.2 15h9.6"></path>
    {:else if icon.kind === "build"}
      <path d="M3.5 20.5l8.5-8.5"></path>
      <path d="M11 6.5l3-3 6.5 6.5-3 3z"></path>
      <path d="M14 9.5l-2 2"></path>
    {:else if icon.kind === "node"}
      <path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"></path>
      <path d="M9.5 9.5v5M14.5 9.5v5M9.5 9.5l5 5"></path>
    {:else if icon.kind === "python" || icon.kind === "php"}
      <polyline points="8.5 7 3.5 12 8.5 17"></polyline>
      <polyline points="15.5 7 20.5 12 15.5 17"></polyline>
      {#if icon.kind === "php"}<line x1="13.5" y1="5.5" x2="10.5" y2="18.5"></line>{:else}<circle cx="12" cy="12" r="1.2"></circle>{/if}
    {:else if icon.kind === "database"}
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"></ellipse>
      <path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13"></path>
      <path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"></path>
    {:else if icon.kind === "monitor"}
      <polyline points="3 12 7 12 10 5 14 19 17 12 21 12"></polyline>
    {:else if icon.kind === "logs"}
      <path d="M14 3H6.5A2 2 0 0 0 4.5 5v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8.5z"></path>
      <path d="M14 3v5.5h5.5"></path>
      <path d="M8 13h8M8 17h5"></path>
    {:else}
      <circle cx="12" cy="12" r="9"></circle>
      <polygon points="10 8.5 15.5 12 10 15.5" fill="currentColor"></polygon>
    {/if}
  </svg>
</span>

<style>
  .icon {
    position: relative;
    display: inline-flex;
    flex: none;
    color: var(--muted);
  }
  .k-ai {
    color: var(--accent);
  }
  /* Claude Code: a clay/terracotta tone made from the theme's own red + yellow */
  .k-ai.claude {
    color: color-mix(in srgb, var(--err) 55%, var(--warn));
  }
  .k-remote {
    color: var(--c-cyan);
  }
  .k-container {
    color: var(--c-blue);
  }
  .k-git {
    color: color-mix(in srgb, var(--err) 70%, var(--warn));
  }
  .k-editor {
    color: var(--c-magenta);
  }
  .k-server,
  .k-node,
  .k-monitor {
    color: var(--ok);
  }
  .k-test,
  .k-build,
  .k-python {
    color: var(--warn);
  }
  .k-php {
    color: var(--c-magenta);
  }
  .k-database {
    color: var(--c-cyan);
  }
  .k-logs,
  .k-running {
    color: var(--text);
  }
  /* something is running: small pulsing dot on the corner */
  .busy::after {
    content: "";
    position: absolute;
    right: -2px;
    bottom: -2px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--warn);
    box-shadow: 0 0 0 1.5px var(--surface);
    animation: pulse 1s infinite alternate;
  }
  @keyframes pulse {
    to {
      opacity: 0.35;
    }
  }
</style>
