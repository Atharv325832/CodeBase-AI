import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import ConnectRepoModal from "../components/ConnectRepoModal";
import { useAuth } from "../context/AuthContext";
import { useRepositories } from "../context/RepositoryContext";

const tabs = [
  "General", "Repositories", "AI Assistant", "Knowledge",
  "Make Tickets", "Insights", "History", "Analytics"
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { repositories, loading, connectRepository } = useRepositories();
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState("Repositories");

  const handleConnect = async (url) => {
    try {
      await connectRepository(url);
      setShowModal(false);
      alert("Repository connected successfully!");
    } catch (error) {
      console.error("Connect repository error:", error.response?.data || error.message);
      setShowModal(false);
      setError(true);
      setTimeout(() => setError(false), 3000); // Hide error after 3 seconds
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fc] flex text-slate-800">
      <main className="flex-1 min-w-0 p-4 md:p-7">

        {/* Header */}
        <header className="bg-white border rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center text-2xl">
              📁
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold">
                  {user?.username || "My Workspace"}
                </h1>
                <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">
                  ACTIVE
                </span>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">
                  CODEBASE AI
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                Your workspace for understanding and exploring code
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="bg-slate-900 hover:bg-slate-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium"
          >
            Logout
          </button>
        </header>

        {/* Navigation */}
        <nav className="mt-5 bg-white border rounded-2xl p-3 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 rounded-xl text-sm font-medium ${activeTab === tab
                  ? "bg-violet-100 text-violet-700"
                  : "text-slate-600 hover:bg-slate-50"
                  }`}
              >
                {tab === "Repositories" && "⑂ "}
                {tab === "AI Assistant" && "✧ "}
                {tab === "Knowledge" && "▤ "}
                {tab === "Insights" && "✦ "}
                {tab === "History" && "◷ "}
                {tab === "Analytics" && "▥ "}
                {tab}
                {tab === "Repositories" && (
                  <span className="ml-2 bg-white px-1.5 rounded">
                    {repositories.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </nav>

        {/* Repository Page */}
        {activeTab === "Repositories" ? (
          <>
            <section className="mt-8 bg-white border rounded-2xl shadow-sm min-h-[300px] flex flex-col items-center justify-center text-center px-5 py-12">
              <span className="text-xs font-semibold text-violet-700 bg-violet-50 px-4 py-2 rounded-full">
                ✦ REPOSITORIES
              </span>

              <h2 className="text-3xl font-bold text-slate-900 mt-6">
                Connected Repositories
              </h2>

              <p className="text-slate-500 max-w-lg mt-3">
                GitHub repositories connected to your workspace for
                AI-powered code understanding and analysis.
              </p>

              <button
                onClick={() => setShowModal(true)}
                className="mt-6 bg-slate-900 hover:bg-slate-700 text-white px-6 py-3 rounded-xl text-sm font-medium"
              >
                + Add Repository
              </button>
            </section>

            {/* Repository List */}
            <section className="mt-6 bg-white border rounded-2xl p-5 md:p-6 shadow-sm">
              <div className="mb-5">
                <h3 className="font-bold text-lg">Your Repositories</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Manage your connected GitHub projects
                </p>
              </div>

              {loading ? (
                <p className="text-center py-10 text-slate-500">
                  Loading repositories...
                </p>
              ) : repositories.length === 0 ? (
                <div className="border border-dashed rounded-xl py-12 text-center">
                  <div className="text-4xl mb-3">📂</div>
                  <h4 className="font-semibold">
                    No repositories connected
                  </h4>
                  <p className="text-sm text-slate-500 mt-2">
                    Add a GitHub repository to get started.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {repositories.map((repo) => (
                    <div
                      key={repo._id}
                      className="border rounded-xl p-5 hover:border-violet-300 transition"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center">
                            📦
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-semibold truncate">
                              {repo.name}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1">
                              {repo.owner}
                            </p>
                          </div>
                        </div>

                        <span className="text-xs bg-orange-50 text-orange-700 px-3 py-1.5 rounded-full">
                          {repo.status}
                        </span>
                      </div>

                      <div className="mt-5 pt-4 border-t">
                        <button
                          onClick={() => navigate(`/repository-files/${repo._id}/files`)}
                          className="mt-4 text-sm text-violet-700 font-medium hover:underline"
                        >
                          Open Repository →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <section className="mt-8 bg-white border rounded-2xl p-10 text-center">
            <h2 className="text-xl font-bold">{activeTab}</h2>
            <p className="text-sm text-slate-500 mt-2">
              This section will be available in a later development phase.
            </p>
          </section>
        )}
      </main>
      <ConnectRepoModal
        show={showModal}
        error={error}
        onClose={() => setShowModal(false)}
        onConnect={handleConnect}
      />
    </div>
  );
}
