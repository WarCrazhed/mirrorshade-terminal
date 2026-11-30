<script lang="ts">
  import type { TabView } from "./api";
  import TabIcon from "./TabIcon.svelte";
  import { iconFor } from "./tabIcons";

  let {
    width,
    onResize,
    tabs,
    activeId,
    onSelect,
    onClose,
    onNew,
    onSettings,
    onReorder,
  }: {
    width: number;
    onResize: (width: number) => void;
    tabs: TabView[];
    activeId: number;
    onSelect: (id: number) => void;
    onClose: (id: number) => void;
    onNew: () => void;
    onSettings: () => void;
    /** Move tab `id` so it ends up before the tab now at `insertAt` (tabs.length = last). */
    onReorder: (id: number, insertAt: number) => void;
  } = $props();

  // ---------- search ----------
  let query = $state("");
  let searchEl = $state<HTMLInputElement>();

  const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

  /** Tabs with their original index (⌘1–9 keep their real numbers while filtering). */
  let shown = $derived.by(() => {
    const words = norm(query).split(/\s+/).filter(Boolean);
    return tabs
      .map((t, i) => ({ t, i }))
      .filter(({ t }) => {
        if (!words.length) return true;
        const icon = iconFor(t.running);
        const hay = norm([name(t), t.cwd, t.running, icon.label, icon.kind].join(" "));
        return words.every((w) => hay.includes(w));
      });
  });

  export function focusSearch() {
    searchEl?.focus();
    searchEl?.select();
  }

  function onSearchKey(e: KeyboardEvent) {
    if (e.key === "Enter" && shown.length) {
      e.preventDefault();
      onSelect(shown[0].t.id);
      query = "";
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (query) query = "";
      else searchEl?.blur();
    }
  }

  // ---------- drag to reorder ----------
  // Pointer events, not HTML5 drag & drop: Tauri claims native drags for
  // dropping files on the window, which breaks HTML5 DnD inside the webview.
  let listEl = $state<HTMLUListElement>();
  let reorder = $state<{ id: number; startY: number; active: boolean; target: number } | null>(null);
  let suppressClick = false;

  function insertIndexAt(y: number): number {
    const items = listEl ? [...listEl.querySelectorAll<HTMLLIElement>(":scope > li")] : [];
    for (let i = 0; i < items.length; i++) {
      const r = items[i].getBoundingClientRect();
      if (y < r.top + r.height / 2) return i;
    }
    return items.length;
  }

  function startReorder(e: PointerEvent, id: number) {
    if (e.button !== 0 || query) return; // no reordering a filtered list
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    reorder = { id, startY: e.clientY, active: false, target: -1 };
    const move = (ev: PointerEvent) => {
      if (!reorder) return;
      // A few pixels of slack so a normal click never turns into a drag.
      if (!reorder.active && Math.abs(ev.clientY - reorder.startY) < 5) return;
      reorder.active = true;
      reorder.target = insertIndexAt(ev.clientY);
    };
    const up = () => {
      if (reorder?.active) {
        suppressClick = true;
        onReorder(reorder.id, reorder.target);
      }
      reorder = null;
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  }

  function select(id: number) {
    if (suppressClick) {
      suppressClick = false; // this click ended a drag
      return;
    }
    onSelect(id);
  }

  function shortCwd(cwd: string, home: string): string {
    if (!cwd) return "";
    const p = home && cwd.startsWith(home) ? "~" + cwd.slice(home.length) : cwd;
    const parts = p.split("/").filter(Boolean);
    return parts.length > 3 ? "…/" + parts.slice(-2).join("/") : p;
  }

  function name(t: TabView): string {
    if (t.title && t.title !== "zsh") return t.title;
    if (!t.cwd) return "zsh";
    const last = t.cwd.split("/").filter(Boolean).pop();
    return last ?? "/";
  }

  let dragging = $state(false);

  function startDrag(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    dragging = true;
    const move = (ev: PointerEvent) => onResize(Math.round(Math.min(480, Math.max(160, ev.clientX))));
    const up = () => {
      dragging = false;
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    e.preventDefault();
  }

  // Best guess at $HOME from the first absolute /Users/<name> path we see.
  let home = $derived(tabs.map((t) => t.cwd.match(/^\/Users\/[^/]+/)?.[0]).find(Boolean) ?? "");
</script>

<aside style="width:{width}px">
  <div class="top" data-tauri-drag-region></div>
  <div class="head" data-tauri-drag-region>
    <span data-tauri-drag-region>Sesiones</span>
    <button class="icon" title="Nueva pestaña (⌘T)" aria-label="Nueva pestaña" onclick={onNew}>+</button>
  </div>

  <div class="search">
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7"></circle>
      <path d="M20 20l-3.5-3.5"></path>
    </svg>
    <input
      bind:this={searchEl}
      bind:value={query}
      onkeydown={onSearchKey}
      type="search"
      placeholder="Buscar pestaña…  ⌘⇧F"
      aria-label="Buscar entre las pestañas"
      spellcheck="false"
      autocomplete="off"
    />
    {#if query}
      <button class="clear" aria-label="Limpiar búsqueda" onclick={() => (query = "")}>×</button>
    {/if}
  </div>

  <ul bind:this={listEl} class:reordering={reorder?.active} class:drop-end={reorder?.active && reorder.target === tabs.length}>
    {#each shown as { t, i } (t.id)}
      <li
        class:active={t.id === activeId}
        class:dragged={reorder?.active && reorder.id === t.id}
        class:drop-before={reorder?.active && reorder.target === i}
      >
        <button
          class="tab"
          onpointerdown={(e) => startReorder(e, t.id)}
          onclick={() => select(t.id)}
          title={t.cwd ? `${t.cwd}\nArrastra para reordenar` : "Arrastra para reordenar"}
        >
          <TabIcon icon={iconFor(t.running)} busy={!!t.running} />
          <span class="text">
            <span class="name">{name(t)}</span>
            <span class="sub">{t.running ? `▶ ${t.running}` : shortCwd(t.cwd, home)}</span>
          </span>
          {#if i < 9}<span class="num">⌘{i + 1}</span>{/if}
        </button>
        <button class="close" aria-label="Cerrar pestaña" title="Cerrar (⌘W)" onclick={() => onClose(t.id)}>×</button>
      </li>
    {/each}
    {#if query && shown.length === 0}
      <li class="none">Ninguna pestaña coincide</li>
    {/if}
  </ul>

  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="resizer"
    class:dragging
    title="Arrastra para cambiar el ancho · doble clic para restaurar"
    onpointerdown={startDrag}
    ondblclick={() => onResize(220)}
  ></div>

  <div class="bottom">
    <button class="new" onclick={onNew}><span>+</span> Nueva pestaña <kbd>⌘T</kbd></button>
    <button class="icon gear" title="Ajustes (⌘,)" aria-label="Ajustes" onclick={onSettings}>⚙</button>
  </div>
</aside>

<style>
  aside {
    position: relative;
    flex: none;
    display: flex;
    flex-direction: column;
    background: var(--surface-a);
    border-right: 1px solid var(--border);
  }
  .resizer {
    position: absolute;
    top: 0;
    right: -3px;
    width: 6px;
    height: 100%;
    z-index: 20;
    cursor: col-resize;
  }
  .resizer:hover,
  .resizer.dragging {
    background: color-mix(in srgb, var(--accent) 45%, transparent);
  }
  .top {
    height: 30px;
    flex: none;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 10px 6px 14px;
    color: var(--muted);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .icon {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    color: var(--muted);
    font-size: 15px;
    line-height: 1;
  }
  .icon:hover {
    background: var(--surface-2);
    color: var(--text);
  }
  ul {
    flex: 1;
    margin: 0;
    padding: 0 6px;
    list-style: none;
    overflow-y: auto;
  }
  li {
    position: relative;
    margin-bottom: 2px;
    border-radius: 7px;
  }
  li:hover {
    background: var(--surface-2);
  }
  li.active {
    background: var(--sel);
  }
  ul.reordering {
    cursor: grabbing;
  }
  ul.reordering .tab {
    cursor: grabbing;
  }
  li.dragged {
    opacity: 0.45;
  }
  /* insertion marker: a line above the tab the dragged one will land before */
  li.drop-before::before,
  ul.drop-end::after {
    content: "";
    display: block;
    height: 2px;
    margin: 0 6px;
    border-radius: 1px;
    background: var(--accent);
  }
  li.drop-before::before {
    position: absolute;
    top: -2px;
    left: 0;
    right: 0;
  }
  .tab {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 7px 28px 7px 10px;
    text-align: left;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0 8px 8px;
    padding: 0 6px 0 9px;
    height: 28px;
    border-radius: 7px;
    background: var(--surface-2);
    border: 1px solid transparent;
    color: var(--muted);
  }
  .search:focus-within {
    border-color: var(--accent);
  }
  .search input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--text);
    font: 12px -apple-system, sans-serif;
    -webkit-appearance: none;
    appearance: none;
  }
  .search input::-webkit-search-cancel-button {
    display: none;
  }
  .search input::placeholder {
    color: var(--faint);
  }
  .search .clear {
    width: 18px;
    height: 18px;
    border-radius: 4px;
    color: var(--muted);
    font-size: 14px;
    line-height: 1;
  }
  .search .clear:hover {
    background: var(--border);
    color: var(--text);
  }
  li.none {
    padding: 10px 12px;
    color: var(--muted);
    font-size: 12px;
  }
  li.none:hover {
    background: none;
  }
  .text {
    min-width: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .name,
  .sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .name {
    color: var(--text);
    font-size: 12.5px;
    font-weight: 500;
  }
  .sub {
    color: var(--muted);
    font: 10.5px "SF Mono", Menlo, monospace;
  }
  .num {
    color: var(--faint);
    font-size: 10px;
  }
  li:hover .num {
    visibility: hidden;
  }
  .close {
    position: absolute;
    top: 50%;
    right: 6px;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    border-radius: 4px;
    color: var(--muted);
    font-size: 14px;
    line-height: 1;
    opacity: 0;
  }
  li:hover .close {
    opacity: 1;
  }
  .close:hover {
    background: var(--border);
    color: var(--text);
  }
  .bottom {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px;
    border-top: 1px solid var(--border);
  }
  .new {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 6px;
    color: var(--muted);
    font-size: 12px;
  }
  .new span {
    font-size: 15px;
    line-height: 1;
  }
  .new kbd {
    margin-left: auto;
  }
  .new:hover {
    background: var(--surface-2);
    color: var(--text);
  }
  .gear {
    font-size: 14px;
  }
</style>
