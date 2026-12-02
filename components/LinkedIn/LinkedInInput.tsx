"use client";

import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { FileText, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface LinkedInInputProps {
    onStartAnalysis: (file: File) => void;
}

/**
 * LinkedIn only offers a profile export as PDF, so this accepts exactly that.
 * The URL mode was removed: there was no backend analysis behind it.
 */
const LinkedInInput = ({ onStartAnalysis }: LinkedInInputProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const acceptFile = (selectedFile?: File) => {
        if (!selectedFile) return;
        if (selectedFile.type !== 'application/pdf') {
            setError('Choose a PDF file. LinkedIn can export your profile as one.');
            return;
        }
        setError(null);
        setFile(selectedFile);
    };

    const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
        acceptFile(event.target.files?.[0]);
    };

    const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        acceptFile(event.dataTransfer.files?.[0]);
    };

    return (
        <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 sm:p-8">
            <div className="max-w-xl">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">Analyze your profile</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Export your profile from LinkedIn (More → Save to PDF), then upload it here. The review
                    covers your headline, about section, experience bullets and skills.
                </p>
            </div>

            <div className="mt-6">
                <label
                    htmlFor="linkedin-profile-pdf"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={handleDrop}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
                        file ? 'border-primary/40 bg-primary/5' : 'border-border hover:border-foreground/25 hover:bg-muted/50'
                    }`}
                >
                    <input
                        id="linkedin-profile-pdf"
                        ref={inputRef}
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={handleFileSelect}
                        className="sr-only"
                    />
                    <span className={`flex size-12 items-center justify-center rounded-md border ${
                        file ? 'border-primary/30 bg-primary/10 text-primary' : 'border-border bg-secondary text-muted-foreground'
                    }`}>
                        {file ? <CheckCircle className="size-6" aria-hidden /> : <Upload className="size-6" aria-hidden />}
                    </span>
                    <span className="mt-3 max-w-full truncate text-sm font-medium text-foreground">
                        {file ? file.name : 'Drop a PDF here or click to browse'}
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground">
                        {file ? 'Choose another file to replace it' : 'PDF only'}
                    </span>
                </label>

                {error ? (
                    <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-destructive">
                        <AlertCircle className="size-4 shrink-0" aria-hidden />
                        {error}
                    </p>
                ) : null}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <FileText className="size-4" aria-hidden />
                        Your file is only used to produce this review.
                    </p>
                    <div className="flex gap-2">
                        {file ? (
                            <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>
                                Change file
                            </Button>
                        ) : null}
                        <Button type="button" onClick={() => file && onStartAnalysis(file)} disabled={!file}>
                            Analyze profile
                        </Button>
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default LinkedInInput;
