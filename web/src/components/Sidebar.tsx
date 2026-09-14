"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/", icon: "🏠", label: "Home" },
  { href: "/eda", icon: "📊", label: "EDA Dashboard" },
  { href: "/predict", icon: "🧠", label: "Prediction" },
  { href: "/methodology", icon: "📘", label: "Methodology" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // On narrow screens the sidebar is an overlay; leaving it open after a
  // navigation would cover the page the user just asked for.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <button
        type="button"
        className="sidebar-toggle"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true">{open ? "✕" : "☰"}</span> Menu
      </button>

      <nav id="site-nav" className={`sidebar${open ? " open" : ""}`} aria-label="Main">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            🦉
          </span>
          <span>
            <span className="brand-name">GradeOwl</span>
            <span className="brand-sub" style={{ display: "block" }}>
              AI Grade Predictor
            </span>
          </span>
        </Link>

        <div className="nav">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-item"
              aria-current={pathname === item.href ? "page" : undefined}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
