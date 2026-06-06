import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userPrompt } = body;

    if (!userPrompt) {
      return Response.json(
        {
          success: false,
          message: "Prompt is required",
        },
        {
          status: 400,
        }
      );
    }

    const completion = await openai.chat.completions.create({
      model: "openrouter/auto",
      messages: [
        {
          role: "system",
          content: `
You are an expert prompt engineer.

Transform the user's request into 3 highly detailed prompts.

Return ONLY valid JSON.

The response must follow exactly this structure:

{
  "prompts": [
    {
      "title": "Basic Prompt",
      "content": "..."
    },
    {
      "title": "Professional Prompt",
      "content": "..."
    },
    {
      "title": "Expert Prompt",
      "content": "..."
    }
  ]
}

Rules:
- Return ONLY JSON.
- No markdown.
- No explanations.
- No code blocks.
`,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      temperature: 0.8,
    });

    const rawResponse =
      completion.choices[0].message.content || "{}";

    let parsedResponse;

        try {
        parsedResponse = JSON.parse(rawResponse);
        } catch {
        return Response.json(
            {
            success: false,
            message: "The model returned an invalid JSON response",
            rawResponse,
            },
            {
            status: 500,
            }
        );
        }

    return Response.json({
      success: true,
      result: parsedResponse,
    });
  } catch (error: any) {
    console.error("OPENROUTER ERROR:");
    console.error(error);

    return Response.json(
      {
        success: false,
        message: error?.message || "Unknown error",
        details: error?.error || null,
      },
      {
        status: 500,
      }
    );
  }
}