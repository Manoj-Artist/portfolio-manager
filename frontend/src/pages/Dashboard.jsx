import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosConfig.js";
import Layout from "../components/Layout.jsx";
import { getDisplayName } from "../utils/auth.js";

const timeAgo = (value) => {
  if (!value) return "Recently";
  const diffMs = Date.now() - new Date(value).getTime();
  const diffHours = Math.max(1, Math.round(diffMs / (1000 * 60 * 60)));
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.max(1, Math.round(diffHours / 24));
  return `${diffDays}d ago`;
};

const iconBox = "grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-on-primary-container";

const Dashboard = () => {
  const [summary, setSummary] = useState({
    projects: [],
    skills: [],
    media: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userName, setUserName] = useState("Alex");

  useEffect(() => {
    setUserName(getDisplayName());
  }, []);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        setError("");
        const [projectsResponse, skillsResponse, mediaResponse] = await Promise.all([
          api.get("/api/projects"),
          api.get("/api/skills"),
          api.get("/api/media")
        ]);

        setSummary({
          projects: projectsResponse.data,
          skills: skillsResponse.data,
          media: mediaResponse.data
        });
      } catch (err) {
        setError(err.response?.data?.error || "Unable to load dashboard summary.");
      } finally {
        setLoading(false);
      }
    };

    loadSummary();
  }, []);

  const recentProjects = useMemo(() => {
    return [...summary.projects]
      .sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0))
      .slice(0, 3);
  }, [summary.projects]);

  const stats = [
    {
      label: "Total Projects",
      count: summary.projects.length,
      badge: "+12%",
      icon: "folder_open",
      footer: "75% complete",
      progress: 75
    },
    {
      label: "Total Skills",
      count: summary.skills.length,
      badge: "Active",
      icon: "terminal",
      footer: "3 of 4 segments",
      progress: 80
    },
    {
      label: "Total Media",
      count: summary.media.length,
      badge: "2.4 TB",
      icon: "perm_media",
      footer: "84% storage used",
      progress: 84
    }
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <section className="flex flex-col gap-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-on-surface-variant">Vault overview</p>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Welcome back, <span className="gradient-text">{userName.split(" ")[0]}</span>
          </h1>
          <p className="max-w-2xl text-sm text-on-surface-variant md:text-base">
            Your portfolio vault is live. Track projects, expertise, and media from one calm, high-density workspace.
          </p>
        </section>

        {error ? <div className="rounded-xl border border-error/20 bg-error/10 px-4 py-3 text-sm text-error">{error}</div> : null}

        <section className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => (
            <article key={stat.label} className="glass-card group rounded-2xl p-5 transition hover:border-primary/30 hover:shadow-[0_0_30px_rgba(124,58,237,0.15)]">
              <div className="flex items-start justify-between gap-4">
                <div className={iconBox}>
                  <span className="material-symbols-outlined text-[24px]">{stat.icon}</span>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.28em] text-on-surface-variant">
                  {stat.badge}
                </span>
              </div>

              <div className="mt-8">
                <div className="text-sm text-on-surface-variant">{stat.label}</div>
                <div className="mt-1 text-4xl font-extrabold text-on-surface">{loading ? "..." : stat.count}</div>
              </div>

              <div className="mt-5 h-1.5 rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary-container to-secondary-container"
                  style={{ width: `${stat.progress}%` }}
                ></div>
              </div>
              <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.28em] text-on-surface-variant">{stat.footer}</div>
            </article>
          ))}
        </section>

        <section className="glass-card rounded-2xl p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-on-surface">Recent Projects</h2>
              <p className="mt-1 text-sm text-on-surface-variant">The latest creative work from your vault.</p>
            </div>
            <Link to="/projects" className="flex items-center gap-2 text-sm font-semibold text-primary transition hover:text-secondary">
              <span>View Gallery</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {recentProjects.map((project) => {
              const techStack = (project.techStack || []).slice(0, 4);
              const category = techStack[0] || "PROJECT";
              const background = project.imageUrl
                ? `url(${project.imageUrl}) center/cover no-repeat`
                : "linear-gradient(135deg, rgba(124,58,237,0.32), rgba(0,83,219,0.2))";

              return (
                <article key={project._id} className="group overflow-hidden rounded-2xl border border-white/10 bg-surface-container-high transition hover:shadow-[0_0_30px_rgba(124,58,237,0.15)]">
                  <div
                    className="relative h-48 overflow-hidden"
                    style={{
                      background
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
                    <span className="absolute right-3 top-3 rounded-full border border-white/10 bg-white/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.3em] text-on-surface">
                      {category}
                    </span>
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-white/75">{project.description || "No description provided."}</p>
                    </div>
                    <div className="absolute inset-0 scale-100 bg-black/0 transition duration-500 group-hover:scale-110"></div>
                  </div>

                  <div className="space-y-4 p-4">
                    <div className="flex flex-wrap gap-2">
                      {techStack.map((tech) => (
                        <span
                          key={tech}
                          className="grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/5 font-mono text-[11px] uppercase text-on-surface-variant"
                          title={tech}
                        >
                          {tech.slice(0, 2).toUpperCase()}
                        </span>
                      ))}
                    </div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-on-surface-variant">
                      Updated {timeAgo(project.createdAt)}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {!loading && recentProjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-6 text-sm text-on-surface-variant">
              No projects yet. Head to Projects to create the first gallery card.
            </div>
          ) : null}
        </section>
      </div>
    </Layout>
  );
};

export default Dashboard;
