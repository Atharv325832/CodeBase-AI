const EmptyState = ({ onConnect }) => {
    return (
        <div className="text-center py-20">

            <h2 className="text-2xl font-bold">
                No repositories connected yet
            </h2>

            <p className="text-gray-400 mt-3">
                Connect your GitHub repository
                to start exploring your code with AI.
            </p>

            <button
                onClick={onConnect}
                className="bg-blue-600 text-white px-5 py-3 rounded-lg mt-6"
            >
                Connect Repository
            </button>
        </div>
    );
};

export default EmptyState;