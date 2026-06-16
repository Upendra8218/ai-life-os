import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
  try {
    const { goal } = await req.json();

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY!,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
You are an expert AI career coach.

Goal:

${goal}

Create a professional roadmap.

RULES:

Use this exact format.

📚 LEARNING ROADMAP

Month 1
- item
- item

Month 2
- item
- item

---------------------

🛠 SKILLS REQUIRED

- skill
- skill

---------------------

🚀 PROJECTS TO BUILD

1. project

2. project

3. project

---------------------

📅 DAILY PLAN

Morning:

Afternoon:

Evening:

---------------------

🎯 30 DAY ACTION PLAN

Week 1

Week 2

Week 3

Week 4

Keep it simple and easy for beginners.
`,
    });

    return Response.json({
      result: response.text,
    });
  } catch (error: any) {
    console.error("Gemini Error:", error);

    return Response.json({
      result: `Error: ${error.message}`,
    });
  }
}