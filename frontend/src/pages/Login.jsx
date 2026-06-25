import { Link } from "react-router-dom";

const Login = () => {
  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <h1>Login</h1>
        <p>Sign in to manage your digital portfolio assets.</p>
        <Link to="/register">Create an account</Link>
      </section>
    </main>
  );
};

export default Login;

