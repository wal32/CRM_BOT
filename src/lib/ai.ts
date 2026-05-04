import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("GEMINI_API_KEY is not set in environment variables.");
}

export const genAI = new GoogleGenAI({ apiKey: apiKey || "" });

export async function getAIChatResponse(chatHistory: any[], systemInstruction: string) {
  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: chatHistory,
      config: {
        systemInstruction: systemInstruction,
      },
    });
    return response.text || "Desculpe, não consegui processar sua solicitação.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Erro ao contatar a IA.";
  }
}

export async function suggestLeadStage(lead: any, messages: any[], stages: any[]) {
  try {
    const context = `
      Você é um especialista em vendas. Analise o histórico de conversas e as informações do lead para sugerir o próximo estágio no funil de vendas.
      
      ESTÁGIOS DISPONÍVEIS:
      ${stages.map((s, i) => `${i + 1}. ${s.name}`).join('\n')}
      
      INFORMAÇÕES DO LEAD:
      Nome: ${lead.name}
      Empresa: ${lead.company}
      Valor Potencial Estimado: R$ ${lead.potential_value || 0}
      Status Atual: ${lead.status}
      
      IMPORTANTE: Considere o 'Valor Potencial Estimado' ao priorizar o avanço do lead. Leads com valores maiores podem precisar de atenção mais rápida ou estágios mais avançados se houver sinais de interesse.
      
      HISTÓRICO DE CONVERSAS:
      ${messages.map(m => `${m.sender.toUpperCase()}: ${m.message}`).join('\n')}
      
      RESPOSTA: Responda APENAS com o NOME EXATO do estágio sugerido e um breve motivo (máximo 15 palavras).
      Exemplo: "Qualificação - O lead demonstrou interesse real no produto e perguntou sobre valores."
    `;

    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: context }] }],
    });

    return response.text || "Não foi possível sugerir um estágio.";
  } catch (error) {
    console.error("AI Suggestion Error:", error);
    return "Erro na sugestão da IA.";
  }
}
