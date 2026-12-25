'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, BookOpen, CheckCircle2, HelpCircle, Send, Sparkles } from 'lucide-react';
import { FlowAIOrb, RevealText } from '@/components/motion/MotionPrimitives';
import { analyzeTextWithFlowAi } from '@/lib/flow-ai';
import { DEPT_LABELS, PRIORITY_LABELS, SENTIMENT_LABELS, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { FlowAiAnalysis } from '@/lib/types';

const EXAMPLE_PROMPTS = [
  'الإنترنت مقطوع منذ يومين.',
  'تم خصم مبلغ من رصيدي مرتين.',
  'أريد تركيب الألياف البصرية.',
  'لم يتم الرد على طلبي السابق.',
  'أريد إلغاء اشتراكي.',
];

const PIPELINE_STEPS = [
  { ar: 'قراءة الرسالة', fr: 'Lecture du message', en: 'Reading message' },
  { ar: 'تحديد القصد', fr: 'Identification intention', en: 'Identifying intent' },
  { ar: 'تقدير المشاعر', fr: 'Estimation sentiment', en: 'Estimating sentiment' },
  { ar: 'تحديد الأولوية', fr: 'Calcul priorité', en: 'Determining priority' },
  { ar: 'اختيار القسم', fr: 'Sélection équipe', en: 'Selecting department' },
  { ar: 'إعداد الرد المقترح', fr: 'Rédaction réponse', en: 'Preparing reply' },
];

export function InteractiveAiPlayground() {
  const { state } = useClientFlow();
  const [input, setInput] = useState(EXAMPLE_PROMPTS[0]);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeStage, setActiveStage] = useState(5);
  const [result, setResult] = useState<FlowAiAnalysis>(() =>
    analyzeTextWithFlowAi({
      text: EXAMPLE_PROMPTS[0],
      city: 'nouakchott',
      articles: state.articles,
    })
  );

  const runAnalysis = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setInput(trimmed);
    setAnalyzing(true);
    setActiveStage(0);

    let stage = 0;
    const timer = window.setInterval(() => {
      stage += 1;
      setActiveStage(Math.min(5, stage));
      if (stage >= 5) {
        window.clearInterval(timer);
        const computed = analyzeTextWithFlowAi({
          text: trimmed,
          city: 'nouakchott',
          existingTickets: state.tickets.slice(0, 60),
          articles: state.articles,
        });
        setResult(computed);
        setAnalyzing(false);
      }
    }, 140);
  };

  return (
    <section className="relative border-b border-slate-800/80 bg-[#050816] py-20 text-[#F8FAFC] lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <RevealText className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#22D3EE]">
            Flow AI · Interactive Playground
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {state.lang === 'ar'
              ? 'جرّب كيف يفهم النظام عملاءك.'
              : state.lang === 'fr'
                ? 'Testez comment le système comprend vos clients.'
                : 'Experience how Flow AI understands your customers.'}
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            {state.lang === 'ar'
              ? 'محرك محلي حتمي للمحاكاة داخل المتصفح — لا يرسل أي بيانات خارجياً.'
              : 'Deterministic local simulation engine running inside your browser — zero external API calls.'}
          </p>
        </RevealText>

        {/* Example Prompts */}
        <div className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-2">
          {EXAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => runAnalysis(prompt)}
              className={`rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                input === prompt
                  ? 'border-[#22D3EE] bg-[#22D3EE]/12 text-[#22D3EE]'
                  : 'border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-600'
              }`}
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Input Column */}
          <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-5 lg:col-span-5">
            <label className="mb-2 block text-xs font-bold text-slate-300">
              {state.lang === 'ar' ? 'اكتب شكوى عميل افتراضية' : 'Enter a fictional complaint'}
            </label>
            <textarea
              rows={4}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full rounded-2xl border border-slate-800 bg-[#050816] p-4 text-sm leading-relaxed text-white outline-none transition-colors focus:border-[#2563EB]"
              placeholder={state.lang === 'ar' ? 'مثال: الإنترنت مقطوع منذ يومين...' : 'Type a complaint...'}
            />
            <button
              type="button"
              onClick={() => runAnalysis(input)}
              disabled={analyzing}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] py-3 text-sm font-bold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>
                {analyzing
                  ? state.lang === 'ar' ? 'جاري التحليل...' : 'Analyzing...'
                  : state.lang === 'ar' ? 'تحليل الرسالة الآن' : 'Analyze Message'}
              </span>
            </button>

            {/* 6-Step Animated Pipeline */}
            <div className="mt-6 space-y-2">
              {PIPELINE_STEPS.map((st, idx) => {
                const done = idx <= activeStage && !analyzing;
                const current = analyzing && idx === activeStage;
                return (
                  <div
                    key={st.en}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition-colors ${
                      current
                        ? 'border-[#22D3EE]/60 bg-[#22D3EE]/10 text-[#22D3EE]'
                        : done
                          ? 'border-emerald-500/25 bg-emerald-500/5 text-slate-200'
                          : 'border-slate-800/80 bg-[#050816] text-slate-500'
                    }`}
                  >
                    <span>
                      <span className="me-2 font-mono text-[10px] opacity-60">0{idx + 1}</span>
                      {t(st, state.lang)}
                    </span>
                    {done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                    ) : current ? (
                      <span className="h-2 w-2 animate-ping rounded-full bg-[#22D3EE]" />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Output Column */}
          <div className="rounded-3xl border border-slate-800 bg-[#0B1120] p-5 lg:col-span-7">
            <AnimatePresence mode="wait">
              {analyzing ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex min-h-[360px] flex-col items-center justify-center gap-4"
                >
                  <FlowAIOrb size="lg" active />
                  <p className="text-sm font-semibold text-[#22D3EE]">
                    {t(PIPELINE_STEPS[activeStage], state.lang)}...
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={result.category + input.length}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
                      <Sparkles className="h-4 w-4 text-[#22D3EE]" />
                      Flow AI Analysis ({state.lang === 'ar' ? 'محاكاة' : 'Simulated'})
                    </span>
                    <span className="font-mono text-xs text-[#10B981]">
                      {result.confidence}% confidence
                    </span>
                  </div>

                  {result.fallbackToHuman ? (
                    <div className="flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                      <HelpCircle className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-bold">
                          {state.lang === 'ar'
                            ? 'الطلب غير واضح تماماً — نحتاج إلى توضيح إضافي'
                            : 'Ambiguous input — clarification requested'}
                        </p>
                        <p className="mt-1 text-amber-100/80">
                          {state.lang === 'ar'
                            ? 'لم نجد إجراءً مطابقاً في قاعدة المعرفة، لذا يقترح Flow AI تحويل الطلب لمختص بشري أو طلب تفاصيل أكثر (مثل رقم الخط أو نوع المشكلة).'
                            : 'No exact KB procedure matched; Flow AI recommends asking for clarification or escalating to a human agent.'}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-slate-800 bg-[#050816] p-3">
                      <p className="text-[10px] text-slate-500">{state.lang === 'ar' ? 'الفئة' : 'Category'}</p>
                      <p className="mt-1 text-xs font-bold text-[#22D3EE]">{t(result.categoryLabel, state.lang)}</p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#050816] p-3">
                      <p className="text-[10px] text-slate-500">{state.lang === 'ar' ? 'المشاعر' : 'Sentiment'}</p>
                      <p className="mt-1 text-xs font-bold text-rose-300">{SENTIMENT_LABELS[result.sentiment][state.lang]}</p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#050816] p-3">
                      <p className="text-[10px] text-slate-500">{state.lang === 'ar' ? 'الأولوية' : 'Priority'}</p>
                      <p className="mt-1 text-xs font-bold text-amber-300">{PRIORITY_LABELS[result.priority][state.lang]}</p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#050816] p-3">
                      <p className="text-[10px] text-slate-500">{state.lang === 'ar' ? 'القسم' : 'Department'}</p>
                      <p className="mt-1 text-xs font-bold text-[#8B5CF6]">{DEPT_LABELS[result.departmentId][state.lang]}</p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-blue-500/30 bg-[#2563EB]/10 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#22D3EE]">
                      {state.lang === 'ar' ? 'الرد المقترح' : 'Suggested Response'}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
                      {t(result.suggestedReply, state.lang)}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-800 bg-[#050816] p-3.5 text-xs">
                      <p className="mb-1.5 flex items-center gap-1.5 font-bold text-white">
                        <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
                        {state.lang === 'ar' ? 'الإجراء الموصى به' : 'Next Action'}
                      </p>
                      <p className="text-slate-300">
                        {result.suggestedNextActions[0] ? t(result.suggestedNextActions[0], state.lang) : '—'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#050816] p-3.5 text-xs">
                      <p className="mb-1.5 flex items-center gap-1.5 font-bold text-white">
                        <BookOpen className="h-3.5 w-3.5 text-[#10B981]" />
                        {state.lang === 'ar' ? 'مقالة المعرفة المرتبطة' : 'Knowledge Article'}
                      </p>
                      <p className="text-slate-300">
                        {result.matchedArticles[0]
                          ? `${result.matchedArticles[0].code} — ${t(result.matchedArticles[0].title, state.lang)}`
                          : state.lang === 'ar' ? 'يتطلب مراجعة بشرية' : 'Requires human review'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
