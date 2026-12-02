import React from "react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Briefcase,
  FileText,
  Lightbulb,
  Target,
  Timer,
  TrendingUp,
  Users,
  WifiOff,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";

const strategyData = [
  {
    title: "Effective resume building",
    description:
      "Craft a resume that stands out to recruiters and hiring managers. Learn how to highlight your skills, experience, and achievements to make a strong first impression.",
    icon: "FileText",
    points: [
      "Use action verbs to describe your accomplishments.",
      "Tailor your resume for each job application.",
      "Quantify your achievements with numbers and data.",
      "Keep your resume concise and easy to read.",
    ],
  },
  {
    title: "Networking for success",
    description:
      "Build meaningful professional connections that can open doors to new opportunities. Discover how to network effectively both online and in person.",
    icon: "Users",
    points: [
      "Attend industry events and conferences.",
      "Leverage LinkedIn to connect with professionals in your field.",
      "Conduct informational interviews to learn from others.",
      "Follow up with new connections to maintain relationships.",
    ],
  },
  {
    title: "Mastering the interview",
    description:
      "Prepare for interviews with confidence. Learn how to answer common interview questions, ask insightful questions, and showcase your qualifications.",
    icon: "Briefcase",
    points: [
      "Research the company and the role beforehand.",
      "Practise answering behavioural questions using the STAR method.",
      "Prepare a list of questions to ask the interviewer.",
      "Send a thank-you note after the interview.",
    ],
  },
  {
    title: "Developing in-demand skills",
    description:
      "Stay competitive in the job market by continuously developing new skills. Identify the skills that are in high demand in your industry and create a plan to acquire them.",
    icon: "TrendingUp",
    points: [
      "Take online courses and tutorials.",
      "Work on personal projects to apply your skills.",
      "Earn certifications to validate your expertise.",
      "Seek out opportunities for hands-on experience.",
    ],
  },
  {
    title: "Building a personal brand",
    description:
      "Define and communicate your unique value proposition. Learn how to build a strong personal brand that attracts opportunities and establishes you as an expert in your field.",
    icon: "Target",
    points: [
      "Create a professional website or portfolio.",
      "Share your knowledge on social media and blogs.",
      "Speak at events and conferences.",
      "Network with other professionals in your industry.",
    ],
  },
  {
    title: "A continuous learning mindset",
    description:
      "Embrace a mindset of lifelong learning to stay relevant and adaptable in an ever-changing world. Cultivate curiosity and a passion for acquiring new knowledge.",
    icon: "BookOpen",
    points: [
      "Read books, articles, and industry publications.",
      "Listen to podcasts and watch educational videos.",
      "Attend workshops and seminars.",
      "Seek feedback and learn from your mistakes.",
    ],
  },
  {
    title: "Pomodoro technique",
    description:
      "Boost productivity by working in short, focused bursts. The Pomodoro Technique involves working in intervals called Pomodoros, with breaks in between.",
    icon: "Timer",
    points: [
      "Set a timer for 25 minutes and focus on one task.",
      "Take a 5-minute break after each interval.",
      "Repeat this cycle four times, then take a longer 15–30 minute break.",
    ],
  },
  {
    title: "Mindfulness meditation",
    description:
      "Improve focus and reduce stress through mindfulness. Meditation helps you stay present and develop better focus by observing your thoughts without judgment.",
    icon: "Brain",
    points: [
      "Find a quiet place and sit comfortably.",
      "Close your eyes and focus on your breath.",
      "When your mind wanders, gently bring it back to your breath.",
      "Practise daily for 5–10 minutes, gradually increasing the duration.",
    ],
  },
  {
    title: "Digital detox",
    description:
      "Enhance productivity by limiting screen time. A digital detox means consciously reducing screen time to minimise distractions and improve focus.",
    icon: "WifiOff",
    points: [
      "Set specific times for checking email and social media.",
      "Use apps or tools to track and limit screen time.",
      "Create phone-free zones, like the bedroom or dining area.",
      "Engage in offline activities, such as reading or outdoor sports.",
    ],
  },
];

const iconMap: Record<string, LucideIcon> = {
  FileText,
  Users,
  Briefcase,
  TrendingUp,
  Target,
  BookOpen,
  Timer,
  Brain,
  WifiOff,
};

const StrategyCard = ({ item }: { item: (typeof strategyData)[number] }) => {
  const Icon = iconMap[item.icon] ?? Lightbulb;

  return (
    <Card className="h-full gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary">
          <Icon className="size-5 text-primary" aria-hidden="true" />
        </span>
        <h3 className="text-base font-semibold tracking-tight text-foreground">{item.title}</h3>
      </div>

      <p className="mb-4 flex-1 text-sm leading-relaxed text-muted-foreground">
        {item.description}
      </p>

      <ul className="space-y-2">
        {item.points.map((point) => (
          <li key={point} className="flex gap-2 text-sm leading-relaxed text-foreground">
            <ArrowRight
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default function Strategies() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Career strategies"
        description="Practical habits for applications, interviews, and the work in between. No account is needed to read any of it."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {strategyData.map((item) => (
          <StrategyCard key={item.title} item={item} />
        ))}
      </div>
    </div>
  );
}
