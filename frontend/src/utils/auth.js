export const getDisplayName = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    return "Alex Chen";
  }

  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const decoded = JSON.parse(atob(padded));
    return decoded.name || "Alex Chen";
  } catch {
    return "Alex Chen";
  }
};
