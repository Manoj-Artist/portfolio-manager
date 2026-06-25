import React, { useEffect, useState } from "react";
import api from "../api/axiosConfig.js";

const decodeTokenName = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      return "Portfolio Manager";
    }

    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const decoded = JSON.parse(atob(padded));

    return decoded.name || "Portfolio Manager";
  } catch {
    return "Portfolio Manager";
  }
};

const Dashboard = () => {
  const [summary, setSummary] = useState({
    projects: [],
    skills: [],
    media: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userName, setUserName] = useState("Portfolio Manager");

  useEffect(() => {
    setUserName(decodeTokenName());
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

  const recentProjects = [...summary.projects]
    .sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0))
    .slice(0, 3);

  const stats = [
    { label: "Total Projects", value: summary.projects.length },
    { label: "Total Skills", value: summary.skills.length },
    { label: "Total Media Assets", value: summary.media.length }
  ];

  return (
    <section className="dashboard-stack">
      <div className="dashboard-hero">
        <div>
          <p className="section-kicker">Overview</p>
          <h1>Welcome back, {userName}</h1>
          <p className="section-copy">Here’s a quick look at your portfolio workspace.</p>
        </div>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="stat-grid">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{loading ? "..." : stat.value}</strong>
          </article>
        ))}
      </div>

      <section className="panel dashboard-panel">
        <div className="panel-title">
          <h2>Recent Projects</h2>
          <p>{loading ? "Loading dashboard..." : "Latest three projects"}</p>
        </div>

        <div className="recent-grid">
          {recentProjects.map((project) => (
            <article className="recent-card" key={project._id}>
              <h3>{project.title}</h3>
              <p>{project.description || "No description provided."}</p>
            </article>
          ))}
        </div>

        {!loading && recentProjects.length === 0 ? (
          <p className="empty-state">No projects yet. Add one from the Projects page to populate this summary.</p>
        ) : null}
      </section>
    </section>
  );
};

export default Dashboard;
