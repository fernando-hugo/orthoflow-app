'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Activity, LayoutDashboard, Smartphone, ShieldCheck, ArrowRight } from 'lucide-react';

export default function LoginHome() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#050A15] flex items-center justify-center p-4 relative overflow-hidden font-sans select-none">
      
      {/* Efeito de Fundo Cyberpunk (Decorativo) */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-[#050A15] to-[#050A15] pointer-events-none"></div>
      
      <div className="bg-[#0a1226]/80 backdrop-blur-xl p-8 lg:p-12 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-slate-800 relative z-10 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Cabeçalho da Marca */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-cyan-500/10 rounded-3xl mb-4 border border-cyan-500/30 shadow-[0_0_40px_rgba(6,182,212,0.2)]">
            <Activity className="w-10 h-10 text-cyan-400" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter italic">ORTHOFLOW</h1>
          <p className="text-slate-500 text-[10px] mt-2 uppercase tracking-[0.3em] font-bold">Ecossistema Cirúrgico</p>
        </div>
        
        <div className="space-y-6">
          <div className="flex items-center gap-4 mb-6">
              <div className="h-px bg-slate-800 flex-1"></div>
              <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Acessar Como</span>
              <div className="h-px bg-slate-800 flex-1"></div>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            
            {/* Botão 1: Gestão (AGORA GENÉRICO PARA EMPRESAS) */}
            <button 
              onClick={() => router.push('/empresa')}
              className="group relative flex items-center justify-between w-full p-5 bg-[#050a15] border border-slate-800 rounded-2xl hover:border-cyan-500 hover:bg-cyan-500/5 transition-all duration-300"
            >
              <div className="flex items-center gap-4">
                  <div className="bg-slate-800 p-3 rounded-xl group-hover:bg-cyan-500 group-hover:text-black transition-colors text-slate-400">
                    <LayoutDashboard size={24} />
                  </div>
                  <div className="text-left">
                    <span className="block text-sm font-black text-white uppercase group-hover:text-cyan-400 transition-colors">Gestão Empresarial</span>
                    <span className="block text-[10px] text-slate-500 font-bold uppercase">Distribuidoras & Hospitais</span>
                  </div>
              </div>
              <ArrowRight size={20} className="text-slate-700 group-hover:text-cyan-500 group-hover:translate-x-1 transition-all"/>
            </button>

            {/* Botão 2: Instrumentador */}
            <button 
              onClick={() => router.push('/instrumentador')}
              className="group relative flex items-center justify-between w-full p-5 bg-[#050a15] border border-slate-800 rounded-2xl hover:border-purple-500 hover:bg-purple-500/5 transition-all duration-300"
            >
              <div className="flex items-center gap-4">
                  <div className="bg-slate-800 p-3 rounded-xl group-hover:bg-purple-500 group-hover:text-white transition-colors text-slate-400">
                    <Smartphone size={24} />
                  </div>
                  <div className="text-left">
                    <span className="block text-sm font-black text-white uppercase group-hover:text-purple-400 transition-colors">Portal do Técnico</span>
                    <span className="block text-[10px] text-slate-500 font-bold uppercase">App Mobile / Agenda</span>
                  </div>
              </div>
              <ArrowRight size={20} className="text-slate-700 group-hover:text-purple-500 group-hover:translate-x-1 transition-all"/>
            </button>

          </div>
        </div>
        
        {/* Rodapé Seguro */}
        <div className="mt-12 text-center pt-6 border-t border-slate-800/50">
          <p className="text-slate-600 text-[10px] flex items-center justify-center gap-2 font-medium">
            <ShieldCheck size={12} className="text-emerald-500"/> Ambiente Seguro V1.6 • <span className="text-cyan-500 font-black">DaarkStar TEC</span>
          </p>
        </div>
      </div>
    </div>
  );
}
