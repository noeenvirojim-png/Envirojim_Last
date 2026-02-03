'use client'

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { DiagnosticNode } from '@/types/schema';
import { getRootNode, getNodeById, createDiagnosticSession, updateDiagnosticSession, completeDiagnosticSession } from '@/app/lib/actions/diagnosis';

export default function VoiceDiagnosisPage() {
    const [isListening, setIsListening] = useState(false);
    const [currentNode, setCurrentNode] = useState<DiagnosticNode | null>(null);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [transcript, setTranscript] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    // Load root node on mount
    useEffect(() => {
        async function initDiagnosis() {
            const root = await getRootNode();
            setCurrentNode(root);
            setIsLoading(false);

            if (root) {
                // Create session
                const result = await createDiagnosticSession({});
                if (result.success && result.sessionId) {
                    setSessionId(result.sessionId);
                }
            }
        }
        initDiagnosis();
    }, []);

    const handleOptionClick = async (nextNodeId: string) => {
        const nextNode = await getNodeById(nextNodeId);
        setCurrentNode(nextNode);

        if (sessionId && nextNode) {
            await updateDiagnosticSession(sessionId, nextNode.id);

            // If leaf node, complete session
            if (nextNode.is_leaf && sessionId) {
                await completeDiagnosticSession(sessionId, nextNode.outcome_text || 'Completed');
            }
        }
    };

    const toggleListening = () => {
        if (isListening) {
            setIsListening(false);
            // In production, this would process voice input via Web Speech API or Gemini
            handleVoiceInput(transcript);
        } else {
            setIsListening(true);
            setTranscript("Voice recognition would activate here...");
        }
    };

    const handleVoiceInput = async (text: string) => {
        // Mock voice processing - in production, use Gemini AI to match intent to options
        console.log('Voice input:', text);
    };

    if (isLoading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <p className="text-slate-500">Loading diagnostic tree...</p>
            </div>
        );
    }

    if (!currentNode) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <div className="text-center">
                    <p className="text-slate-500 mb-4">No diagnostic tree configured</p>
                    <p className="text-sm text-slate-400">Contact support to set up diagnostic nodes</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-[80vh] flex-col items-center justify-center space-y-8 text-center">

            {/* Dynamic Question Bubble */}
            <div className="glass-card max-w-2xl rounded-2xl p-10 shadow-xl transition-all">
                <h2 className="text-3xl font-bold leading-tight text-slate-800 dark:text-slate-100">
                    {currentNode.question_text}
                </h2>
            </div>

            {/* Voice Animation / Controls */}
            <div className="relative">
                <button
                    onClick={toggleListening}
                    className={`flex h-24 w-24 items-center justify-center rounded-full transition-all duration-300 ${isListening
                            ? 'animate-pulse bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.6)]'
                            : 'bg-brand-primary shadow-lg hover:scale-105'
                        }`}
                >
                    {isListening ? (
                        <span className="text-3xl">⬜</span> // Stop Icon
                    ) : (
                        <span className="text-3xl">🎙️</span> // Mic Icon
                    )}
                </button>
            </div>

            <div className="h-4 text-slate-500 dark:text-slate-400">
                {isListening && <p>{transcript}</p>}
                {!isListening && <p>Tap microphone to speak or select an option below</p>}
            </div>

            {/* Manual Options Fallback */}
            {currentNode.is_leaf ? (
                <div className="glass-card max-w-2xl rounded-xl p-6 space-y-4">
                    <div className="flex items-center gap-2">
                        {currentNode.outcome_type === 'SOLUTION' && (
                            <span className="text-2xl">✅</span>
                        )}
                        {currentNode.outcome_type === 'ORDER_PART' && (
                            <span className="text-2xl">🔧</span>
                        )}
                        {currentNode.outcome_type === 'CALL_SUPPORT' && (
                            <span className="text-2xl">📞</span>
                        )}
                        <h3 className="font-bold text-lg">
                            {currentNode.outcome_type?.replace(/_/g, ' ')}
                        </h3>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                        {currentNode.outcome_text}
                    </p>
                    <Button
                        variant="premium"
                        onClick={() => window.location.reload()}
                        className="w-full"
                    >
                        Start New Diagnosis
                    </Button>
                </div>
            ) : (
                <div className="flex gap-4 flex-wrap justify-center">
                    {currentNode.options && Array.isArray(currentNode.options) && currentNode.options.map((opt: any) => (
                        <Button
                            key={opt.next_node_id}
                            variant="outline"
                            onClick={() => handleOptionClick(opt.next_node_id)}
                            className="min-w-[120px]"
                        >
                            {opt.label}
                        </Button>
                    ))}
                </div>
            )}

        </div>
    );
}
