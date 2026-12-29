import React, { useMemo } from 'react';
import { AlertTriangle, ArrowLeft, Download, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { Language } from '../types';
import { WEEK2_PRIVACY_URL } from '../utils/week2Pilot';
import { WEEK2_MANAGER_DEMO_MEMBERS, buildWeek2ManagerDemoCsv, summarizeWeek2ManagerCohort, type Week2ManagerDemoAccess } from '../utils/week2Manager';

const copy = (lang: Language) => lang === Language.PT ? {
  demo:'Demo · dados fictícios', title:'Sua turma de alunos em 30 segundos', cohort:'Turma de alunos',
  members:'alunos', activation:'ativação', week2:'voltaram na semana 2', risk:'precisam de atenção', workouts:'treinos',
  attention:'Precisam de atenção agora', empty:'Ninguém em risco agora.', action:'Ação', last:'último treino', never:'nunca', day:'Dia',
  csv:'CSV demo', back:'Visão do aluno', privacy:'Dados e retenção',
  note:'Demo com dados fictícios. Aluno vê só a própria jornada.',
  actions:{welcome:'Boas-vindas + 1º treino',nudge:'Mensagem de empurrão',celebrate:'Celebrar retorno',none:'Sem ação agora'},
  risks:{not_activated:'Não ativou',high:'Risco alto',medium:'Atenção',low:'No ritmo'},
} : lang === Language.ES ? {
  demo:'Demo · datos ficticios', title:'Tu grupo de alumnos en 30 segundos', cohort:'Grupo de alumnos',
  members:'alumnos', activation:'activación', week2:'volvieron en la semana 2', risk:'necesitan atención', workouts:'entrenamientos',
  attention:'Necesitan atención ahora', empty:'Nadie en riesgo ahora.', action:'Acción', last:'último entrenamiento', never:'nunca', day:'Día',
  csv:'CSV demo', back:'Vista del alumno', privacy:'Datos y retención',
  note:'Demo con datos ficticios. El alumno ve solo su jornada.',
  actions:{welcome:'Bienvenida + 1er entrenamiento',nudge:'Mensaje de empuje',celebrate:'Celebrar regreso',none:'Sin acción ahora'},
  risks:{not_activated:'No activó',high:'Riesgo alto',medium:'Atención',low:'En ritmo'},
} : {
  demo:'Demo · fictional data', title:'Your new-member group in 30 seconds', cohort:'New-member group',
  members:'members', activation:'activation', week2:'returned in week 2', risk:'need attention', workouts:'workouts',
  attention:'Need attention now', empty:'No one at risk right now.', action:'Action', last:'last workout', never:'never', day:'Day',
  csv:'Demo CSV', back:'Member view', privacy:'Data & retention',
  note:'Demo with fictional data. Members see only their own journey.',
  actions:{welcome:'Welcome + first workout',nudge:'Nudge message',celebrate:'Celebrate return',none:'No action now'},
  risks:{not_activated:'Not activated',high:'High risk',medium:'Watch',low:'On track'},
};

const riskOrder = { high: 0, not_activated: 1, medium: 2, low: 3 } as const;

export const Week2ManagerDemo: React.FC<{ lang: Language; access: Week2ManagerDemoAccess }> = ({ lang, access }) => {
  const t = copy(lang);
  const summary = useMemo(() => summarizeWeek2ManagerCohort(WEEK2_MANAGER_DEMO_MEMBERS), []);
  const attention = useMemo(() => [...WEEK2_MANAGER_DEMO_MEMBERS]
    .filter(m => m.risk !== 'low')
    .sort((a, b) => riskOrder[a.risk] - riskOrder[b.risk] || b.journeyDay - a.journeyDay), []);
  const downloadCsv = () => {
    const blob = new Blob([buildWeek2ManagerDemoCsv(access)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `week2-manager-demo-${access.gymSlug}-${access.cohort}.csv`; a.click();
    URL.revokeObjectURL(url);
  };
  const cards = [
    { icon: Users, value: summary.total, label: t.members },
    { icon: TrendingUp, value: `${summary.activationRate}%`, label: t.activation },
    { icon: TrendingUp, value: `${summary.week2ReturnRate}%`, label: t.week2 },
    { icon: AlertTriangle, value: summary.atRisk, label: t.risk },
  ];
  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 font-sans" translate="no">
      <header className="px-5 sm:px-8 py-4 bg-slate-800 border-b border-slate-700/50 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-2 notranslate"><span className="text-xl font-black italic uppercase tracking-tighter">WEEK2<span className="text-indigo-400"> GYM</span></span><span className="text-[9px] font-black uppercase tracking-widest opacity-40">by MyFitRout</span></div>
        <span className="text-[10px] font-black uppercase tracking-widest bg-amber-400/15 text-amber-300 border border-amber-400/30 px-3 py-2 rounded-full">{t.demo}</span>
      </header>
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-12 space-y-5">
        <section className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight">{t.title}</h1>
            <p className="mt-2 text-xs font-black uppercase tracking-widest text-slate-400">{t.cohort}: {access.gymSlug} · {access.cohort} · {summary.workouts} {t.workouts}</p>
          </div>
          <button onClick={downloadCsv} className="inline-flex items-center gap-2 bg-slate-800 border border-slate-600 text-slate-200 px-4 py-2.5 rounded-2xl font-black text-[11px] uppercase active:scale-95 transition-all"><Download size={14}/>{t.csv}</button>
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {cards.map(({icon:Icon,value,label}) => (
            <article key={label} className="bg-slate-800 p-5 sm:p-6 rounded-[28px] border border-slate-700/50">
              <Icon size={22} className="text-indigo-300" />
              <p className="text-4xl sm:text-5xl font-black mt-3">{value}</p>
              <p className="text-[11px] font-black uppercase tracking-widest text-slate-400 mt-2">{label}</p>
            </article>
          ))}
        </section>

        <section className="bg-slate-800 p-5 sm:p-6 rounded-[28px] border border-slate-700/50">
          <h2 className="text-xl sm:text-2xl font-black flex items-center gap-2"><AlertTriangle size={20} className="text-amber-300"/>{t.attention}</h2>
          {attention.length === 0 ? <p className="text-slate-300 mt-3 font-bold">{t.empty}</p> : (
            <div className="mt-4 space-y-3">
              {attention.map(m => (
                <article key={m.memberId} className="flex flex-wrap gap-3 items-center justify-between bg-slate-900/60 border border-slate-700/60 rounded-3xl p-4">
                  <div className="min-w-[180px]">
                    <p className="font-black text-lg">{m.displayName}</p>
                    <p className="text-xs font-bold text-slate-400">{t.day} {m.journeyDay} · {m.checkpoint} · {t.last}: {m.lastWorkoutDay || t.never}</p>
                  </div>
                  <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${m.risk==='medium'?'bg-amber-500/15 text-amber-300':'bg-rose-500/15 text-rose-300'}`}>{t.risks[m.risk]}</span>
                  <p className="font-black text-slate-100">{t.action}: {t.actions[m.suggestedAction]}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="space-y-3 text-xs font-bold text-slate-400">
          <p>{t.note}</p>
          <div className="flex flex-wrap gap-4 items-center justify-between font-black uppercase tracking-widest">
            <a href={`/app?gym=${access.gymSlug}&cohort=${access.cohort}&source=qr`} className="inline-flex items-center gap-2 text-indigo-300 underline underline-offset-4"><ArrowLeft size={14}/>{t.back}</a>
            <a href={WEEK2_PRIVACY_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-indigo-300 underline underline-offset-4"><ShieldCheck size={14}/>{t.privacy}</a>
          </div>
        </footer>
      </main>
    </div>
  );
};
