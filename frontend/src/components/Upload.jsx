import { useState, useRef } from "react";
import api from "../services/api";

function Upload({ onUploadSuccess }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [successData, setSuccessData] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await uploadFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const uploadFile = async (file) => {
    if (file.type !== "application/pdf") {
      setError("Please select a PDF file.");
      setSuccessData(null);
      return;
    }

    setUploading(true);
    setError(null);
    setSuccessData(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccessData(response.data);
      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || "An error occurred while uploading. Ensure your backend is running."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onSubmit={(e) => e.preventDefault()}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 bg-white shadow-sm hover:shadow-md ${
          dragActive
            ? "border-purple-500 bg-purple-50/50"
            : "border-slate-300 hover:border-purple-400"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf"
          onChange={handleChange}
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-4 bg-purple-100 rounded-full text-purple-600 text-3xl">
            📥
          </div>

          <div>
            <p className="text-base font-semibold text-slate-700">
              Drag & drop your study PDF here
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Only PDF format is supported
            </p>
          </div>

          <button
            type="button"
            onClick={onButtonClick}
            disabled={uploading}
            className={`px-5 py-2.5 rounded-xl font-medium text-sm text-white bg-purple-600 hover:bg-purple-700 active:scale-98 transition-all cursor-pointer shadow-sm ${
              uploading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {uploading ? "Uploading & Indexing..." : "Choose File"}
          </button>
        </div>

        {uploading && (
          <div className="absolute inset-0 bg-white/80 rounded-2xl flex flex-col items-center justify-center space-y-3 z-10">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-purple-200 border-t-purple-600"></div>
            <p className="text-sm font-semibold text-slate-700">
              Analyzing PDF and generating embeddings...
            </p>
            <p className="text-xs text-slate-500">
              This runs Sentence Transformers locally and splits text into overlapping chunks.
            </p>
          </div>
        )}
      </form>

      {error && (
        <div className="mt-4 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm flex items-center gap-3">
          <span>❌</span>
          <p className="font-medium">{error}</p>
        </div>
      )}

      {successData && (
        <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm space-y-2">
          <div className="flex items-center gap-2 font-semibold">
            <span>✅</span>
            <span>Successfully indexed "{successData.filename}"!</span>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-2 bg-white/60 p-3 rounded-lg border border-emerald-100">
            <div>
              <span className="text-slate-500 text-xs uppercase font-medium">Pages Extracted</span>
              <p className="text-lg font-bold text-slate-800">{successData.pages}</p>
            </div>
            <div>
              <span className="text-slate-500 text-xs uppercase font-medium">Vector Chunks Created</span>
              <p className="text-lg font-bold text-slate-800">{successData.chunks}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Upload;
