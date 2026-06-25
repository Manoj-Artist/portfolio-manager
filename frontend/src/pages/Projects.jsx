import React, { useEffect, useState } from "react";
import api from "../api/axiosConfig.js";

const emptyForm = {
  title: "",
  description: "",
  techStack: "",
  liveUrl: "",
  githubUrl: ""
};

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadProjects = async () => {
    try {
      setError("");
      const response = await api.get("/api/projects");
      setProjects(response.data);
    } catch (err) {
      setError(err.response?.data?.error || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        ...formData,
        techStack: formData.techStack
          .split(",")
          .map((tech) => tech.trim())
          .filter(Boolean)
      };

      await api.post("/api/projects", payload);

      setFormData(emptyForm);
      await loadProjects();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to create project.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (projectId) => {
    try {
      setError("");
      await api.delete(`/api/projects/${projectId}`);
      setProjects((current) => current.filter((project) => project._id !== projectId));
    } catch (err) {
      setError(err.response?.data?.error || "Unable to delete project.");
    }
  };

  return (
    <section className="page-stack">
      <div className="page-header">
        <div>
          <p className="section-kicker">Portfolio management</p>
          <h1>Projects</h1>
          <p className="section-copy">Track every portfolio project, link it out, and keep the stack visible.</p>
        </div>
      </div>

      <form className="panel form-panel" onSubmit={handleSubmit}>
        <div className="panel-title">
          <h2>Add Project</h2>
          <p>Use a comma-separated stack list for badges.</p>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Title</span>
            <input name="title" value={formData.title} onChange={handleChange} placeholder="Project name" required />
          </label>

          <label className="field">
            <span>Tech Stack</span>
            <input
              name="techStack"
              value={formData.techStack}
              onChange={handleChange}
              placeholder="React, Node.js, MongoDB"
            />
          </label>

          <label className="field field-full">
            <span>Description</span>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Short summary of the project"
              rows={4}
            />
          </label>

          <label className="field">
            <span>Live URL</span>
            <input name="liveUrl" value={formData.liveUrl} onChange={handleChange} placeholder="https://..." />
          </label>

          <label className="field">
            <span>GitHub URL</span>
            <input name="githubUrl" value={formData.githubUrl} onChange={handleChange} placeholder="https://github.com/..." />
          </label>
        </div>

        {error ? <p className="form-error">{error}</p> : null}

        <button className="auth-button project-button" type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Create Project"}
        </button>
      </form>

      <div className="panel-title projects-heading">
        <h2>Your Projects</h2>
        <p>{loading ? "Loading projects..." : `${projects.length} project${projects.length === 1 ? "" : "s"} found`}</p>
      </div>

      <div className="project-grid">
        {projects.map((project) => (
          <article className="project-card" key={project._id}>
            <div className="project-card-head">
              <div>
                <h3>{project.title}</h3>
                <p>{project.description || "No description provided."}</p>
              </div>
              <button className="delete-button" type="button" onClick={() => handleDelete(project._id)}>
                Delete
              </button>
            </div>

            <div className="badge-row">
              {(project.techStack || []).map((tech) => (
                <span className="badge" key={tech}>
                  {tech}
                </span>
              ))}
            </div>

            <div className="link-row">
              {project.liveUrl ? (
                <a href={project.liveUrl} target="_blank" rel="noreferrer">
                  Live Site
                </a>
              ) : null}
              {project.githubUrl ? (
                <a href={project.githubUrl} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      {!loading && projects.length === 0 ? <p className="empty-state">No projects yet. Add your first one above.</p> : null}
    </section>
  );
};

export default Projects;
