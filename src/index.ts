export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  DEEPSEEK_API_KEY?: string;
  DEEPSEEK_MODEL?: string;
  QWEN_API_KEY?: string;
  QWEN_MODEL?: string;
  QWEN_BASE_URL?: string;
  MAX_TOKENS?: string;
  APP_PASSWORD?: string;
}
const CORS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: CORS });
const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();

function safeText(value: unknown, max = 30000): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}
function routeId(path: string, prefix: string): string | null {
  const m = path.match(new RegExp("^/api/" + prefix + "/([a-f0-9-]{36})$","i"));
  return m?.[1] ?? null;
}
async function safeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b))
  ]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
async function providerCall(env: Env, provider: string, messages: Array<{role:string;content:string}>) {
  let base = "", key = "", model = "";
  if (provider === "deepseek") {
    base = "https://api.deepseek.com";
    key = env.DEEPSEEK_API_KEY || "";
    model = env.DEEPSEEK_MODEL || "deepseek-flash";
  } else if (provider === "qwen") {
    base = (env.QWEN_BASE_URL || "").replace(/\/+$/,"");
    key = env.QWEN_API_KEY || "";
    model = env.QWEN_MODEL || "qwen-plus";
  } else {
    throw new Error("Model không hợp lệ.");
  }
  if (!key) throw new Error("Chưa cấu hình API Key cho " + provider + " trên Cloudflare.");
  if (!base) throw new Error("Chưa cấu hình QWEN_BASE_URL.");
  const resp = await fetch(base + "/chat/completions", {
    method: "POST",
    headers: { "Authorization": "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages,
      stream: false,
      ...(Number(env.MAX_TOKENS) > 0 ? { max_tokens: Number(env.MAX_TOKENS) } : {})
    })
  });
  const raw = await resp.text();
  let data: any;
  try { data = JSON.parse(raw); } catch { data = { error: { message: raw.slice(0,1000) } }; }
  if (!resp.ok) {
    const detail = data?.error?.message || data?.message || ("HTTP " + resp.status);
    throw new Error("Nhà cung cấp AI trả lỗi: " + detail);
  }
  return {
    text: data?.choices?.[0]?.message?.content ?? "",
    model: data?.model || model,
    usage: data?.usage || null
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    if (!path.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (request.method === "OPTIONS") return new Response(null, {headers:CORS});
    // Cổng mật khẩu: không đặt APP_PASSWORD thì từ chối toàn bộ API (an toàn mặc định).
    if (!env.APP_PASSWORD) return json({error:"Chưa cấu hình APP_PASSWORD trên Cloudflare."},503);
    const given = request.headers.get("x-app-password") || "";
    if (!(await safeEqual(given, env.APP_PASSWORD))) return json({error:"Sai hoặc thiếu mật khẩu."},401);

    try {
      if (path === "/api/health" && request.method === "GET") {
        return json({ ok:true, app:"CAD AI Private", date:now() });
      }

      if (path === "/api/history" && request.method === "GET") {
        const rows = await env.DB.prepare(
          "SELECT c.id,c.title,c.created_at,c.updated_at," +
          "(SELECT COUNT(*) FROM messages m WHERE m.conversation_id=c.id) AS message_count " +
          "FROM conversations c ORDER BY c.updated_at DESC LIMIT 200"
        ).all();
        return json({ conversations: rows.results || [] });
      }

      if (path === "/api/history" && request.method === "POST") {
        const body:any = await request.json();
        const cid = id(), stamp = now();
        const title = safeText(body.title, 120) || "Cuộc trò chuyện mới";
        await env.DB.prepare(
          "INSERT INTO conversations(id,title,created_at,updated_at) VALUES(?,?,?,?)"
        ).bind(cid,title,stamp,stamp).run();
        return json({ id:cid,title,created_at:stamp,updated_at:stamp },201);
      }

      const historyId = routeId(path,"history");
      if (historyId && request.method === "GET") {
        const conversation = await env.DB.prepare(
          "SELECT id,title,created_at,updated_at FROM conversations WHERE id=?"
        ).bind(historyId).first();
        if (!conversation) return json({error:"Không tìm thấy hội thoại."},404);
        const rows = await env.DB.prepare(
          "SELECT id,role,content,model,created_at FROM messages WHERE conversation_id=? ORDER BY created_at ASC"
        ).bind(historyId).all();
        return json({ conversation, messages: rows.results || [] });
      }
      if (historyId && request.method === "PATCH") {
        const body:any = await request.json();
        const title = safeText(body.title,120).trim();
        if (!title) return json({error:"Tiêu đề không được để trống."},400);
        await env.DB.prepare("UPDATE conversations SET title=?,updated_at=? WHERE id=?")
          .bind(title,now(),historyId).run();
        return json({ok:true});
      }
      if (historyId && request.method === "DELETE") {
        await env.DB.prepare("DELETE FROM messages WHERE conversation_id=?").bind(historyId).run();
        await env.DB.prepare("DELETE FROM conversations WHERE id=?").bind(historyId).run();
        return json({ok:true});
      }

      if (path === "/api/chat" && request.method === "POST") {
        const body:any = await request.json();
        const provider = body.provider === "qwen" ? "qwen" : "deepseek";
        const conversationId = safeText(body.conversationId,50);
        const userText = safeText(body.message,30000).trim();
        const history = Array.isArray(body.history) ? body.history.slice(-20).map((m:any)=>({
          role: m.role === "assistant" ? "assistant" : "user",
          content: safeText(m.content,30000)
        })) : [];
        const persist = body.persist !== false;
        if (!userText) return json({error:"Nội dung yêu cầu đang trống."},400);
        if (!conversationId) return json({error:"Thiếu mã hội thoại."},400);

        const exists = await env.DB.prepare("SELECT id FROM conversations WHERE id=?")
          .bind(conversationId).first();
        if (!exists) return json({error:"Hội thoại không tồn tại."},404);

        const system = {
          role:"system",
          content:"Bạn là trợ lý lập trình AutoLISP, ưu tiên AutoCAD LT 2025. Trả lời bằng tiếng Việt. Không tự nhận code đã chạy thành công nếu chưa được kiểm thử trong AutoCAD. Khi sửa code, giữ nguyên chức năng hiện có trừ khi người dùng yêu cầu thay đổi. Luôn đặt toàn bộ code AutoLISP hoàn chỉnh trong đúng MỘT khối ```lisp ... ```, phần giải thích ngắn để bên ngoài khối. Kiểm tra dữ liệu đầu vào, bắt lỗi bằng vl-catch-all-apply khi cần, kiểm tra cặp ngoặc trước khi trả lời. Dùng tiếng Việt không dấu trong chuỗi hiển thị (princ, prompt, alert) và comment để tránh lỗi mã hóa khi nạp file .lsp."
        };
        const result = await providerCall(env,provider,[system,...history,{role:"user",content:userText}]);
        const stamp = now();

        if (persist) {
          const count = await env.DB.prepare(
            "SELECT COUNT(*) AS n FROM messages WHERE conversation_id=?"
          ).bind(conversationId).first<{n:number}>();
          if (!count || count.n === 0) {
            const title = userText.replace(/\s+/g," ").slice(0,72) || "Cuộc trò chuyện mới";
            await env.DB.prepare("UPDATE conversations SET title=?,updated_at=? WHERE id=?")
              .bind(title,stamp,conversationId).run();
          } else {
            await env.DB.prepare("UPDATE conversations SET updated_at=? WHERE id=?")
              .bind(stamp,conversationId).run();
          }
          await env.DB.batch([
            env.DB.prepare("INSERT INTO messages(id,conversation_id,role,content,model,created_at) VALUES(?,?,?,?,?,?)")
              .bind(id(),conversationId,"user",userText,provider,stamp),
            env.DB.prepare("INSERT INTO messages(id,conversation_id,role,content,model,created_at) VALUES(?,?,?,?,?,?)")
              .bind(id(),conversationId,"assistant",result.text,result.model,now())
          ]);
        }
        return json({reply:result.text,model:result.model,usage:result.usage,persisted:persist});
      }
      return json({error:"API route không tồn tại."},404);
    } catch (e:any) {
      return json({error:e?.message || "Lỗi máy chủ."},500);
    }
  }
};
