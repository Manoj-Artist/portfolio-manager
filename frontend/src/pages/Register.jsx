import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosConfig.js";
import ParticleField from "../components/ParticleField.jsx";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/auth/register", formData);
      localStorage.setItem("token", response.data.token);
      await new Promise((resolve) => {
        setTimeout(resolve, 1500);
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-on-surface">
      <ParticleField />
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <section className="w-full max-w-[440px] rounded-[20px] border border-white/10 bg-[rgba(255,255,255,0.05)] p-[1px] shadow-[0_30px_80px_rgba(13,13,24,0.6)] backdrop-blur-[20px]">
          <div className="rounded-[20px] bg-[rgba(26,26,46,0.74)] p-6 md:p-8">
            <div className="mb-8 text-center">
              <h1 className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
                Project Vault
              </h1>
              <p className="mt-2 text-sm text-on-surface-variant">Secure Asset Manager</p>
            </div>

            <header className="mb-6">
              <h2 className="text-2xl font-semibold text-on-surface">Create Account</h2>
              <p className="mt-2 text-sm text-on-surface-variant">Set up your vault and start organizing your portfolio assets.</p>
            </header>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <div className="floating-label-input">
                <input
                  className="input-dark peer rounded-xl px-4 pb-3 pt-6 text-sm"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder=" "
                  required
                />
                <label>Full Name</label>
              </div>

              <div className="floating-label-input">
                <input
                  className="input-dark peer rounded-xl px-4 pb-3 pt-6 text-sm"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder=" "
                  required
                />
                <label>Email Address</label>
              </div>

              <div className="floating-label-input">
                <input
                  className="input-dark peer rounded-xl px-4 pb-3 pt-6 text-sm"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder=" "
                  required
                />
                <label>Password</label>
              </div>

              <label className="flex items-start gap-3 text-sm text-on-surface-variant">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-white/20 bg-[#0c0c16] text-primary-container focus:ring-primary-container"
                />
                <span>
                  I agree to the{" "}
                  <a href="#" onClick={(event) => event.preventDefault()} className="text-primary hover:text-secondary">
                    Terms
                  </a>{" "}
                  and{" "}
                  <a href="#" onClick={(event) => event.preventDefault()} className="text-primary hover:text-secondary">
                    Privacy Policy
                  </a>
                </span>
              </label>

              {error ? <p className="text-sm text-error">{error}</p> : null}

              <button
                type="submit"
                disabled={loading}
                className="gradient-button flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-75"
              >
                {loading ? (
                  <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>
                ) : (
                  <>
                    <span>Register Account</span>
                    <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 grid grid-cols-3 gap-3">
              {["fingerprint", "shield", "token"].map((icon) => (
                <div key={icon} className="grid h-20 place-items-center rounded-xl border border-white/10 bg-white/5 text-on-surface-variant">
                  <span className="material-symbols-outlined text-[22px] opacity-80">{icon}</span>
                </div>
              ))}
            </div>

            <p className="mt-6 text-center text-sm text-on-surface-variant">
              Already have an account?{" "}
              <Link to="/" className="text-primary hover:text-secondary">
                Login
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Register;
