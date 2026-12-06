"use client";

import Link from "next/link";
import { Bot, ArrowRight, LogOut } from "lucide-react";
import { signOutAction } from "@/app/auth/actions";

interface NavbarProps {
  isAuthenticated?: boolean;
  userEmail?: string | null;
}

export default function Navbar({ isAuthenticated = false, userEmail }: NavbarProps) {
  return (
    <header className="navbar">
      <div className="container">
        <div className="nav-content">
          {/* Brand */}
          <Link href="/" className="nav-brand">
            <div className="nav-brand-icon">
              <Bot style={{ width: "1.25rem", height: "1.25rem" }} />
            </div>
            <span className="nav-brand-title">
              ViralForge<span className="text-gradient">.AI</span>
            </span>
          </Link>

          {/* Nav Links */}
          <nav className="nav-links">
            <a href="#features" className="nav-link">Features</a>
            <a href="#scheduler" className="nav-link">Scheduler</a>
            <a href="#pricing" className="nav-link">Pricing</a>
            <a href="#faq" className="nav-link">FAQ</a>
          </nav>

          {/* Action Buttons */}
          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="btn-primary"
                  style={{ padding: "0.6rem 1.25rem", fontSize: "0.85rem" }}
                  title={userEmail ?? undefined}
                >
                  <span>Get Started</span>
                  <ArrowRight style={{ width: "1rem", height: "1rem" }} />
                </Link>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="btn-secondary"
                    style={{ padding: "0.6rem 1rem", fontSize: "0.85rem" }}
                  >
                    <LogOut style={{ width: "0.9rem", height: "0.9rem" }} />
                    <span>Sign Out</span>
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="nav-link"
                  style={{ fontWeight: 600 }}
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="btn-primary"
                  style={{ padding: "0.6rem 1.25rem", fontSize: "0.85rem" }}
                >
                  <span>Get Started</span>
                  <ArrowRight style={{ width: "1rem", height: "1rem" }} />
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
