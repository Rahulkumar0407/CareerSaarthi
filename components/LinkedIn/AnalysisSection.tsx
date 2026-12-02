"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronDown,
    AlertTriangle,
    CheckCircle2,
    Layers,
    ArrowRight,
    Type,
    Smile,
    Briefcase,
    Target,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export interface LinkedInHeadlineAnalysis {
    score: number;
    current: string;
    analysis: string;
    suggestions: string[];
}

export interface LinkedInAboutAnalysis {
    score: number;
    current: string;
    analysis: string;
    buzzwords: string[];
    suggestion: string;
}

export interface LinkedInExperienceItem {
    role: string;
    original: string;
    improved: string;
    impact: string;
}

export interface LinkedInAnalysisSections {
    headline: LinkedInHeadlineAnalysis;
    about: LinkedInAboutAnalysis;
    experience: { score: number; items: LinkedInExperienceItem[] };
    skills: { gapAnalysis: string[]; topSkills: string[] };
}

interface AnalysisSectionProps {
    data: LinkedInAnalysisSections;
}

const scoreText = (score: number) =>
    score >= 80 ? 'text-success' : 'text-warning';

const AnalysisSection = ({ data }: AnalysisSectionProps) => {
    const [openSection, setOpenSection] = useState<string | null>('headline');

    const sections = [
        {
            id: 'headline',
            label: 'Headline',
            icon: Type,
            score: data.headline.score,
            content: (
                <div className="space-y-4">
                    <div className="rounded-md border border-border p-4">
                        <p className="rule-label">Current headline</p>
                        <p className="mt-2 text-sm text-foreground">“{data.headline.current}”</p>
                    </div>
                    <div className="flex gap-3 rounded-md border border-warning/30 bg-warning/5 p-4">
                        <AlertTriangle className="size-5 shrink-0 text-warning" aria-hidden />
                        <p className="text-sm leading-relaxed text-foreground/90">{data.headline.analysis}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {data.headline.suggestions.map((suggestion, index) => (
                            <Badge key={index} variant="outline" className="gap-1.5 py-1 font-normal">
                                <CheckCircle2 className="size-3 text-success" aria-hidden />
                                {suggestion}
                            </Badge>
                        ))}
                    </div>
                </div>
            ),
        },
        {
            id: 'about',
            label: 'About',
            icon: Smile,
            score: data.about.score,
            content: (
                <div className="space-y-4">
                    <div className="rounded-md border border-border p-4">
                        <p className="rule-label">Current summary</p>
                        <p className="mt-2 text-sm leading-relaxed text-foreground">“{data.about.current}”</p>
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="rounded-md border border-destructive/25 bg-destructive/5 p-4">
                            <h5 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-destructive">
                                <AlertTriangle className="size-3.5" aria-hidden />
                                Buzzwords found
                            </h5>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                                {data.about.buzzwords.map((word, index) => (
                                    <Badge key={index} variant="outline" className="border-destructive/25 font-normal text-destructive">
                                        {word}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                        <div className="rounded-md border border-success/25 bg-success/5 p-4">
                            <h5 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-success">
                                <CheckCircle2 className="size-3.5" aria-hidden />
                                Suggestion
                            </h5>
                            <p className="mt-2 text-sm text-foreground/90">{data.about.suggestion}</p>
                        </div>
                    </div>
                </div>
            ),
        },
        {
            id: 'experience',
            label: 'Experience bullets',
            icon: Briefcase,
            score: data.experience.score,
            content: (
                <div className="space-y-3">
                    {data.experience.items.map((item, index) => (
                        <Card key={index} className="gap-0 rounded-2xl border border-border bg-background p-5">
                            <div className="flex items-center justify-between gap-3">
                                <h4 className="text-sm font-semibold text-foreground">{item.role}</h4>
                                <Badge
                                    variant="outline"
                                    className={`font-normal ${
                                        item.impact === 'High'
                                            ? 'border-success/30 text-success'
                                            : 'text-muted-foreground'
                                    }`}
                                >
                                    {item.impact} impact
                                </Badge>
                            </div>
                            <div className="mt-3 space-y-2">
                                <p className="text-sm text-muted-foreground line-through">“{item.original}”</p>
                                <div className="flex items-start gap-2 rounded-md border border-dashed border-success/30 p-3">
                                    <ArrowRight className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                                    <p className="text-sm leading-relaxed text-foreground">“{item.improved}”</p>
                                </div>
                            </div>
                        </Card>
                    ))}
                    {data.experience.items.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No experience bullets found in this export.</p>
                    ) : null}
                </div>
            ),
        },
        {
            id: 'skills',
            label: 'Skills gap',
            icon: Target,
            score: 0,
            content: (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <h4 className="rule-label">Top skills in your profile</h4>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {data.skills.topSkills.map((skill, index) => (
                                <Badge key={index} variant="secondary" className="font-normal">{skill}</Badge>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h4 className="rule-label">Missing for the next level</h4>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {data.skills.gapAnalysis.map((skill, index) => (
                                <Badge key={index} variant="outline" className="gap-1 border-warning/30 font-normal text-warning">
                                    <Layers className="size-3" aria-hidden />
                                    {skill}
                                </Badge>
                            ))}
                        </div>
                    </div>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-3">
            {sections.map((section) => {
                const isOpen = openSection === section.id;
                return (
                    <div key={section.id} className="overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">
                        <button
                            type="button"
                            onClick={() => setOpenSection(isOpen ? null : section.id)}
                            aria-expanded={isOpen}
                            className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <span className={`flex size-9 shrink-0 items-center justify-center rounded-md border ${
                                    isOpen ? 'border-primary/30 bg-primary/10 text-primary' : 'border-border bg-secondary text-muted-foreground'
                                }`}>
                                    <section.icon className="size-4" aria-hidden />
                                </span>
                                <span className="min-w-0">
                                    <span className={`block text-sm font-semibold ${isOpen ? 'text-foreground' : 'text-foreground/80'}`}>
                                        {section.label}
                                    </span>
                                    {section.score > 0 ? (
                                        <span className={`text-xs ${scoreText(section.score)}`}>
                                            Section strength: {section.score}%
                                        </span>
                                    ) : null}
                                </span>
                            </div>
                            <ChevronDown className={`size-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                        </button>

                        <AnimatePresence>
                            {isOpen ? (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.25 }}
                                >
                                    <div className="border-t border-border px-5 pb-5 pt-4">
                                        {section.content}
                                    </div>
                                </motion.div>
                            ) : null}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
};

export default AnalysisSection;
