const mongoose = require("mongoose");
const RepositoryChunk = require("../models/repositoryChunks.js");
const { generateEmbedding } = require("./embeddingService.js");

const searchRepositoryChunks = async (query,repositoryId,userId,limit = 5) => {
  // Step 1: Generate embedding for the user's question
  const queryEmbedding = await generateEmbedding(query);

  // Step 2: Validate embedding dimensions
  if (queryEmbedding.length !== 768) {
    throw new Error("Invalid query embedding dimensions");
  }
  const repositoryObjectId =
  new mongoose.Types.ObjectId(repositoryId);

const userObjectId =
  new mongoose.Types.ObjectId(userId);

const totalChunks = await RepositoryChunk.countDocuments({
  repository: repositoryObjectId,
  user: userObjectId,
});

const embeddedChunks = await RepositoryChunk.countDocuments({
  repository: repositoryObjectId,
  user: userObjectId,
  isEmbedded: true,
});

  // Step 3: Search MongoDB using Vector Search
  const results = await RepositoryChunk.aggregate([
    {
      $vectorSearch: {
        index: "repository_vector_index",
        path: "embedding",
        queryVector: queryEmbedding,
        numCandidates: 100,
        limit: limit,
        filter: {
          $and: [
            {
              repository: {
                $eq: new mongoose.Types.ObjectId(repositoryId),
              },
            },
            {
              user: {
                $eq: new mongoose.Types.ObjectId(userId),
              },
            },
          ],
        },
      },
    },
    {
      $project: {
        _id: 1,
        filePath: 1,
        content: 1,
        startLine: 1,
        endLine: 1,
        chunkIndex: 1,
        score: {
          $meta: "vectorSearchScore",
        },
      },
    },
  ]);

  return results;
};

module.exports = { searchRepositoryChunks };
