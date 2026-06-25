import React, { useEffect, useState } from "react";
import api from "../api/axiosConfig.js";

const emptyForm = {
  label: "",
  file: null
};

const isImageFile = (mediaAsset) => {
  return Boolean(mediaAsset?.fileType?.startsWith("image/") || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(mediaAsset?.filename || ""));
};

const Media = () => {
  const [mediaAssets, setMediaAssets] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadMedia = async () => {
    try {
      setError("");
      const response = await api.get("/api/media");
      setMediaAssets(response.data);
    } catch (err) {
      setError(err.response?.data?.error || "Unable to load media assets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedia();
  }, []);

  const handleChange = (event) => {
    const { name, value, files } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: files ? files[0] : value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const data = new FormData();
      if (formData.file) {
        data.append("file", formData.file);
      }
      data.append("label", formData.label);

      await api.post("/api/media/upload", data);

      setFormData(emptyForm);
      await loadMedia();
    } catch (err) {
      setError(err.response?.data?.error || "Unable to upload media.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (mediaId) => {
    try {
      setError("");
      await api.delete(`/api/media/${mediaId}`);
      setMediaAssets((current) => current.filter((asset) => asset._id !== mediaId));
    } catch (err) {
      setError(err.response?.data?.error || "Unable to delete media asset.");
    }
  };

  return (
    <section className="page-stack">
      <div className="page-header">
        <div>
          <p className="section-kicker">Portfolio management</p>
          <h1>Media</h1>
          <p className="section-copy">Upload files, label them, and keep everything ready for reuse.</p>
        </div>
      </div>

      <form className="panel form-panel" onSubmit={handleSubmit}>
        <div className="panel-title">
          <h2>Upload Media</h2>
          <p>Add a file and a short label for the asset.</p>
        </div>

        <div className="form-grid">
          <label className="field field-full">
            <span>File</span>
            <input type="file" name="file" onChange={handleChange} required />
          </label>

          <label className="field field-full">
            <span>Label</span>
            <input
              name="label"
              value={formData.label}
              onChange={handleChange}
              placeholder="Homepage hero screenshot"
            />
          </label>
        </div>

        {error ? <p className="form-error">{error}</p> : null}

        <button className="auth-button project-button" type="submit" disabled={submitting}>
          {submitting ? "Uploading..." : "Upload File"}
        </button>
      </form>

      <div className="panel-title media-heading">
        <h2>Media Assets</h2>
        <p>{loading ? "Loading media..." : `${mediaAssets.length} asset${mediaAssets.length === 1 ? "" : "s"} total`}</p>
      </div>

      <div className="media-grid">
        {mediaAssets.map((asset) => (
          <article className="media-card" key={asset._id}>
            <div className="media-preview">
              {isImageFile(asset) ? (
                <img src={asset.fileUrl} alt={asset.label || asset.filename} />
              ) : (
                <div className="file-icon" aria-hidden="true">
                  FILE
                </div>
              )}
            </div>

            <div className="media-meta">
              <div>
                <h3>{asset.filename}</h3>
                <p>{asset.label || "Untitled asset"}</p>
              </div>
              <button className="delete-button" type="button" onClick={() => handleDelete(asset._id)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      {!loading && mediaAssets.length === 0 ? <p className="empty-state">No media uploaded yet. Add a file above.</p> : null}
    </section>
  );
};

export default Media;
