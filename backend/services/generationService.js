const axios = require("axios");

const generateAnswer = async (query, context) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing from .env");
    }

    if (!query || !query.trim()) {
      throw new Error("Question cannot be empty");
    }

    if (!context || !context.trim()) {
      throw new Error("Context cannot be empty");
    }

    const prompt = `
You are an AI assistant that understands GitHub repositories.
Answer the user's question using only the provided repository context.
Instructions:
1. Explain the code clearly and accurately.
2. Mention relevant file paths.
3. Do not invent functions, files, or implementation details.
4. If the context does not contain enough information, clearly say so.
5. Use code examples when helpful.

Repository Context:
${context}

User Question:
${query}

Answer:
`;

    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent",
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
      }
    );

    const answer =
      response.data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("")
        .trim();

    if (!answer) {
      throw new Error("Gemini returned an empty answer");
    }

    return answer;
  } catch (error) {
    console.error(
      "Answer generation error:",
      error.response?.data || error.message
    );

    throw error;
  }
};

module.exports = { generateAnswer };