import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY;

// Initialize the client safely
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const fixMermaidSyntax = async (brokenCode: string, errorMessage: string): Promise<string> => {
  if (!ai) {
    throw new Error("API Key not found. Please configure process.env.API_KEY.");
  }

  const prompt = `
You are a Mermaid.js expert. The following Mermaid diagram code has syntax errors.
Please fix the code so it renders correctly.
Preserve the original intent and logic of the diagram as much as possible.
Only return the fixed Mermaid code. Do not include markdown backticks (like \`\`\`). Do not include explanations.

ERROR MESSAGE:
${errorMessage}

BROKEN CODE:
${brokenCode}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.1, // Low temperature for deterministic code fixes
      }
    });

    let fixedCode = response.text || '';
    
    // Clean up if the model accidentally included backticks despite instructions
    fixedCode = fixedCode.replace(/^```mermaid\n/i, '').replace(/^```\n/, '').replace(/```$/, '').trim();
    
    return fixedCode;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to fix syntax using AI.");
  }
};

export const generateMermaidCode = async (userPrompt: string): Promise<string> => {
  if (!ai) {
    throw new Error("API Key not found.");
  }

  const prompt = `
You are a Mermaid.js expert. Create a Mermaid diagram based on the following description:
"${userPrompt}"

Requirements:
1. Return ONLY the valid Mermaid code.
2. Do not use markdown backticks.
3. Choose the most appropriate diagram type (graph, sequence, class, state, etc.) based on the request.
4. Use clear labels.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let code = response.text || '';
    code = code.replace(/^```mermaid\n/i, '').replace(/^```\n/, '').replace(/```$/, '').trim();
    return code;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate diagram.");
  }
};