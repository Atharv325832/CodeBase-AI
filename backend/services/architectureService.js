const RepositoryFile = require("../models/repositoryFile.js");

// Files that help us understand project architecture
const getFilePriority = (filePath) => {
    const path = filePath.toLowerCase();
    const fileName = path.split("/").pop();

    if (["package.json", "readme.md", "server.js",
         "app.js", "index.js", "app.jsx", "main.jsx"].includes(fileName)) { return 10; }

    if (
        /(^|\/)(routes|controllers|models|middleware|config|services)(\/|$)/.test(path)
    ) {
        return 8;
    }

    if (
        /(^|\/)(components|pages|context|hooks)(\/|$)/.test(path)
    ) {
        return 6;
    }

    return 1;
};

const getArchitectureContext = async (repositoryId, userId) => {

    // 1. Retrieve original repository files
    const files = await RepositoryFile.find({
        repository: repositoryId,
        user: userId,
    }).select("path content").lean();

    // 2. Prioritize important architecture files
    const sortedFiles = files
        .filter((file) => file.content && file.content.trim())
        .sort((a, b) =>
            getFilePriority(b.path) - getFilePriority(a.path)
        );

    // 3. Prepare context within size limits
    const MAX_FILES = 40;
    const MAX_CHARS = 80000;
    const MAX_FILE_CHARS = 12000;

    let context = "";
    const selectedFiles = [];

    for (const file of sortedFiles) {
        if (selectedFiles.length >= MAX_FILES) break;

        const remaining = MAX_CHARS - context.length;
        if (remaining <= 0) break;

        const content = file.content.slice(
            0,
            Math.min(MAX_FILE_CHARS, remaining)
        );

        context += `
File: ${file.path}
${content}
-----------------------------
`;

        selectedFiles.push(file.path);
    }

    return {
        context,
        selectedFiles,
        totalFiles: selectedFiles.length,
    };
};

module.exports = { getArchitectureContext };
