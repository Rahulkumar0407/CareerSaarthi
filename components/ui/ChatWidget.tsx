"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Bot, User as UserIcon, Sparkles, ChevronsRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FaqItem {
  question: string;
  answer: React.ReactNode;
}

const faqs: Record<string, FaqItem[]> = {
  "Getting started": [
    {
      question: "What is CareerSaarthi?",
      answer:
        "CareerSaarthi is a career workspace. It helps you build and analyse a resume, prepare for interviews, and explore routes to a role.",
    },
    {
      question: "How do I build a resume?",
      answer: (
        <>
          You can start creating a new resume by visiting the{" "}
          <Link href="/resume-builder" className="text-primary underline underline-offset-4">
            Resume Builder
          </Link>{" "}
          page. Our builder will guide you step-by-step.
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
          <Link href="/resume-analyzer" className="text-primary underline underline-offset-4">
            Resume Analyzer
          </Link>{" "}
          compares your resume with a specific job description and reports where the two
          diverge.
        </>
      ),
    },
    {
      question: "What is the Career Explorer?",
      answer: (
        <>
          The{" "}
          <Link href="/career-explorer" className="text-primary underline underline-offset-4">
            Career Explorer
          </Link>{" "}
          turns a target role into a step-by-step plan, complete with learning resources.
        </>
      ),
    },
  ],
};

interface ChatMessage {
  id: number;
  type: "bot" | "user";
  content: React.ReactNode;
}

// React keys only; a module counter avoids reading the clock during render.
let messageId = 2;
const nextMessageId = () => {
  messageId += 1;
  return messageId;
};

interface ChatWidgetProps {
  onClose: () => void;
}

export default function ChatWidget({ onClose }: ChatWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      type: "bot",
      content: "Hello! How can I help you? Please select a prompt below.",
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handlePromptClick = (question: string, answer: React.ReactNode) => {
    const userMessage: ChatMessage = { id: nextMessageId(), type: "user", content: question };
    const botResponse: ChatMessage = { id: nextMessageId(), type: "bot", content: answer };
    setMessages([...messages, userMessage, botResponse]);
  };

  return (
    <div
      role="dialog"
      aria-label="CareerSaarthi assistant"
      className="fixed right-4 bottom-24 z-50 flex h-[70vh] max-h-[500px] w-full max-w-sm flex-col rounded-lg border border-border bg-card text-card-foreground shadow-lg sm:right-8"
    >
      <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-border p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
          </span>
          <h2 className="text-sm font-semibold tracking-tight text-foreground">AI Assistant</h2>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close assistant"
          className="text-muted-foreground"
        >
          <X className="size-4" />
        </Button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-2 text-sm ${message.type === "user" ? "justify-end" : "justify-start"}`}
          >
            {message.type === "bot" && (
              <span className="mt-1 flex size-7 flex-shrink-0 items-center justify-center rounded-full border border-border bg-secondary">
                <Bot className="size-4 text-muted-foreground" aria-hidden="true" />
              </span>
            )}
            <div
              className={`max-w-[85%] rounded-lg px-3 py-2 leading-relaxed ${
                message.type === "user"
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-secondary text-secondary-foreground"
              }`}
            >
              {message.content}
            </div>
            {message.type === "user" && (
              <span className="mt-1 flex size-7 flex-shrink-0 items-center justify-center rounded-full border border-border bg-secondary">
                <UserIcon className="size-4 text-muted-foreground" aria-hidden="true" />
              </span>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="max-h-48 overflow-y-auto border-t border-border p-4">
        <div className="space-y-3">
          {Object.entries(faqs).map(([category, questions]) => (
            <div key={category}>
              <h3 className="rule-label mb-2">{category}</h3>
              <div className="space-y-1.5">
                {questions.map((q) => (
                  <Button
                    key={q.question}
                    type="button"
                    variant="ghost"
                    onClick={() => handlePromptClick(q.question, q.answer)}
                    className="h-auto w-full justify-start gap-2 whitespace-normal rounded-md px-2 py-2 text-left text-sm font-normal text-foreground hover:bg-secondary"
                  >
                    <ChevronsRight className="size-4 flex-shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span>{q.question}</span>
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
