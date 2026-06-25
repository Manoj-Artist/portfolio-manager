import React, { useEffect, useRef, useState } from "react";
import api from "../api/axiosConfig.js";
import Layout from "../components/Layout.jsx";

const emptyForm = {
  title: "",
  description: "",
  techStack: "",
  liveUrl: "",
  githubUrl: "",
  imageUrl: ""
};

const palette = ["bg-primary/20 text-primary", "bg-secondary/20 text-secondary", "bg-white/10 text-on-surface"];

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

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

  const openDrawer = () => setDrawerOpen(true);
  const closeDrawer = () => {
    setDrawerOpen(false);
    setIsDragging(false);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const readThumbnail = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((current) => ({
        ...current,
        imageUrl: String(reader.result || "")
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    readThumbnail(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    readThumbnail(file);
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
      closeDrawer();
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
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-on-surface-variant">Vault projects</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight">My Projects</h1>
            <p className="mt-2 max-w-2xl text-sm text-on-surface-variant">
              Manage your featured work, attach thumbnails, and keep the gallery moving.
            </p>
          </div>

          <button type="button" onClick={openDrawer} className="gradient-button inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white">
            <span className="material-symbols-outlined text-[20px]">add</span>
            Add Project
          </button>
        </div>

        {error ? <div className="rounded-xl border border-error/20 bg-error/10 px-4 py-3 text-sm text-error">{error}</div> : null}

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project, index) => {
            const techStack = project.techStack || [];
            const hero = project.imageUrl
              ? `url(${project.imageUrl}) center/cover no-repeat`
              : `linear-gradient(135deg, rgba(124,58,237,0.3), rgba(0,83,219,0.25), rgba(182,197,255,0.12))`;

            return (
              <article key={project._id} className="group overflow-hidden rounded-2xl border border-white/10 bg-surface-container-high lift-hover">
                <div className="relative h-48 overflow-hidden" style={{ background: hero }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"></div>
                  <button
                    type="button"
                    onClick={() => handleDelete(project._id)}
                    className="absolute right-3 top-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/25 px-3 py-2 text-xs font-semibold text-error backdrop-blur-md transition hover:bg-error-container/25"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-semibold text-white">{project.title}</h3>
                    <p
                      className="mt-2 text-sm text-white/80"
                      style={{
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden"
                      }}
                    >
                      {project.description || "No description provided."}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 p-4">
                  <div className="flex flex-wrap gap-2">
                    {techStack.map((tech, techIndex) => (
                      <span
                        key={tech}
                        className={`rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-[0.28em] ${palette[techIndex % palette.length]}`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    {project.githubUrl ? (
                      <a href={project.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-on-surface-variant transition hover:text-primary">
                        <span className="material-symbols-outlined text-[18px]">code</span>
                        GitHub
                      </a>
                    ) : null}
                    {project.liveUrl ? (
                      <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-on-surface-variant transition hover:text-primary">
                        <span className="material-symbols-outlined text-[18px]">link</span>
                        Live Demo
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}

          <button
            type="button"
            onClick={openDrawer}
            className="group min-h-[19rem] rounded-2xl border border-dashed border-primary/30 bg-white/5 p-6 text-left transition hover:border-primary/60 hover:bg-primary/5"
          >
            <div className="flex h-full flex-col items-start justify-between">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-primary transition group-hover:bg-primary group-hover:text-on-primary-container">
                <span className="material-symbols-outlined text-[24px]">add</span>
              </span>
              <div>
                <div className="text-xl font-semibold text-on-surface">Create New Project</div>
                <p className="mt-2 text-sm text-on-surface-variant">Open the drawer and add a fresh gallery card.</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      <div className={`fixed inset-0 z-40 transition ${drawerOpen ? "pointer-events-auto" : "pointer-events-none"}`}>
        <div
          className={`absolute inset-0 bg-black/70 backdrop-blur-md transition-opacity ${drawerOpen ? "opacity-100" : "opacity-0"}`}
          onClick={closeDrawer}
        ></div>
        <aside className={`drawer-panel absolute right-0 top-0 h-full w-full max-w-md border-l border-white/10 bg-surface/95 p-6 shadow-[0_0_40px_rgba(124,58,237,0.15)] ${drawerOpen ? "drawer-open" : ""}`}>
          <div className="flex h-full flex-col">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-on-surface">Add Project</h2>
                <p className="mt-1 text-sm text-on-surface-variant">Create a new entry in the gallery.</p>
              </div>
              <button type="button" onClick={closeDrawer} className="rounded-full border border-white/10 bg-white/5 p-2 text-on-surface-variant transition hover:text-on-surface">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4 overflow-y-auto pr-1">
              <div className="floating-label-input">
                <input className="input-dark rounded-xl px-4 pb-3 pt-6 text-sm" name="title" value={formData.title} onChange={handleChange} placeholder=" " required />
                <label>Project Title</label>
              </div>

              <div className="floating-label-input">
                <textarea
                  className="input-dark min-h-32 rounded-xl px-4 pb-3 pt-6 text-sm"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder=" "
                  rows={4}
                />
                <label>Description</label>
              </div>

              <div className="floating-label-input">
                <input className="input-dark rounded-xl px-4 pb-3 pt-6 text-sm" name="techStack" value={formData.techStack} onChange={handleChange} placeholder=" " />
                <label>Tech Stack</label>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="floating-label-input">
                  <input className="input-dark rounded-xl px-4 pb-3 pt-6 text-sm" name="liveUrl" value={formData.liveUrl} onChange={handleChange} placeholder=" " />
                  <label>Live Demo URL</label>
                </div>
                <div className="floating-label-input">
                  <input className="input-dark rounded-xl px-4 pb-3 pt-6 text-sm" name="githubUrl" value={formData.githubUrl} onChange={handleChange} placeholder=" " />
                  <label>GitHub Repo URL</label>
                </div>
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex min-h-40 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-4 text-center transition ${
                  isDragging ? "border-primary bg-primary/10" : "border-white/15 bg-white/5 hover:bg-primary/5"
                }`}
              >
                <span className="material-symbols-outlined text-[28px] text-primary">upload</span>
                <div>
                  <div className="text-sm font-semibold text-on-surface">Project Thumbnail</div>
                  <p className="mt-1 text-xs text-on-surface-variant">Drag and drop or click to browse</p>
                </div>
                {formData.imageUrl ? <img src={formData.imageUrl} alt="Thumbnail preview" className="mt-2 h-20 rounded-xl object-cover" /> : null}
              </div>

              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />

              <div className="mt-auto flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="flex-1 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-on-surface transition hover:bg-white/10"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="gradient-button flex-1 rounded-xl px-5 py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-75">
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </aside>
      </div>
    </Layout>
  );
};

export default Projects;
