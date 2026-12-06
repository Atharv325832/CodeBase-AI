import { useState } from "react";

const ConnectRepoModal = ({ show, error, onClose, onConnect }) => {
  const [url, setUrl] = useState("");

  if (!show) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    const validURL =
      /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(url.trim());

    if (!validURL) {
      alert("Please enter a valid GitHub repository URL");
      return;
    }

    onConnect(url.trim());
    setUrl("");
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
        { !error ?  ( <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-2xl p-7 shadow-2xl border border-slate-200"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="w-11 h-11 rounded-xl bg-violet-50 flex items-center justify-center text-xl">
            ⑂
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xl"
          >
            ×
          </button>
        </div>

        <h2 className="text-xl font-bold text-slate-900">
          Connect GitHub Repository
        </h2>

        <p className="text-sm text-slate-500 mt-2 mb-6">
          Add a public GitHub repository to your CodeBase AI workspace.
        </p>

        <label className="block text-sm font-medium text-slate-700 mb-2">
          Repository URL
        </label>

        <input
          type="url"
          placeholder="https://github.com/owner/repository"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          required
        />

        <div className="flex justify-end gap-3 mt-7">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-sm rounded-lg font-medium"
          >
            Connect Repository
          </button>
        </div>
      </form>): (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full text-center">
              <h3 className="text-lg font-bold text-red-500">Error</h3>
              <p className="text-sm text-slate-500 mt-2">
                Failed to connect repository.
              </p>
            </div>
          </div>
        )}
     
    </div>
  );
};

export default ConnectRepoModal;
