import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useRepositories } from "../context/RepositoryContext";
import RepositoryChat from "../components/RepositoryChat";

export default function RepositoryDetails() {
  const { repositoryId } = useParams();
  const navigate = useNavigate();
  const { repositories, getRepositoryFiles, indexRepositoryFiles } = useRepositories();

  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [indexing, setIndexing] = useState(false);
  const [error, setError] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [selectedSource, setSelectedSource] = useState(null);

  const handleSourceClick = (source) => {
    const file = files.find(
      (file) => file.path === source.filePath
    );

    if (file) {
      setSelectedFile(file);
      setSelectedSource(source);
    }
  };

  const repository = repositories.find(
    (repo) => repo._id === repositoryId
  );

  useEffect(() => {
    const loadFiles = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getRepositoryFiles(repositoryId);
        setFiles(data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load files");
      } finally {
        setLoading(false);
      }
    };

    loadFiles();
  }, [repositoryId]);

  const handleIndex = async () => {
    try {
      setIndexing(true);
      setError("");
      await indexRepositoryFiles(repositoryId);
      const data = await getRepositoryFiles(repositoryId);
      setFiles(data);
      setSelectedFile(null);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to fetch files");
    } finally {
      setIndexing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fc] p-4 md:p-7">
      <div className="max-w-[1450px] mx-auto space-y-6">

        {/* Header */}
        <header className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-violet-100 flex items-center justify-center text-3xl">
              📁
            </div>
            <div>
              <button
                onClick={() => navigate("/dashboard")}
                className="text-sm text-violet-700 mb-2"
              >
                ← Back to repositories
              </button>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900">
                {repository?.fullName || repository?.name || "Repository"}
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Your workspace for understanding and exploring code.
              </p>
            </div>
          </div>

          <button
            onClick={handleIndex}
            disabled={loading || indexing}
            className="bg-slate-900 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-violet-700 transition disabled:opacity-50"
          >
            {indexing ? "Fetching Files..." : loading ? "Loading..." : "↻ Fetch Repository Files"}
          </button>
        </header>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* Overview Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Repository Files</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">
              {files.length}
            </h2>
            <p className="text-xs text-slate-400 mt-1">Saved source files</p>
          </div>

          <div className="bg-white border rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Repository Status</p>
            <h2 className="text-xl font-bold text-emerald-600 mt-3">
              ● Connected
            </h2>
            <p className="text-xs text-slate-400 mt-1">GitHub repository linked</p>
          </div>

          {/* Click to open/close chat */}
          <button
            onClick={() => setShowChat((prev) => !prev)}
            aria-expanded={showChat}
            className={`text-left border rounded-2xl p-5 shadow-sm transition ${showChat
              ? "bg-violet-50 border-violet-300"
              : "bg-white border-slate-200 hover:border-violet-300 hover:bg-violet-50"
              }`}
          >
            <p className="text-sm text-slate-500">AI Assistant</p>
            <h2 className="text-xl font-bold text-violet-700 mt-3">
              {showChat ? "Chat is open" : "Ready to help"}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {showChat ? "Click to close assistant" : "Click to ask questions →"}
            </p>
          </button>
        </section>

        {/* File Explorer */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Repository Explorer
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Browse files and inspect their contents.
              </p>
            </div>
            <span className="bg-violet-50 text-violet-700 px-3 py-2 rounded-lg text-sm">
              {files.length} Files
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3">
            {/* File List */}
            <div className="border-b lg:border-b-0 lg:border-r border-slate-100 min-w-0">
              <div className="p-4 border-b border-slate-100 font-semibold text-slate-800">
                📂 Repository Files
              </div>
              <div className="p-3 max-h-[550px] overflow-y-auto">
                {loading ? (
                  <p className="text-sm text-slate-400 p-3">Loading files...</p>
                ) : files.length === 0 ? (
                  <p className="text-sm text-slate-500 p-3">
                    No files found. Fetch repository files first.
                  </p>
                ) : (
                  files.map((file) => (
                    <button
                      key={file._id}
                      onClick={() => setSelectedFile(file)}
                      className={`w-full text-left text-sm p-3 rounded-xl break-all transition ${selectedFile?._id === file._id
                        ? "bg-violet-100 text-violet-800 font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                      📄 {file.path}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* File Preview */}
            <div className="lg:col-span-2 min-w-0">
              <div className="p-4 border-b border-slate-100 font-semibold text-slate-800 truncate">
                {selectedFile?.path || "File Preview"}
              </div>
              <div className="p-4">
                {selectedFile ? (
                  <pre className="bg-[#111827] text-slate-100 p-5 rounded-xl overflow-auto max-h-[550px] text-sm leading-6">
                    <code>
                      {selectedFile.content.split("\n").map((line, index) => {
                        const lineNumber = index + 1;

                        const isHighlighted =
                          selectedSource &&
                          selectedSource.filePath === selectedFile.path &&
                          lineNumber >= selectedSource.startLine &&
                          lineNumber <= selectedSource.endLine;

                        return (
                          <div
                            key={index}
                            className={isHighlighted ? "bg-violet-500/30 text-white" : ""}
                          >
                            <span className="inline-block w-12 text-slate-500 select-none">
                              {lineNumber}
                            </span>
                            {line}
                          </div>
                        );
                      })}
                    </code>
                  </pre>
                ) : (
                  <div className="min-h-[300px] flex flex-col items-center justify-center text-slate-400">
                    <span className="text-5xl mb-3">💻</span>
                    <p>Select a file to view its content.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Chat appears only after clicking AI Assistant */}
        {showChat && (
          <section id="repository-chat">
            <RepositoryChat onSourceClick={handleSourceClick} />
          </section>
        )}

      </div>
    </div>
  );
}
