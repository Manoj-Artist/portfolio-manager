import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosConfig.js";
import ParticleField from "../components/ParticleField.jsx";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [rememberMe, setRememberMe] = useState(true);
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
      const response = await api.post("/api/auth/login", formData);
      localStorage.setItem("token", response.data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-on-surface">
      <ParticleField />
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        <section className="w-full max-w-[440px] rounded-[20px] border border-white/10 bg-[rgba(255,255,255,0.05)] p-6 shadow-[0_30px_80px_rgba(13,13,24,0.6)] backdrop-blur-[20px] md:p-8">
          <div className="mb-8 text-center">
            <h1 className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
              Project Vault
            </h1>
            <p className="mt-2 text-sm text-on-surface-variant">Secure Asset Manager</p>
          </div>

          <div className="glass-card relative overflow-hidden rounded-[20px] p-6">
            <header className="mb-6">
              <h2 className="text-2xl font-semibold text-on-surface">Welcome Back</h2>
              <p className="mt-2 text-sm text-on-surface-variant">Please enter your credentials to access your vault.</p>
            </header>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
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
                <label>Vault Password</label>
              </div>

              <div className="flex items-center justify-between gap-4 text-sm text-on-surface-variant">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-white/20 bg-[#0c0c16] text-primary-container focus:ring-primary-container"
                  />
                  Remember me
                </label>
                <a href="#" onClick={(event) => event.preventDefault()} className="text-primary hover:text-secondary">
                  Forgot password?
                </a>
              </div>

              {error ? <p className="text-sm text-error">{error}</p> : null}

              <button
                type="submit"
                disabled={loading}
                className="group gradient-button flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-75"
              >
                <span>Sign In</span>
                <span className="material-symbols-outlined text-[20px] transition-transform duration-300 group-hover:translate-x-1">
                  arrow_forward
                </span>
              </button>
            </form>

            <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-[0.3em] text-on-surface-variant">
              <span className="h-px flex-1 bg-white/10"></span>
              <span>or continue with</span>
              <span className="h-px flex-1 bg-white/10"></span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-on-surface transition hover:bg-white/10">
                <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                Web3
              </button>
              <button type="button" className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-on-surface transition hover:bg-white/10">
                <span className="material-symbols-outlined text-[18px]">key</span>
                Passkey
              </button>
            </div>

            <p className="mt-6 text-center text-sm text-on-surface-variant">
              Don't have an account?{" "}
              <Link to="/register" className="text-primary hover:text-secondary">
                Register
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Login;
