'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, CheckCircle, Receipt, FileText, 
  Camera, MapPin, Stethoscope, X, DollarSign, AlertTriangle, ChevronRight,
  User, Mail, Phone, ShieldCheck, Cpu, Mic, LifeBuoy, ArrowRight, 
  CalendarDays, Award, Star, Medal, Lock, LogOut, Loader2, ScanLine, Wallet, ChevronDown,
  Code2 // Ícone da Agência
} from 'lucide-react';

// --- COMPONENTE TOAST (MANTIDO) ---
const Toast = ({ msg, onClose }: { msg: string, onClose: () => void }) => {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-white text-slate-800 px-6 py-4 rounded-xl shadow-xl z-[200] border border-slate-200 flex items-center gap-3 animate-in slide-in-from-top duration-300">
      <CheckCircle size={20} className="text-green-500"/> 
      <span className="text-xs font-black uppercase tracking-wide">{msg}</span>
    </div>
  );
};

// --- COMPONENTE LEVEL UP (MANTIDO) ---
const AchievementModal = ({ onClose }: { onClose: () => void }) => (
  <div className="fixed inset-0 bg-slate-900/80 z-[300] flex items-center justify-center p-8 backdrop-blur-sm animate-in fade-in duration-500">
    <div className="text-center relative bg-white p-8 rounded-[3rem] shadow-2xl">
       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-yellow-400/30 rounded-full blur-3xl animate-pulse"></div>
       <div className="relative z-10">
          <Award size={80} className="text-yellow-500 mx-auto mb-6 animate-bounce"/>
          <h2 className="text-3xl font-black text-slate-800 italic uppercase tracking-tighter mb-2">Skill Desbloqueada!</h2>
          <p className="text-yellow-600 font-bold uppercase tracking-widest text-xs mb-8">Sua competência técnica foi reconhecida.</p>
          <button onClick={onClose} className="bg-slate-900 text-white font-black px-8 py-4 rounded-2xl uppercase hover:scale-105 transition-transform text-xs shadow-lg">Receber Conquista</button>
       </div>
    </div>
  </div>
);

// --- DATABASE DE SKILLS (MANTIDO) ---
const SKILL_DB = {
  TRAUMA: {
    N1: ['Peq. Fragmentos', 'Grandes Fragmentos', 'Canulados'],
    N2: ['Haste de Tíbia', 'Haste de Fêmur', 'Haste de Úmero'],
    N3: ['Haste Fêmur Retrógrada', 'Mini Micro', 'Prótese Cabeça Rádio']
  },
  PROTESE: {
    N1: ['Primária Joelho', 'Primária Quadril', 'Primária Ombro'],
    N2: ['Prótese Tornozelo'],
    N3: ['Revisão Joelho', 'Revisão Quadril', 'Revisão Ombro', 'Endoprótese']
  },
  ARTROSCOPIA: {
    N1: ['Simples Joelho', 'Simples Ombro', 'Simples Quadril', 'Simples Tornozelo', 'Simples Cotovelo'],
    N2: ['Sutura Menisco', 'LCA', 'LCP', 'LCM'],
    N3: ['Manguito', 'Instabilidade']
  },
  ROBOTICA: {
    ESPECIALISTA: ['Robótica PTJ', 'Robótica PTQ']
  }
};

const CONFIG_BASE = { empresaNome: 'ORTHOFLOW' };

