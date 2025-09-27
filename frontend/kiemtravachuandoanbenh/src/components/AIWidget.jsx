// frontend/src/components/AIWidget.jsx
import { useEffect, useRef, useState } from "react";
import { apiAskGemini } from "../api/ai";
import { FiMessageCircle, FiX, FiSend, FiLoader, FiTrash2 } from "react-icons/fi";

const LS_KEY = "ai_widget_history_v3"; // bump key để clear history cũ

/* ============== helpers ============== */
function loadLS() {
  try {
    const raw = localStorage.getItem(LS_KEY) || "[]";
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}
function saveLS(v) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(v || [])); } catch { /* noop */ }
}
function stripCodeFence(s = "") {
  let t = String(s).trim();
  if (t.startsWith("```")) {
    t = t.replace(/^```[a-zA-Z0-9_-]*\s*/i, "");
    if (t.endsWith("```")) t = t.slice(0, -3);
  }
  t = t.replace(/^\s*json\s*:\s*/i, "").trim();
  return t;
}
function normalize(s = "") {
  return String(s)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.?!…\s]+$/g, "")
    .trim();
}
function parseAiPayload(data) {
  const out = { answer: "", followups: [] };

  if (typeof data?.answer === "string") out.answer = data.answer;

  // data có thể là JSON string có trường answer/followups
  if (!out.answer && typeof data === "string") {
    const text = stripCodeFence(data);
    try {
      const j = JSON.parse(text);
      if (typeof j?.answer === "string") out.answer = j.answer;
      if (Array.isArray(j?.followups)) out.followups = j.followups;
      if (!out.answer) out.answer = text;
    } catch { out.answer = text; }
  }

  out.answer = String(out.answer || "").trim();
  out.followups = (out.followups || [])
    .map((x) => String(x || "").trim())
    .filter(Boolean);
  if (!out.answer) {
    out.answer =
      "Mình chưa đủ dữ kiện. Bạn mô tả rõ thời gian, vị trí, mức độ, yếu tố làm nặng/giảm và triệu chứng kèm theo nhé.";
  }
  if (out.followups.length > 4) out.followups = out.followups.slice(0, 4);
  return out;
}
function dedupeFollowups(newQs, msgs) {
  const asked = new Set(
    msgs
      .flatMap((m) => (m.role === "assistant" && Array.isArray(m.followups) ? m.followups : []))
      .map(normalize)
  );
  const seen = new Set();
  const result = [];
  for (const q of newQs || []) {
    const nq = normalize(q);
    if (!nq || asked.has(nq) || seen.has(nq)) continue;
    seen.add(nq);
    result.push(q);
  }
  return result;
}

/* ============== component ============== */
export default function AIWidget({ hidden }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState(loadLS());   // [{role:"user|assistant", content, followups?}]
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    window.__openAIWidget = () => setOpen(true);
    return () => { try { delete window.__openAIWidget; } catch {AIWidget} };
  }, []);
  useEffect(() => saveLS(msgs), [msgs]);
  useEffect(() => { endRef.current?.scrollIntoView?.({ behavior: "smooth" }); }, [msgs, open]);

  async function send(text) {
    let content = typeof text === "string" ? text : input;
    content = (content || "").trim();
    if (!content || busy) return;

    // tránh spam cùng một câu user vừa gửi
    const lastUser = [...msgs].reverse().find((m) => m.role === "user");
    if (lastUser && normalize(lastUser.content) === normalize(content)) return;

    const history = msgs.slice(-10).map((m) => ({ role: m.role, content: m.content }));
    setBusy(true);
    setMsgs((m) => m.concat([{ role: "user", content }]));
    setInput("");

    try {
      const { data } = await apiAskGemini(content, history);
      const parsed = parseAiPayload(data);
      const answer = stripCodeFence(parsed.answer);

      // lọc followups trùng từ toàn bộ lịch sử
      const uniqueFollow = dedupeFollowups(parsed.followups, msgs);

      setMsgs((m) => {
        const out = [...m];
     
        // Nếu câu trả lời y hệt response trước đó → chỉ gộp followups mới
        const prevAssistant = [...out].reverse().find((x) => x.role === "assistant");
        if (prevAssistant && normalize(prevAssistant.content) === normalize(answer)) {
          prevAssistant.followups = dedupeFollowups(
            [...(prevAssistant.followups || []), ...uniqueFollow],
            out
          );
          return out;
        }

        out.push({ role: "assistant", content: answer, followups: uniqueFollow });
        return out;
      });
    } catch  {
      setMsgs((m) =>
        m.concat([
          {
            role: "assistant",
            content:
              "Xin lỗi, hiện hệ thống đang bận hoặc gặp lỗi. Bạn thử gửi lại sau một chút nhé.",
          },
        ])
      );
    } finally {
      setBusy(false);
    }
  }

  // ⛔️ SỬA: không gửi thẳng q nữa; chỉ prefill & focus input để tránh lặp
  function clickFollowup(q) {
    if (busy) return;
    setInput(((q || "") + " ").trimStart());
    try { inputRef.current?.focus(); } catch { /* noop */ }
  }

  function clearChat() { setMsgs([]); saveLS([]); }
  if (hidden) return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-blue-600 text-white shadow-xl"
        >
          <FiMessageCircle /> Gợi ý cho tôi nào
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 w-[380px] max-h-[70vh] rounded-2xl bg-white shadow-2xl border flex flex-col">
          <div className="flex items-center justify-between px-3 py-2 border-b">
            <div className="font-semibold">Trợ lý AI</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearChat}
                className="text-gray-500 hover:text-red-600 p-2 rounded-lg"
                title="Xoá hội thoại"
              >
                <FiTrash2 />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-gray-500 hover:text-gray-800 p-2 rounded-lg"
                title="Đóng"
              >
                <FiX />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {msgs.length === 0 && (
              <div className="text-sm text-gray-500">
                Chào bạn! Để tôi có thể đưa ra những gợi ý phù hợp, bạn vui lòng mô tả rõ hơn về các triệu chứng mà bạn đang gặp phải nhé. Khi có thông tin về triệu chứng, tôi sẽ dễ dàng hỗ trợ bạn hơn.
                <br />
                Hỏi mình về triệu chứng, hoàn cảnh xuất hiện, mức độ và dấu hiệu đi kèm…
              </div>
            )}

            {msgs.map((m, i) => {
              const isUser = m.role === "user";
              return (
                <div key={i} className={"flex " + (isUser ? "justify-end" : "justify-start")}>
                  <div className={"px-3 py-2 rounded-2xl max-w-[80%] " + (isUser ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800")}>
                    {m.content}
                    {!isUser && Array.isArray(m.followups) && m.followups.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {m.followups.map((q, idx) => (
                          <button
                            type="button"
                            key={idx}
                            onClick={() => clickFollowup(q)}
                            className="text-xs bg-white border px-2 py-1 rounded-full hover:bg-gray-50"
                            title="Hỏi tiếp"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {busy && (
              <div className="text-gray-500 text-sm inline-flex items-center gap-2">
                <FiLoader className="animate-spin" /> Đang suy nghĩ…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            className="border-t p-2 flex items-center gap-2"
            onSubmit={(e) => { e.preventDefault(); send(); }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi…"
              className="flex-1 border rounded-xl px-3 py-2"
            />
            <button
              type="submit"
              disabled={busy || !(input || "").trim()}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-600 text-white disabled:bg-blue-400"
            >
              <FiSend/> Gửi
            </button>
          </form>
        </div>
      )}
    </>
  );
}
