import React, { useEffect, useMemo, useRef, useState } from "react";
import api from "../api/axiosConfig.js";
import Layout from "../components/Layout.jsx";

const emptyForm = {
  label: "",
  file: null
};

const filters = ["All Assets", "Images", "3D Models", "Documents", "Archives"];

const isImageFile = (asset) => {
  return Boolean(asset?.fileType?.startsWith("image/") || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(asset?.filename || ""));
};

const getFilterType = (asset) => {
  const type = (asset.fileType || "").toLowerCase();
  const name = (asset.filename || "").toLowerCase();

  if (isImageFile(asset)) return "Images";
  if (type.includes("model") || /\.(glb|gltf|fbx|obj|blend|3ds)$/i.test(name)) return "3D Models";
  if (type.includes("pdf") || type.includes("text") || /\.(pdf|docx?|txt|md)$/i.test(name)) return "Documents";
  if (type.includes("zip") || type.includes("archive") || /\.(zip|rar|7z|tar|gz)$/i.test(name)) return "Archives";
  return "All Assets";
};

const getActionMeta = (asset) => {
  if (isImageFile(asset)) {
    return { icon: "visibility", label: "Preview" };
  }
  const type = (asset.fileType || "").toLowerCase();
  if (type.includes("model")) {
    return { icon: "token", label: "Inspect" };
  }
  if (type.includes("pdf") || type.includes("text")) {
    return { icon: "open_in_new", label: "Read" };
  }
  if (type.includes("archive") || type.includes("zip")) {
    return { icon: "download", label: "Download" };
  }
  return { icon: "share", label: "Share" };
};

const Media = () => {
  const [mediaAssets, setMediaAssets] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("All Assets");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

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

  const filteredAssets = useMemo(() => {
    if (activeFilter === "All Assets") return mediaAssets;
    return mediaAssets.filter((asset) => getFilterType(asset) === activeFilter);
  }, [activeFilter, mediaAssets]);

  const handleChange = (event) => {
    const { name, value, files } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: files ? files[0] : value
    }));
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      setFormData((current) => ({ ...current, file }));
    }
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
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-on-surface-variant">Resource archive</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight">
              <span className="gradient-text">Media Library</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-on-surface-variant">
              Upload, tag, inspect, and organize every asset that supports your portfolio.
            </p>
          </div>

          <article className="glass-card rounded-2xl p-4 md:min-w-[18rem]">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                <span className="material-symbols-outlined text-[24px]">cloud_queue</span>
              </span>
              <div>
                <div className="text-sm text-on-surface-variant">Storage</div>
                <div className="text-2xl font-bold text-on-surface">4.2 GB / 10 GB</div>
              </div>
            </div>
          </article>
        </div>

        {error ? <div className="rounded-xl border border-error/20 bg-error/10 px-4 py-3 text-sm text-error">{error}</div> : null}

        <section className="glass-card rounded-2xl p-5 md:p-6">
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`upload-dashed flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-2xl px-6 py-10 text-center transition hover:bg-primary/5 ${
              isDragging ? "bg-primary/5" : "bg-white/5"
            }`}
          >
            <span className="material-symbols-outlined text-[34px] text-primary">cloud_upload</span>
            <h2 className="mt-4 text-2xl font-semibold text-on-surface">Upload New Assets</h2>
            <p className="mt-2 max-w-xl text-sm text-on-surface-variant">Drag and drop files here or click to browse.</p>
            <p className="mt-4 text-xs font-mono uppercase tracking-[0.28em] text-on-surface-variant">
              {formData.file ? formData.file.name : "Ready for image, document, archive, or 3D asset uploads"}
            </p>
          </div>

          <input ref={fileInputRef} type="file" className="hidden" onChange={handleChange} name="file" />

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4 md:flex-row md:items-end">
            <div className="floating-label-input flex-1">
              <input className="input-dark rounded-xl px-4 pb-3 pt-6 text-sm" name="label" value={formData.label} onChange={handleChange} placeholder=" " />
              <label>Resource Label</label>
            </div>
            <button type="submit" disabled={submitting} className="gradient-button inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-75">
              <span className="material-symbols-outlined text-[20px]">add</span>
              Add to Vault
            </button>
          </form>
        </section>

        <div className="flex gap-2 overflow-x-auto pb-2 section-scrollbar">
          {filters.map((filter) => {
            const active = filter === activeFilter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-primary-container text-on-primary-container"
                    : "border border-white/10 bg-white/5 text-on-surface-variant hover:bg-white/10 hover:text-on-surface"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <div className="masonry-grid">
          {filteredAssets.map((asset) => {
            const actionMeta = getActionMeta(asset);
            return (
              <article key={asset._id} className="masonry-item group relative overflow-hidden rounded-2xl border border-white/10 bg-surface-container-high transition hover:-translate-y-1 hover:shadow-[0_24px_40px_rgba(13,13,24,0.45)]">
                {isImageFile(asset) ? (
                  <div className="relative overflow-hidden">
                    <img src={asset.fileUrl} alt={asset.label || asset.filename} className="h-auto w-full object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"></div>
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                      <div>
                        <div className="text-sm font-semibold text-white">{asset.filename}</div>
                        <div className="mt-1 text-xs uppercase tracking-[0.3em] text-white/70">{asset.fileType}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20">
                          <span className="material-symbols-outlined text-[16px] align-middle">visibility</span>
                          Preview
                        </button>
                        <button type="button" onClick={() => handleDelete(asset._id)} className="rounded-full border border-error/20 bg-error/20 px-3 py-2 text-xs font-semibold text-error backdrop-blur-md transition hover:bg-error/30">
                          <span className="material-symbols-outlined text-[16px] align-middle">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-80 flex-col justify-between p-5">
                    <div className="flex aspect-square items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                      <span className="material-symbols-outlined text-[48px] text-primary">{actionMeta.icon}</span>
                    </div>
                    <div className="mt-4">
                      <h3 className="text-lg font-semibold text-on-surface">{asset.filename}</h3>
                      <p className="mt-1 text-sm text-on-surface-variant">{asset.label || "Untitled asset"}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <button type="button" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-on-surface transition hover:bg-white/10">
                        <span className="material-symbols-outlined text-[18px]">{actionMeta.icon}</span>
                        {actionMeta.label}
                      </button>
                      <button type="button" onClick={() => handleDelete(asset._id)} className="rounded-full border border-error/20 bg-error/20 px-3 py-2 text-error transition hover:bg-error/30">
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {!loading && filteredAssets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-6 text-sm text-on-surface-variant">
            No assets in this filter yet. Upload one to populate the library.
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="fixed bottom-6 right-6 z-30 grid h-16 w-16 place-items-center rounded-full bg-primary-container text-white shadow-[0_0_40px_rgba(124,58,237,0.5)] transition hover:scale-105"
      >
        <span className="material-symbols-outlined text-[30px]">add</span>
      </button>
    </Layout>
  );
};

export default Media;
