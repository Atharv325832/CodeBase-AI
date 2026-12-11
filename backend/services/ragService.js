const {searchRepositoryChunks} = require("./vectorSearchService.js");

const {generateAnswer} = require("./generationService.js");

// Step 1: Build context from retrieved chunks
const buildContext = (chunks) => {
  const context = chunks.map((chunk) => {
    return `
File: ${chunk.filePath}
Lines: ${chunk.startLine}-${chunk.endLine}

${chunk.content}
`;
  });

  return context.join("\n----------------------------\n");
};

// Step 2: Retrieve relevant chunks and build context
const retrieveContext = async (query, repositoryId, userId) => {
  const relevantChunks = await searchRepositoryChunks(
    query,
    repositoryId,
    userId,
    5
  );

  const context = buildContext(relevantChunks);

  return {
    relevantChunks,
    context,
  };
};

// Step 3: Complete RAG pipeline
const askRepositoryQuestion = async (query,repositoryId,userId) => {
  // Retrieve relevant code
  const { relevantChunks, context } = await retrieveContext(
    query,
    repositoryId,
    userId
  );

  // Handle case where no relevant code is found
  if (relevantChunks.length === 0) {
    return {
      answer: "I couldn't find relevant code in this repository to answer your question.",
      sources: [],
    };
  }

  // Generate answer using Gemini
  const answer = await generateAnswer(query, context);

  return {
    answer,
    sources: relevantChunks,
  };
};

module.exports = {
  retrieveContext,
  buildContext,
  askRepositoryQuestion,
};