const chunkCode = (content, chunkSize = 100, overlap = 15) => {
  // Handle empty content
  if (!content || !content.trim()) {
    return [];
  }

  // Convert content into an array of lines
  const lines = content.split("\n");

  const chunks = [];

  // Calculate the step between chunks
  const step = chunkSize - overlap;

  // Generate chunks
  for (let start = 0; start < lines.length; start += step) {
    const end = Math.min(start + chunkSize, lines.length);

    const chunkContent = lines.slice(start, end).join("\n");

    chunks.push({
      chunkIndex: chunks.length,
      startLine: start + 1,
      endLine: end,
      content: chunkContent,
    });

    // Stop when we have reached the end
    if (end === lines.length) {
      break;
    }
  }

  return chunks;
};

module.exports = { chunkCode };
