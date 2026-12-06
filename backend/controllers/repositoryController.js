const Repository = require( "../models/repository.js");

 const connectRepository = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        message: "GitHub repository URL is required",
      });
    }

    // Extract owner and repository name
    const match = url.trim().match(
      /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/?$/
    );

    if (!match) {
      return res.status(400).json({
        message: "Invalid GitHub repository URL",
      });
    }

    const owner = match[1];
    const name = match[2].replace(/\.git$/, "");
    const fullName = `${owner}/${name}`;

    // Check if repository is already connected
    const existing = await Repository.findOne({
      user: req.user.id,
      fullName,
    });

    if (existing) {
      return res.status(409).json({
        message: "Repository already connected",
      });
    }

    // Fetch repository information from GitHub
    const githubResponse = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
      }
    );

    if (githubResponse.status === 404) {
      return res.status(404).json({
        message: "GitHub repository not found or inaccessible",
      });
    }

    if (!githubResponse.ok) {
      return res.status(502).json({
        message: "Unable to fetch repository from GitHub",
      });
    }

    const githubData = await githubResponse.json();

    // Save repository in MongoDB
    const repository = await Repository.create({
      name: githubData.name,
      owner: githubData.owner.login,
      fullName: githubData.full_name,
      description: githubData.description || "",
      githubUrl: githubData.html_url,
      language: githubData.language || "Unknown",
      stars: githubData.stargazers_count,
      defaultBranch: githubData.default_branch,
      user: req.user.id,
    });

    return res.status(201).json({
      message: "Repository connected successfully",
      repository,
    });

  } catch (error) {
    console.error("Connect repository error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Repository already connected",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getRepositories = async (req, res) => {
  try {
    const repositories = await Repository.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      repositories,
    });
  } catch (error) {
    console.error("Get repositories error:", error);
    return res.status(500).json({
      message: "Unable to fetch repositories",
    });
  }
};

module.exports = {
  connectRepository,
  getRepositories,
};