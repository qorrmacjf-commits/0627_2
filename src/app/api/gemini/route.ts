import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    // 클라이언트로부터 관찰 일지 텍스트를 받습니다.
    const { observationText } = await req.json();

    if (!observationText) {
      return NextResponse.json({ error: "관찰 내용이 제공되지 않았습니다." }, { status: 400 });
    }

    // 환경 변수에서 API 키를 가져옵니다. (안전하게 서버에서만 접근)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Gemini API 키가 환경 변수에 설정되지 않았습니다." }, { status: 500 });
    }

    // Gemini AI 모델 초기화
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    // AI에게 전달할 프롬프트 (요청 지시문)
    const prompt = `
당신은 20년 경력의 따뜻하고 통찰력 있는 초등학교 수석 교사입니다. 
다음은 담당 교사가 작성한 특정 학생의 오늘 하루 관찰 일지입니다. 

[교사의 관찰 기록]
${observationText}

이 기록을 바탕으로 다음 세 가지 항목으로 나누어 분석 및 조언을 작성해주세요. 
말투는 후배 교사에게 조언하듯 친절하고 전문적이며 따뜻한 경어체(~해요, ~습니다)를 사용해주세요.

1. 📌 핵심 행동 요약: (교사의 기록을 객관적이고 간결하게 1~2줄로 요약)
2. ✨ 긍정적 측면 및 잠재력: (학생의 행동에서 발견할 수 있는 장점이나 긍정적인 신호 칭찬)
3. 💡 수석 교사의 지도 조언: (이 학생을 앞으로 어떻게 지도하면 좋을지, 구체적이고 실질적인 교육적 팁 제공)
`;

    // AI에게 콘텐츠 생성 요청
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // 결과를 클라이언트로 반환
    return NextResponse.json({ result: responseText });
    
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({ error: "AI 분석 중 오류가 발생했습니다: " + error.message }, { status: 500 });
  }
}
