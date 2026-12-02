"use client";

import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, ShieldX, Volume2 } from 'lucide-react';import { Button } from '@/components/ui/button';

interface InterviewAntiCheatProps {
    isActive?: boolean;
    onCheated?: () => void;
    onWarning?: (type: string) => void;
}

export default function InterviewAntiCheat({
    isActive = true,
    onCheated,
    onWarning
}: InterviewAntiCheatProps) {
    const [warningCount, setWarningCount] = useState(0);
    const [showWarning, setShowWarning] = useState(false);
    const [showTerminated, setShowTerminated] = useState(false);

    const handleViolation = useCallback((type: string) => {
        if (!isActive || showTerminated) return;

        const newWarningCount = warningCount + 1;
        setWarningCount(newWarningCount);

        if (newWarningCount === 1) {
            setShowWarning(true);
            onWarning?.(type);
        } else {
            setShowWarning(false);
            setShowTerminated(true);
            onCheated?.();
        }
    }, [isActive, warningCount, showTerminated, onWarning, onCheated]);

    const handleReturnToFullscreen = useCallback(async () => {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            }
            setShowWarning(false);
        } catch (error) {
            console.error('Failed to enter fullscreen:', error);
        }
    }, []);

    useEffect(() => {
        if (!isActive) return;

        const handleFullscreenChange = () => {
            if (!document.fullscreenElement && isActive && !showTerminated) {
                handleViolation('fullscreen_exit');
            }
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, [isActive, showTerminated, handleViolation]);

    useEffect(() => {
        if (!isActive) return;

        const handleVisibilityChange = () => {
            if (document.hidden && isActive && !showTerminated && !showWarning) {
                handleViolation('tab_switch');
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [isActive, showTerminated, showWarning, handleViolation]);

    if (showWarning) {
        return (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/95 p-4 backdrop-blur">
                <div className="w-full max-w-lg rounded-2xl border border-destructive/40 bg-card p-6 text-center">
                    <AlertTriangle className="mx-auto size-8 text-destructive" aria-hidden />
                    <h1 className="mt-3 text-2xl font-medium tracking-[-0.03em] text-foreground">Final warning</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        You left fullscreen mode or switched tabs.
                    </p>
                    <p className="mt-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                        If this happens again, the interview will be terminated.
                    </p>
                    <Button type="button" onClick={handleReturnToFullscreen} className="mt-5 w-full">
                        <Volume2 className="size-4" aria-hidden />
                        Return to fullscreen
                    </Button>
                </div>
            </div>
        );
    }

    if (showTerminated) {
        return (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-background p-4">
                <div className="w-full max-w-md rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 text-center">
                    <ShieldX className="mx-auto size-10 text-destructive" aria-hidden />
                    <h1 className="mt-3 text-2xl font-medium tracking-[-0.03em] text-foreground">Interview terminated</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        The session rules were broken, so this attempt is void.
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => window.location.reload()}
                        className="mt-5 w-full"
                    >
                        Return to start
                    </Button>
                </div>
            </div>
        );
    }

    return null;
}
