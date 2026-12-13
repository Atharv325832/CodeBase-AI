const mongoose = require("mongoose");
const Repository = require("../models/repository.js");
const RepositoryFile = require("../models/repositoryFile.js");

const fetchRepositoryFiles = async (req, res) => {
    try {
        // 1. Find repository belonging to logged-in user
        const repository = await Repository.findOne({
            _id: req.params.repositoryId,
            user: req.user.id,
        });

        if (!repository) {
            return res.status(404).json({
                message: "Repository not found",
            });
        }
        const { owner, name, defaultBranch } = repository;

        // Common headers for GitHub API
        const headers = {
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        };

        // 2. Fetch complete repository tree
        const treeResponse = await fetch(
            `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/git/trees/${encodeURIComponent(defaultBranch)}?recursive=1`,
            { headers }
        );

        if (!treeResponse.ok) {
            const errorDetails = await treeResponse.text();

            return res.status(502).json({
                message: "Unable to fetch repository tree from GitHub",
                githubStatus: treeResponse.status,
                githubError: errorDetails,
            });
        }

        const treeData = await treeResponse.json();

        if (treeData.truncated) {
            return res.status(422).json({
                message: "Repository is too large for this initial indexing implementation",
            });
        }

        // 3. Keep only useful source/text files
        const allowedExtensions = new Set([
            ".js", ".jsx", ".ts", ".tsx",
            ".py", ".java", ".cpp", ".c", ".h",
            ".html", ".css", ".scss",
            ".json", ".md", ".sql",
            ".go", ".rs", ".php", ".rb",
            ".yaml", ".yml", ".xml", ".sh",
        ]);

        const ignoredFolders = new Set([
            "node_modules",
            "dist",
            "build",
            ".git",
            "coverage",
            "vendor",
        ]);

        const files = treeData.tree.filter((item) => {
            if (item.type !== "blob") return false;

            const parts = item.path.split("/");

            if (parts.some((part) => ignoredFolders.has(part))) {
                return false;
            }

            // Never index common secret/config credential files
            if (
                parts.some((part) =>
                    [".env", ".env.local", ".npmrc", "id_rsa"].includes(part)
                ) ||
                /\.(pem|key|p12|pfx)$/i.test(item.path)
            ) {
                return false;
            }

            const fileName = parts[parts.length - 1];
            const extension = fileName.includes(".")
                ? "." + fileName.split(".").pop().toLowerCase()
                : "";

            return (
                allowedExtensions.has(extension) &&
                !["package-lock.json", "yarn.lock"].includes(fileName) &&
                item.size <= 100 * 1024
            );
        });

        // Limit the initial indexing workload
        const selectedFiles = files.slice(0, 100);
        // 4. Fetch each file's actual content
        let savedCount = 0;

        for (const file of selectedFiles) {
            const blobResponse = await fetch(
                `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/git/blobs/${file.sha}`,
                { headers }
            );

            if (!blobResponse.ok) {
                console.log("Could not fetch:", file.path);
                continue;
            }

            const blobData = await blobResponse.json();
            if (
                blobData.encoding !== "base64" ||
                typeof blobData.content !== "string"
            ) {
                console.log("Invalid blob response:", file.path);
                continue;
            }
            // GitHub returns file content in Base64
            const content = Buffer.from(
                blobData.content.replace(/\s/g, ""),
                "base64"
            ).toString("utf8");

            // 5. Save or update file in MongoDB
            await RepositoryFile.findOneAndUpdate(
                {
                    repository: repository._id,
                    path: file.path,
                },
                {
                    user: req.user.id,
                    sha: file.sha,
                    size: file.size,
                    content,
                },
                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true,
                }
            );

            savedCount++;
        }
        return res.status(200).json({
            message: "Repository files fetched successfully",
            totalFilesFound: files.length,
            filesProcessed: selectedFiles.length,
            filesSaved: savedCount,
        });

    } catch (error) {
        console.error("Fetch Repository Files Error:", error);

        return res.status(500).json({
            message: error.message || "Unable to fetch repository files",
        });
    }
};

const getRepositoryFiles = async (req, res) => {
    try {
        const { repositoryId } = req.params;

        // Check whether the repository ID is valid
        if (!mongoose.Types.ObjectId.isValid(repositoryId)) {
            return res.status(400).json({
                message: "Invalid repository ID",
            });
        }

        // Verify that this repository belongs to the logged-in user
        const repository = await Repository.findOne({
            _id: repositoryId,
            user: req.user.id,
        });

        if (!repository) {
            return res.status(404).json({
                message: "Repository not found",
            });
        }

        // Retrieve files saved in MongoDB
        const files = await RepositoryFile.find({
            repository: repository._id,
            user: req.user.id,
        })
            .select("path sha size content")
            .sort({ path: 1 });

        return res.status(200).json({
            message: "Repository files retrieved successfully",
            totalFiles: files.length,
            files,
        });
    } catch (error) {
        console.error("Get repository files error:", error);

        return res.status(500).json({
            message: "Unable to retrieve repository files",
        });
    }
};
module.exports = {
    fetchRepositoryFiles,
    getRepositoryFiles,
};