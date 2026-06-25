import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axiosConfig.js";

const emptyForm = {
  name: "",
  level: "Beginner",
  category: ""
};

const levelClassMap = {
  Expert: "level-expert",
  Intermediate: "level-intermediate",
  Beginner: "level-beginner"
};

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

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

  const groupedSkills = useMemo(() => {
    return skills.reduce((accumulator, skill) => {
      const key = skill.category || "Uncategorized";
      if (!accumulator[key]) {
        accumulator[key] = [];
      }
      accumulator[key].push(skill);
      return accumulator;
    }, {});
  }, [skills]);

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
      await api.post("/api/skills", formData);

      setFormData(emptyForm);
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
    <section className="page-stack">
      <div className="page-header">
        <div>
          <p className="section-kicker">Portfolio management</p>
          <h1>Skills</h1>
          <p className="section-copy">Group your skills by category and keep proficiency levels easy to scan.</p>
        </div>
      </div>

      <form className="panel form-panel" onSubmit={handleSubmit}>
        <div className="panel-title">
          <h2>Add Skill</h2>
          <p>Pick a level and category for cleaner grouping.</p>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Name</span>
            <input name="name" value={formData.name} onChange={handleChange} placeholder="JavaScript" required />
          </label>

          <label className="field">
            <span>Level</span>
            <select name="level" value={formData.level} onChange={handleChange}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Expert">Expert</option>
            </select>
          </label>

          <label className="field field-full">
            <span>Category</span>
            <input
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="Frontend, Backend, Tools"
              required
            />
          </label>
        </div>

        {error ? <p className="form-error">{error}</p> : null}

        <button className="auth-button project-button" type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Create Skill"}
        </button>
      </form>

      <div className="panel-title skills-heading">
        <h2>Skills by Category</h2>
        <p>{loading ? "Loading skills..." : `${skills.length} skill${skills.length === 1 ? "" : "s"} total`}</p>
      </div>

      <div className="skills-stack">
        {Object.entries(groupedSkills).map(([category, categorySkills]) => (
          <section className="panel category-panel" key={category}>
            <div className="panel-title category-title">
              <h3>{category}</h3>
              <p>{categorySkills.length} skill{categorySkills.length === 1 ? "" : "s"}</p>
            </div>

            <div className="skill-list">
              {categorySkills.map((skill) => (
                <article className="skill-card" key={skill._id}>
                  <div>
                    <h4>{skill.name}</h4>
                    <span className={`level-badge ${levelClassMap[skill.level] || levelClassMap.Beginner}`}>
                      {skill.level}
                    </span>
                  </div>
                  <button className="delete-button" type="button" onClick={() => handleDelete(skill._id)}>
                    Delete
                  </button>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      {!loading && skills.length === 0 ? <p className="empty-state">No skills yet. Add your first one above.</p> : null}
    </section>
  );
};

export default Skills;
