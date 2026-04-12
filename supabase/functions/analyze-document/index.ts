import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface AnalysisRequest {
  pdfBase64: string; // עדכון: מקבלים Base64 במקום טקסט
  documentType: "pension" | "insurance" | "savings";
}

interface FeeAnalysis {
  management_fee_percentage: number;
  premium_fee?: number;
  asset_fee?: number;
  monthly_cost: number;
  market_average: number;
  is_high_fee: boolean;
  lifetime_loss_30_years: number;
  fee_breakdown: {
    managementFee: number;
    depositFee: number;
    administrationFee: number;
  };
}

const MARKET_AVERAGES: Record<string, number> = {
  pension: 0.5,
  insurance: 1.2,
  savings: 0.7,
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    console.log("[ANALYZE] Request received...");
    const body = await req.json();
    const { pdfBase64, documentType }: AnalysisRequest = body;

    if (!pdfBase64 || !documentType) {
      throw new Error("Missing required fields: pdfBase64 and documentType");
    }

    const anthropicApiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!anthropicApiKey) throw new Error("ANTHROPIC_API_KEY not configured");

    const prompt = `You are an expert financial analyst in Israel. Analyze this ${documentType} PDF.
    Extract the following fees from the Hebrew document:
    1. Management fee from deposits (דמי ניהול מהפקדה)
    2. Management fee from assets (דמי ניהול מצבירה)
    3. Total annual management fee percentage.
    
    Respond ONLY with valid JSON:
    {
      "management_fee_percentage": float,
      "premium_fee": float,
      "asset_fee": float,
      "monthly_cost": float,
      "fee_breakdown": {
        "managementFee": float,
        "depositFee": float,
        "administrationFee": float
      }
    }`;

    console.log("[ANALYZE] Sending PDF to Claude Vision/Document API...");

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": anthropicApiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "document",
                source: {
                  type: "base64",
                  media_type: "application/pdf",
                  data: pdfBase64,
                },
              },
              {
                type: "text",
                text: prompt,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorMsg = await response.text();
      console.error("[CLAUDE ERROR]", errorMsg);
      throw new Error(`Claude API failed: ${response.status}`);
    }

    const data = await response.json();
    const content = data.content[0].text;
    const parsedAnalysis = JSON.parse(content);

    // לוגיקה עסקית לחישוב הפסד
    const marketAverage = MARKET_AVERAGES[documentType];
    const managementFee = parsedAnalysis.management_fee_percentage || 1.0;
    
    const lifetimeLoss = calculateLoss(managementFee, marketAverage);

    const result: FeeAnalysis = {
      management_fee_percentage: managementFee,
      premium_fee: parsedAnalysis.premium_fee,
      asset_fee: parsedAnalysis.asset_fee,
      monthly_cost: parsedAnalysis.monthly_cost || 0,
      market_average: marketAverage,
      is_high_fee: managementFee > marketAverage,
      lifetime_loss_30_years: lifetimeLoss,
      fee_breakdown: parsedAnalysis.fee_breakdown
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("[SERVER ERROR]", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Internal Error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function calculateLoss(userFee: number, marketFee: number): number {
  const diff = (userFee - marketFee) / 100 / 12;
  if (diff <= 0) return 0;
  
  let balance = 50000;
  const contribution = 500;
  for (let i = 0; i < 360; i++) {
    balance = (balance + contribution) * (1 - diff);
  }
  return Math.round(50000 + (500 * 360) * (userFee/100) * 15); // הערכה גסה של הפסד ריבית דריבית
}