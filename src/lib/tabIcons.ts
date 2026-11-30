/**
 * Tab icons, Warp-style: pick an icon from the command running in the tab.
 * Pure string matching on the command line we already have (no process
 * inspection). Icons are our own drawings, not other companies' logos.
 */

export type IconKind =
  | "terminal" // idle shell
  | "ai" // Claude Code, Codex, Gemini, aider…
  | "remote" // ssh, mosh
  | "container" // docker, podman, kubectl
  | "git"
  | "editor" // vim, nano, code…
  | "server" // dev servers: pnpm dev, artisan serve, http.server
  | "test" // pytest, vitest, cargo test…
  | "build" // cargo build, make, go build…
  | "node"
  | "python"
  | "php"
  | "database"
  | "monitor" // top, htop, btop
  | "logs" // tail -f, less, man
  | "shell" // a nested shell
  | "running"; // something else is running

export interface TabIcon {
  kind: IconKind;
  /** Short name for tooltips / screen readers, e.g. "Claude Code". */
  label: string;
  /** Specific tool when it has its own color (e.g. "claude"). */
  tool?: string;
}

const AI: Record<string, string> = {
  claude: "Claude Code",
  codex: "Codex",
  gemini: "Gemini CLI",
  aider: "aider",
  opencode: "OpenCode",
  goose: "Goose",
  crush: "Crush",
  amp: "Amp",
  "cursor-agent": "Cursor Agent",
  copilot: "Copilot CLI",
  llm: "llm",
};

const GROUPS: [IconKind, string, string[]][] = [
  ["remote", "SSH", ["ssh", "mosh", "et", "sftp", "telnet", "autossh"]],
  ["container", "Contenedores", ["docker", "podman", "nerdctl", "kubectl", "k9s", "helm", "lazydocker", "colima", "minikube", "kind"]],
  ["git", "Git", ["git", "gh", "lazygit", "tig", "gitui"]],
  ["editor", "Editor", ["vim", "nvim", "vi", "nano", "emacs", "micro", "hx", "helix", "kak", "code", "cursor", "zed", "subl"]],
  ["database", "Base de datos", ["psql", "pgcli", "mysql", "mariadb", "mycli", "sqlite3", "redis-cli", "mongosh", "mongo", "usql", "litecli"]],
  ["monitor", "Monitor", ["top", "htop", "btop", "btm", "glances", "watch", "iotop", "nvtop", "bandwhich"]],
  ["logs", "Lectura", ["tail", "less", "more", "man", "journalctl", "bat", "lnav"]],
  ["build", "Compilación", ["cargo", "rustc", "go", "make", "cmake", "ninja", "gradle", "mvn", "swift", "xcodebuild", "gcc", "clang", "tsc", "zig"]],
  ["node", "Node.js", ["node", "npm", "pnpm", "yarn", "bun", "deno", "tsx", "ts-node"]],
  ["python", "Python", ["python", "python3", "pip", "pip3", "uv", "poetry", "pipenv", "ipython", "jupyter", "conda"]],
  ["php", "PHP", ["php", "composer", "artisan", "sail"]],
  ["shell", "Shell", ["bash", "zsh", "fish", "sh", "dash", "ksh", "nu", "tmux", "screen"]],
];

const SERVER_WORDS = /\s(dev|serve|start|preview|watch|runserver|up)(\s|$)/;
const TEST_WORDS = /(^|\s)(test|tests|pytest|vitest|jest|phpunit|pest|rspec|mocha|playwright)(\s|$)/;

function base(word: string): string {
  return (word.split("/").pop() ?? word).toLowerCase();
}

/** Split the command, dropping env assignments and wrappers like sudo/npx. */
function significantWords(cmd: string): string[] {
  const words = cmd.trim().split(/\s+/).filter(Boolean);
  let i = 0;
  while (i < words.length) {
    const w = base(words[i]);
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i])) i++; // FOO=bar cmd
    else if (["sudo", "time", "exec", "nohup", "env", "caffeinate", "command"].includes(w)) i++;
    else if (["npx", "bunx", "pnpx"].includes(w)) i++;
    else if ((w === "pnpm" || w === "yarn" || w === "npm") && ["dlx", "exec", "x"].includes(base(words[i + 1] ?? ""))) i += 2;
    else break;
  }
  return words.slice(i);
}

export function iconFor(running: string): TabIcon {
  const cmd = running.trim();
  if (!cmd) return { kind: "terminal", label: "Terminal" };
  const words = significantWords(cmd);
  const first = base(words[0] ?? "");
  const rest = " " + words.slice(1).join(" ") + " ";

  if (AI[first]) return { kind: "ai", label: AI[first], tool: first };
  if (first === "ollama" && /\srun\s/.test(rest)) return { kind: "ai", label: "Ollama", tool: "ollama" };

  if (first === "python" || first === "python3") {
    if (/-m\s+(http\.server|uvicorn|flask|django)/.test(rest)) return { kind: "server", label: "Servidor Python" };
    if (/-m\s+pytest/.test(rest)) return { kind: "test", label: "Tests" };
  }
  if ((first === "php" && /\sartisan\s+serve/.test(rest)) || first === "uvicorn" || first === "gunicorn" || first === "vite" || first === "next" || first === "nuxt" || first === "http-server" || first === "live-server") {
    return { kind: "server", label: "Servidor de desarrollo" };
  }

  if (TEST_WORDS.test(" " + words.join(" ") + " ") && first !== "git") return { kind: "test", label: "Tests" };

  for (const [kind, label, names] of GROUPS) {
    if (!names.includes(first)) continue;
    // Package managers / task runners starting a dev server read as "server".
    if ((kind === "node" || kind === "php" || kind === "python") && SERVER_WORDS.test(rest)) {
      return { kind: "server", label: "Servidor de desarrollo" };
    }
    if (kind === "container" && /\sexec\s/.test(rest)) return { kind: "container", label: "Dentro de un contenedor" };
    if (kind === "build" && (first === "cargo" || first === "go") && /\srun\s/.test(rest)) return { kind: "running", label: "Ejecutando" };
    if (kind === "logs" && first === "tail" && !/\s-\w*[fF]/.test(rest)) continue;
    return { kind, label };
  }
  return { kind: "running", label: first || "Ejecutando" };
}
