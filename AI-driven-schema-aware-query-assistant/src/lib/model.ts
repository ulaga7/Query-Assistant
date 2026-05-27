import { getSys, MODEL, model } from "@/lib/utils";

export async function generateSQL(prompt: string, schema: any) {
  const schemaContext = JSON.stringify(schema, null, 2);
  const systemInstruction = getSys(schemaContext);

  try {
    const response = await model.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.1,
      },
    });

    return response.text?.trim() || "";
  } catch (error) {
    console.error("Model error:", error);
    throw error;
  }
}
