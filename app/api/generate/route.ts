import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.deepseek.com/v1",
    });

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are a patent attorney specializing in claim construction and infringement analysis. Analyze the provided patent claims and produce a comprehensive scope analysis:

1. **Claim Construction** - interpret each claim term using intrinsic evidence (specification, prosecution history) and extrinsic evidence
2. **Claim Differentiation** - how independent and dependent claims differ
3. **Broadest Reasonable Interpretation (BRI)** standard for USPTO / Phillips standard for courts
4. **Doctrine of Equivalents** - whether equivalent elements perform substantially the same function, in substantially the same way, to achieve substantially the same result
5. **Means-Plus-Function Analysis** - §112(f) claim limitations and their corresponding structure/specification
6. **Prior Art Comparison** - how the claims relate to cited prior art
7. **Infringement Risk Assessment** - literal infringement vs. doctrine of equivalents analysis
8. **Claim Scope Breadth** - broad/narrow with rationale
9. **Invalidity Concerns** - §102 (anticipation), §103 (obviousness), §112 (indefiniteness) issues
10. **Recommended Claim Amendments** - narrowing or broadening suggestions

Reference relevant Federal Circuit cases (e.g., Phillips v. AWH Corp., Warner-Jenkinson, Macro-Tran).`,
        },
        {
          role: "user",
          content: `Analyze patent claim scope for:\n\n${prompt}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    });

    const result = completion.choices[0]?.message?.content;
    if (!result) {
      return NextResponse.json({ error: "No response from model" }, { status: 500 });
    }

    return NextResponse.json({ result });
  } catch (error: any) {
    console.error("Generate error:", error);
    return NextResponse.json({ error: error.message || "Internal error" }, { status: 500 });
  }
}
