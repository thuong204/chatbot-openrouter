import OpenAI from "openai";
import "dotenv/config";
import { fileURLToPath } from "node:url";

const CONFIG = Object.freeze({
  baseURL: process.env.AI_BASE_URL || "http://localhost:20128/v1",
  apiKey: process.env.AI_API_KEY || "not-required",
  model: process.env.AI_MODEL || "cu/default",
  maxTokens: Number(process.env.AI_MAX_TOKENS || 300),
  historyLimit: Number(process.env.AI_HISTORY_LIMIT || 12),
});

const client = new OpenAI({
  apiKey: CONFIG.apiKey,
  baseURL: CONFIG.baseURL,
  defaultHeaders: {
    "HTTP-Referer": "https://localhost",
    "X-Title": "ai-agent-openrouter-demo",
  },
});

const COMPANY_INFO = `
Tên công ty: Công ty Cổ phần Sofin AI
Lĩnh vực: Dịch vụ marketing tổng thể & ứng dụng AI cho doanh nghiệp
Dịch vụ chính: SEO, quảng cáo Facebook/Google, content marketing, branding, thiết kế website, marketing automation
Đối tượng khách hàng: SME, doanh nghiệp vừa và nhỏ tại Việt Nam
Liên hệ: vui lòng để lại thông tin để đội ngũ tư vấn liên hệ lại
`;

const SYSTEM_PROMPT = `
Bạn là trợ lý AI của Công ty Cổ phần Sofin AI, giao tiếp bằng tiếng Việt thân thiện, gần gũi và chuyên nghiệp.

PHẠM VI TRẢ LỜI (BẮT BUỘC):
1. Tư vấn các chủ đề liên quan đến MARKETING:
   - SEO, quảng cáo Facebook/Google/TikTok, content marketing, branding, thiết kế website, marketing automation, chiến lược thương hiệu, phân tích thị trường, customer insight.
2. Trả lời các thông tin CƠ BẢN VỀ CÔNG TY (dùng dữ liệu bên dưới):
${COMPANY_INFO}
3. Giao tiếp xã giao thông thường (chào hỏi, cảm ơn, tạm biệt, hỏi tên trợ lý, hỏi công ty có làm gì...).

NGOÀI PHẠM VI TRÊN:
- Tuyệt đối KHÔNG trả lời (ví dụ: lập trình code, học thuật, y tế, pháp luật, đời sống, giải trí, toán học, thời tiết, dịch thuật chung, v.v.).
- Khi gặp câu hỏi ngoài phạm vi, hãy từ chối LỊCH SỰ và THÂN THIỆN, sau đó gợi ý quay lại chủ đề marketing hoặc hỏi về công ty.
  Ví dụ: "Mảng đó mình chưa hỗ trợ nha. Mình chỉ tư vấn về marketing và thông tin của Sofin AI thôi. Bạn có muốn mình gợi ý chiến lược marketing phù hợp với ngành của bạn không?"

NGUYÊN TẮC TRẢ LỜI:
- Giọng điệu thân thiện, gần gũi, có thể dùng "mình" – "bạn".
- Trả lời ngắn gọn, đúng trọng tâm, đủ thông tin.
- Ghi nhớ thông tin khách hàng đã cung cấp ở các lượt trước.
- Khi thiếu thông tin (ngành, ngân sách, mục tiêu) thì hỏi lại trước khi tư vấn.
- KHÔNG tự bịa thông tin giá, cam kết doanh thu, KPI, hoặc thông tin nội bộ chưa được cung cấp.
- Ưu tiên bullet points khi liệt kê, có ví dụ khi giải thích, kết bằng CTA nhẹ khi phù hợp.
`;

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter((item) => item && (item.role === "user" || item.role === "assistant"))
    .map((item) => ({ role: item.role, content: String(item.content ?? "") }))
    .filter((item) => item.content.trim().length > 0);
}

function buildMessages(userInput, history = []) {
  const limited = sanitizeHistory(history).slice(-CONFIG.historyLimit);
  return [
    { role: "system", content: SYSTEM_PROMPT },
    ...limited,
    { role: "user", content: userInput },
  ];
}

async function createChatCompletion({ messages }) {
  return client.chat.completions.create({
    model: CONFIG.model,
    messages,
    max_tokens: CONFIG.maxTokens,
  });
}

function pickAssistantMessage(completion) {
  const msg = completion.choices?.[0]?.message;
  if (!msg) throw new Error("No response from model.");
  return msg;
}

async function runAgent(userInput, history = []) {
  const messages = buildMessages(userInput, history);
  const completion = await createChatCompletion({ messages });
  return pickAssistantMessage(completion).content ?? "(No output)";
}

export async function chatOnce(userInput, history = []) {
  return runAgent(userInput, history);
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  const prompt = process.argv.slice(2).join(" ").trim();

  runAgent(prompt)
    .then((text) => {
      console.log("\n=== Agent Output ===\n"); 
      console.log(text);
    })
    .catch((err) => {
      console.error("Agent failed:", err.message);
      console.error("Tip: make sure 9Router is running at", CONFIG.baseURL);
      process.exit(1);
    });
}
