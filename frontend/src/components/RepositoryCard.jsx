const RepositoryCard = ({ repo }) => {
    return (
        <div className="bg-gray-900 text-white p-5 rounded-xl border border-gray-800">
            <h3 className="text-lg font-semibold">
                {repo.name}
            </h3>

            <p className="text-gray-400 mt-2">
                {repo.description}
            </p>

            <div className="flex justify-between mt-5 text-sm">

                <span>{repo.language}</span>

                <span className="text-green-400">
                    {repo.status}
                </span>

            </div>
            <a
                href={repo.url}
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 block mt-4"
            >
                View on GitHub →
            </a>
        </div>
    );
};

export default RepositoryCard;