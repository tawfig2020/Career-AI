import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getQuiz, submitQuiz, trackEvent } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft, ArrowRight, CheckCircle2, BarChart2,
  ClipboardCheck, Map, AlertTriangle, Loader2
} from 'lucide-react';

export default function QuizPage() {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [results, setResults] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    getQuiz(slug)
      .then(res => {
        setQuiz(res.data);
        trackEvent('quiz_start', null, { roleSlug: slug });
      })
      .catch(err => setError(err.response?.data?.error || 'Failed to load quiz'))
      .finally(() => setLoading(false));
  }, [slug, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <ClipboardCheck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Sign In Required</h2>
        <p className="text-gray-600 mb-6">You need to sign in to take the quiz and save your results.</p>
        <Link to="/login" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700">
          Sign In
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Loading quiz...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{error}</h2>
        <Link to={`/roles/${slug}`} className="text-blue-600 hover:underline">Back to role details</Link>
      </div>
    );
  }

  const questions = quiz?.questions || [];
  const totalQuestions = questions.length;
  const progress = totalQuestions > 0 ? ((currentQ + 1) / totalQuestions) * 100 : 0;

  const selectAnswer = (optionIndex) => {
    const newAnswers = [...answers];
    newAnswers[currentQ] = { questionIndex: currentQ, selectedOptionIndex: optionIndex };
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await submitQuiz(slug, answers.filter(Boolean));
      setResults(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  // Results view
  if (results) {
    const matchColor = results.overallMatch >= 70 ? 'text-green-600' : results.overallMatch >= 40 ? 'text-yellow-600' : 'text-red-600';
    const matchBg = results.overallMatch >= 70 ? 'bg-green-50 border-green-200' : results.overallMatch >= 40 ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200';

    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Complete!</h1>
          <p className="text-gray-600">Here are your results for {results.roleTitle}</p>
        </div>

        {/* Overall Match */}
        <div className={`rounded-xl border p-8 text-center mb-6 ${matchBg}`}>
          <div className={`text-5xl font-extrabold ${matchColor} mb-2`}>{results.overallMatch}%</div>
          <div className="text-gray-700 font-medium">Overall Match Score</div>
          <div className="w-full max-w-md mx-auto mt-4 h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                results.overallMatch >= 70 ? 'bg-green-500' : results.overallMatch >= 40 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${results.overallMatch}%` }}
            ></div>
          </div>
        </div>

        {/* Skill Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-blue-600" /> Skill Breakdown
          </h2>
          <div className="space-y-4">
            {results.scores?.map(s => {
              const pct = s.maxScore > 0 ? Math.round((s.score / s.maxScore) * 100) : 0;
              return (
                <div key={s.skillArea}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{s.skillArea}</span>
                    <span className="text-gray-500">{s.score}/{s.maxScore} ({pct}%)</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pct >= 70 ? 'bg-green-500' : pct >= 40 ? 'bg-yellow-500' : 'bg-red-400'}`}
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Skill Gaps */}
        {results.gaps?.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" /> Skill Gaps to Address
            </h2>
            <div className="space-y-3">
              {results.gaps.map(g => (
                <div key={g.skill} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{g.skill}</div>
                    <div className="text-xs text-gray-500">Current: {g.currentLevel}/10 &middot; Required: {g.requiredLevel}/10</div>
                  </div>
                  <div className="text-sm font-semibold text-yellow-700">Gap: {g.gap}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to={`/roadmap?generate=${slug}`}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Map className="h-5 w-5" /> Build My Roadmap
          </Link>
          <Link
            to={`/roles/${slug}`}
            className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Back to Role Details
          </Link>
        </div>
      </div>
    );
  }

  // Quiz question view
  const currentQuestion = questions[currentQ];
  const currentAnswer = answers[currentQ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link to={`/roles/${slug}`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to {quiz?.roleTitle}
      </Link>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>Question {currentQ + 1} of {totalQuestions}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-1">{currentQuestion?.question}</h2>
        <p className="text-sm text-gray-500 mb-6">Skill area: {currentQuestion?.skillArea}</p>

        <div className="space-y-3">
          {currentQuestion?.options?.map((option, idx) => (
            <button
              key={idx}
              onClick={() => selectAnswer(idx)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                currentAnswer?.selectedOptionIndex === idx
                  ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  currentAnswer?.selectedOptionIndex === idx ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                }`}>
                  {currentAnswer?.selectedOptionIndex === idx && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
                <span className="text-gray-900">{option.text}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
          disabled={currentQ === 0}
          className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="h-4 w-4" /> Previous
        </button>

        {currentQ < totalQuestions - 1 ? (
          <button
            onClick={() => setCurrentQ(currentQ + 1)}
            disabled={!currentAnswer}
            className="flex items-center gap-1 bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={answers.filter(Boolean).length < totalQuestions || submitting}
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Submit Quiz
          </button>
        )}
      </div>

      {/* Real-time score indicator */}
      <div className="mt-8 bg-gray-50 rounded-lg p-4">
        <div className="text-xs text-gray-500 mb-2">Questions answered</div>
        <div className="flex gap-1">
          {Array.from({ length: totalQuestions }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-2 rounded-full ${
                answers[i] ? 'bg-blue-600' : i === currentQ ? 'bg-blue-200' : 'bg-gray-200'
              }`}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}
