"use client";

import { useMemo, useState } from "react";
import {
  AdjustmentsVerticalIcon,
  ClipboardDocumentCheckIcon,
  ClipboardDocumentIcon,
  FireIcon,
  LightBulbIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";

type FollowUp = {
  id: string;
  text: string;
};

type Question = {
  id: string;
  label: string;
  helper: string;
  placeholder?: string;
  followUps?: FollowUp[];
  critical?: boolean;
};

type QuestionGroup = {
  id: string;
  title: string;
  description: string;
  questions: Question[];
};

type TonePreset = {
  id: string;
  title: string;
  description: string;
  cue: string;
};

const QUESTION_GROUPS: QuestionGroup[] = [
  {
    id: "fundamentos",
    title: "Fundamentos estratégicos",
    description:
      "Comece definindo o objetivo, o impacto desejado e o público-alvo para guiar todo o restante.",
    questions: [
      {
        id: "objetivo",
        label: "Objetivo principal",
        helper: "Qual resultado ou transformação a resposta ideal deve entregar?",
        placeholder:
          "Ex.: Criar um plano de lançamento para um produto de fintech focado em jovens adultos.",
        critical: true,
        followUps: [
          {
            id: "success_metric",
            text: "Existe algum indicador ou métrica que determine o sucesso?",
          },
          {
            id: "deadline",
            text: "Há prazos ou marcos importantes que precisam ser respeitados?",
          },
        ],
      },
      {
        id: "audiencia",
        label: "Audiência/usuário final",
        helper:
          "Quem irá consumir a resposta? Existem expectativas, maturidade técnica ou restrições específicas?",
        placeholder:
          "Ex.: Time executivo composto por CEO, CTO e líder de produto.",
        critical: true,
      },
      {
        id: "impacto",
        label: "Impacto esperado",
        helper:
          "Qual transformação concreta deve ocorrer após aplicar o resultado?",
        placeholder:
          "Ex.: Aumentar em 25% a retenção mensal de usuários premium.",
      },
    ],
  },
  {
    id: "contexto",
    title: "Contexto e dados disponíveis",
    description:
      "Capture informações de suporte, limitações e recursos para enriquecer o prompt.",
    questions: [
      {
        id: "cenario_atual",
        label: "Cenário atual",
        helper:
          "Quais fatos, desafios ou gatilhos motivam essa solicitação no momento?",
        placeholder:
          "Ex.: Taxa de churn subindo desde a última atualização de preços.",
        followUps: [
          {
            id: "stakeholders",
            text: "Quais stakeholders estão envolvidos ou serão impactados?",
          },
          {
            id: "constrangimentos",
            text: "Quais restrições orçamentárias, técnicas ou regulatórias existem?",
          },
        ],
      },
      {
        id: "recursos",
        label: "Recursos e dados disponíveis",
        helper:
          "Que materiais, referências, APIs, datasets ou frameworks estão acessíveis?",
        placeholder:
          "Ex.: Base histórica de comportamento de usuários e logs de suporte.",
      },
      {
        id: "tom_e_marca",
        label: "Tom/marca desejado",
        helper:
          "Há algum guideline de comunicação ou persona que deve ser replicado?",
        placeholder:
          "Ex.: Tom consultivo, direto, com ênfase em storytelling baseado em dados.",
      },
    ],
  },
  {
    id: "entregaveis",
    title: "Formato e entregáveis",
    description:
      "Defina a estrutura, profundidade e critérios de validação para a resposta ideal.",
    questions: [
      {
        id: "formato",
        label: "Formato e estrutura",
        helper:
          "Como a resposta deve ser apresentada? Lista numerada, plano por fases, script, tabela?",
        placeholder:
          "Ex.: Um roadmap dividido em 4 sprints com tarefas principais e KPIs.",
      },
      {
        id: "nivel_detalhe",
        label: "Nível de detalhe",
        helper:
          "Qual granularidade é esperada? Alto nível, detalhado com exemplos, outputs técnicos?",
        placeholder:
          "Ex.: Detalhar recomendações com justificativas, riscos e sinais de alerta.",
      },
      {
        id: "criterios_avaliacao",
        label: "Critérios de avaliação",
        helper:
          "Como será avaliada a qualidade da resposta? Há critérios de aceitação?",
        placeholder:
          "Ex.: Deve incluir análise SWOT, estimativa de esforço e plano de mitigação.",
      },
    ],
  },
  {
    id: "operacao",
    title: "Operação e implementação",
    description:
      "Antecipe riscos, interdependências e gatilhos de ação para planejar a execução.",
    questions: [
      {
        id: "risco",
        label: "Riscos e desafios conhecidos",
        helper:
          "Há obstáculos que precisam ser monitorados ou mitigados desde o início?",
        placeholder:
          "Ex.: Dependência de aprovações legais em múltiplas jurisdições.",
      },
      {
        id: "proximos_passos",
        label: "Próximos passos esperados",
        helper:
          "Qual ação concreta deve acontecer imediatamente após receber a resposta?",
        placeholder:
          "Ex.: Priorizar backlog e aprovar orçamento com o CFO.",
      },
      {
        id: "feedback_loop",
        label: "Feedback e iteração",
        helper:
          "Como o aprendizado será capturado? Há checkpoints ou rituais definidos?",
        placeholder:
          "Ex.: Revisões quinzenais com squad de growth e liderança.",
      },
    ],
  },
];

const TONE_PRESETS: TonePreset[] = [
  {
    id: "consultivo",
    title: "Consultor estratégico",
    description:
      "Respostas analíticas, com recomendações priorizadas, riscos e planos de ação.",
    cue:
      "Adote um tom consultivo, analítico e pragmático. Entregue recomendações priorizadas com justificativas, riscos associados e próximos passos sugeridos.",
  },
  {
    id: "facilitador",
    title: "Facilitador colaborativo",
    description:
      "Transforma respostas em guias co-criados, incentivando decisões em conjunto.",
    cue:
      "Atue como um facilitador colaborativo, destacando oportunidades de co-criação, perguntas orientadoras e propostas de alinhamento entre equipes.",
  },
  {
    id: "especialista",
    title: "Especialista técnico",
    description:
      "Resposta precisa, com diretrizes táticas, métricas e melhores práticas.",
    cue:
      "Fale como um especialista técnico sênior, fornecendo instruções acionáveis, dependências relevantes, métricas de acompanhamento e padrões de qualidade.",
  },
  {
    id: "visionario",
    title: "Visionário inspirador",
    description:
      "Enquadramento aspiracional, cenários futuros e storytelling mobilizador.",
    cue:
      "Use um tom visionário e inspirador, conectando o plano a cenários futuros, impacto amplo e mensagens que mobilizem os stakeholders.",
  },
];

const totalQuestions = QUESTION_GROUPS.reduce(
  (acc, group) => acc + group.questions.length,
  0,
);

const INITIAL_ANSWERS = Object.fromEntries(
  QUESTION_GROUPS.flatMap((group) =>
    group.questions.map(({ id }) => [id, ""]),
  ),
) as Record<string, string>;

export function PromptAssistant() {
  const [answers, setAnswers] = useState<Record<string, string>>(
    INITIAL_ANSWERS,
  );
  const [activeQuestionId, setActiveQuestionId] = useState<string>(
    QUESTION_GROUPS[0]?.questions[0]?.id ?? "",
  );
  const [tonePreset, setTonePreset] = useState<TonePreset>(TONE_PRESETS[0]);
  const [customInstructions, setCustomInstructions] = useState("");
  const [copied, setCopied] = useState(false);

  const answeredCount = useMemo(
    () =>
      Object.values(answers).reduce(
        (acc, value) => (value.trim().length > 0 ? acc + 1 : acc),
        0,
      ),
    [answers],
  );

  const coverage = Math.round((answeredCount / totalQuestions) * 100);

  const nextQuestion = useMemo(() => {
    for (const group of QUESTION_GROUPS) {
      for (const question of group.questions) {
        if (!answers[question.id]?.trim()) {
          return question;
        }
      }
    }
    return null;
  }, [answers]);

  const activeQuestion = useMemo(() => {
    for (const group of QUESTION_GROUPS) {
      for (const question of group.questions) {
        if (question.id === activeQuestionId) {
          return question;
        }
      }
    }
    return nextQuestion ?? QUESTION_GROUPS[0]?.questions[0];
  }, [activeQuestionId, nextQuestion]);

  const uncoveredEssentials = useMemo(() => {
    const essentials: Question[] = [];
    QUESTION_GROUPS.forEach((group) => {
      group.questions.forEach((question) => {
        if (question.critical && !answers[question.id]?.trim()) {
          essentials.push(question);
        }
      });
    });
    return essentials;
  }, [answers]);

  const insights = useMemo(() => {
    const gaps = QUESTION_GROUPS.flatMap((group) =>
      group.questions
        .filter((question) => !answers[question.id]?.trim())
        .map((question) => ({
          id: question.id,
          label: question.label,
          description: question.helper,
        })),
    );

    return {
      gaps,
      triage: uncoveredEssentials.slice(0, 2),
    };
  }, [answers, uncoveredEssentials]);

  const finalPrompt = useMemo(() => {
    const blocks: string[] = [];

    blocks.push(
      "Você é um assistente de IA especialista em estruturar soluções complexas, capaz de fazer perguntas, validar suposições e entregar respostas acionáveis.",
    );

    QUESTION_GROUPS.forEach((group) => {
      const entries = group.questions
        .map((question) => {
          const value = answers[question.id]?.trim();
          if (!value) return null;
          return `- ${question.label}: ${value}`;
        })
        .filter(Boolean);

      if (entries.length > 0) {
        blocks.push(`${group.title}:\n${entries.join("\n")}`);
      }
    });

    if (tonePreset) {
      blocks.push(`Tom e postura desejados: ${tonePreset.cue}`);
    }

    if (customInstructions.trim()) {
      blocks.push(`Instruções adicionais: ${customInstructions.trim()}`);
    }

    blocks.push(
      "Valide as informações ausentes antes de responder e proponha perguntas complementares se identificar lacunas críticas.",
    );

    return blocks.join("\n\n");
  }, [answers, customInstructions, tonePreset]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(finalPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch (error) {
      setCopied(false);
    }
  };

  const handleSelectQuestion = (questionId: string) => {
    setActiveQuestionId(questionId);
  };

  const handleNextQuestion = () => {
    if (nextQuestion) {
      setActiveQuestionId(nextQuestion.id);
    }
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  return (
    <div className="flex min-h-screen flex-col gap-10 bg-slate-950/95 pb-16 pt-10 text-slate-100">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900" />
      <div className="mx-auto w-full max-w-6xl px-6 lg:px-10">
        <header className="space-y-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-lg">
          <div className="flex flex-col gap-5 rounded-3xl bg-gradient-to-br from-slate-900/95 via-slate-950/90 to-slate-900/95 p-10 shadow-xl shadow-slate-900/40">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/80">
              <SparklesIcon className="h-4 w-4" />
              Prompt Architect
            </span>
            <div className="space-y-3">
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Construa prompts estratégicos com clareza e inteligência guiada
              </h1>
              <p className="max-w-3xl text-base text-slate-200 sm:text-lg">
                Um assistente interativo que faz as perguntas certas antes de gerar
                o prompt, estrutura informações críticas e oferece insights para
                acelerar projetos complexos.
              </p>
            </div>
            <div className="grid gap-4 text-sm sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-100/60">
                  <FireIcon className="h-4 w-4" />
                  Cobertura estratégica
                </div>
                <div className="mt-2 text-3xl font-semibold text-white">
                  {coverage}%
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  {answeredCount} de {totalQuestions} pontos mapeados.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-100/60">
                  <LightBulbIcon className="h-4 w-4" />
                  Próxima pergunta sugerida
                </div>
                <p className="mt-2 text-sm text-slate-100">
                  {nextQuestion
                    ? nextQuestion.label
                    : "Todas as perguntas base foram respondidas."}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-100/60">
                  <AdjustmentsVerticalIcon className="h-4 w-4" />
                  Postura selecionada
                </div>
                <p className="mt-2 text-sm text-slate-100">{tonePreset.title}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {tonePreset.description}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <section className="space-y-8">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-900/40 backdrop-blur">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Entrevista guiada
                    </h2>
                    <p className="text-sm text-slate-300">
                      Responda progressivamente às perguntas essenciais. O
                      assistente prioriza lacunas críticas automaticamente.
                    </p>
                  </div>
                </div>

                {activeQuestion && (
                  <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/50 p-6">
                    <div className="space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/70">
                        Pergunta ativa
                      </span>
                      <h3 className="text-xl font-medium text-white">
                        {activeQuestion.label}
                      </h3>
                      <p className="text-sm text-slate-300">
                        {activeQuestion.helper}
                      </p>
                    </div>
                    <textarea
                      value={answers[activeQuestion.id] ?? ""}
                      onChange={(event) =>
                        handleAnswerChange(activeQuestion.id, event.target.value)
                      }
                      className="h-36 w-full resize-none rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/40"
                      placeholder={activeQuestion.placeholder}
                    />
                    {activeQuestion.followUps &&
                      activeQuestion.followUps.length > 0 && (
                        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4">
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200/70">
                            Explorar mais a fundo
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {activeQuestion.followUps.map((followUp) => (
                              <button
                                key={followUp.id}
                                type="button"
                                onClick={() => {
                                  const current =
                                    answers[activeQuestion.id]?.trim() ?? "";
                                  const appended = current.length
                                    ? `${current}\n• ${followUp.text}`
                                    : `• ${followUp.text}`;
                                  handleAnswerChange(
                                    activeQuestion.id,
                                    appended,
                                  );
                                }}
                                className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-xs font-medium text-cyan-100 transition hover:border-cyan-200/60 hover:bg-cyan-300/20"
                              >
                                {followUp.text}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="inline-flex items-center gap-2 rounded-full bg-cyan-400/90 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                      >
                        Avançar para próxima
                      </button>
                      <div className="flex flex-wrap gap-2">
                        {QUESTION_GROUPS.flatMap((group) => group.questions).map(
                          (question) => (
                            <button
                              key={question.id}
                              type="button"
                              onClick={() => handleSelectQuestion(question.id)}
                              className={`rounded-full px-3 py-1 text-xs transition ${
                                activeQuestionId === question.id
                                  ? "bg-cyan-300 text-slate-950"
                                  : answers[question.id]?.trim()
                                  ? "border border-cyan-200/50 bg-cyan-200/10 text-cyan-100"
                                  : "border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-200/40 hover:text-cyan-100"
                              }`}
                            >
                              {question.label}
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-900/30 backdrop-blur">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-white">
                  Painel de coleta rápida
                </h2>
                <p className="text-sm text-slate-300">
                  Ajuste ou complete os blocos principais para refinar o prompt.
                </p>
              </div>
              <div className="space-y-5">
                {QUESTION_GROUPS.map((group) => (
                  <div
                    key={group.id}
                    className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/40 p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-base font-semibold text-white">
                          {group.title}
                        </h3>
                        <span className="text-xs text-slate-400">
                          {group.questions.filter(
                            (question) => answers[question.id]?.trim(),
                          ).length}{" "}
                          / {group.questions.length}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-300">
                        {group.description}
                      </p>
                    </div>
                    <div className="space-y-4">
                      {group.questions.map((question) => (
                        <div key={question.id} className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor={`input-${question.id}`}
                              className="text-sm font-medium text-slate-100"
                            >
                              {question.label}
                            </label>
                            {question.critical && (
                              <span className="rounded-full border border-rose-400/40 bg-rose-400/10 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-rose-200">
                                Essencial
                              </span>
                            )}
                          </div>
                          <textarea
                            id={`input-${question.id}`}
                            value={answers[question.id]}
                            onChange={(event) =>
                              handleAnswerChange(
                                question.id,
                                event.target.value,
                              )
                            }
                            placeholder={question.placeholder}
                            className="h-28 w-full resize-none rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/40"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="custom-instructions"
                  className="text-sm font-medium text-slate-100"
                >
                  Instruções adicionais e nuance desejada
                </label>
                <textarea
                  id="custom-instructions"
                  value={customInstructions}
                  onChange={(event) => setCustomInstructions(event.target.value)}
                  placeholder="Adicione mensagens específicas, critérios de exclusão ou casos de uso para validar."
                  className="h-28 w-full resize-none rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/40"
                />
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="space-y-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 via-slate-950/95 to-slate-900/95 p-6 shadow-2xl shadow-slate-950/50 backdrop-blur">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-white">
                  Tom e postura
                </h2>
                <p className="text-sm text-slate-300">
                  Combine o estilo mais adequado ao seu cenário.
                </p>
              </div>
              <div className="space-y-3">
                {TONE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setTonePreset(preset)}
                    className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                      tonePreset.id === preset.id
                        ? "border-cyan-300/70 bg-cyan-200/15 text-white shadow-inner shadow-cyan-300/20"
                        : "border-white/10 bg-white/5 text-slate-200 hover:border-cyan-100/40 hover:bg-cyan-100/10 hover:text-white"
                    }`}
                  >
                    <div className="font-medium">{preset.title}</div>
                    <p className="mt-1 text-xs text-slate-300">
                      {preset.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-900/40 backdrop-blur">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Prompt consolidado
                  </h2>
                  <p className="text-sm text-slate-300">
                    Conteúdo gerado automaticamente com base nas respostas.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 rounded-full border border-cyan-300/40 bg-cyan-200/20 px-3 py-1 text-xs font-semibold text-cyan-50 transition hover:border-cyan-200/60 hover:bg-cyan-200/30"
                >
                  {copied ? (
                    <>
                      <ClipboardDocumentCheckIcon className="h-4 w-4" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <ClipboardDocumentIcon className="h-4 w-4" />
                      Copiar
                    </>
                  )}
                </button>
              </div>
              <div className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 text-sm text-slate-200">
                  <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-cyan-50/90">
                    {finalPrompt}
                  </pre>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 via-slate-950/95 to-slate-900/90 p-6 shadow-2xl shadow-slate-950/60 backdrop-blur">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Radar de atenção
                  </h2>
                  <p className="text-sm text-slate-300">
                    Monitoramento das lacunas e próximos passos recomendados.
                  </p>
                </div>
                <FireIcon className="h-6 w-6 text-rose-300/80" />
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Cobertura atual</span>
                    <span>{coverage}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 transition-all"
                      style={{ width: `${coverage}%` }}
                    />
                  </div>
                </div>
                {insights.triage.length > 0 && (
                  <div className="space-y-2 rounded-2xl border border-rose-400/30 bg-rose-400/10 p-4">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-100">
                      Pontos críticos
                    </span>
                    <ul className="space-y-2 text-sm text-rose-50">
                      {insights.triage.map((question) => (
                        <li key={question.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectQuestion(question.id)}
                            className="underline decoration-dotted underline-offset-4 transition hover:text-white"
                          >
                            {question.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-100">
                    Perguntas restantes
                  </span>
                  {insights.gaps.length === 0 ? (
                    <p className="text-sm text-slate-200">
                      Tudo mapeado! Agora refine detalhes específicos ou ajuste o
                      tom de resposta.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-sm text-slate-200">
                      {insights.gaps.slice(0, 6).map((gap) => (
                        <li key={gap.id} className="space-y-1">
                          <button
                            type="button"
                            onClick={() => handleSelectQuestion(gap.id)}
                            className="font-medium text-cyan-100 underline decoration-dotted underline-offset-4 transition hover:text-white"
                          >
                            {gap.label}
                          </button>
                          <p className="text-xs text-slate-400">{gap.description}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}

