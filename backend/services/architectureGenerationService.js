const axios = require("axios");

const generateArchitectureSummary = async (context) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error("GEMINI_API_KEY is missing");
        }

        if (!context || !context.trim()) {
            throw new Error("Repository context is empty");
        }

        const prompt = `
You are a senior software architect analyzing a real GitHub repository.

Your task is to explain the actual architecture using only the provided source code.

Generate these sections:

1. Project Overview
   - What the project does.
   - Its main purpose.

2. Technology Stack
   - Frontend frameworks.
   - Backend frameworks.
   - Database.
   - External libraries and APIs.

3. Frontend Architecture
   - Main pages and components.
   - Context providers and state management.
   - How the frontend communicates with the backend.

4. Backend Architecture
   - Entry point.
   - Routes.
   - Controllers.
   - Services.
   - Middleware.

5. Database Architecture
   - Models and schemas.
   - Relationships between models.

6. Authentication and Authorization
   - Registration and login flow.
   - Token or session handling.
   - Protected routes and middleware.

7. Important Modules
   - Explain important files and their responsibilities.

8. Component Communication
   - Explain actual connections between routes,
     controllers, services, middleware and models.

STRICT RULES:

- Use only the provided repository context.
- Never invent files, functions, technologies or dependencies.
- Do not assume that two files communicate just because
  they exist in the same folder.
- Explain relationships only when supported by imports,
  function calls, route registrations or other code evidence.
- Mention file paths as evidence for important claims.
- If a detail cannot be verified, explicitly say so.
- Distinguish confirmed information from uncertain information.
- Avoid generic descriptions that could apply to any project.

Repository Context:
${context}

Generate the architecture report:
`;
        const axios = require("axios");

        const sleep = (ms) => {
            return new Promise((resolve) => setTimeout(resolve, ms));
        };

        const generateWithRetry = async (url, payload, config) => {
            const maxAttempts = 3;

            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                try {
                    return await axios.post(url, payload, config);
                } catch (error) {
                    const status = error.response?.status;
                    if (
                        status !== 503 ||
                        attempt === maxAttempts
                    ) {
                        throw error;
                    }
                    const delay = 2000 * attempt;
                    console.log(`Gemini retrying in ${delay / 1000} seconds...`);
                    await sleep(delay);
                }
            }
        };

        const response = await generateWithRetry(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
            contents: [
                {
                    parts: [{ text: prompt }]
                }
            ]
        },
            {
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": process.env.GEMINI_API_KEY,
                }
            }
        );

        const summary = response.data.candidates?.[0]
            ?.content?.parts
            ?.map((part) => part.text || "")
            .join("")
            .trim();

        if (!summary) {
            throw new Error("Gemini returned an empty architecture summary");
        }

        return summary;

    } catch (error) {
        console.error(
            "Architecture generation error:",
            error.response?.data || error.message
        );
        throw error;
    }
};

module.exports = { generateArchitectureSummary };
