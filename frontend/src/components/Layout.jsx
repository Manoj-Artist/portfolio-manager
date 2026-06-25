import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getDisplayName } from "../utils/auth.js";

const navItems = [
  { to: "/dashboard", icon: "dashboard", label: "Dashboard" },
  { to: "/projects", icon: "folder_open", label: "Projects" },
  { to: "/skills", icon: "terminal", label: "Skills" },
  { to: "/media", icon: "perm_media", label: "Media" }
];

const isActive = (pathname, to) => pathname === to || pathname.startsWith(`${to}/`);

const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const displayName = getDisplayName();

  const handleLogout = (event) => {
    event.preventDefault();
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 bg-surface/80 px-4 py-5 backdrop-blur-xl lg:flex lg:flex-col">
        <div className="mb-8 px-2">
          <div className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-2xl font-extrabold text-transparent">
            Ether Vault
          </div>
          <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.35em] text-on-surface-variant">
            Asset Manager
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-2">
          {navItems.map((item) => {
            const active = isActive(location.pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-primary-container text-on-primary-container shadow-[0_0_24px_rgba(124,58,237,0.25)]"
                    : "text-[#ccc3d8] hover:bg-[#292935] hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          to="/"
          onClick={handleLogout}
          className="mt-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#ccc3d8] transition hover:bg-[#292935] hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          Logout
        </Link>
      </aside>

      <header className="fixed left-0 right-0 top-0 z-20 hidden h-20 border-b border-white/10 bg-surface/80 px-6 backdrop-blur-xl lg:left-64 lg:flex lg:items-center lg:justify-between">
        <div className="flex max-w-xl flex-1 items-center gap-3 rounded-full border border-white/10 bg-[#0d0d18] px-4 py-3">
          <span className="material-symbols-outlined text-[20px] text-on-surface-variant">search</span>
          <input
            type="text"
            placeholder="Search vault"
            className="w-full bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none"
          />
        </div>

          <div className="flex items-center gap-4">
          <button type="button" className="relative rounded-full p-2 text-on-surface-variant transition hover:bg-white/5 hover:text-on-surface">
            <span className="material-symbols-outlined text-[22px]">notifications</span>
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary-container"></span>
          </button>
          <button type="button" className="rounded-full p-2 text-on-surface-variant transition hover:bg-white/5 hover:text-on-surface">
            <span className="material-symbols-outlined text-[22px]">settings</span>
          </button>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-semibold text-on-surface">{displayName}</div>
              <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-on-surface-variant">Creative Designer</div>
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-full border border-primary/20 bg-gradient-to-br from-primary-container to-secondary-container text-sm font-bold text-white shadow-[0_0_24px_rgba(124,58,237,0.25)]">
              {displayName
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 min-h-screen px-4 pb-10 pt-6 lg:ml-64 lg:px-10 lg:pt-24">{children}</main>
    </div>
  );
};

export default Layout;
