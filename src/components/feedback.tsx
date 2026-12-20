import { useState, type FormEvent } from "react";

interface Props {
  locale: string;
  onClose: () => void;
}

export default function FeedbackModal({ locale, onClose }: Props) {
  const isZh = locale === "zh";
  const isTw = locale === "zh-tw";
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<"bug" | "feature_request" | "usability" | "other">("other");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: crypto.randomUUID(),
          message: message.trim(),
          email: email.trim(),
          locale,
          category,
          website: "",
        }),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="hk-modal-backdrop" role="dialog" aria-modal="true" aria-label={isZh ? "问题反馈" : "Feedback"}>
      <div className="hk-modal">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 style={{ fontSize: 18 }}>
            {isZh ? "提交反馈或纠错" : isTw ? "提交意見或回報錯誤" : "Send feedback or rate correction"}
          </h2>
          <button type="button" className="hk-btn hk-btn-outline hk-btn-sm" onClick={onClose}>
            {isZh ? "关闭" : isTw ? "關閉" : "Close"}
          </button>
        </div>
        {status === "sent" ? (
          <div>
            <p className="hk-notice">
              {isZh
                ? "已收到您的反馈，我们会核查并更新对应费率记录。"
                : "Thanks — we received your note and will review the pricing record."}
            </p>
            <div style={{ marginTop: 14 }}>
              <button type="button" className="hk-btn hk-btn-primary" onClick={onClose}>
                {isZh ? "返回页面" : "Done"}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="hk-form">
            <div className="hk-field">
              <label htmlFor="hk-fb-cat">{isZh ? "反馈类型" : "Topic"}</label>
              <div className="hk-select-wrap">
                <select
                  id="hk-fb-cat"
                  className="hk-select"
                  style={{ width: "100%" }}
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                >
                  <option value="bug">{isZh ? "价格或链接有误" : "Outdated price / broken link"}</option>
                  <option value="feature_request">{isZh ? "建议补充新产品" : "Suggest a tool"}</option>
                  <option value="usability">{isZh ? "页面体验问题" : "Usability"}</option>
                  <option value="other">{isZh ? "其他建议" : "Other"}</option>
                </select>
                <i className="ri-arrow-down-s-line" aria-hidden="true" />
              </div>
            </div>
            <div className="hk-field">
              <label htmlFor="hk-fb-msg">{isZh ? "具体说明" : "Message"}</label>
              <textarea
                id="hk-fb-msg"
                className="hk-textarea"
                rows={4}
                required
                minLength={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={isZh ? "请填写工具名称、官方报价页地址或遇到的问题..." : "Share tool name, official pricing URL, or issue details..."}
              />
            </div>
            <div className="hk-field">
              <label htmlFor="hk-fb-email">{isZh ? "联系邮箱（选填）" : "Email (optional)"}</label>
              <input
                id="hk-fb-email"
                type="email"
                className="hk-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </div>
            {status === "error" && (
              <p style={{ margin: 0, color: "#9c3c1e", fontSize: 13 }}>
                {isZh ? "提交失败，请稍后重试。" : "Could not send feedback. Please try again."}
              </p>
            )}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" className="hk-btn hk-btn-outline" onClick={onClose}>
                {isZh ? "取消" : "Cancel"}
              </button>
              <button type="submit" className="hk-btn hk-btn-primary" disabled={status === "sending"}>
                {status === "sending" ? (isZh ? "提交中..." : "Sending...") : isZh ? "提交反馈" : "Send feedback"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
