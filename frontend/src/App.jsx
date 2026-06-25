import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import Media from "./pages/Media.jsx";
import Projects from "./pages/Projects.jsx";
import Register from "./pages/Register.jsx";
import Skills from "./pages/Skills.jsx";

const ProtectedLayout = ({ children }) => {
  return (
    <ProtectedRoute>
      <Navbar />
      <main className="page-shell">{children}</main>
    </ProtectedRoute>
  );
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedLayout>
            <Dashboard />
          </ProtectedLayout>
        }
      />
      <Route
        path="/projects"
        element={
          <ProtectedLayout>
            <Projects />
          </ProtectedLayout>
        }
      />
      <Route
        path="/skills"
        element={
          <ProtectedLayout>
            <Skills />
          </ProtectedLayout>
        }
      />
      <Route
        path="/media"
        element={
          <ProtectedLayout>
            <Media />
          </ProtectedLayout>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
