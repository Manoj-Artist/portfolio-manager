import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axiosConfig.js";
import Layout from "../components/Layout.jsx";

const emptyForm = {
  name: "",
  level: "Beginner",
  category: "Frontend"
};

const levelPercent = {
  Expert: 92,
  Intermediate: 74,
  Beginner: 38
};

const sectionMeta = {
  frontend: { label: "Frontend Development", icon: "data_object" },
  backend: { label: "Backend & Infrastructure", icon: "dns" },
  tools: { label: "Tools & Design", icon: "construction" }
};

const categorizeSkill = (skill) => {
  const category = (skill.category || "").toLowerCase();
  if (category.includes("front")) return "frontend";
  if (category.includes("back") || category.includes("infra") || category.includes("api")) return "backend";
  return "tools";
};

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const loadSkills = async () => {
    try {
      setError("");
      const response = await api.get("/api/skills");
      setSkills(response.data);
    } catch (err) {
      setError(err.response?.data?.error || "Unable to load skills.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [modalOpen]);

  const sections = useMemo(() => {
    return ["frontend", "backend", "tools"].map((key) => ({
      key,
      ...sectionMeta[key],
      items: skills.filter((skill) => categorizeSkill(skill) === key)
    }));
  }, [skills]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await api.post("/api/skills", formData);
      setFormData(emptyForm);
      closeModal();
      await loadSkills();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to create skill.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (skillId) => {
    try {
      setError("");
      await api.delete(`/api/skills/${skillId}`);
      setSkills((current) => current.filter((skill) => skill._id !== skillId));
    } catch (err) {
      setError(err.response?.data?.error || "Unable to delete skill.");
    }
  };

  return (
    <Layout>
      <div className="relative space-y-8 overflow-hidden">
        <div className="pointer-events-none fixed right-[-120px] top-[-120px] h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px]"></div>
        <div className="pointer-events-none fixed bottom-[-100px] left-[-120px] h-[400px] w-[400px] rounded-full bg-secondary/10 blur-[100px]"></div>

        <div className="flex flex-col gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-on-surface-variant">Expertise vault</p>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            <span className="gradient-text">Expertise Vault</span>
          </h1>
          <p className="max-w-2xl text-sm text-on-surface-variant md:text-base">
            Organize your capabilities across product layers, infrastructure, and creative tooling.
          </p>
        </div>

        {error ? <div className="rounded-xl border border-error/20 bg-error/10 px-4 py-3 text-sm text-error">{error}</div> : null}

        <div className="space-y-6">
          {sections.map((section) => (
            <section key={section.key} className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-primary">
                  <span className="material-symbols-outlined text-[24px]">{section.icon}</span>
                </span>
                <div>
                  <h2 className="text-xl font-semibold text-on-surface">{section.label}</h2>
                  <p className="text-sm text-on-surface-variant">{section.items.length} skills in this section</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {section.items.map((skill) => {
                  const levelColor =
                    skill.level === "Expert"
                      ? "border-green-500/20 bg-green-500/10 text-green-400"
                      : skill.level === "Intermediate"
                        ? "border-yellow-500/20 bg-yellow-500/10 text-yellow-300"
                        : "border-white/10 bg-white/10 text-on-surface-variant";

                  return (
                    <article key={skill._id} className="glass-card glow-border lift-hover rounded-2xl p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-semibold text-on-surface">{skill.name}</h3>
                          <p className="mt-1 text-sm text-on-surface-variant">{skill.category}</p>
                        </div>
                        <span className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.28em] ${levelColor}`}>
                          {skill.level}
                        </span>
                      </div>

                      <div className="mt-5 h-2 rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary-container to-secondary-container transition-all"
                          style={{ width: `${levelPercent[skill.level] || 40}%` }}
                        ></div>
                      </div>

                      <div className="mt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.3em] text-on-surface-variant">
                        <span>{skill.level}</span>
                        <button type="button" onClick={() => handleDelete(skill._id)} className="inline-flex items-center gap-1 text-error transition hover:text-white">
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                          Delete
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {!loading && skills.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-6 text-sm text-on-surface-variant">
            No skills yet. Use the floating action button to register one.
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={openModal}
        className="fixed bottom-6 right-6 z-30 grid h-16 w-16 place-items-center rounded-full bg-primary-container text-white shadow-[0_0_30px_rgba(124,58,237,0.45)] transition hover:scale-105"
      >
        <span className="material-symbols-outlined text-[28px]">add</span>
      </button>

      <div className={`fixed inset-0 z-40 transition ${modalOpen ? "pointer-events-auto" : "pointer-events-none"}`}>
        <div className={`absolute inset-0 glass-overlay transition-opacity ${modalOpen ? "opacity-100" : "opacity-0"}`} onClick={closeModal}></div>
        <div className={`absolute left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 transition ${modalOpen ? "modal-open" : "modal-enter"}`}>
          <div className="glass-card rounded-2xl p-6 shadow-[0_30px_80px_rgba(13,13,24,0.65)]">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-on-surface">Register New Skill</h2>
                <p className="mt-1 text-sm text-on-surface-variant">Add the skill to the vault and keep your profile current.</p>
              </div>
              <button type="button" onClick={closeModal} className="rounded-full border border-white/10 bg-white/5 p-2 text-on-surface-variant transition hover:text-on-surface">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="floating-label-input">
                <input className="input-dark rounded-xl px-4 pb-3 pt-6 text-sm" name="name" value={formData.name} onChange={handleChange} placeholder=" " required />
                <label>Skill Name</label>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm text-on-surface-variant">
                  <span className="font-semibold text-on-surface">Category</span>
                  <select className="input-dark rounded-xl px-4 py-3" name="category" value={formData.category} onChange={handleChange}>
                    <option>Frontend</option>
                    <option>Backend</option>
                    <option>Tools</option>
                    <option>Design</option>
                  </select>
                </label>
                <label className="flex flex-col gap-2 text-sm text-on-surface-variant">
                  <span className="font-semibold text-on-surface">Proficiency</span>
                  <select className="input-dark rounded-xl px-4 py-3" name="level" value={formData.level} onChange={handleChange}>
                    <option>Expert</option>
                    <option>Intermediate</option>
                    <option>Beginner</option>
                  </select>
                </label>
              </div>

              <button type="submit" disabled={submitting} className="gradient-button w-full rounded-xl px-5 py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-75">
                Add to Vault
              </button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Skills;
