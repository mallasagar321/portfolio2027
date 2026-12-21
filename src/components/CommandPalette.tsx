import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { navigation } from "../navigation";
import { profile } from "../portfolio";
import { useI18n } from "../i18n/I18nProvider";
import type { TranslationKey } from "../i18n/en";
import Icon from "./Icon";
import type { IconName } from "./Icon";

type CommandPaletteProps = {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onStartTour: (origin: HTMLElement) => void;
};

type Command = {
  id: string;
  group: "Go to" | "Links" | "Actions";
  label: string;
  icon: IconName;
  hint: string;
  keywords: string;
  keepOpen?: boolean; // stay open so the visitor can read the confirmation message
  run: () => void;
};

// A VS Code style command menu. Press Ctrl + K (or Cmd + K on Mac) to open it, type to
// filter, use the arrow keys to move and Enter to run. It is a native <dialog>, so the
// browser handles the backdrop, focus trap and the Esc key for us.
export default function CommandPalette({ open, onOpen, onClose, onStartTour }: CommandPaletteProps) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");

  // ----- The list of commands -----
  const commands: Command[] = [
    ...[...navigation, ["Contact", "contact"] as const].map(
      ([, id]): Command => ({
        id: `go-${id}`,
        group: "Go to",
        label: t(`nav.${id}` as TranslationKey),
        icon: "arrow",
        hint: "Section",
        keywords: `${id} jump scroll section`,
        run: () => {
          window.location.hash = id;
        },
      }),
    ),
    {
      id: "resume",
      group: "Links",
      label: "Download resume",
      icon: "download",
      hint: "PDF",
      keywords: "cv pdf download resume",
      run: () => {
        const link = document.createElement("a");
        link.href = profile.resume;
        link.download = "";
        link.click();
      },
    },
    ...profile.socials.map(
      (social): Command => ({
        id: `link-${social.name}`,
        group: "Links",
        label: social.name === "Email" ? "Send an email" : `Open ${social.name}`,
        icon: social.icon,
        hint: social.name === "Email" ? "Mail app" : "New tab",
        keywords: `${social.name} social profile contact`,
        run: () => {
          if (social.url.startsWith("mailto:")) window.location.href = social.url;
          else window.open(social.url, "_blank", "noopener,noreferrer");
        },
      }),
    ),
    {
      id: "copy-email",
      group: "Actions",
      label: "Copy email address",
      icon: "copy",
      hint: profile.email,
      keywords: "email copy clipboard address",
      keepOpen: true,
      run: () => {
        navigator.clipboard
          .writeText(profile.email)
          .then(() => setStatus("Email address copied."))
          .catch(() => setStatus(`Could not copy. My email is ${profile.email}`));
      },
    },
    {
      id: "tour",
      group: "Actions",
      label: "Start the AI voice tour",
      icon: "spark",
      hint: "Voice",
      keywords: "tour guide voice assistant narrate",
      run: () => onStartTour(opener.current ?? document.body),
    },
  ];

  const text = query.trim().toLowerCase();
  const results = commands.filter((command) =>
    `${command.label} ${command.keywords} ${command.group}`.toLowerCase().includes(text),
  );
  const current = results[Math.min(active, results.length - 1)];

  // ----- Open / close -----
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      opener.current = document.activeElement as HTMLElement | null;
      setQuery("");
      setActive(0);
      setStatus("");
      element.showModal();
      input.current?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  // Global shortcut: Ctrl + K or Cmd + K
  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpen();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpen]);

  // Keep the highlighted row visible when moving with the arrow keys
  useEffect(() => {
    if (open && current) document.getElementById(`cmd-${current.id}`)?.scrollIntoView({ block: "nearest" });
  }, [open, current]);

  function runCommand(command: Command) {
    if (command.keepOpen) {
      command.run();
      return;
    }
    dialog.current?.close();
    // Run after the dialog has closed so scrolling and focus behave normally
    window.setTimeout(command.run, 0);
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!results.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && current) {
      event.preventDefault();
      runCommand(current);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Command menu"
      onClose={onClose}
      onClick={(event) => {
        // A click on the dark backdrop (the dialog element itself) closes the menu
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <div className="palette-search">
        <Icon name="search" size={18} />
        <input
          ref={input}
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-autocomplete="list"
          aria-activedescendant={current ? `cmd-${current.id}` : undefined}
          aria-label="Search commands"
          placeholder="Type a command or search…"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setStatus("");
          }}
          onKeyDown={onInputKeyDown}
        />
        <kbd>Esc</kbd>
      </div>

      <ul id="palette-list" role="listbox" aria-label="Commands" className="palette-list">
        {results.map((command, index) => (
          <li key={command.id} role="presentation">
            {(index === 0 || results[index - 1].group !== command.group) && (
              <p className="palette-group">{command.group}</p>
            )}
            <div
              id={`cmd-${command.id}`}
              role="option"
              aria-selected={command === current}
              className="palette-item"
              onMouseMove={() => setActive(index)}
              onClick={() => runCommand(command)}
            >
              <Icon name={command.icon} size={17} />
              <span>{command.label}</span>
              <small>{command.hint}</small>
            </div>
          </li>
        ))}
      </ul>

      <p className="palette-footer" role="status">
        {status || (results.length ? "" : "No matching commands.")}
        {!status && results.length > 0 && (
          <>
            <kbd>↑</kbd> <kbd>↓</kbd> to move, <kbd>Enter</kbd> to select
          </>
        )}
      </p>
    </dialog>
  );
}
