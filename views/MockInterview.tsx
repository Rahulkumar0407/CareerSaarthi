"use client";

import { useState } from 'react';
import { History } from 'lucide-react';
import { useRouter } from 'next/navigation';
import InterviewSetup from '@/components/Interview/InterviewSetup';
import type { InterviewConfig } from '@/components/Interview/InterviewSetup';
import InterviewSession from '@/components/Interview/InterviewSession';
import type { InterviewProfile } from '@/components/Interview/InterviewSession';
import { useAppUser } from '@/lib/user-context';
import { Button } from '@/components/ui/button';

/**
 * MockInterview
 * Two-stage flow: setup form → voice-first session.
 */
export default function MockInterview() {
    const router = useRouter();
    const { profile } = useAppUser() as { profile: InterviewProfile | null };
    const [interviewConfig, setInterviewConfig] = useState<InterviewConfig | null>(null);

    const handleSetupComplete = (config: InterviewConfig) => {
        setInterviewConfig(config);
    };

    const handleSessionEnd = () => {
        setInterviewConfig(null);
    };

    // The session is an immersive full-screen experience.
    if (interviewConfig) {
        return (
            <InterviewSession
                config={interviewConfig}
                profile={profile}
                onEnd={handleSessionEnd}
            />
        );
    }

    return (
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
            <InterviewSetup onStart={handleSetupComplete} />

            <div className="mt-6 flex justify-center border-t border-border pt-6">
                <Button
                    type="button"
                    variant="ghost"
                    id="mock-interview-history-btn"
                    onClick={() => router.push('/interview-history')}
                >
                    <History className="size-4" aria-hidden />
                    View interview history
                </Button>
            </div>
        </div>
    );
}
