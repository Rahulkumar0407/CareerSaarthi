"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Bot, User as UserIcon, ChevronsRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";

interface FaqItem {
  question: string;
  answer: React.ReactNode;
}

interface ChatMessage {
  id: number;
  type: "bot" | "user";
  content: React.ReactNode;
}

// Message ids are only used as React keys; a module counter keeps them stable
// without reading the clock during render.
let messageId = 2;
const nextMessageId = () => {
  messageId += 1;
  return messageId;
};

const linkClass = "text-primary underline underline-offset-4";

// Fixed help topics. There is no model call behind this view: every answer
// below is written out by hand.
const faqs: Record<string, FaqItem[]> = {
  "Getting started": [
    {
      question: "What is CareerSaarthi?",
      answer:
        "CareerSaarthi is a career workspace. It helps you build resumes, compare them with job descriptions, rehearse interviews, and plan your path to a role.",
    },
    {
      question: "How do I build a resume?",
      answer: (
        <>
          You can start creating a new resume by visiting the{" "}
          <Link href="/resume-builder" className={linkClass}>
            Resume Builder
          </Link>{" "}
          page. The builder walks you through each section in order.
        </>
      ),
    },
    {
      question: "Where can I complete my profile?",
      answer: (
        <>
          Your profile feeds the recommendations elsewhere in the app. You can fill it out on
          the{" "}
          <Link href="/profile" className={linkClass}>
            Profile page
          </Link>
          .
        </>
      ),
    },
  ],
  "Features explained": [
    {
      question: "How does the Resume Analyzer work?",
      answer: (
        <>
          The{" "}
          <Link href="/resume-analyzer" className={linkClass}>
            Resume Analyzer
          </Link>{" "}
          compares your resume with a specific job description, reports a match score, and
          lists keywords the posting uses that your resume does not.
        </>
      ),
    },
    {
      question: "What is the Career Explorer?",
      answer: (
        <>
          The{" "}
          <Link href="/career-explorer" className={linkClass}>
            Career Explorer
          </Link>{" "}
          turns a target field into a roadmap with milestones and learning resources.
        </>
      ),
    },
    {
      question: "How can I practise for interviews?",
      answer: (
        <>
          Head to{" "}
          <Link href="/interview-prep" className={linkClass}>
            Interview Preparation
          </Link>
          . A simulated interviewer asks role-specific questions, and the session ends with a
          labelled feedback report.
        </>
      ),
    },
  ],
  Troubleshooting: [
    {
      question: "Why is a page taking a long time to load?",
      answer:
        "Some pages wait on a model response, which can take several seconds. If a page stays stuck, open the browser console and check whether the request to /api/ai/generate failed.",
    },
    {
      question: "How do I contact support?",
      answer:
        "This build has no support inbox connected. If you are running the project yourself, check the README for setup help before filing an issue.",
    },
  ],
};

export default function AIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      type: "bot",
      content:
        "Hello. This assistant answers from a fixed set of help topics. Pick a question below to see the answer.",
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handlePromptClick = (question: string, answer: React.ReactNode) => {
    const userMessage: ChatMessage = {
      id: nextMessageId(),
      type: "user",
      content: question,
    };
    const botResponse: ChatMessage = {
      id: nextMessageId(),
      type: "bot",
      content: answer,
    };
    setMessages((previous) => [...previous, userMessage, botResponse]);
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Your personal career assistant"
        description="Get guidance on resumes, interviews, and career decisions."
      />

      <div className="flex h-[min(640px,72vh)] min-h-[440px] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">
        <div
          className="flex-1 overflow-y-auto p-4 sm:p-6"
          role="log"
          aria-live="polite"
          aria-label="Assistant conversation"
        >
          <div className="space-y-5">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.type === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.type === "bot" && (
                  <span className="mt-1 flex size-8 flex-shrink-0 items-center justify-center rounded-full border border-border bg-secondary">
                    <Bot className="size-4 text-muted-foreground" aria-hidden="true" />
                  </span>
                )}
                <div
                  className={`max-w-[85%] rounded-lg px-4 py-3 ${
                    message.type === "user"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-secondary text-secondary-foreground"
                  }`}
                >
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </div>
                </div>
                {message.type === "user" && (
                  <span className="mt-1 flex size-8 flex-shrink-0 items-center justify-center rounded-full border border-border bg-secondary">
                    <UserIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                  </span>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="border-t border-border bg-secondary/30 p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(faqs).map(([category, questions]) => (
              <div key={category}>
                <h2 className="rule-label mb-2">{category}</h2>
                <div className="space-y-1.5">
                  {questions.map((q) => (
                    <Button
                      key={q.question}
                      type="button"
                      variant="outline"
                      onClick={() => handlePromptClick(q.question, q.answer)}
                      className="h-auto w-full justify-start gap-2 whitespace-normal rounded-md px-3 py-2 text-left text-sm font-normal"
                    >
                      <ChevronsRight
                        className="size-4 flex-shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span>{q.question}</span>
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
