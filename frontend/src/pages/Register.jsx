import { Link } from "react-router-dom";

const Register = () => {
  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <h1>Register</h1>
        <p>Create your account to start organizing projects, skills, and media.</p>
        <Link to="/">Already have an account?</Link>
      </section>
    </main>
  );
};

export default Register;

