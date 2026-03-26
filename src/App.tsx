/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  Trophy, 
  BrainCircuit,
  BarChart3,
  Settings,
  HelpCircle,
  Loader2,
  Sparkles
} from 'lucide-react';
import Markdown from 'react-markdown';
import { cn } from './lib/utils';
import { Question, QuizState, UserStats } from './types';
import { INITIAL_QUESTIONS } from './constants';
import { explainQuestion, generateNewQuestions } from './services/gemini';

export default function App() {
  const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [currentUser, setCurrentUser] = useState<string | null>(() => localStorage.getItem('concurso_current_user'));
  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestionIndex: 0,
    answers: {},
    isFinished: false,
    score: 0,
  });
  const [view, setView] = useState<'home' | 'quiz' | 'stats' | 'settings'>('home');
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [userNameInput, setUserNameInput] = useState('');
  const [customSubjects, setCustomSubjects] = useState<string[]>(() => {
    const saved = localStorage.getItem('concurso_custom_subjects');
    return saved ? JSON.parse(saved) : ['Direito Constitucional', 'Direito Administrativo', 'Português', 'Raciocínio Lógico'];
  });
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [newSubjectInput, setNewSubjectInput] = useState('');

  useEffect(() => {
    localStorage.setItem('concurso_custom_subjects', JSON.stringify(customSubjects));
  }, [customSubjects]);

  // Initialize selected subjects when customSubjects changes or on mount
  useEffect(() => {
    if (selectedSubjects.length === 0 && customSubjects.length > 0) {
      setSelectedSubjects(customSubjects);
    }
  }, [customSubjects]);

  const filteredQuestions = useMemo(() => {
    return questions.filter(q => selectedSubjects.includes(q.subject));
  }, [questions, selectedSubjects]);

  // Load stats from localStorage scoped by user
  const [stats, setStats] = useState<UserStats>({
    totalQuestions: 0,
    correctAnswers: 0,
    subjectsPerformance: {}
  });

  useEffect(() => {
    if (currentUser) {
      const saved = localStorage.getItem(`concurso_stats_${currentUser}`);
      if (saved) {
        setStats(JSON.parse(saved));
      } else {
        setStats({
          totalQuestions: 0,
          correctAnswers: 0,
          subjectsPerformance: {}
        });
      }
      localStorage.setItem('concurso_current_user', currentUser);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`concurso_stats_${currentUser}`, JSON.stringify(stats));
    }
  }, [stats, currentUser]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (userNameInput.trim()) {
      setCurrentUser(userNameInput.trim());
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserNameInput('');
    setView('home');
    setQuizState({
      currentQuestionIndex: 0,
      answers: {},
      isFinished: false,
      score: 0,
    });
  };

  const currentQuestion = filteredQuestions[quizState.currentQuestionIndex];
  const isAnswered = quizState.answers[quizState.currentQuestionIndex] !== undefined;

  const handleAnswer = (optionIndex: number) => {
    if (isAnswered) return;

    const isCorrect = optionIndex === currentQuestion.correctAnswer;
    
    setQuizState(prev => ({
      ...prev,
      answers: { ...prev.answers, [prev.currentQuestionIndex]: optionIndex },
      score: isCorrect ? prev.score + 1 : prev.score
    }));

    // Update stats
    setStats(prev => {
      const subject = currentQuestion.subject;
      const subjectStat = prev.subjectsPerformance[subject] || { total: 0, correct: 0 };
      
      return {
        ...prev,
        totalQuestions: prev.totalQuestions + 1,
        correctAnswers: isCorrect ? prev.correctAnswers + 1 : prev.correctAnswers,
        subjectsPerformance: {
          ...prev.subjectsPerformance,
          [subject]: {
            total: subjectStat.total + 1,
            correct: isCorrect ? subjectStat.correct + 1 : subjectStat.correct
          }
        }
      };
    });
  };

  const nextQuestion = () => {
    setExplanation(null);
    if (quizState.currentQuestionIndex < filteredQuestions.length - 1) {
      setQuizState(prev => ({ ...prev, currentQuestionIndex: prev.currentQuestionIndex + 1 }));
    } else {
      setQuizState(prev => ({ ...prev, isFinished: true }));
    }
  };

  const resetQuiz = () => {
    setQuizState({
      currentQuestionIndex: 0,
      answers: {},
      isFinished: false,
      score: 0,
    });
    setExplanation(null);
    setView('quiz');
  };

  const handleExplain = async () => {
    if (!isAnswered) return;
    setIsExplaining(true);
    const userAnswer = currentQuestion.options[quizState.answers[quizState.currentQuestionIndex]];
    const correctAnswer = currentQuestion.options[currentQuestion.correctAnswer];
    const result = await explainQuestion(currentQuestion.text, correctAnswer, userAnswer);
    setExplanation(result);
    setIsExplaining(false);
  };

  const handleGenerateMore = async (subject: string) => {
    setIsGenerating(true);
    const newQs = await generateNewQuestions(subject);
    if (newQs.length > 0) {
      const formattedQs = newQs.map((q: any, i: number) => ({
        ...q,
        id: `gen-${Date.now()}-${i}`
      }));
      setQuestions(prev => [...prev, ...formattedQs]);
      alert(`${newQs.length} novas questões adicionadas sobre ${subject}!`);
    }
    setIsGenerating(false);
  };

  const renderLogin = () => (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-100 text-center"
      >
        <div className="inline-flex p-4 bg-brand-primary/10 rounded-full text-brand-primary mb-6">
          <BrainCircuit size={48} />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Bem-vindo!</h1>
        <p className="text-slate-600 mb-8">Insira seu nome para começar seus estudos e acompanhar seu progresso.</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              value={userNameInput}
              onChange={(e) => setUserNameInput(e.target.value)}
              placeholder="Seu nome ou apelido"
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-lg"
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={!userNameInput.trim()}
            className="w-full py-4 bg-brand-primary text-white rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand-primary/20"
          >
            Entrar no App
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-slate-100">
          <p className="text-xs text-slate-400">
            Seus dados de desempenho serão salvos localmente para este nome de usuário.
          </p>
        </div>
      </motion.div>
    </div>
  );

  const toggleSubject = (subject: string) => {
    setSelectedSubjects(prev => 
      prev.includes(subject) 
        ? prev.filter(s => s !== subject) 
        : [...prev, subject]
    );
  };

  const addCustomSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubjectInput.trim() && !customSubjects.includes(newSubjectInput.trim())) {
      const subject = newSubjectInput.trim();
      setCustomSubjects(prev => [...prev, subject]);
      setSelectedSubjects(prev => [...prev, subject]);
      setNewSubjectInput('');
    }
  };

  const removeSubject = (subject: string) => {
    setCustomSubjects(prev => prev.filter(s => s !== subject));
    setSelectedSubjects(prev => prev.filter(s => s !== subject));
  };

  const renderHome = () => (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-12"
      >
        <div className="text-center space-y-4">
          <div className="inline-flex p-4 bg-brand-primary/10 rounded-full text-brand-primary mb-2">
            <Trophy size={48} />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">Olá, {currentUser}!</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Personalize seus estudos selecionando os assuntos de seu interesse ou gere novas questões com IA.
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Subject Selection Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <BookOpen className="text-brand-primary" size={20} />
                  Assuntos do Simulado
                </h3>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {selectedSubjects.length} selecionados
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-8">
                {customSubjects.map(subject => (
                  <div key={subject} className="group relative">
                    <button
                      onClick={() => toggleSubject(subject)}
                      className={cn(
                        "px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 border-2",
                        selectedSubjects.includes(subject)
                          ? "bg-brand-primary border-brand-primary text-white shadow-md shadow-brand-primary/20"
                          : "bg-white border-slate-100 text-slate-600 hover:border-slate-200"
                      )}
                    >
                      {selectedSubjects.includes(subject) && <CheckCircle2 size={14} />}
                      {subject}
                    </button>
                    <button 
                      onClick={() => removeSubject(subject)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                    >
                      <XCircle size={12} />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={addCustomSubject} className="flex gap-2">
                <input 
                  type="text"
                  value={newSubjectInput}
                  onChange={(e) => setNewSubjectInput(e.target.value)}
                  placeholder="Novo assunto (ex: Direito Penal)"
                  className="flex-grow px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary text-sm"
                />
                <button 
                  type="submit"
                  disabled={!newSubjectInput.trim()}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  Adicionar
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button 
                onClick={() => {
                  if (filteredQuestions.length === 0) {
                    alert("Não há questões para os assuntos selecionados. Gere algumas com a IA primeiro!");
                    return;
                  }
                  resetQuiz();
                }}
                className="flex flex-col items-center p-8 bg-brand-primary text-white rounded-3xl hover:bg-blue-700 transition-all shadow-xl shadow-brand-primary/20 group"
              >
                <Trophy className="mb-3 group-hover:scale-110 transition-transform" size={32} />
                <span className="font-bold text-lg">Iniciar Simulado</span>
                <span className="text-xs opacity-80 mt-1">{filteredQuestions.length} questões filtradas</span>
              </button>
              
              <button 
                onClick={() => setView('stats')}
                className="flex flex-col items-center p-8 bg-white border border-slate-200 rounded-3xl hover:border-brand-primary hover:shadow-lg transition-all group"
              >
                <BarChart3 className="text-brand-primary mb-3 group-hover:scale-110 transition-transform" size={32} />
                <span className="font-bold text-lg">Ver Meu Progresso</span>
                <span className="text-xs text-slate-500 mt-1">Análise de desempenho</span>
              </button>
            </div>
          </div>

          {/* AI Generation Column */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-3xl text-white shadow-xl">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="text-yellow-400" size={20} />
                <h3 className="font-bold">Gerador de Questões IA</h3>
              </div>
              <p className="text-sm text-slate-300 mb-6">
                Selecione um assunto abaixo para a IA gerar 5 questões inéditas de nível concurso.
              </p>
              <div className="space-y-2">
                {customSubjects.map(subject => (
                  <button
                    key={subject}
                    disabled={isGenerating}
                    onClick={() => handleGenerateMore(subject)}
                    className="w-full px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-medium transition-colors flex items-center justify-between group disabled:opacity-50"
                  >
                    <span className="truncate mr-2">{subject}</span>
                    {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );

  const renderQuiz = () => {
    if (quizState.isFinished) {
      return (
        <div className="max-w-2xl mx-auto py-12 px-4 text-center">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100"
          >
            <Trophy className="mx-auto text-yellow-500 mb-4" size={64} />
            <h2 className="text-3xl font-bold mb-2">Simulado Concluído!</h2>
            <p className="text-slate-600 mb-8">Você acertou {quizState.score} de {questions.length} questões.</p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={resetQuiz}
                className="px-8 py-3 bg-brand-primary text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw size={20} /> Tentar Novamente
              </button>
              <button 
                onClick={() => setView('home')}
                className="px-8 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
              >
                Voltar ao Início
              </button>
            </div>
          </motion.div>
        </div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto py-8 px-4">
        <div className="mb-8 flex items-center justify-between">
          <button 
            onClick={() => setView('home')}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="text-sm font-semibold text-slate-500">
            Questão {quizState.currentQuestionIndex + 1} de {filteredQuestions.length}
          </div>
          <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-brand-primary transition-all duration-300" 
              style={{ width: `${((quizState.currentQuestionIndex + 1) / filteredQuestions.length) * 100}%` }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={quizState.currentQuestionIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
              <span className="inline-block px-3 py-1 bg-blue-50 text-brand-primary text-xs font-bold rounded-full mb-4 uppercase tracking-wider">
                {currentQuestion.subject}
              </span>
              <h2 className="text-xl font-medium leading-relaxed text-slate-800 mb-8">
                {currentQuestion.text}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = quizState.answers[quizState.currentQuestionIndex] === idx;
                  const isCorrect = idx === currentQuestion.correctAnswer;
                  const showResult = isAnswered;

                  return (
                    <button
                      key={idx}
                      disabled={isAnswered}
                      onClick={() => handleAnswer(idx)}
                      className={cn(
                        "w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 group",
                        !showResult && "border-slate-100 hover:border-brand-primary hover:bg-blue-50",
                        showResult && isCorrect && "border-green-500 bg-green-50",
                        showResult && isSelected && !isCorrect && "border-red-500 bg-red-50",
                        showResult && !isSelected && !isCorrect && "border-slate-100 opacity-50"
                      )}
                    >
                      <span className={cn(
                        "flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center font-bold text-sm",
                        !showResult && "border-slate-200 group-hover:border-brand-primary group-hover:text-brand-primary",
                        showResult && isCorrect && "bg-green-500 border-green-500 text-white",
                        showResult && isSelected && !isCorrect && "bg-red-500 border-red-500 text-white"
                      )}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-grow pt-1">{option}</span>
                      {showResult && isCorrect && <CheckCircle2 className="text-green-500 flex-shrink-0" size={20} />}
                      {showResult && isSelected && !isCorrect && <XCircle className="text-red-500 flex-shrink-0" size={20} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {isAnswered && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex gap-4">
                  <button 
                    onClick={handleExplain}
                    disabled={isExplaining}
                    className="flex-1 py-4 bg-white border border-brand-primary text-brand-primary rounded-2xl font-bold hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                  >
                    {isExplaining ? <Loader2 className="animate-spin" size={20} /> : <BrainCircuit size={20} />}
                    Explicação da IA
                  </button>
                  <button 
                    onClick={nextQuestion}
                    className="flex-1 py-4 bg-brand-primary text-white rounded-2xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    Próxima Questão <ChevronRight size={20} />
                  </button>
                </div>

                {explanation && (
                  <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
                    <div className="flex items-center gap-2 text-brand-primary font-bold mb-4">
                      <Sparkles size={18} />
                      Explicação Detalhada
                    </div>
                    <div className="markdown-body prose prose-slate max-w-none">
                      <Markdown>{explanation}</Markdown>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  };

  const renderStats = () => (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => setView('home')}
          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold">Meu Desempenho</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 text-center">
          <div className="text-3xl font-bold text-brand-primary mb-1">{stats.totalQuestions}</div>
          <div className="text-sm text-slate-500 font-medium">Questões Respondidas</div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 text-center">
          <div className="text-3xl font-bold text-green-500 mb-1">{stats.correctAnswers}</div>
          <div className="text-sm text-slate-500 font-medium">Acertos Totais</div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 text-center">
          <div className="text-3xl font-bold text-blue-500 mb-1">
            {stats.totalQuestions > 0 ? Math.round((stats.correctAnswers / stats.totalQuestions) * 100) : 0}%
          </div>
          <div className="text-sm text-slate-500 font-medium">Taxa de Sucesso</div>
        </div>
      </div>

      <h3 className="text-lg font-bold mb-4">Desempenho por Matéria</h3>
      <div className="space-y-4">
        {Object.entries(stats.subjectsPerformance).length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-300 text-slate-400">
            Nenhum dado disponível ainda. Comece a praticar!
          </div>
        ) : (
          Object.entries(stats.subjectsPerformance).map(([subject, data]) => (
            <div key={subject} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">{subject}</span>
                <span className="text-sm font-bold text-brand-primary">
                  {data.correct}/{data.total} ({Math.round((data.correct / data.total) * 100)}%)
                </span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-brand-primary rounded-full transition-all duration-500"
                  style={{ width: `${(data.correct / data.total) * 100}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-12">
      {!currentUser ? (
        renderLogin()
      ) : (
        <>
          <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
            <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
              <div 
                className="flex items-center gap-2 font-bold text-brand-primary cursor-pointer"
                onClick={() => setView('home')}
              >
                <div className="bg-brand-primary text-white p-1.5 rounded-lg">
                  <BrainCircuit size={20} />
                </div>
                <span className="hidden sm:inline">ConcursoMaster</span>
              </div>
              
              <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600">
                <button onClick={() => setView('home')} className={cn("hover:text-brand-primary", view === 'home' && "text-brand-primary")}>Início</button>
                <button onClick={() => setView('quiz')} className={cn("hover:text-brand-primary", view === 'quiz' && "text-brand-primary")}>Simulados</button>
                <button onClick={() => setView('stats')} className={cn("hover:text-brand-primary", view === 'stats' && "text-brand-primary")}>Estatísticas</button>
              </nav>

              <div className="flex items-center gap-2">
                <div className="hidden md:flex flex-col items-end mr-2">
                  <span className="text-xs font-bold text-slate-900">{currentUser}</span>
                  <button onClick={handleLogout} className="text-[10px] text-brand-primary hover:underline">Trocar usuário</button>
                </div>
                <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                  <Settings size={20} />
                </button>
                <button 
                  onClick={handleLogout}
                  className="sm:hidden p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                  title="Sair"
                >
                  <RotateCcw size={20} />
                </button>
              </div>
            </div>
          </header>

          <main>
            {view === 'home' && renderHome()}
            {view === 'quiz' && renderQuiz()}
            {view === 'stats' && renderStats()}
          </main>

          {/* Footer / Mobile Nav */}
          <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center z-10">
            <button onClick={() => setView('home')} className={cn("flex flex-col items-center gap-1", view === 'home' ? "text-brand-primary" : "text-slate-400")}>
              <BookOpen size={20} />
              <span className="text-[10px] font-bold">Início</span>
            </button>
            <button onClick={() => setView('quiz')} className={cn("flex flex-col items-center gap-1", view === 'quiz' ? "text-brand-primary" : "text-slate-400")}>
              <HelpCircle size={20} />
              <span className="text-[10px] font-bold">Quiz</span>
            </button>
            <button onClick={() => setView('stats')} className={cn("flex flex-col items-center gap-1", view === 'stats' ? "text-brand-primary" : "text-slate-400")}>
              <BarChart3 size={20} />
              <span className="text-[10px] font-bold">Stats</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
