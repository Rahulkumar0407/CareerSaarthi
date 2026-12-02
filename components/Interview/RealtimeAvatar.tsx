"use client";

import { useEffect, useState, useMemo } from 'react';
import { Mic, Volume2, Brain, Sparkles, ThumbsUp, AlertTriangle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export type AvatarEmotion = 'neutral' | 'happy' | 'impressed' | 'encouraging' | 'concerned' | 'disappointed' | 'curious';

interface AvatarTheme {
    skin: string;
    hair: string;
    shirt: string;
    tie: string;
    eyes: string;
}

interface EmotionStyle {
    eyebrowLeft: string;
    eyebrowRight: string;
    mouthPath: string;
    eyeSparkle: boolean;
    cheekBlush: number;
    headBob: boolean;
    headTiltExtra?: number;
    eyesDroop?: boolean;
    glowColor: string;
    statusText: string;
    statusColor: string;
}

interface RealtimeAvatarProps {
    isSpeaking?: boolean;
    isThinking?: boolean;
    isListening?: boolean;
    emotion?: AvatarEmotion;
    avatarStyle?: string;
}

// Realistic 3D-style AI Interviewer Avatar with emotional expressions
export default function RealtimeAvatar({
    isSpeaking = false,
    isThinking = false,
    isListening = false,
    emotion = 'neutral', // neutral, happy, impressed, encouraging, concerned, disappointed, curious
    avatarStyle = 'professional' // professional, friendly, tech
}: RealtimeAvatarProps) {
    const [mouthOpen, setMouthOpen] = useState(0);
    const [eyeBlink, setEyeBlink] = useState(false);
    const [headTilt, setHeadTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [currentEmotion, setCurrentEmotion] = useState<AvatarEmotion>(emotion);

    // Smooth emotion transitions
    useEffect(() => {
        const timer = setTimeout(() => setCurrentEmotion(emotion), 100);
        return () => clearTimeout(timer);
    }, [emotion]);

    // Avatar color schemes
    const avatarThemes: Record<string, AvatarTheme> = {
        professional: {
            skin: '#F5D6C6',
            hair: '#2D1810',
            shirt: '#1E3A5F',
            tie: '#C41E3A',
            eyes: '#4A3728',
        },
        friendly: {
            skin: '#E8B89D',
            hair: '#4A2F24',
            shirt: '#2D5A27',
            tie: '#D4A574',
            eyes: '#3D5A3D',
        },
        tech: {
            skin: '#DEB887',
            hair: '#1C1C1C',
            shirt: '#2C2C54',
            tie: 'var(--foreground)',
            eyes: '#1C1C1C',
        }
    };

    const theme = avatarThemes[avatarStyle] || avatarThemes.professional;

    // Emotion-based expressions
    const emotionStyles = useMemo<EmotionStyle>(() => {
        switch (currentEmotion) {
            case 'happy':
            case 'impressed':
                return {
                    eyebrowLeft: "M65 82 Q78 76 90 80", // raised
                    eyebrowRight: "M110 80 Q122 76 135 82",
                    mouthPath: "M80 140 Q100 160 120 140", // big smile
                    eyeSparkle: true,
                    cheekBlush: 0.4,
                    headBob: true,
                    glowColor: 'var(--primary)',
                    statusText: currentEmotion === 'impressed' ? 'Impressed!' : 'Happy',
                    statusColor: 'var(--primary)'
                };
            case 'encouraging':
                return {
                    eyebrowLeft: "M65 84 Q78 80 90 82",
                    eyebrowRight: "M110 82 Q122 80 135 84",
                    mouthPath: "M82 143 Q100 152 118 143", // warm smile
                    eyeSparkle: true,
                    cheekBlush: 0.3,
                    headBob: false,
                    glowColor: '#F59E0B',
                    statusText: 'Encouraging',
                    statusColor: '#F59E0B'
                };
            case 'curious':
                return {
                    eyebrowLeft: "M65 80 Q78 75 90 82", // one raised
                    eyebrowRight: "M110 85 Q122 82 135 85",
                    mouthPath: "M85 145 Q100 148 115 145", // slight open
                    eyeSparkle: false,
                    cheekBlush: 0.1,
                    headBob: false,
                    headTiltExtra: 5,
                    glowColor: '#8B5CF6',
                    statusText: 'Curious',
                    statusColor: '#8B5CF6'
                };
            case 'concerned':
                return {
                    eyebrowLeft: "M65 82 Q78 86 90 84", // slightly furrowed
                    eyebrowRight: "M110 84 Q122 86 135 82",
                    mouthPath: "M85 148 Q100 144 115 148", // slight frown
                    eyeSparkle: false,
                    cheekBlush: 0,
                    headBob: false,
                    glowColor: '#F97316',
                    statusText: 'Thinking...',
                    statusColor: '#F97316'
                };
            case 'disappointed':
                return {
                    eyebrowLeft: "M65 84 Q78 88 90 86", // furrowed down
                    eyebrowRight: "M110 86 Q122 88 135 84",
                    mouthPath: "M82 150 Q100 142 118 150", // frown
                    eyeSparkle: false,
                    cheekBlush: 0,
                    headBob: false,
                    eyesDroop: true,
                    glowColor: '#EF4444',
                    statusText: 'Hmm...',
                    statusColor: '#EF4444'
                };
            default: // neutral
                return {
                    eyebrowLeft: "M65 85 Q78 82 90 84",
                    eyebrowRight: "M110 84 Q122 82 135 85",
                    mouthPath: "M85 145 Q100 148 115 145",
                    eyeSparkle: false,
                    cheekBlush: 0.2,
                    headBob: false,
                    glowColor: '#64748B',
                    statusText: 'Ready',
                    statusColor: '#64748B'
                };
        }
    }, [currentEmotion]);

    // Mouth animation when speaking
    useEffect(() => {
        if (isSpeaking) {
            const interval = setInterval(() => {
                setMouthOpen(Math.random() * 0.8 + 0.2);
            }, 100);
            return () => clearInterval(interval);
        } else {
            setMouthOpen(0);
        }
    }, [isSpeaking]);

    // Eye blinking
    useEffect(() => {
        const blinkRate = currentEmotion === 'happy' || currentEmotion === 'impressed' ? 2000 : 3500;
        const blink = () => {
            setEyeBlink(true);
            setTimeout(() => setEyeBlink(false), 150);
        };
        const interval = setInterval(blink, blinkRate + Math.random() * 1500);
        return () => clearInterval(interval);
    }, [currentEmotion]);

    // Head movement
    useEffect(() => {
        if (isSpeaking || isThinking || emotionStyles.headBob) {
            const intensity = emotionStyles.headBob ? 6 : 4;
            const interval = setInterval(() => {
                setHeadTilt({
                    x: (Math.random() - 0.5) * intensity + (emotionStyles.headTiltExtra || 0),
                    y: (Math.random() - 0.5) * (intensity - 1)
                });
            }, emotionStyles.headBob ? 1000 : 2000);
            return () => clearInterval(interval);
        } else {
            setHeadTilt({ x: emotionStyles.headTiltExtra || 0, y: 0 });
        }
    }, [isSpeaking, isThinking, emotionStyles]);

    const statusInfo = useMemo<{ text: string; color: string; icon: LucideIcon }>(() => {
        if (isSpeaking) return { text: 'Speaking...', color: 'var(--foreground)', icon: Volume2 };
        if (isThinking) return { text: 'Thinking...', color: 'var(--muted-foreground)', icon: Brain };
        if (isListening) return { text: 'Listening...', color: 'var(--primary)', icon: Mic };
        return {
            text: emotionStyles.statusText,
            color: emotionStyles.statusColor,
            icon: currentEmotion === 'happy' || currentEmotion === 'impressed' ? ThumbsUp :
                currentEmotion === 'disappointed' ? AlertTriangle : Sparkles
        };
    }, [isSpeaking, isThinking, isListening, emotionStyles, currentEmotion]);

    const StatusIcon = statusInfo.icon;

    const getMouthPath = () => {
        if (isSpeaking) {
            const baseY = currentEmotion === 'happy' || currentEmotion === 'impressed' ? 142 : 145;
            return `M80 ${baseY} Q100 ${baseY + 10 + mouthOpen * 15} 120 ${baseY} Q100 ${baseY + mouthOpen * 8} 80 ${baseY}`;
        }
        if (isListening) {
            return currentEmotion === 'happy' ? "M82 142 Q100 155 118 142" : "M85 145 Q100 152 115 145";
        }
        return emotionStyles.mouthPath;
    };

    return (
        <div className="relative flex flex-col items-center">
            <div
                className="relative h-56 w-48 overflow-hidden rounded-2xl border border-border bg-secondary transition-all duration-500"
                style={{
                    transform: `perspective(1000px) rotateX(${headTilt.y}deg) rotateY(${headTilt.x}deg)`,
                }}
            >
                <svg viewBox="0 0 200 250" className="w-full h-full">
                    <defs>
                        <linearGradient id="skinGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={theme.skin} />
                            <stop offset="100%" stopColor={theme.skin} stopOpacity="0.8" />
                        </linearGradient>
                    </defs>

                    <ellipse cx="100" cy="280" rx="90" ry="60" fill={theme.shirt} />
                    <rect x="85" y="175" width="30" height="35" fill={theme.skin} rx="5" />
                    <path d="M70 200 L100 220 L130 200 L130 250 L70 250 Z" fill={theme.shirt} />
                    <path d="M95 200 L100 210 L105 200 L108 250 L92 250 Z" fill={theme.tie} />

                    <ellipse cx="100" cy="110" rx="55" ry="65" fill="url(#skinGradient)" />
                    <ellipse cx="45" cy="115" rx="8" ry="12" fill={theme.skin} />
                    <ellipse cx="155" cy="115" rx="8" ry="12" fill={theme.skin} />

                    <path d="M45 90 Q50 40 100 35 Q150 40 155 90 Q155 70 145 60 Q130 50 100 48 Q70 50 55 60 Q45 70 45 90 Z" fill={theme.hair} />

                    <path d={emotionStyles.eyebrowLeft} stroke={theme.hair} strokeWidth="3" fill="none" strokeLinecap="round" />
                    <path d={emotionStyles.eyebrowRight} stroke={theme.hair} strokeWidth="3" fill="none" strokeLinecap="round" />

                    <g>
                        <ellipse cx="75" cy={emotionStyles.eyesDroop ? 102 : 100} rx="12" ry={eyeBlink ? 1 : emotionStyles.eyesDroop ? 6 : 8} fill="white" />
                        <circle cx="75" cy={emotionStyles.eyesDroop ? 102 : 100} r={eyeBlink ? 0 : 5} fill={theme.eyes} />
                        <ellipse cx="125" cy={emotionStyles.eyesDroop ? 102 : 100} rx="12" ry={eyeBlink ? 1 : emotionStyles.eyesDroop ? 6 : 8} fill="white" />
                        <circle cx="125" cy={emotionStyles.eyesDroop ? 102 : 100} r={eyeBlink ? 0 : 5} fill={theme.eyes} />
                    </g>

                    <path d="M100 105 L95 125 Q100 130 105 125 L100 105" fill="none" stroke={theme.skin} strokeWidth="2" strokeOpacity="0.5" />

                    <path d={getMouthPath()} fill={isSpeaking ? "#8B0000" : (currentEmotion === 'happy' ? "#C4847B" : "none")} stroke="#C4A484" strokeWidth="2" />

                    <circle cx="60" cy="125" r="12" fill="#FFB6C1" opacity={emotionStyles.cheekBlush} />
                    <circle cx="140" cy="125" r="12" fill="#FFB6C1" opacity={emotionStyles.cheekBlush} />
                </svg>

                {isSpeaking && (
                    <div className="absolute bottom-0 left-0 right-0 h-16 flex items-end justify-center gap-1 pb-2">
                        {[...Array(7)].map((_, i) => (
                            <div
                                key={i}
                                className="w-1.5 rounded-full animate-pulse"
                                style={{
                                    height: `${15 + ((i * 7) % 30)}px`,
                                    backgroundColor: emotionStyles.glowColor,
                                    opacity: 0.6,
                                    animationDelay: `${i * 80}ms`
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>

            <div className="mt-4 text-center">
                <h3 className="mb-1 text-lg font-semibold text-foreground">AI interviewer</h3>
                <Badge
                    variant="outline"
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
                        isSpeaking
                            ? 'border-info/30 bg-info/10 text-info'
                            : isThinking
                            ? 'border-warning/30 bg-warning/10 text-warning'
                            : isListening
                            ? 'border-success/30 bg-success/10 text-success'
                            : 'border-border bg-muted text-muted-foreground'
                    }`}
                >
                    <StatusIcon className="size-4" aria-hidden />
                    {statusInfo.text}
                </Badge>
            </div>
        </div>
    );
}
