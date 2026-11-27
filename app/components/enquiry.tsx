"use client";

import { useEffect, useState } from "react";
import { perfumes } from "../perfumes";
import { Icon } from "./ui-icon";

export function Enquiry() {
  const [scent, setScent] = useState("");
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);

  function clearFeedback() {
    setCopied(false);
    setStatus("");
    setDraft("");
  }

  useEffect(() => {
    function choose(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const id = event.target.closest<HTMLElement>("[data-enquire]")?.dataset.enquire;
      if (id) {
        setScent(id);
        clearFeedback();
      }
    }
    document.addEventListener("click", choose);
    return () => document.removeEventListener("click", choose);
  }, []);

  async function copyEnquiry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const perfume = perfumes.find((entry) => entry.id === scent);
    const subject = perfume ? `I’d like to ask about ${perfume.name}.` : "I’d like to ask about Crescents Lab perfumes.";
    const text = ["Hello Crescents Lab,", subject, message.trim()].filter(Boolean).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setDraft("");
      setCopied(true);
      setStatus("Paste your enquiry into a message to share it.");
    } catch {
      setCopied(false);
      setDraft(text);
      setStatus("Select and copy your enquiry below.");
    }
  }

  return (
    <form className="enquiry" onSubmit={copyEnquiry}>
      <div className="form-field">
        <label htmlFor="enquiry-scent">Perfume</label>
        <select id="enquiry-scent" value={scent} onChange={(event) => { setScent(event.target.value); clearFeedback(); }}>
          <option value="">General enquiry</option>
          {perfumes.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
        </select>
      </div>
      <div className="form-field">
        <label htmlFor="enquiry-message">Message <span>Optional</span></label>
        <textarea id="enquiry-message" rows={4} value={message} onChange={(event) => { setMessage(event.target.value); clearFeedback(); }} placeholder="How can we help?" />
      </div>
      <div className="enquiry-actions">
        <button className="button button--primary" type="submit"><Icon name={copied ? "check" : "copy"} />{copied ? "Copied" : "Copy enquiry"}</button>
        <p className="enquiry-status" role="status">{status}</p>
      </div>
      {draft && <textarea className="enquiry-draft" readOnly value={draft} aria-label="Enquiry to copy" onFocus={(event) => event.currentTarget.select()} />}
    </form>
  );
}
