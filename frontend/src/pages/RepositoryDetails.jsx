import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useRepositories } from "../context/RepositoryContext";

export default function RepositoryDetails() {
  const { repositoryId } = useParams();
  const navigate = useNavigate();

  const {
    repositories,
    getRepositoryFiles,
    indexRepositoryFiles,
  } = useRepositories();

  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [indexing, setIndexing] = useState(false);
  const [error, setError] = useState("");

  const repository = repositories.find(
    (repo) => repo._id === repositoryId
  );

  // Get files already saved in MongoDB
  useEffect(() => {
    const loadFiles = async () => {
      try {
        setLoading(true);
        const data = await getRepositoryFiles(repositoryId);
        setFiles(data);
      } catch (error) {
        setError(
          error.response?.data?.message ||
          "Unable to load repository files"
        );
      } finally {
        setLoading(false);
      }
    };

    loadFiles();
  }, [repositoryId]);

  // Fetch files from GitHub and save them in MongoDB
  const handleIndex = async () => {
    try {
      setIndexing(true);
      setError("");

      const result = await indexRepositoryFiles(repositoryId);
      const data = await getRepositoryFiles(repositoryId);
      setFiles(data);
      setSelectedFile(null);

    } catch (error) {
      console.error("Indexing error:", error);
      console.error("Backend response:", error.response?.data);
      setError(
        error.response?.data?.message ||
        "Unable to fetch repository files"
      );
    } finally {
      setIndexing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fc] p-4 md:p-7">

      {/* Header */}
      <header className="bg-white border rounded-xl p-5 flex flex-wrap justify-between gap-4">
        <div>
          <button
            onClick={() => navigate("/dashboard")}
            className="text-sm text-violet-700 mb-3"
          >
            ← Back to repositories
          </button>

          <h1 className="text-xl font-bold">
            {repository?.fullName || repository?.name || "Repository"}
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Explore your repository files
          </p>
        </div>

        <button
          onClick={handleIndex}
          disabled={loading || indexing}
          className="bg-slate-900 text-white px-5 py-3 rounded-lg text-sm disabled:opacity-50"
        >
          {loading
            ? "Loading..."
            : indexing
              ? "Fetching Files..."
              : "Fetch Repository Files"}
        </button>
      </header>

      {/* Error */}
      {error && (
        <div className="mt-4 bg-red-50 text-red-600 p-4 rounded-lg">
          {error}
        </div>
      )}

      {/* File Explorer */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* File List */}
        <section className="bg-white border rounded-xl p-5">
          <h2 className="font-bold mb-4">Repository Files</h2>

          <p className="text-sm text-violet-600 mb-3">
            Total files: {files.length}
          </p>

          {loading ? (
            <p className="text-sm text-slate-500">
              Loading files...
            </p>
          ) : files.length === 0 ? (
            <p className="text-sm text-slate-500">
              No files found. Click Fetch Repository Files.
            </p>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {files.map((file) => (
                <button
                  key={file._id}
                  onClick={() => setSelectedFile(file)}
                  className={`block w-full text-left text-sm p-2 rounded-lg break-all ${selectedFile?._id === file._id
                    ? "bg-violet-100 text-violet-700"
                    : "hover:bg-slate-100"
                    }`}
                >
                  📄 {file.path}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* File Content */}
        <section className="md:col-span-2 bg-white border rounded-xl p-5 min-w-0">
          <h2 className="font-bold mb-4">
            {selectedFile ? selectedFile.path : "File Preview"}
          </h2>

          {selectedFile ? (
            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-auto max-h-[600px] text-sm">
              <code>{selectedFile.content}</code>
            </pre>
          ) : (
            <div className="min-h-[250px] flex items-center justify-center text-slate-400 text-sm">
              Select a file to view its content.
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
