"use client";

import { CheckCircle2, Circle, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';

export interface ChecklistItem {
    id: number;
    text: string;
    completed: boolean;
}

interface ChecklistProps {
    items: ChecklistItem[];
    onToggle: (id: number) => void;
}

const Checklist = ({ items, onToggle }: ChecklistProps) => {
    return (
        <Card className="flex h-full flex-col gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
            <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Zap className="size-4 text-warning" aria-hidden />
                    Quick wins
                </h3>
                <span className="text-xs text-muted-foreground">
                    {items.filter((item) => item.completed).length}/{items.length}
                </span>
            </div>

            <ul className="mt-4 space-y-2">
                {items.map((item) => (
                    <li key={item.id}>
                        <button
                            type="button"
                            onClick={() => onToggle(item.id)}
                            aria-pressed={item.completed}
                            className={`flex w-full items-center gap-3 rounded-md border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 ${
                                item.completed
                                    ? 'border-success/30 bg-success/5'
                                    : 'border-border hover:bg-muted/60'
                            }`}
                        >
                            {item.completed ? (
                                <CheckCircle2 className="size-5 shrink-0 text-success" aria-hidden />
                            ) : (
                                <Circle className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                            )}
                            <span className={`text-sm ${
                                item.completed ? 'text-muted-foreground line-through' : 'text-foreground'
                            }`}>
                                {item.text}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            <p className="mt-4 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                A checklist of profile basics. It does not change the score above.
            </p>
        </Card>
    );
};

export default Checklist;
