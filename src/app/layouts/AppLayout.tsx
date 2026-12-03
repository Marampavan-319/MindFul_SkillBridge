import { useState } from "react";
import type { FormEvent } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthProvider";

type NavItem = { label: string; to: string; glyph: string };

const memberNav: { group: string; items: NavItem[] }[] = [
  { group: "Main menu", items: [
    { label: "Dashboard", to: "/app/dashboard", glyph: "▦" },
    { label: "Discover people", to: "/app/discover", glyph: "⌕" },
    { label: "My skills", to: "/app/skills", glyph: "✳" },
    { label: "My exchanges", to: "/app/exchanges", glyph: "⇄" },
    { label: "Learning sessions", to: "/app/sessions", glyph: "▣" },
    { label: "Messages", to: "/app/messages", glyph: "▱" },
    { label: "Notifications", to: "/app/notifications", glyph: "♧" },
  ] },
  { group: "Community", items: [
    { label: "Reviews & reputation", to: "/app/reviews", glyph: "☆" },
    { label: "Community", to: "/app/community", glyph: "♧" },
  ] },
  { group: "Personal", items: [
    { label: "My profile", to: "/app/profile", glyph: "♙" },
    { label: "Settings", to: "/app/settings", glyph: "⚙" },
    { label: "Help & support", to: "/app/help", glyph: "?" },
  ] },
];

const adminNav: NavItem[] = [
  { label: "Overview", to: "/admin", glyph: "▦" },
  { label: "User management", to: "/admin/users", glyph: "♙" },
  { label: "Skill management", to: "/admin/skills", glyph: "✳" },
  { label: "Exchange management", to: "/admin/exchanges", glyph: "⇄" },
  { label: "Session management", to: "/admin/sessions", glyph: "▣" },
  { label: "Reviews management", to: "/admin/reviews", glyph: "☆" },
  { label: "Reports & moderation", to: "/admin/reports", glyph: "⚑" },
  { label: "Announcements", to: "/admin/announcements", glyph: "▤" },
  { label: "Admin settings", to: "/admin/settings", glyph: "⚙" },
];

export function AppLayout() {
  return <div className="site-root"><Outlet /></div>;
}

export function MemberLayout({ admin = false }: { admin?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const navigate = useNavigate();
  const { signOut } = useAuth();

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(`/app/discover${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ""}`);
  }

  async function handleSignOut() {
    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch (reason) {
      setAuthNotice(reason instanceof Error ? reason.message : "Could not sign out.");
    }
  }

  return (
    <div className={`workspace ${admin ? "workspace-admin" : ""}`}>
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`} aria-label={admin ? "Admin navigation" : "Member navigation"}>
        <Link className="brand" to={admin ? "/admin" : "/app/dashboard"} aria-label="SkillBridge home">
          <span className="brand-mark" aria-hidden="true">∞</span><span>SkillBridge</span>
          {admin && <small>ADMIN</small>}
        </Link>
        <nav className="side-nav">
          {admin ? (
            <div className="nav-group"><p className="nav-caption">Administration</p>{adminNav.map((item) => <SideLink key={item.to} item={item} close={() => setMenuOpen(false)} />)}</div>
          ) : memberNav.map((section) => (
            <div className="nav-group" key={section.group}><p className="nav-caption">{section.group}</p>{section.items.map((item) => <SideLink key={item.to} item={item} close={() => setMenuOpen(false)} />)}</div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip"><span aria-hidden="true">✦</span><b>Learn by sharing</b><p>Every exchange starts with a conversation.</p></div>
          <span className="sidebar-note">SkillBridge · Preview</span>
        </div>
      </aside>
      {menuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <div className="workspace-main">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open navigation menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>☰</button>
          <form className="global-search" role="search" onSubmit={submitSearch}>
            <label className="sr-only" htmlFor="global-search">Search skills, people, or sessions</label>
            <span aria-hidden="true">⌕</span>
            <input id="global-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search skills, peers, or sessions…" />
            <button type="submit" className="sr-only">Search</button>
          </form>
          <div className="top-actions">
            {!admin && <Link className="icon-button" aria-label="Messages" to="/app/messages">▱</Link>}
            {!admin && <Link className="icon-button notification-top" aria-label="Notifications" to="/app/notifications">♧<i /></Link>}
            <Link className="icon-button" aria-label={admin ? "Admin settings" : "Settings"} to={admin ? "/admin/settings" : "/app/settings"}>⚙</Link>
            <Link className="user-bubble" to={admin ? "/admin/settings" : "/app/profile"} aria-label={admin ? "Admin profile" : "My profile"}>{admin ? "A" : "E"}</Link>
            <button className="signout-button" onClick={handleSignOut}>Sign out</button>
          </div>
        </header>
        <main className="page-main">
          {authNotice && <p className="form-message" role="status">{authNotice}</p>}
          {admin && <div className="preview-banner admin-banner"><span aria-hidden="true">ⓘ</span><span><b>Admin preview</b> · This interface is not connected to a live administration service.</span></div>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function SideLink({ item, close }: { item: NavItem; close: () => void }) {
  return <NavLink to={item.to} end={item.to === "/admin"} onClick={close} className={({ isActive }) => `side-link${isActive ? " active" : ""}`}>
    <span className="side-glyph" aria-hidden="true">{item.glyph}</span><span>{item.label}</span>
  </NavLink>;
}
