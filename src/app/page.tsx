'use client';
import Link from 'next/link';
import { ShieldCheck, User, Activity, ChevronRight, Code2 } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 font-sans relative overflow-hidden">
      {/* Efeito de fundo tech */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-[440px] bg-[#0f172a]/80 backdrop-blur-xl border border-slate-800 p-10 rounded-[3rem] shadow-2xl relative z-10 text-center">
        
        {/* LOGO SEÇÃO */}
        <div className="mb-10 flex flex-col items-center">
           <div className="w-20 h-20 bg-cyan-500/10 border border-cyan-500/20 rounded-3xl flex items-center justify-center mb-6 shadow-inner">
              <Activity className="text-cyan-400" size={40} strokeWidth={1.5} />
           </div>
           <h1 className="text-5xl font-black text-white italic tracking-tighter leading-none">
             ORTHO<span className="text-cyan-500">FLOW</span>
           </h1>
           <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] mt-3 opacity-60">
             Ecossistema Cirúrgico
           </p>
        </div>

        <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent mb-10"></div>

        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-6">Acessar como</p>

        {/* BOTÕES DE ACESSO */}
        <div className="space-y-4">
          <Link href="/admin" className="group flex items-center justify-between p-5 bg-slate-900 border border-slate-800 rounded-3xl hover:border-cyan-500/50 hover:bg-slate-800/50 transition-all active:scale-95 shadow-lg">
             <div className="flex items-center gap-4">
                <div className="bg-cyan-500/10 p-3 rounded-2xl group-hover:bg-cyan-500/20 transition-colors">
                   <ShieldCheck className="text-cyan-400" size={24}/>
                </div>
                <div className="text-left">
                   <h2 className="text-lg font-black text-white leading-none mb-1">GESTÃO EMPRESARIAL</h2>
                   <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">Distribuidores & Hospitais</p>
                </div>
             </div>
             <ChevronRight className="text-slate-700 group-hover:text-cyan-400 transition-colors" size={20}/>
          </Link>

          <Link href="/portal" className="group flex items-center justify-between p-5 bg-slate-900 border border-slate-800 rounded-3xl hover:border-blue-500/50 hover:bg-slate-800/50 transition-all active:scale-95 shadow-lg">
             <div className="flex items-center gap-4">
                <div className="bg-blue-500/10 p-3 rounded-2xl group-hover:bg-blue-500/20 transition-colors">
                   <User className="text-blue-400" size={24}/>
                </div>
                <div className="text-left">
                   <h2 className="text-lg font-black text-white leading-none mb-1">PORTAL DO TÉCNICO</h2>
                   <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">App Mobile / Agenda de Campo</p>
                </div>
             </div>
             <ChevronRight className="text-slate-700 group-hover:text-blue-400 transition-colors" size={20}/>
          </Link>
        </div>

        {/* RODAPÉ ATUALIZADO: ANUBIS TECH */}
        <div className="mt-12 pt-8 border-t border-slate-800/50">
           <div className="flex items-center justify-center gap-2 mb-2">
              <Code2 size={12} className="text-cyan-500 opacity-50"/>
              <span className="text-[10px] font-black text-white uppercase tracking-widest">ANUBIS TECH</span>
           </div>
           <p className="text-[8px] text-slate-600 font-bold uppercase tracking-tighter">
             Ambiente Seguro V1.7 • Orthoflow Enterprise
           </p>
        </div>
      </div>
    </div>
  );
}
