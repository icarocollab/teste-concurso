import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function explainQuestion(question: string, correctAnswer: string, userAnswer?: string) {
  const prompt = `
    Você é um professor especialista em concursos públicos. 
    Explique de forma didática e detalhada por que a alternativa "${correctAnswer}" é a correta para a seguinte questão:
    
    Questão: ${question}
    
    ${userAnswer ? `O aluno marcou a alternativa "${userAnswer}". Se estiver errada, explique o erro comum.` : ""}
    
    Forneça a explicação em formato Markdown, destacando pontos importantes e citando leis ou doutrinas se aplicável.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error explaining question:", error);
    return "Desculpe, não consegui gerar uma explicação no momento.";
  }
}

export async function generateNewQuestions(subject: string) {
  const prompt = `
    Gere 5 questões de múltipla escolha sobre o tema "${subject}" para concursos de nível superior.
    Retorne APENAS um JSON no seguinte formato:
    [
      {
        "text": "Texto da questão",
        "options": ["A", "B", "C", "D", "E"],
        "correctAnswer": 0, // índice da opção correta (0-4)
        "explanation": "Breve explicação inicial",
        "subject": "${subject}"
      }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error generating questions:", error);
    return [];
  }
}
