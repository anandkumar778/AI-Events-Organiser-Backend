import { GoogleGenerativeAI } from "@google/generative-ai";

const generateText = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("AI generation is unavailable because GEMINI_API_KEY is not configured");
  }

  const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = client.getGenerativeModel({ model: "gemini-1.5-flash" });
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

const generateJSON = async (prompt) => {
  const responseText = await generateText(
    `${prompt}\nReturn only a valid JSON object without markdown fences.`
  );
  const jsonStart = responseText.indexOf("{");
  const jsonEnd = responseText.lastIndexOf("}");
  if (jsonStart < 0 || jsonEnd < jsonStart) {
    throw new Error("AI returned an invalid response format");
  }
  return JSON.parse(responseText.slice(jsonStart, jsonEnd + 1));
};

export const generateEventIdeaService = async (prompt) =>
  generateJSON(
    `Create one event idea based on this request: ${JSON.stringify(prompt)}. Return an object with string keys "title" and "description".`
  );

export const generateTitleService = async ({ category, theme, style }) =>
  generateJSON(
    `Generate a short, engaging event title for category ${JSON.stringify(category)}, theme ${JSON.stringify(theme || "")}, style ${JSON.stringify(style || "professional")}. Return an object with a string "title" key.`
  );

export const generateDescriptionService = async ({
  title,
  category,
  attendees,
  tone,
}) =>
  generateText(
    `Write an event description for ${JSON.stringify(title)}. Category: ${JSON.stringify(category || "event")}. Expected attendees: ${JSON.stringify(attendees || "unspecified")}. Tone: ${JSON.stringify(tone || "professional")}. Return only the description.`
  );

export const planBudgetService = async (data) =>
  generateJSON(
    `Plan an event budget for ${JSON.stringify(data.eventType)} in ${JSON.stringify(data.location)} for ${data.attendees} attendees, lasting ${data.duration} days, premium service: ${Boolean(data.premium)}. Return "totalBudget" as a number, "breakdown" as an object of cost categories to numeric amounts, and "recommendations" as an array of strings. Amounts must add up to totalBudget.`
  );

export const planScheduleService = async (data) =>
  generateJSON(
    `Create an event schedule for ${JSON.stringify(data.eventTitle)} on ${JSON.stringify(data.eventDate)} lasting ${data.eventDuration} hours. Include these activities where practical: ${JSON.stringify(data.activities)}. Return "schedule" as an array of objects with "time" (string), "activity" (string), and "duration" (number of minutes), and "tips" as an array of strings.`
  );

export const chatAssistantService = async (userMessage, context = {}) =>
  generateText(
    `You are the AI event assistant for AI Events Organiser. Answer the user's question clearly and briefly. Application context: ${JSON.stringify(context)}. User question: ${JSON.stringify(userMessage)}`
  );
