import Sidebar from "../components/Sidebar";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();

  const [repositories, setRepositories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [url, setUrl] = useState("");

  const handleConnect = (e) => {
    e.preventDefault();
    const parts = url.trim().replace(/\/$/, "").split("/");
    const name = parts[parts.length - 1];

    if (!url.includes("github.com") || parts.length < 5) {
      alert("Enter a valid GitHub repository URL");
      return;
    }

    setRepositories((prev) => [
      ...prev,
      {
        id: Date.now(),
        name,
        url,
        status: "Not indexed",
      },
    ]);
    setUrl("");
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* Sidebar */}
     <Sidebar />

      {/* Main */}
      <main className="flex-1 p-6 md:p-10">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Workspace Dashboard
            </h1>
            <p className="text-slate-500 mt-1">
              Welcome back, {user?.username || "Developer"}!
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl font-medium"
          >
            + Connect Repository
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <p className="text-slate-500">Total Repositories</p>
            <h2 className="text-3xl font-bold mt-3">
              {repositories.length}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <p className="text-slate-500">Indexed</p>
            <h2 className="text-3xl font-bold text-green-600 mt-3">
              {repositories.filter(r => r.status === "Indexed").length}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <p className="text-slate-500">Pending Indexing</p>
            <h2 className="text-3xl font-bold text-orange-500 mt-3">
              {repositories.filter(r => r.status === "Not indexed").length}
            </h2>
          </div>

        </div>

        {/* Repositories */}
        <div className="bg-white rounded-2xl border shadow-sm p-6">

          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold">Your Repositories</h2>
              <p className="text-sm text-slate-500 mt-1">
                Manage your connected GitHub projects
              </p>
            </div>
          </div>

          {repositories.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">📁</div>
              <h3 className="font-semibold text-lg">
                No repositories yet
              </h3>
              <p className="text-slate-500 mt-2 mb-5">
                Connect your first GitHub repository to get started.
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="bg-purple-600 text-white px-5 py-2.5 rounded-lg hover:bg-purple-700"
              >
                Connect Repository
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {repositories.map((repo) => (
                <div
                  key={repo.id}
                  className="border rounded-xl p-5 hover:border-purple-300 transition"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-lg">
                      📦 {repo.name}
                    </h3>
                    <span className="text-xs bg-orange-100 text-orange-700 px-3 py-1 rounded-full">
                      {repo.status}
                    </span>
                  </div>

                  <p className="text-sm text-slate-500 mt-3">
                    Awaiting GitHub verification
                  </p>

                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-purple-600 text-sm mt-4 inline-block hover:underline"
                  >
                    View on GitHub →
                  </a>
                </div>
              ))}
            </div>
          )}

        </div>

      </main>

      {/* Connect Repository Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl p-7 w-full max-w-md shadow-xl">

            <h2 className="text-xl font-bold">
              Connect Repository
            </h2>

            <p className="text-slate-500 text-sm mt-2 mb-5">
              Enter your public GitHub repository URL.
            </p>

            <form onSubmit={handleConnect}>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://github.com/owner/repository"
                required
                className="w-full border rounded-lg px-4 py-3 outline-none focus:border-purple-500"
              />

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg"
                >
                  Connect
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
