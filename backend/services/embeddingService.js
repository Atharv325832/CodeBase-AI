const axios = require("axios");

const generateEmbedding = async (text) => {
    try {
        // Check whether the API key exists
        if (!process.env.GEMINI_API_KEY) {
            throw new Error("GEMINI_API_KEY is missing from .env");
        }

        // Avoid sending empty text to Gemini
        if (!text || !text.trim()) {
            throw new Error("Cannot generate embedding for empty text");
        }

        const response = await axios.post(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent",
            {
                content: {
                    parts: [
                        {
                            text: text,
                        },
                    ],
                },
                output_dimensionality: 768,
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": process.env.GEMINI_API_KEY,
                },
            }
        );

        // Extract the numerical vector
        const embedding = response.data.embedding.values;

        return embedding;
    } catch (error) {
        console.error(
            "Embedding generation error:",
            error.response?.data || error.message
        );

        throw error;
    }
};

module.exports = { generateEmbedding };