export default function PortalInstrumentador() {
  const [abaAtiva, setAbaAtiva] = useState('minhas-cirurgias');
  const [showModalIntercorrencia, setShowModalIntercorrencia] = useState(false);
  const [showModalGasto, setShowModalGasto] = useState(false);
  const [showModalSkill, setShowModalSkill] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [swipeState, setSwipeState] = useState<'idle' | 'checked-in' | 'finished'>('idle');
  const [loading, setLoading] = useState(false);
  const [catSelecionada, setCatSelecionada] = useState<string | null>(null);

  // --- ESTADO FINANCEIRO ---
  const [mostrarFinanceiro, setMostrarFinanceiro] = useState(true);
  
  // --- ESTADO DE SKILLS (DINÂMICO) ---
  const [minhasSkills, setMinhasSkills] = useState<string[]>(['TRAUMA - Peq. Fragmentos', 'PROTESE - Primária Joelho']);

  // EFEITOS DE PERSISTÊNCIA
  useEffect(() => {
    const configSalva = localStorage.getItem('orthoflow_config_bonus');
    if (configSalva !== null) setMostrarFinanceiro(configSalva === 'true');
    carregarSkills();
    window.addEventListener('storage', checkUpdates);
    return () => window.removeEventListener('storage', checkUpdates);
  }, []);

  const checkUpdates = () => {
      carregarSkills();
      const trigger = localStorage.getItem('orthoflow_trigger_levelup');
      if (trigger === 'true') {
          setShowLevelUp(true);
          localStorage.removeItem('orthoflow_trigger_levelup');
      }
  };

  const carregarSkills = () => {
      const savedSkills = localStorage.getItem('orthoflow_user_skills');
      if (savedSkills) {
          setMinhasSkills(JSON.parse(savedSkills));
      }
  };

  // MOCK DATA: PERFIL
  const perfilInstrumentador = {
    nome: 'Ricardo Santos',
    telefone: '(11) 98765-4321',
    email: 'ricardo.santos@orthoflow.com.br',
    endereco: 'Rua das Palmeiras, 450 - Santana, SP',
    nivel: 'Sênior',
    admissao: '2023-01-15', 
    totalCirurgiasRealizadas: 452
  };

  // MOCK DATA: AGENDA (10 ITENS PARA TESTE)
  const [agenda, setAgenda] = useState([
    { id: 1, data: 'Hoje', hora: '20:30', hospital: 'Sta. Casa', medico: 'Dr. Silva', tipo: 'PROTESE - PJT Joelho', status: 'Confirmado' },
    { id: 2, data: 'Amanhã', hora: '07:00', hospital: 'Hosp. Luz', medico: 'Dr. Arnaldo', tipo: 'TRAUMA - Rádio Distal', status: 'Aguardando' },
    { id: 3, data: '30/01', hora: '13:30', hospital: 'Hosp. Central', medico: 'Dra. Beatriz', tipo: 'ARTROSCOPIA - Ombro', status: 'Aguardando' },
    { id: 4, data: '31/01', hora: '08:00', hospital: 'Hosp. Metropolitano', medico: 'Dr. Rossi', tipo: 'COLUNA - TLIF', status: 'Aguardando' },
    { id: 5, data: '01/02', hora: '09:00', hospital: 'Hosp. Samaritano', medico: 'Dr. Mendes', tipo: 'TRAUMA - Haste Fêmur', status: 'Aguardando' },
    { id: 6, data: '02/02', hora: '11:00', hospital: 'Hosp. Alvorada', medico: 'Dr. Kleber', tipo: 'PROTESE - Quadril', status: 'Aguardando' },
    { id: 7, data: '03/02', hora: '14:00', hospital: 'Hosp. Paulistano', medico: 'Dra. Carla', tipo: 'TRAUMA - Mão', status: 'Aguardando' },
    { id: 8, data: '04/02', hora: '07:00', hospital: 'Hosp. Leforte', medico: 'Dr. Lima', tipo: 'ARTROSCOPIA - Joelho', status: 'Aguardando' },
    { id: 9, data: '05/02', hora: '15:00', hospital: 'Hosp. São Luiz', medico: 'Dr. Bruno', tipo: 'ROBOTICA - PTJ', status: 'Aguardando' },
    { id: 10, data: '06/02', hora: '08:00', hospital: 'Hosp. 9 de Julho', medico: 'Dra. Meire', tipo: 'TRAUMA - Úmero', status: 'Aguardando' },
  ]);

  const proximaCirurgia = agenda[0];
  const outrasCirurgias = agenda.slice(1);

  // MOCK DATA: CONCLUÍDAS
  const [cirurgiasConcluidas] = useState([
    { id: 101, data: '28/01', hospital: '9 de Julho', tipo: 'PTQ Quadril', valor: 250.00, enviado: true },
    { id: 102, data: '27/01', hospital: 'Hosp. Moriah', tipo: 'Coluna Cervical', valor: 250.00, enviado: true },
    { id: 103, data: '26/01', hospital: 'Sta. Casa', tipo: 'Trauma Tornozelo', valor: 250.00, enviado: true },
    { id: 104, data: '25/01', hospital: 'Hosp. Alvorada', tipo: 'PJT Joelho', valor: 250.00, enviado: true },
    { id: 105, data: '24/01', hospital: 'Hosp. Luz', medico: 'Dr. Mendes', tipo: 'Placa 3.5 Rádio', valor: 250.00, enviado: true },
    { id: 106, data: '23/01', hospital: 'Hosp. Ifor', medico: 'Dr. Castros', tipo: 'Artroscopia Joelho', valor: 250.00, enviado: true },
    { id: 107, data: '22/01', hospital: 'Hosp. Salvalus', medico: 'Dr. Xavier', tipo: 'Haste Fêmur', valor: 250.00, enviado: true },
    { id: 108, data: '21/01', hospital: 'Hosp. Nipo', medico: 'Dra. Tais', tipo: 'Trauma Mão', valor: 250.00, enviado: true },
  ]);

  const faturamentoMensal = cirurgiasConcluidas.reduce((acc, curr) => acc + curr.valor, 0);

  const calcularAnosCasa = (data: string) => {
    const hoje = new Date();
    const admissao = new Date(data);
    return hoje.getFullYear() - admissao.getFullYear();
  };

  const anosDeCasa = calcularAnosCasa(perfilInstrumentador.admissao);
  const badges = [
    { id: 1, nome: 'Veterano', desc: '+2 Anos', conquista: anosDeCasa >= 2, icon: <Medal size={16} className="text-yellow-600"/> },
    { id: 2, nome: 'Centurião', desc: '100+ Cirurgias', conquista: perfilInstrumentador.totalCirurgiasRealizadas >= 100, icon: <Award size={16} className="text-cyan-600"/> },
    { id: 3, nome: 'Especialista', desc: 'Multi-Skills', conquista: minhasSkills.length >= 4, icon: <Star size={16} className="text-purple-600"/> }
  ];

  const handleSOS = () => { alert("Redirecionando para WhatsApp Suporte..."); };
  
  const solicitarSkill = (skill: string) => { 
      const novaSolicitacao = {
          id: Date.now(),
          tecnico: perfilInstrumentador.nome,
          habilidade: skill,
          data: new Date().toLocaleDateString('pt-BR')
      };
      const solicitacoesAtuais = JSON.parse(localStorage.getItem('orthoflow_rh_requests') || '[]');
      localStorage.setItem('orthoflow_rh_requests', JSON.stringify([...solicitacoesAtuais, novaSolicitacao]));
      window.dispatchEvent(new Event("storage"));
      setShowModalSkill(false); 
      setCatSelecionada(null);
      setToast(`Solicitação de ${skill} enviada ao RH!`); 
  };

  const testarAnimacao = () => { setShowLevelUp(true); };

  const enviarGastoN8N = async () => {
    setLoading(true);
    try {
        // Simulação de delay de rede
        await new Promise(resolve => setTimeout(resolve, 1500));
        setShowModalGasto(false);
        setToast(`Sucesso! Gasto processado.`);
    } catch (error) {
        console.error("Erro ao conectar com N8N:", error);
        setToast("Erro de Conexão.");
    } finally {
        setLoading(false);
    }
  };

  const handleCheckIn = () => {
      setSwipeState('checked-in');
      setToast("GPS VALIDADO: Localização Confirmada");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans select-none pb-24 lg:pb-0 relative">
      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
      {showLevelUp && <AchievementModal onClose={() => setShowLevelUp(false)} />}

      {/* HEADER MOBILE FIXO */}
      <div className="lg:hidden fixed top-0 w-full bg-white/90 backdrop-blur border-b border-slate-200 p-4 z-30 flex justify-between items-center shadow-sm">
         <h1 className="text-xl font-black text-cyan-600 italic tracking-tighter">ANUBIS TECH</h1>
         <Link href="/" className="p-2 bg-slate-100 rounded-full text-slate-400 hover:text-red-500">
            <LogOut size={18}/>
         </Link>
      </div>

      <aside className="hidden lg:flex w-72 h-screen bg-white border-r border-slate-200 p-6 flex-col gap-6 shadow-sm z-40">
           <div>
               <h1 className="text-3xl font-black text-cyan-600 tracking-tighter italic text-center">
                   ORTHOFLOW <span className="text-[10px] block text-slate-400 not-italic tracking-[0.2em] mt-1 uppercase font-bold">Portal do Técnico</span>
               </h1>
           </div>
           <nav className="flex flex-col gap-2 flex-1">
             <button onClick={() => setAbaAtiva('minhas-cirurgias')} className={`p-4 rounded-2xl flex items-center gap-3 transition-all ${abaAtiva === 'minhas-cirurgias' ? 'bg-cyan-50 text-cyan-700 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}>
               <LayoutDashboard size={20}/> <span className="text-sm uppercase">Agenda</span>
             </button>
             <button onClick={() => setAbaAtiva('concluidas')} className={`p-4 rounded-2xl flex items-center gap-3 transition-all ${abaAtiva === 'concluidas' ? 'bg-cyan-50 text-cyan-700 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}>
               <CheckCircle size={20}/> <span className="text-sm uppercase">Concluídas</span>
             </button>
             
             {mostrarFinanceiro && (
                <button onClick={() => setAbaAtiva('faturamento')} className={`p-4 rounded-2xl flex items-center gap-3 transition-all ${abaAtiva === 'faturamento' ? 'bg-cyan-50 text-cyan-700 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}>
                    <DollarSign size={20}/> <span className="text-sm uppercase">Extrato</span>
                </button>
             )}

             <button onClick={() => setAbaAtiva('perfil')} className={`p-4 rounded-2xl flex items-center gap-3 transition-all ${abaAtiva === 'perfil' ? 'bg-cyan-50 text-cyan-700 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}>
               <User size={20}/> <span className="text-sm uppercase">Perfil</span>
             </button>
           </nav>
      </aside>

      {/* BOTTOM NAV MOBILE */}
      <nav className="lg:hidden fixed bottom-6 left-6 right-6 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 flex justify-between items-center z-50">
         <button onClick={() => setAbaAtiva('minhas-cirurgias')} className={`flex-1 py-4 rounded-xl flex flex-col items-center gap-1 transition-all ${abaAtiva === 'minhas-cirurgias' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>
            <LayoutDashboard size={20} />
         </button>
         <button onClick={() => setAbaAtiva('concluidas')} className={`flex-1 py-4 rounded-xl flex flex-col items-center gap-1 transition-all ${abaAtiva === 'concluidas' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>
            <CheckCircle size={20} />
         </button>
         
         {mostrarFinanceiro && (
            <button onClick={() => setAbaAtiva('faturamento')} className={`flex-1 py-4 rounded-xl flex flex-col items-center gap-1 transition-all ${abaAtiva === 'faturamento' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>
                <Wallet size={20} />
            </button>
         )}

         <button onClick={() => setAbaAtiva('perfil')} className={`flex-1 py-4 rounded-xl flex flex-col items-center gap-1 transition-all ${abaAtiva === 'perfil' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>
            <User size={20} />
         </button>
      </nav>

      {/* ========== RODAPÉ FIXO PREMIUM ========== */}
      <footer className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-md border-t border-slate-100 py-3 text-center z-[45] lg:z-[50]">
         <div className="flex items-center justify-center gap-2 text-slate-400 uppercase tracking-widest text-[9px] font-black">
             <Code2 size={12} className="text-cyan-600"/>
             <span>Anubis Tech</span>
             <span className="text-slate-200 mx-1">|</span>
             <span className="font-medium text-slate-500 normal-case">Dev. Fernando Hugo Ferreira</span>
         </div>
      </footer>
      {/* ========================================= */}

      <main className="flex-1 overflow-y-auto p-4 lg:p-8 pt-20 lg:pt-8 pb-32">
        
        {abaAtiva === 'minhas-cirurgias' && (
          <div className="space-y-8 max-w-5xl mx-auto">
            {/* CARD DESTAQUE (MANTIDO) */}
            <div className="bg-white border border-slate-200 p-6 lg:p-8 rounded-[2.5rem] relative overflow-hidden shadow-xl shadow-slate-200/50">
                 <div className="flex justify-between items-center mb-6 relative z-10">
                     <h2 className="text-xl lg:text-3xl font-black uppercase tracking-tighter italic flex items-center gap-3 text-slate-800">
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                        Em Destaque
                     </h2>
                     {swipeState === 'checked-in' && (
                        <button onClick={handleSOS} className="bg-red-50 border border-red-100 text-red-600 px-4 py-2 rounded-full font-black text-xs uppercase flex items-center gap-2 shadow-sm hover:scale-105 transition-transform">
                            <LifeBuoy size={16}/> SOS
                        </button>
                     )}
                 </div>
                 <div className="relative z-10">
                     <p className="text-cyan-600 text-xs font-black uppercase tracking-widest mb-1">Hoje • {proximaCirurgia.hora}</p>
                     <h3 className="text-3xl lg:text-4xl font-black uppercase italic leading-none mb-2 text-slate-900">{proximaCirurgia.medico}</h3>
                     <p className="text-slate-500 font-bold flex items-center gap-2"><MapPin size={16} className="text-cyan-500"/> {proximaCirurgia.hospital}</p>
                     <div className="flex items-center gap-2 text-cyan-600 font-bold text-[10px] uppercase tracking-widest mt-2 bg-cyan-50 px-3 py-1 rounded-full w-fit"><Stethoscope size={14}/> {proximaCirurgia.tipo}</div>
                 </div>
                 <div className="mt-8 relative z-10 max-w-md">
                    {swipeState === 'idle' ? (
                        <div onClick={handleCheckIn} className="bg-slate-900 border border-slate-700 h-16 rounded-full relative flex items-center px-2 cursor-pointer select-none active:scale-95 transition-transform group">
                           <div className="bg-white h-12 w-12 rounded-full flex items-center justify-center shadow-lg z-10 group-hover:scale-110 transition-transform"><ArrowRight className="text-slate-900 font-bold"/></div>
                           <span className="absolute inset-0 flex items-center justify-center text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-white transition-colors">Deslize para Check-in GPS</span>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
                           <button onClick={() => setShowModalGasto(true)} className="bg-white hover:bg-cyan-50 hover:border-cyan-200 border border-slate-200 h-16 rounded-2xl flex flex-col items-center justify-center transition-all group/btn shadow-sm">
                              <Camera size={20} className="mb-1 text-cyan-600"/>
                              <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">Gasto</span>
                           </button>
                           <button onClick={() => setShowModalIntercorrencia(true)} className="bg-white hover:bg-red-50 hover:border-red-200 border border-slate-200 h-16 rounded-2xl flex flex-col items-center justify-center transition-all group/btn shadow-sm">
                              <AlertTriangle size={20} className="mb-1 text-red-500"/>
                              <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">Problema</span>
                           </button>
                           <button onClick={() => { setSwipeState('idle'); setToast("Cirurgia Finalizada!"); }} className="col-span-2 bg-green-600 h-14 rounded-2xl font-black uppercase tracking-widest text-sm text-white shadow-lg shadow-green-600/20 hover:bg-green-700 transition-all flex items-center justify-center gap-2">
                              <CheckCircle size={18}/> Finalizar Cirurgia
                           </button>
                        </div>
                    )}
                 </div>
                 <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-100/50 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none"></div>
            </div>

            <div>
               <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4 pl-2">Próximas Agendadas</h3>
               <div className="grid grid-cols-1 gap-4">
                 {outrasCirurgias.map((c) => (
                   <div key={c.id} className="bg-white border border-slate-200 p-6 rounded-[2rem] flex justify-between items-center shadow-sm hover:shadow-md transition-all">
                     <div className="flex gap-4 lg:gap-6 items-center">
                       <div className="text-center bg-slate-50 p-3 rounded-2xl border border-slate-100 min-w-[60px]">
                         <p className="text-[10px] text-cyan-600 font-black tracking-widest">{c.data}</p>
                         <p className="text-lg font-mono font-black text-slate-800">{c.hora}</p>
                       </div>
                       <div>
                         <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1"><Stethoscope size={12}/> {c.tipo}</div>
                         <h4 className="text-lg lg:text-xl font-black uppercase italic tracking-tighter leading-none text-slate-800">{c.medico}</h4>
                         <p className="text-slate-500 text-xs flex items-center gap-2 font-medium mt-1"><MapPin size={12}/> {c.hospital}</p>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        )}

        {abaAtiva === 'concluidas' && (
            <div className="space-y-6 max-w-4xl mx-auto">
                 <h2 className="text-3xl font-black uppercase tracking-tighter italic text-slate-800">Histórico</h2>
                 <div className="grid grid-cols-1 gap-3">
                    {cirurgiasConcluidas.map(c => (
                        <div key={c.id} className="bg-white border border-slate-200 p-5 rounded-2xl flex justify-between items-center shadow-sm hover:shadow-md transition-all group">
                           <div className="flex items-center gap-5">
                               <div className="p-2 bg-green-50 rounded-lg text-green-600"><CheckCircle size={20}/></div>
                               <div>
                                   <p className="text-[9px] text-slate-400 font-black uppercase">{c.data}</p>
                                   <h4 className="font-black text-sm uppercase text-slate-800">{c.tipo} <span className="text-slate-300 mx-2">|</span> {c.hospital}</h4>
                                   {c.enviado && <p className="text-[8px] font-black text-cyan-600 uppercase mt-1">✓ Gasto Confirmado</p>}
                               </div>
                           </div>
                           <div className="text-right flex items-center gap-6">
                               {mostrarFinanceiro && (
                                   <div className="hidden lg:block">
                                           <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter leading-none">Repasse</p>
                                           <p className="text-lg font-mono font-black text-green-600 leading-none mt-1">R$ {c.valor.toFixed(2)}</p>
                                   </div>
                               )}
                               <ChevronRight size={18} className="text-slate-300 group-hover:text-cyan-600 transition-all"/>
                           </div>
                        </div>
                    ))}
                 </div>
            </div>
        )}

        {abaAtiva === 'faturamento' && mostrarFinanceiro && (
            <div className="space-y-8 max-w-4xl mx-auto">
                <h2 className="text-3xl font-black uppercase tracking-tighter italic text-slate-800">Extrato</h2>
                <div className="bg-slate-900 p-8 lg:p-12 rounded-[3rem] shadow-2xl flex items-center justify-between relative overflow-hidden mb-6">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
                    <div className="relative z-10">
                        <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] mb-2">Acumulado Mensal</p>
                        <h3 className="text-5xl lg:text-7xl font-black text-white mt-2 tracking-tighter">R$ {faturamentoMensal.toFixed(2)}</h3>
                        <p className="text-cyan-400 text-xs font-bold mt-4 flex items-center gap-2">
                           <CheckCircle size={14}/> {cirurgiasConcluidas.length} cirurgias finalizadas
                        </p>
                    </div>
                    <div className="bg-cyan-50 p-5 rounded-3xl text-white shadow-xl shadow-cyan-500/20 z-10 hidden lg:block">
                        <DollarSign size={40}/>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                        <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest">Média Semanal</p>
                        <p className="text-2xl font-black mt-1 text-slate-800">R$ {(faturamentoMensal / 4).toFixed(2)}</p>
                    </div>
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 text-left lg:text-right shadow-sm">
                        <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest">Próximo Pagamento</p>
                        <p className="text-2xl font-black mt-1 text-cyan-600 uppercase tracking-tighter italic text-[20px]">05 Fev</p>
                    </div>
                </div>
            </div>
        )}

        {abaAtiva === 'perfil' && (
          <div className="space-y-8 max-w-5xl mx-auto">
              <h2 className="text-3xl font-black uppercase tracking-tighter italic text-slate-800">Meu Perfil</h2>
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 relative overflow-hidden group cursor-pointer shadow-sm hover:shadow-md transition-all" onClick={testarAnimacao} title="Toque para testar Level Up">
                 <div className="relative z-10 flex flex-col md:flex-row gap-6 items-center md:items-start">
                     <div className="w-24 h-24 bg-slate-100 rounded-3xl flex items-center justify-center text-slate-400">
                         <User size={40} />
                     </div>
                     <div className="flex-1 text-center md:text-left w-full">
                         <h3 className="text-3xl font-black uppercase tracking-tighter text-slate-900">{perfilInstrumentador.nome}</h3>
                         <p className="text-cyan-600 text-[10px] font-black uppercase tracking-widest mb-6 italic">{perfilInstrumentador.nivel} • {CONFIG_BASE.empresaNome}</p>
                         <div className="grid grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 w-full">
                             <div className="text-center border-r border-slate-200">
                                 <p className="text-[9px] text-slate-400 uppercase font-black">Anos</p>
                                 <p className="text-lg font-black text-slate-800">{anosDeCasa}</p>
                             </div>
                             <div className="text-center border-r border-slate-200">
                                 <p className="text-[9px] text-slate-400 uppercase font-black">Cirurgias</p>
                                 <p className="text-lg font-black text-slate-800">{perfilInstrumentador.totalCirurgiasRealizadas}</p>
                             </div>
                             <div className="text-center">
                                 <p className="text-[9px] text-slate-400 uppercase font-black">Skills</p>
                                 <p className="text-lg font-black text-slate-800">{minhasSkills.length}</p>
                             </div>
                         </div>
                     </div>
                 </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 <div className="lg:col-span-1 space-y-6">
                     <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                         <h4 className="text-lg font-black uppercase italic text-purple-600 mb-4">Conquistas</h4>
                         <div className="space-y-3">
                             {badges.map(b => (
                                 <div key={b.id} className={`flex items-center gap-4 p-3 rounded-xl border ${b.conquista ? 'bg-slate-50 border-purple-100' : 'bg-slate-50 border-slate-100 opacity-50 grayscale'}`}>
                                     <div className="bg-white p-2 rounded-full shadow-sm">{b.icon}</div>
                                     <div>
                                         <p className="text-xs font-black uppercase text-slate-700">{b.nome}</p>
                                         <p className="text-[10px] text-slate-400">{b.desc}</p>
                                     </div>
                                     {b.conquista && <CheckCircle size={16} className="text-green-500 ml-auto"/>}
                                 </div>
                             ))}
                         </div>
                     </div>
                     <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                         <h3 className="text-lg font-black uppercase italic text-slate-400 mb-4">Dados</h3>
                         <div className="space-y-4">
                             <div className="flex items-center gap-3 text-slate-500 text-xs font-bold"><Mail size={14} className="text-cyan-600"/> {perfilInstrumentador.email}</div>
                             <div className="flex items-center gap-3 text-slate-500 text-xs font-bold"><Phone size={14} className="text-cyan-600"/> {perfilInstrumentador.telefone}</div>
                             <div className="flex items-center gap-3 text-slate-500 text-xs font-bold"><MapPin size={14} className="text-cyan-600"/> {perfilInstrumentador.endereco}</div>
                         </div>
                     </div>
                 </div>
                 <div className="lg:col-span-2">
                     <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 h-full shadow-sm">
                         <div className="flex justify-between items-center mb-8">
                             <div className="flex items-center gap-3">
                                 <Cpu className="text-cyan-600" size={24}/>
                                 <h3 className="text-xl font-black uppercase italic tracking-tighter text-cyan-600">Árvore de Skills</h3>
                             </div>
                             <button onClick={() => setShowModalSkill(true)} className="bg-slate-100 hover:bg-cyan-600 hover:text-white text-slate-500 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all">
                                 + Nova Skill
                             </button>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             {/* RENDERIZAÇÃO DINÂMICA E SEPARADA POR CATEGORIA */}
                             {Object.keys(SKILL_DB).map(categoria => {
                                 const skillsDestaCategoria = minhasSkills.filter(s => s.startsWith(categoria));
                                 if (skillsDestaCategoria.length === 0) return null;

                                 return (
                                     <div key={categoria} className="bg-slate-50 p-5 rounded-[1.5rem] border border-slate-100">
                                         <p className="text-cyan-600 text-[9px] font-black uppercase tracking-widest mb-3 italic">{categoria}</p>
                                         <div className="space-y-2">
                                             {skillsDestaCategoria.map((skillFull, iidx) => (
                                                 <div key={iidx} className="flex items-center gap-2 text-xs font-bold text-slate-600">
                                                     <ShieldCheck size={14} className="text-cyan-600/40" /> 
                                                     {skillFull.split(' - ')[1]}
                                                 </div>
                                             ))}
                                         </div>
                                     </div>
                                 );
                             })}
                         </div>
                     </div>
                 </div>
             </div>
          </div>
        )}
      </main>

      {/* MODAL INTERCORRÊNCIA */}
      {showModalIntercorrencia && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-white border border-red-100 w-full max-w-lg rounded-[2.5rem] p-8 space-y-6 animate-in zoom-in-95 shadow-2xl">
            <div className="flex justify-between items-center text-red-500 font-black italic uppercase">
              <h3 className="text-2xl tracking-tighter">Relatar Problema</h3>
              <button onClick={() => setShowModalIntercorrencia(false)} className="text-slate-400 hover:text-red-500 transition-colors"><X size={28} /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="REF do Item" className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl outline-none text-slate-800 focus:border-red-500 text-sm font-bold placeholder-slate-400" />
                <input type="text" placeholder="LOTE do Item" className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl outline-none text-slate-800 focus:border-red-500 text-sm font-bold placeholder-slate-400" />
              </div>
              <div className="relative">
                  <textarea rows={4} placeholder="O que aconteceu?" className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl outline-none text-slate-800 focus:border-red-500 text-sm font-bold resize-none placeholder-slate-400" />
                  <button className="absolute bottom-3 right-3 bg-red-500 text-white p-2 rounded-xl shadow-lg">
                    <Mic size={20}/>
                  </button>
              </div>
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 hover:border-red-200 cursor-pointer transition-all bg-slate-50">
                <Camera className="text-slate-400" size={24}/>
                <p className="text-[10px] font-black text-slate-400 uppercase">Anexar Foto</p>
              </div>
            </div>
            <button onClick={() => setShowModalIntercorrencia(false)} className="w-full bg-red-600 text-white font-black p-5 rounded-2xl uppercase tracking-widest text-sm hover:bg-red-500 shadow-xl shadow-red-600/20">Enviar ao ADM</button>
          </div>
        </div>
      )}

      {/* MODAL GASTO */}
      {showModalGasto && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-white border border-cyan-100 w-full max-w-lg rounded-[2.5rem] p-8 space-y-6 text-center shadow-2xl">
            <div className="flex justify-between items-center text-left">
              <h3 className="text-2xl font-black text-cyan-600 italic uppercase tracking-tighter">Folha de Gasto</h3>
              <button onClick={() => setShowModalGasto(false)} className="text-slate-400 hover:text-red-500 transition-colors"><X size={28} /></button>
            </div>
            <div className="border-2 border-dashed border-slate-200 rounded-[2rem] p-12 flex flex-col items-center justify-center gap-4 hover:border-cyan-200 cursor-pointer group transition-all bg-slate-50">
                <div className="bg-cyan-50 p-6 rounded-full text-cyan-600 group-hover:scale-110 transition-transform"><Camera size={48}/></div>
                <p className="font-black text-slate-500 uppercase tracking-widest">Fotografar Comprovante</p>
            </div>
            <button 
              onClick={enviarGastoN8N} 
              disabled={loading}
              className="w-full bg-cyan-600 text-white font-black p-5 rounded-2xl uppercase tracking-widest text-sm shadow-lg shadow-cyan-600/20 hover:scale-105 transition-transform flex justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin"/> : 'Finalizar e Enviar'}
            </button>
          </div>
        </div>
      )}

      {/* MODAL SKILL */}
      {showModalSkill && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
              <div className="bg-white w-full max-w-sm rounded-[2rem] p-6 border border-slate-200 shadow-2xl">
                  <h3 className="text-xl font-black uppercase italic text-slate-800 mb-4">Validar Nova Habilidade</h3>
                  <div className="space-y-2 mb-4 max-h-[400px] overflow-y-auto pr-2">
                      {Object.entries(SKILL_DB).map(([cat, niveis]) => (
                          <div key={cat} className="border border-slate-100 rounded-xl overflow-hidden">
                              <button 
                                onClick={() => setCatSelecionada(catSelecionada === cat ? null : cat)}
                                className="w-full bg-slate-50 p-3 text-xs font-black uppercase text-left flex justify-between items-center text-slate-600 hover:bg-slate-100"
                              >
                                {cat} {catSelecionada === cat ? <ChevronDown size={14}/> : <ChevronRight size={14}/>}
                              </button>
                              {catSelecionada === cat && (
                                <div className="p-2 space-y-2 bg-white">
                                    {Object.entries(niveis).map(([niv, items]) => (
                                        <div key={niv} className="pl-2 border-l-2 border-cyan-100">
                                            <p className="text-[8px] font-bold text-cyan-600 mb-1">{niv}</p>
                                            {items.map(item => (
                                                <button key={item} onClick={() => solicitarSkill(`${cat} - ${item}`)} className="w-full text-left text-[10px] font-bold text-slate-500 hover:text-cyan-600 hover:bg-cyan-50 p-2 rounded transition-colors">
                                                    {item}
                                                </button>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                              )}
                          </div>
                      ))}
                  </div>
                  <button onClick={() => setShowModalSkill(false)} className="w-full py-3 text-slate-400 text-xs font-black uppercase hover:text-slate-600">Cancelar</button>
              </div>
          </div>
      )}
    </div>
  );
}