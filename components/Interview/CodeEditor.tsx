"use client";

import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { Send, RotateCcw, Code2, ChevronDown, ChevronUp, FileCode } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CodeProblem {
    description?: string;
    [key: string]: unknown;
}

interface CodeEditorProps {
    problem?: CodeProblem | null;
    onSubmit?: (code: string, language: string) => void;
    onRun?: (code: string, language: string) => void;
    disabled?: boolean;
}

// Enhanced Code Editor for DSA Interview with scrollable problem panel
export default function CodeEditor({
    problem = null,
    onSubmit,
    onRun,
    disabled = false
}: CodeEditorProps) {
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState('javascript');
    const [problemExpanded, setProblemExpanded] = useState(true);

    const languages = [
        {
            id: 'cpp', name: 'C++', template: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    // Your solution here
    
};

int main() {
    Solution sol;
    // Test your solution
    return 0;
}` },
        {
            id: 'java', name: 'Java', template: `import java.util.*;

class Solution {
    // Your solution here
    
}

public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        // Test your solution
    }
}` },
        {
            id: 'python', name: 'Python', template: `class Solution:
    def solve(self):
        # Your solution here
        pass

if __name__ == "__main__":
    sol = Solution()
    # Test your solution
` },
        {
            id: 'javascript', name: 'JavaScript', template: `class Solution {
    // Your solution here
    solve() {
        
    }
}

// Test your solution
const sol = new Solution();
` }
    ];

    // Initialize with template when language changes
    const handleLanguageChange = (newLang: string) => {
        setLanguage(newLang);
        const template = languages.find(l => l.id === newLang)?.template || '';
        if (!code || code === languages.find(l => l.id === language)?.template) {
            setCode(template);
        }
    };

    // Set initial template
    useEffect(() => {
        if (!code) {
            setCode(languages.find(l => l.id === 'javascript')?.template || '');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [code]);

    const handleSubmit = () => {
        if (!code.trim() || disabled) return;
        if (onSubmit) {
            onSubmit(code, language);
        }
    };

    const handleReset = () => {
        const template = languages.find(l => l.id === language)?.template || '';
        setCode(template);
    };

    const getMonacoLanguage = (lang: string) => {
        const map: Record<string, string> = {
            'cpp': 'cpp',
            'java': 'java',
            'python': 'python',
            'javascript': 'javascript'
        };
        return map[lang] || 'cpp';
    };

    return (
        <div className="flex h-full min-h-[400px] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">

            {/* Problem Statement Panel - Collapsible & Scrollable */}
            {problem ? (
                <div className={`shrink-0 border-b border-border transition-all duration-300 ${problemExpanded ? 'max-h-[200px]' : 'max-h-12'}`}>
                    <button
                        type="button"
                        onClick={() => setProblemExpanded(!problemExpanded)}
                        className="flex w-full items-center justify-between p-3 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                        <span className="flex items-center gap-3">
                            <span className="flex size-8 items-center justify-center rounded-md bg-secondary">
                                <FileCode className="size-4 text-primary" aria-hidden />
                            </span>
                            <span className="text-left text-sm font-medium text-foreground">Problem statement</span>
                        </span>
                        {problemExpanded ? (
                            <ChevronUp className="size-5 text-muted-foreground" aria-hidden />
                        ) : (
                            <ChevronDown className="size-5 text-muted-foreground" aria-hidden />
                        )}
                    </button>

                    {problemExpanded ? (
                        <div className="max-h-[150px] overflow-y-auto bg-muted/40 p-4">
                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                                {problem.description}
                            </p>
                        </div>
                    ) : null}
                </div>
            ) : null}

            {/* Editor Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-2">
                <div className="flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <Code2 className="size-4" aria-hidden />
                        Editor
                    </span>

                    <div className="flex flex-wrap items-center gap-1 rounded-md border border-border p-1">
                        {languages.map(lang => (
                            <Button
                                key={lang.id}
                                type="button"
                                variant={language === lang.id ? 'default' : 'ghost'}
                                size="xs"
                                onClick={() => handleLanguageChange(lang.id)}
                            >
                                {lang.name}
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={handleReset}
                        title="Reset code"
                        aria-label="Reset code"
                    >
                        <RotateCcw className="size-4" aria-hidden />
                    </Button>

                    <Button
                        type="button"
                        onClick={handleSubmit}
                        disabled={disabled || !code.trim()}
                    >
                        <Send className="size-4" aria-hidden />
                        Submit solution
                    </Button>
                </div>
            </div>

            {/* Monaco Editor */}
            <div className="min-h-[250px] flex-1">
                <Editor
                    height="100%"
                    language={getMonacoLanguage(language)}
                    value={code}
                    onChange={(value) => setCode(value || '')}
                    theme="vs-dark"
                    options={{
                        fontSize: 14,
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        readOnly: disabled,
                    }}
                />
            </div>
        </div>
    );
}
