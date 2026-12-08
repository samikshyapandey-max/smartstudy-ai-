"use client";

import React, { useState } from "react";
import {
  Upload,
  BookOpen,
  Layers,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Sparkles,
  FileText,
  Loader2,
} from "lucide-react";
import { StudyPack } from "@/types/study";

type Tab = "notes" | "flashcards" | "quiz";

export default function SmartStudyPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [studyPack, setStudyPack] = useState<StudyPack | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("notes");

  const [copied, setCopied] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setError(null);
    }
  };

  const handleGenerate = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong generating the study pack.");
      }

      setStudyPack(data);
      setActiveTab("notes");
      setCardIndex(0);
      setIsFlipped(false);
      setSelectedAnswers({});
      setQuizSubmitted(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process PDF.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyNotes = () => {
    if (!studyPack) return;
    const text = `# ${studyPack.title}\n\n${studyPack.summary
      .map((item) => `- ${item}`)
      .join("\n")}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const quizScore = studyPack
    ? studyPack.quiz.reduce((acc, q, idx) => {
        return acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0);
      }, 0)
    : 0;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">SmartStudy AI</h1>
              <p className="text-xs text-slate-500">PDF Lecture Notes to Active Recall Pack</p>
            </div>
          </div>

          {studyPack && (
            <button
              onClick={() => {
                setStudyPack(null);
                setFile(null);
              }}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Upload New PDF
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-10">
        {!studyPack && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 text-center">
              <h2 className="text-2xl font-bold text-slate-900">
                Turn any lecture PDF into notes, flashcards &amp; quizzes
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Upload your slides, textbook chapter, or study guide to generate an interactive
                revision kit in seconds.
              </p>
            </div>

            <label
              htmlFor="pdf-upload"
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-10 transition hover:border-indigo-500 hover:bg-indigo-50/40"
            >
              <Upload className="h-10 w-10 text-indigo-600" />
              <span className="mt-3 text-sm font-semibold text-slate-800">
                {file ? file.name : "Click to choose a PDF file"}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                {file
                  ? `${(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to analyze`
                  : "Supports text-based PDFs up to 10 MB"}
              </span>
              <input
                id="pdf-upload"
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={!file || loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Extracting PDF &amp; Generating Study Pack...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Study Pack
                </>
              )}
            </button>
          </div>
        )}

        {studyPack && (
          <div>
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-indigo-600">
                  <FileText className="h-3.5 w-3.5" />
                  {file?.name}
                </div>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">{studyPack.title}</h2>
              </div>
            </div>

            <div className="mb-6 flex gap-2 border-b border-slate-200 pb-3">
              <button
                onClick={() => setActiveTab("notes")}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === "notes"
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                Summary Notes ({studyPack.summary.length})
              </button>

              <button
                onClick={() => setActiveTab("flashcards")}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === "flashcards"
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Layers className="h-4 w-4" />
                Flashcards ({studyPack.flashcards.length})
              </button>

              <button
                onClick={() => setActiveTab("quiz")}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === "quiz"
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                Practice Quiz ({studyPack.quiz.length})
              </button>
            </div>

            {activeTab === "notes" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">Key Concepts &amp; Takeaways</h3>
                  <button
                    onClick={handleCopyNotes}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Markdown
                      </>
                    )}
                  </button>
                </div>

                <ul className="space-y-3">
                  {studyPack.summary.map((point, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-800"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                        {index + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === "flashcards" && studyPack.flashcards.length > 0 && (
              <div className="flex flex-col items-center">
                <div
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="flex min-h-[260px] w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm transition hover:border-indigo-300"
                >
                  <span className="mb-3 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-600">
                    {isFlipped ? "Answer" : "Question • Click card to flip"}
                  </span>
                  <p className="max-w-xl text-lg font-medium leading-relaxed text-slate-900">
                    {isFlipped
                      ? studyPack.flashcards[cardIndex].back
                      : studyPack.flashcards[cardIndex].front}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <button
                    onClick={() => {
                      setCardIndex((prev) => Math.max(0, prev - 1));
                      setIsFlipped(false);
                    }}
                    disabled={cardIndex === 0}
                    className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  <span className="text-sm font-medium text-slate-600">
                    Card {cardIndex + 1} of {studyPack.flashcards.length}
                  </span>

                  <button
                    onClick={() => {
                      setCardIndex((prev) => Math.min(studyPack.flashcards.length - 1, prev + 1));
                      setIsFlipped(false);
                    }}
                    disabled={cardIndex === studyPack.flashcards.length - 1}
                    className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {activeTab === "quiz" && (
              <div className="space-y-6">
                {quizSubmitted && (
                  <div className="flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
                    <div>
                      <p className="text-sm font-medium text-indigo-800">Quiz Completed</p>
                      <p className="text-2xl font-bold text-indigo-950">
                        Score: {quizScore} / {studyPack.quiz.length} (
                        {Math.round((quizScore / studyPack.quiz.length) * 100)}%)
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Retake Quiz
                    </button>
                  </div>
                )}

                {studyPack.quiz.map((q, qIdx) => (
                  <div
                    key={qIdx}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <p className="font-semibold text-slate-900">
                      {qIdx + 1}. {q.question}
                    </p>

                    <div className="mt-4 space-y-2.5">
                      {q.options.map((option, optIdx) => {
                        const isSelected = selectedAnswers[qIdx] === optIdx;
                        const isCorrect = q.correctIndex === optIdx;

                        let style = "border-slate-200 hover:bg-slate-50";
                        if (quizSubmitted) {
                          if (isCorrect) {
                            style = "border-emerald-500 bg-emerald-50 text-emerald-950";
                          } else if (isSelected && !isCorrect) {
                            style = "border-red-400 bg-red-50 text-red-950";
                          } else {
                            style = "border-slate-200 opacity-60";
                          }
                        } else if (isSelected) {
                          style = "border-indigo-600 bg-indigo-50 text-indigo-950";
                        }

                        return (
                          <button
                            key={optIdx}
                            disabled={quizSubmitted}
                            onClick={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                            }
                            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${style}`}
                          >
                            <span>{option}</span>
                            {quizSubmitted && isCorrect && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            )}
                            {quizSubmitted && isSelected && !isCorrect && (
                              <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                        <span className="font-semibold text-slate-900">Explanation: </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                ))}

                {!quizSubmitted && (
                  <button
                    onClick={() => setQuizSubmitted(true)}
                    disabled={Object.keys(selectedAnswers).length < studyPack.quiz.length}
                    className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    Submit Quiz ({Object.keys(selectedAnswers).length}/{studyPack.quiz.length}{" "}
                    answered)
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}