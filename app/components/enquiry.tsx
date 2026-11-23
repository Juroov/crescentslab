"use client";

import { useEffect, useState } from "react";
import { perfumes } from "../perfumes";

export function Enquiry() {
  const [scent, setScent] = useState("");
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    function choose(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const id = event.target.closest<HTMLElement>("[data-enquire]")?.dataset.enquire;
      if (id) {
        setScent(id);
        setStatus("");
        setDraft("");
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
      setStatus("Enquiry copied. Paste it into a message to share it.");
    } catch {
      setDraft(text);
      setStatus("Select and copy your enquiry below.");
    }
  }

  return (
    <form className="enquiry" onSubmit={copyEnquiry}>
      <label htmlFor="enquiry-scent">Which scent?</label>
      <select id="enquiry-scent" value={scent} onChange={(event) => setScent(event.target.value)}>
        <option value="">General enquiry</option>
        {perfumes.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
      </select>
      <label htmlFor="enquiry-message">Your message <span>(optional)</span></label>
      <textarea id="enquiry-message" rows={3} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about a scent, availability, or gifting…" />
      <button className="button button--light" type="submit">Copy enquiry <span aria-hidden="true">↗</span></button>
      <p className="enquiry-status" role="status">{status}</p>
      {draft && <textarea className="enquiry-draft" readOnly value={draft} aria-label="Enquiry to copy" onFocus={(event) => event.currentTarget.select()} />}
    </form>
  );
}
