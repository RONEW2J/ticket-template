import { GoogleGenAI } from "@google/genai";

// Initialize the API client
// Note: In a real app, ensure process.env.API_KEY is available.
// For this demo environment, we assume it is injected.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTicketTemplate = async (userPrompt: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please configure the environment.");
  }

  const model = "gemini-3-flash-preview";
  
  const systemPrompt = `
    You are an expert UI designer specializing in HTML and Tailwind CSS.
    Your task is to generate a single, responsive HTML string representing a generic event ticket.
    
    CRITICAL REQUIREMENTS:
    1. Output ONLY the HTML string. No markdown code blocks (no \`\`\`html), no explanations.
    2. Use Tailwind CSS classes for all styling.
    3. The root element should be a <div> with a defined width (e.g., w-[350px] or max-w-md).
    4. You MUST include the following placeholders exactly as written where appropriate:
       - {{EVENT_NAME}} : For the title of the event.
       - {{LOCATION}} : For the address/venue.
       - {{TIME}} : For the date and time.
       - {{QR_CODE}} : This must be used inside an <img src="{{QR_CODE}}" /> tag.
       - {{SEAT}} : (Optional) For seat info.
       - {{PRICE}} : (Optional) For price.
    5. Make it visually appealing (shadows, rounded corners, good typography).
    6. Ensure contrast is accessible.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: [
        { role: 'user', parts: [{ text: `System: ${systemPrompt}\nUser Request: ${userPrompt}` }] }
      ],
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Disable thinking for faster response on simple code gen
      }
    });

    let html = response.text || '';
    
    // Cleanup if the model accidentally included markdown
    html = html.replace(/```html/g, '').replace(/```/g, '').trim();

    return html;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate template. Please try again.");
  }
};