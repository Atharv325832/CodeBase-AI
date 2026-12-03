import { useState } from "react";

const ConnectRepoModal = ({ show, onClose, onConnect }) => {
    const [url, setUrl] = useState("");
    if (!show) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        const validURL =
            /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(url.trim());
        if (!validURL) {
            alert("Please enter a valid public GitHub repository URL");
            return;
        }

        onConnect(url.trim());
        setUrl("");
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center">

            <form
                onSubmit={handleSubmit}
                className="bg-gray-900 text-white p-7 rounded-xl w-full max-w-lg"
            >

                <h2 className="text-xl font-bold mb-5">
                    Connect GitHub Repository
                </h2>

                <input
                    type="url"
                    placeholder="https://github.com/owner/repository"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full p-3 bg-gray-800 rounded-lg"
                    required
                />

                <div className="flex justify-end gap-3 mt-6">

                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="bg-blue-600 px-4 py-2 rounded-lg"
                    >
                        Connect
                    </button>

                </div>

            </form>
        </div>
    );
};

export default ConnectRepoModal;