"use client";

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Briefcase, Building2, ChevronRight, Sparkles, BookOpen, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export interface InterviewConfig {
    jobTitle: string;
    company: string;
    experienceLevel: string;
    jobDescription: string;
}

type FieldName = keyof InterviewConfig;

interface InterviewSetupProps {
    onStart: (config: InterviewConfig) => void;
}

const EXPERIENCE_LEVELS = [
    { value: 'fresher', label: 'Fresher / Entry-level (0–1 yr)' },
    { value: 'junior', label: 'Junior (1–3 yrs)' },
    { value: 'mid', label: 'Mid-level (3–6 yrs)' },
    { value: 'senior', label: 'Senior (6–10 yrs)' },
    { value: 'lead', label: 'Lead / Principal (10+ yrs)' },
];

/**
 * Collects job context from the user before the interview session begins.
 */
export default function InterviewSetup({ onStart }: InterviewSetupProps) {
    const [form, setForm] = useState<InterviewConfig>({
        jobTitle: '',
        company: '',
        experienceLevel: 'mid',
        jobDescription: '',
    });
    const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});

    const handleChange = <K extends FieldName>(field: K, value: InterviewConfig[K]) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };

    const validate = () => {
        const next: Partial<Record<FieldName, string>> = {};
        if (!form.jobTitle.trim()) next.jobTitle = 'Job title is required.';
        if (!form.company.trim()) next.company = 'Company name is required.';
        if (!form.jobDescription.trim()) next.jobDescription = 'Please paste the job description.';
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (validate()) onStart(form);
    };

    return (
        <div className="mx-auto w-full max-w-2xl">
            <div className="mb-8 max-w-xl">
                <h1 className="text-3xl font-medium tracking-[-0.03em] text-foreground sm:text-4xl">
                    Tell us about the role
                </h1>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                    The more context you give, the more targeted your AI interviewer will be. Answers are
                    voice-first — hands-free and natural.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 sm:p-8"
            >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="interview-job-title" className="rule-label">
                            <Briefcase className="size-3.5" aria-hidden />
                            Job title <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="interview-job-title"
                            type="text"
                            placeholder="e.g. Senior Backend Engineer"
                            value={form.jobTitle}
                            onChange={(event) => handleChange('jobTitle', event.target.value)}
                            className="mt-2 h-11 sm:h-10"
                            aria-invalid={Boolean(errors.jobTitle)}
                            autoFocus
                        />
                        {errors.jobTitle ? (
                            <p className="mt-1.5 text-xs text-destructive">{errors.jobTitle}</p>
                        ) : null}
                    </div>

                    <div>
                        <Label htmlFor="interview-company" className="rule-label">
                            <Building2 className="size-3.5" aria-hidden />
                            Company <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            id="interview-company"
                            type="text"
                            placeholder="e.g. Google, Infosys, startup"
                            value={form.company}
                            onChange={(event) => handleChange('company', event.target.value)}
                            className="mt-2 h-11 sm:h-10"
                            aria-invalid={Boolean(errors.company)}
                        />
                        {errors.company ? (
                            <p className="mt-1.5 text-xs text-destructive">{errors.company}</p>
                        ) : null}
                    </div>
                </div>

                <div>
                    <Label htmlFor="interview-experience" className="rule-label">
                        <User className="size-3.5" aria-hidden />
                        Experience level
                    </Label>
                    <Select
                        value={form.experienceLevel}
                        onValueChange={(value) => handleChange('experienceLevel', value)}
                    >
                        <SelectTrigger id="interview-experience" className="mt-2 h-11 w-full sm:h-10">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {EXPERIENCE_LEVELS.map((level) => (
                                <SelectItem key={level.value} value={level.value}>
                                    {level.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div>
                    <Label htmlFor="interview-job-description" className="rule-label">
                        <BookOpen className="size-3.5" aria-hidden />
                        Job description <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                        id="interview-job-description"
                        rows={6}
                        placeholder="Paste the full job description here. The interviewer will tailor every question to this role and company."
                        value={form.jobDescription}
                        onChange={(event) => handleChange('jobDescription', event.target.value)}
                        className="mt-2 resize-none leading-relaxed"
                        aria-invalid={Boolean(errors.jobDescription)}
                    />
                    {errors.jobDescription ? (
                        <p className="mt-1.5 text-xs text-destructive">{errors.jobDescription}</p>
                    ) : null}
                </div>

                <div className="flex items-start gap-3 rounded-md border border-border bg-muted/60 p-4">
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        <span className="font-medium text-foreground">Pro tip:</span> the interview is
                        voice-first. Speak your answers naturally — the AI listens, detects 2.5 s of silence,
                        and moves on. You can type at any time.
                    </p>
                </div>

                <Button id="interview-setup-submit" type="submit" size="lg" className="w-full">
                    Start my interview
                    <ChevronRight className="size-4" aria-hidden />
                </Button>
            </form>
        </div>
    );
}
