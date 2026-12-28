"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { departments } from "@/lib/departments";

type ServicesNavMenuProps = {
  label: string;
  active: boolean;
  ar: boolean;
  href: (path: string) => string;
  allLabel: string;
  toggleLabel: string;
};

/**
 * "Services" navigation item with an accessible dropdown listing the six
 * department pages. Works with hover, click/tap, keyboard (Arrow keys, Escape,
 * Tab) and doubles as an accordion inside the mobile drawer.
 */
export function ServicesNavMenu({ label, active, ar, href, allLabel, toggleLabel }: ServicesNavMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const openMenu = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

  const menuItems = () => Array.from(rootRef.current?.querySelectorAll<HTMLAnchorElement>("[data-services-item]") ?? []);

  const onToggleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    setOpen(true);
    window.requestAnimationFrame(() => menuItems()[0]?.focus());
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = menuItems();
    const index = items.findIndex((item) => item === document.activeElement);
    const next = event.key === "ArrowDown" ? (index + 1) % items.length : (index - 1 + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className="scmc-nav-dropdown"
      data-open={open ? "true" : "false"}
      onPointerEnter={(event) => event.pointerType === "mouse" && openMenu()}
      onPointerLeave={(event) => event.pointerType === "mouse" && scheduleClose()}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <Link className={active ? "is-active" : ""} href={href("/services")} onClick={() => setOpen(false)}>
        {label}
      </Link>
      <button
        ref={toggleRef}
        type="button"
        className="scmc-nav-dropdown__toggle"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        aria-label={`${toggleLabel}: ${label}`}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={onToggleKeyDown}
      >
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <ul id={menuId} className="scmc-nav-dropdown__menu" onKeyDown={onMenuKeyDown}>
        {departments.map((department) => (
          <li key={department.key}>
            <Link
              data-services-item
              className="scmc-nav-dropdown__item"
              href={href(department.route)}
              onClick={() => setOpen(false)}
            >
              <strong>{ar ? department.name.ar : department.name.en}</strong>
              <small>{ar ? department.short.ar : department.short.en}</small>
            </Link>
          </li>
        ))}
        <li className="scmc-nav-dropdown__all">
          <Link data-services-item href={href("/services")} onClick={() => setOpen(false)}>
            {allLabel}
          </Link>
        </li>
      </ul>
    </div>
  );
}
