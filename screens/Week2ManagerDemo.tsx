import React, { useMemo } from 'react';
import { AlertTriangle, ArrowLeft, Download, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { Language } from '../types';
import { WEEK2_PRIVACY_URL } from '../utils/week2Pilot';
import { WEEK2_MANAGER_DEMO_MEMBERS, buildWeek2ManagerDemoCsv, summarizeWeek2ManagerCohort, type Week2ManagerDemoAccess } from '../utils/week2Manager';

const copy = (lang: Language) => lang === Language.PT ? {
  badge:'WEEK2 GYM · VISÃO DO GESTOR · DEMO ASSISTIDA', title:'Sua coorte em 30 segundos',
  demo:'Dados fictícios e rotulados. Nenhum aluno real é mostrado aqui. Acesso real do gestor só depois de role Supabase + RLS + DPA confirmados.',
  cohort:'Coorte', members:'alunos na coorte', activation:'ativação', week2:'voltaram na semana 2', risk:'precisam de atenção', workouts:'treinos concluídos',
  aggregate:'Primeiro o agregado. Detalhe mínimo só para agir.', action:'Ação sugerida', member:'Aluno (fictício)', journey:'Jornada', last:'Último treino', never:'nunca',
  csv:'Baixar relatório CSV (demo)', back:'Voltar para visão do aluno', privacy:'Política de Dados e Retenção',
  note:'O aluno vê só a própria jornada, treino e progresso. O gestor vê a coorte agregada e, quando necessário, o mínimo operacional: checkpoint, último treino, risco e próxima ação — sem email, sem dados de saúde e sem ranking.',
  actions:{welcome:'Boas-vindas + primeiro treino',nudge:'Mensagem de empurrão',celebrate:'Celebrar retorno',none:'Sem ação agora'},
  risks:{not_activated:'Não ativou',high:'Risco alto',medium:'Atenção',low:'No ritmo'},
} : lang === Language.ES ? {
  badge:'WEEK2 GYM · VISTA DEL GESTOR · DEMO ASISTIDA', title:'Tu cohorte en 30 segundos',
  demo:'Datos ficticios y etiquetados. Aquí no se muestra ningún alumno real. El acceso real del gestor solo después de confirmar rol Supabase + RLS + DPA.',
  cohort:'Cohorte', members:'alumnos en la cohorte', activation:'activación', week2:'volvieron en la semana 2', risk:'necesitan atención', workouts:'entrenamientos completados',
  aggregate:'Primero el agregado. Detalle mínimo solo para actuar.', action:'Acción sugerida', member:'Alumno (ficticio)', journey:'Jornada', last:'Último entrenamiento', never:'nunca',
  csv:'Descargar informe CSV (demo)', back:'Volver a la vista del alumno', privacy:'Política de Datos y Retención',
  note:'El alumno ve solo su jornada, entrenamiento y progreso. El gestor ve la cohorte agregada y, cuando hace falta, el mínimo operativo: checkpoint, último entrenamiento, riesgo y próxima acción — sin email, sin datos de salud y sin ranking.',
  actions:{welcome:'Bienvenida + primer entrenamiento',nudge:'Mensaje de empuje',celebrate:'Celebrar regreso',none:'Sin acción ahora'},
  risks:{not_activated:'No activó',high:'Riesgo alto',medium:'Atención',low:'En ritmo'},
} : {
  badge:'WEEK2 GYM · MANAGER VIEW · ASSISTED DEMO', title:'Your cohort in 30 seconds',
  demo:'Fictional, labelled data. No real member is shown here. Real manager access only after Supabase role + RLS + DPA are confirmed.',
  cohort:'Cohort', members:'members in cohort', activation:'activation', week2:'returned in week 2', risk:'need attention', workouts:'workouts completed',
  aggregate:'Aggregate first. Minimum detail only to act.', action:'Suggested action', member:'Member (fictional)', journey:'Journey', last:'Last workout', never:'never',
  csv:'Download CSV report (demo)', back:'Back to member view', privacy:'Data & Retention Policy',
  note:'Members see only their own journey, workout and progress. Managers see the aggregate cohort and, when needed, the operational minimum: checkpoint, last workout, risk and next action — no email, no health data, no ranking.',
  actions:{welcome:'Welcome + first workout',nudge:'Nudge message',celebrate:'Celebrate return',none:'No action now'},
  risks:{not_activated:'Not activated',high:'High risk',medium:'Watch',low:'On track'},
};

export const Week2ManagerDemo: React.FC<{ lang: Language; access: Week2ManagerDemoAccess }> = ({ lang, access }) => {
  const t = copy(lang);
  const summary = useMemo(() => summarizeWeek2ManagerCohort(WEEK2_MANAGER_DEMO_MEMBERS), []);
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
    <div className="min-h-screen bg-slate-900 text-slate-50 font-sans">
      <header className="px-6 py-5 bg-slate-800 border-b border-slate-700/50 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-2"><span className="text-xl font-black italic uppercase tracking-tighter">WEEK2<span className="text-indigo-400"> GYM</span></span><span className="text-[9px] font-black uppercase tracking-widest opacity-40">by MyFitRout</span></div>
        <span className="text-[10px] font-black uppercase tracking-widest bg-amber-400/15 text-amber-300 border border-amber-400/30 px-3 py-2 rounded-full">Demo</span>
      </header>
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16 space-y-5">
        <section className="bg-gradient-to-br from-indigo-600 to-violet-800 p-6 sm:p-8 rounded-[35px] border border-indigo-400/30 shadow-2xl">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/75">{t.badge}</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mt-2">{t.title}</h1>
          <p className="mt-3 text-sm font-bold text-white/85 max-w-3xl">{t.demo}</p>
          <p className="mt-4 text-xs font-black uppercase tracking-widest text-white/70">{t.cohort}: {access.gymSlug} · {access.cohort} · {summary.workouts} {t.workouts}</p>
        </section>
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label={t.aggregate}>
          {cards.map(({icon:Icon,value,label}) => (
            <article key={label} className="bg-slate-800 p-5 rounded-[28px] border border-slate-700/50">
              <Icon size={22} className="text-indigo-300" /><p className="text-3xl font-black mt-3">{value}</p>
              <p className="text-[11px] font-black uppercase tracking-widest text-slate-400 mt-1">{label}</p>
            </article>
          ))}
        </section>
        <section className="bg-slate-800 p-5 sm:p-6 rounded-[28px] border border-slate-700/50">
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div><h2 className="text-xl font-black">{t.aggregate}</h2><p className="text-sm text-slate-300 mt-1 max-w-3xl">{t.note}</p></div>
            <button onClick={downloadCsv} className="inline-flex items-center gap-2 bg-white text-indigo-800 px-5 py-3 rounded-2xl font-black text-xs uppercase shadow-lg active:scale-95 transition-all"><Download size={16}/>{t.csv}</button>
          </div>
          <div className="overflow-x-auto mt-5">
            <table className="w-full text-left text-sm min-w-[720px]">
              <thead><tr className="text-[10px] uppercase tracking-widest text-slate-400 border-b border-slate-700">
                <th className="py-3 pr-4">{t.member}</th><th className="py-3 pr-4">{t.journey}</th><th className="py-3 pr-4">{t.last}</th><th className="py-3 pr-4">Status</th><th className="py-3">{t.action}</th>
              </tr></thead>
              <tbody>{WEEK2_MANAGER_DEMO_MEMBERS.map(m => (
                <tr key={m.memberId} className="border-b border-slate-700/50">
                  <td className="py-3 pr-4 font-black">{m.displayName}<span className="block text-[10px] uppercase tracking-widest text-slate-500">{m.memberId}</span></td>
                  <td className="py-3 pr-4">Day {m.journeyDay} · {m.checkpoint} · {m.workoutsCompleted} workouts</td>
                  <td className="py-3 pr-4">{m.lastWorkoutDay || t.never}</td>
                  <td className="py-3 pr-4"><span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${m.risk==='low'?'bg-emerald-500/15 text-emerald-300':m.risk==='medium'?'bg-amber-500/15 text-amber-300':'bg-rose-500/15 text-rose-300'}`}>{t.risks[m.risk]}</span></td>
                  <td className="py-3 font-bold text-slate-200">{t.actions[m.suggestedAction]}</td>
                </tr>))}
              </tbody>
            </table>
          </div>
        </section>
        <footer className="flex flex-wrap gap-4 items-center justify-between text-xs font-black uppercase tracking-widest">
          <a href={`/app?gym=${access.gymSlug}&cohort=${access.cohort}&source=qr`} className="inline-flex items-center gap-2 text-indigo-300 underline underline-offset-4"><ArrowLeft size={14}/>{t.back}</a>
          <a href={WEEK2_PRIVACY_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-indigo-300 underline underline-offset-4"><ShieldCheck size={14}/>{t.privacy}</a>
        </footer>
      </main>
    </div>
  );
};
