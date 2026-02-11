'use client';
import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Package, Users, Plus, MapPin, Stethoscope, 
  Brain, UserCheck, X, Activity, Box, CheckCircle2, ToggleRight, 
  ToggleLeft, Calendar, Award, AlertCircle, Phone, Wrench,
  Syringe, ClipboardCheck, ScanEye, CalendarDays, Timer,
  DollarSign, AlertTriangle, Trash2, ThumbsDown, ThumbsUp, ChevronDown, ChevronRight,
  Code2, BarChart3, TrendingUp, PieChart, Monitor, Layers // Ícones
} from 'lucide-react';

// --- COMPONENTE TOAST (MANTIDO) ---
const Toast = ({ msg, type, onClose }: { msg: string, type: 'success' | 'error' | 'info', onClose: () => void }) => {
  useEffect(() => { const timer = setTimeout(onClose, 3000); return () => clearTimeout(timer); }, [onClose]);
  return (
    <div className={`fixed top-4 right-4 z-[200] px-6 py-4 rounded-xl shadow-xl flex items-center gap-3 animate-in slide-in-from-right duration-300 border ${type === 'success' ? 'bg-white text-green-700 border-green-200' : 'bg-white text-slate-700 border-slate-200'}`}>
      {type === 'success' ? <CheckCircle2 size={20} className="text-green-500"/> : <AlertCircle size={20} className="text-red-500"/>}
      <span className="font-bold text-sm">{msg}</span>
    </div>
  );
};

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

// --- TIPAGEM ---
interface Instrumentador {
  id: number;
  nome: string;
  telefone: string;
  endereco: string;
  nivel: string;
  habilidades: string[];
  admissao: string;
  totalCirurgias: number;
  saldoAReceber: number;
  emCirurgia: boolean;
  folgasProgramadas: string[];
}

interface SolicitacaoRH {
  id: number;
  tecnico: string;
  habilidade: string;
  data: string;
}

interface TabelaPreco {
  id: number;
  tipo: string;
  valor: number;
}

interface ItemEstoque {
  id: number;
  nome: string;
  status: 'Disponível' | 'Em Cirurgia' | 'Repor' | 'Manutenção' | 'Aguardando Revisão';
  local: string;
  pendencias: string[];
  tipo?: 'Instrumental' | 'OPME' | 'Equipamento' | 'Descartável';
  obs?: string;
  qtd?: number;
  min?: number;
  numCaixa?: string; 
  especialidade?: string; 
}

export default function EmpresaDashboard() {
  const [abaAtiva, setAbaAtiva] = useState('painel');
  const [filtroEstoque, setFiltroEstoque] = useState<'trauma' | 'protese' | 'artroscopia' | 'descartaveis'>('trauma');
  const [filtroData, setFiltroData] = useState('hoje');
  
  // Modais
  const [showModalCirurgia, setShowModalCirurgia] = useState(false);
  const [showModalDelegar, setShowModalDelegar] = useState<{aberto: boolean, cirurgiaId: number | null}>({aberto: false, cirurgiaId: null});
  const [showModalFolga, setShowModalFolga] = useState<{aberto: boolean, instId: number | null}>({aberto: false, instId: null});
  const [showModalPrecos, setShowModalPrecos] = useState(false);

  const [dataFolgaSelecionada, setDataFolgaSelecionada] = useState('');
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error' | 'info'} | null>(null);
  const notificar = (msg: string, type: 'success' | 'error' | 'info' = 'success') => setToast({ msg, type });

  // CONFIGURAÇÃO MESTRE
  const [configEmpresa, setConfigEmpresa] = useState({ pagarBonusPorCirurgia: true });

  // PERSISTÊNCIA
  useEffect(() => {
    const configSalva = localStorage.getItem('orthoflow_config_bonus');
    if (configSalva !== null) {
      setConfigEmpresa({ pagarBonusPorCirurgia: configSalva === 'true' });
    }
    carregarSolicitacoesRH();
    window.addEventListener('storage', carregarSolicitacoesRH);
    return () => window.removeEventListener('storage', carregarSolicitacoesRH);
  }, []);

  const carregarSolicitacoesRH = () => {
    const requests = localStorage.getItem('orthoflow_rh_requests');
    if (requests) {
        setSolicitacoesRH(JSON.parse(requests));
    }
  };

  useEffect(() => {
    localStorage.setItem('orthoflow_config_bonus', String(configEmpresa.pagarBonusPorCirurgia));
    window.dispatchEvent(new Event("storage"));
  }, [configEmpresa.pagarBonusPorCirurgia]);

  // DADOS FINANCEIROS
  const [tabelaPrecos, setTabelaPrecos] = useState<TabelaPreco[]>([
    { id: 1, tipo: 'TRAUMA - Peq. Frag', valor: 150 },
    { id: 2, tipo: 'PJT (Joelho)', valor: 250 },
    { id: 3, tipo: 'PTQ (Quadril)', valor: 280 },
    { id: 4, tipo: 'COLUNA - Cervical', valor: 350 },
    { id: 5, tipo: 'ARTROSCOPIA - Ombro', valor: 180 },
    { id: 6, tipo: 'BUCOMAXILO', valor: 200 },
  ]);
  const [novoTipoCirurgia, setNovoTipoCirurgia] = useState('');
  const [novoValorCirurgia, setNovoValorCirurgia] = useState('');

  // --- DADOS DA EQUIPE (10 INSTRUMENTADORES) ---
  const [instrumentadores, setInstrumentadores] = useState<Instrumentador[]>([
    { id: 1, nome: 'Ricardo Santos', telefone: '(11) 99999-9999', endereco: 'Zona Sul', nivel: 'Sênior', habilidades: ['PROTESE - Primária Joelho', 'ROBOTICA - Robótica PTJ'], admissao: '2023-01-15', totalCirurgias: 452, saldoAReceber: 1250, emCirurgia: false, folgasProgramadas: [] },
    { id: 2, nome: 'Ana Paula', telefone: '(11) 98888-8888', endereco: 'Centro', nivel: 'Pleno', habilidades: ['TRAUMA - Grandes Fragmentos'], admissao: '2024-06-10', totalCirurgias: 120, saldoAReceber: 450, emCirurgia: true, folgasProgramadas: [] },
    { id: 3, nome: 'Carlos Eduardo', telefone: '(11) 97777-7777', endereco: 'Zona Leste', nivel: 'Sênior', habilidades: ['PROTESE - Revisão Quadril', 'PROTESE - Endoprótese'], admissao: '2022-03-01', totalCirurgias: 890, saldoAReceber: 2800, emCirurgia: false, folgasProgramadas: [new Date().toISOString().split('T')[0]] },
    { id: 4, nome: 'Mariana Luz', telefone: '(11) 96666-6666', endereco: 'Vila Mariana', nivel: 'Júnior', habilidades: ['TRAUMA - Peq. Fragmentos', 'ARTROSCOPIA - Simples Joelho'], admissao: '2025-01-10', totalCirurgias: 15, saldoAReceber: 150, emCirurgia: false, folgasProgramadas: [] },
    { id: 5, nome: 'Bruno Costa', telefone: '(11) 95555-5555', endereco: 'Santana', nivel: 'Pleno', habilidades: ['COLUNA - Cervical', 'COLUNA - Lombar'], admissao: '2023-05-20', totalCirurgias: 210, saldoAReceber: 900, emCirurgia: false, folgasProgramadas: [] },
    { id: 6, nome: 'Fernanda Lima', telefone: '(11) 94444-4444', endereco: 'Ipiranga', nivel: 'Sênior', habilidades: ['ARTROSCOPIA - Ombro', 'ARTROSCOPIA - Manguito'], admissao: '2022-11-12', totalCirurgias: 340, saldoAReceber: 1100, emCirurgia: false, folgasProgramadas: [] },
    { id: 7, nome: 'Gabriel Neves', telefone: '(11) 93333-3333', endereco: 'Moema', nivel: 'Pleno', habilidades: ['TRAUMA - Haste Fêmur', 'TRAUMA - Canulados'], admissao: '2024-02-15', totalCirurgias: 98, saldoAReceber: 400, emCirurgia: true, folgasProgramadas: [] },
    { id: 8, nome: 'Juliana Paes', telefone: '(11) 92222-2222', endereco: 'Lapa', nivel: 'Júnior', habilidades: ['TRAUMA - Peq. Fragmentos'], admissao: '2025-02-01', totalCirurgias: 5, saldoAReceber: 50, emCirurgia: false, folgasProgramadas: [] },
    { id: 9, nome: 'Roberto Alves', telefone: '(11) 91111-1111', endereco: 'Morumbi', nivel: 'Sênior', habilidades: ['ROBOTICA - PTJ', 'ROBOTICA - PTQ'], admissao: '2021-08-10', totalCirurgias: 1100, saldoAReceber: 3500, emCirurgia: false, folgasProgramadas: [] },
    { id: 10, nome: 'Tatiane Melo', telefone: '(11) 90000-0000', endereco: 'Tatuapé', nivel: 'Pleno', habilidades: ['PROTESE - Quadril'], admissao: '2023-09-30', totalCirurgias: 167, saldoAReceber: 720, emCirurgia: false, folgasProgramadas: [] },
  ]);

  // --- CIRURGIAS HOJE (10 ITEMS - DETALHADOS COM ESPECIFICIDADE DE TRAUMA) ---
  const [cirurgias, setCirurgias] = useState([
    { id: 1, data: '2026-02-11', hora: '07:00', hospital: 'Sta. Casa', medico: 'Dr. Silva', tipo: 'PJT (Joelho)', valor: 250, instrumentador: 'Ricardo Santos', status: 'Finalizada', delegado: true },
    { id: 2, data: '2026-02-11', hora: '08:30', hospital: 'Hosp. Luz', medico: 'Dr. Arnaldo', tipo: 'TRAUMA - Haste Femur', valor: 150, instrumentador: 'Ana Paula', status: 'Em andamento', delegado: true },
    { id: 3, data: '2026-02-11', hora: '10:00', hospital: 'Hosp. Central', medico: 'Dra. Luiza', tipo: 'COLUNA - Cervical', valor: 350, instrumentador: 'A definir', status: 'A realizar', delegado: false },
    { id: 4, data: '2026-02-11', hora: '11:00', hospital: '9 de Julho', medico: 'Dr. Mendes', tipo: 'TRAUMA - Haste Tíbia', valor: 250, instrumentador: 'A definir', status: 'A realizar', delegado: false },
    { id: 5, data: '2026-02-11', hora: '13:00', hospital: 'Sírio Libanês', medico: 'Dr. Kleber', tipo: 'PROTESE - Quadril', valor: 280, instrumentador: 'Roberto Alves', status: 'Agendado', delegado: true },
    { id: 6, data: '2026-02-11', hora: '14:30', hospital: 'Samaritano', medico: 'Dra. Bia', tipo: 'COLUNA - TLIF', valor: 350, instrumentador: 'Bruno Costa', status: 'Agendado', delegado: true },
    { id: 7, data: '2026-02-11', hora: '15:00', hospital: 'Moriah', medico: 'Dr. Rossi', tipo: 'TRAUMA - Rádio Distal', valor: 150, instrumentador: 'A definir', status: 'Agendado', delegado: false },
    { id: 8, data: '2026-02-11', hora: '16:30', hospital: 'Sta. Joana', medico: 'Dr. Antunes', tipo: 'TRAUMA - Haste Úmero', valor: 200, instrumentador: 'Fernanda Lima', status: 'Agendado', delegado: true },
    { id: 9, data: '2026-02-11', hora: '18:00', hospital: 'Ifor', medico: 'Dr. Castro', tipo: 'ARTROSCOPIA - Menisco', valor: 180, instrumentador: 'A definir', status: 'Agendado', delegado: false },
    { id: 10, data: '2026-02-11', hora: '20:00', hospital: 'Alvorada', medico: 'Dr. Viana', tipo: 'ROBOTICA - PTJ', valor: 400, instrumentador: 'Gabriel Neves', status: 'Agendado', delegado: true },
  ]);

  // --- AVISOS CIRÚRGICOS (ANTIGO FUTURAS IA) - DETALHADO ---
  const [cirurgiasFuturas, setCirurgiasFuturas] = useState([
    { id: 201, data: '2026-02-12', hora: '07:00', hospital: 'Einstein', medico: 'Dr. Xavier', tipo: 'PROTESE - Revisão Quadril' },
    { id: 202, data: '2026-02-12', hora: '10:30', hospital: 'Vila Nova Star', medico: 'Dra. Tais', tipo: 'PROTESE - Endoprótese' },
    { id: 203, data: '2026-02-13', hora: '08:00', hospital: 'Oswaldo Cruz', medico: 'Dr. Fábio', tipo: 'ARTROSCOPIA - Quadril' },
    { id: 204, data: '2026-02-13', hora: '13:00', hospital: 'B. Portuguesa', medico: 'Dr. Jorge', tipo: 'COLUNA - TLIF' },
    { id: 205, data: '2026-02-14', hora: '07:30', hospital: 'Sta. Catarina', medico: 'Dra. Carla', tipo: 'TRAUMA - Mini Micro Mão' },
    { id: 206, data: '2026-02-15', hora: '09:00', hospital: 'São Luiz', medico: 'Dr. Lima', tipo: 'TRAUMA - Haste Retrógrada' },
    { id: 207, data: '2026-02-15', hora: '14:00', hospital: 'Paulistano', medico: 'Dr. Bruno', tipo: 'ARTROSCOPIA - Âncoras Ombro' },
    { id: 208, data: '2026-02-16', hora: '08:00', hospital: 'Leforte', medico: 'Dra. Meire', tipo: 'TRAUMA - Haste Úmero' },
    { id: 209, data: '2026-02-16', hora: '11:00', hospital: 'Pro Matre', medico: 'Dr. André', tipo: 'PROTESE - Primária Joelho' },
    { id: 210, data: '2026-02-17', hora: '07:00', hospital: 'Metropolitano', medico: 'Dr. Nando', tipo: 'TRAUMA - Rádio Distal' },
  ]);

  // --- SOLICITAÇÕES AVISOS CIRÚRGICOS (ANTIGO IA) ---
  const [solicitacoesIA, setSolicitacoesIA] = useState([
    { id: 901, origem: 'E-mail Dr. Kleber', hospital: 'Hosp. Alvorada', medico: 'Dr. Kleber', tipo: 'ARTROSCOPIA - Manguito', data: '2026-02-01', hora: '07:00' },
    { id: 902, origem: 'E-mail Dr. Silva', hospital: 'Hosp. Luz', medico: 'Dr. Silva', tipo: 'TRAUMA - Rádio', data: '2026-02-01', hora: '09:00' }
  ]);
  
  const [solicitacoesRH, setSolicitacoesRH] = useState<SolicitacaoRH[]>([]);

  // --- ESTOQUE: SEPARADO E POPULADO ---
  const [estoqueTrauma, setEstoqueTrauma] = useState<ItemEstoque[]>([
    { id: 1, nome: 'CX Pequenos Frag 3.5mm', numCaixa: 'CX-001', status: 'Aguardando Revisão', local: 'Expedição', pendencias: ['4x Parafuso 3.5'] },
    { id: 2, nome: 'CX Grandes Frag 4.5mm', numCaixa: 'CX-002', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 3, nome: 'Haste Intramedular Tibia', numCaixa: 'CX-003', status: 'Em Cirurgia', local: 'Sta. Casa', pendencias: [] },
    { id: 4, nome: 'CX Fios de Kirschner', numCaixa: 'CX-004', status: 'Manutenção', local: 'Engenharia', pendencias: ['Pino de trava quebrado'] },
    { id: 5, nome: 'Mini Fragmentos Mão', numCaixa: 'CX-005', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 6, nome: 'Fixador Externo', numCaixa: 'CX-006', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 7, nome: 'Haste Fêmur Longa', numCaixa: 'CX-007', status: 'Em Cirurgia', local: 'Hosp. Luz', pendencias: [] },
    { id: 8, nome: 'Placas Bloqueadas 5.0', numCaixa: 'CX-008', status: 'Repor', local: 'Expedição', pendencias: ['Parafusos 5.0'] },
    { id: 9, nome: 'Canulados 7.0', numCaixa: 'CX-009', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 10, nome: 'Caixa de Retirada', numCaixa: 'CX-010', status: 'Disponível', local: 'Estoque', pendencias: [] },
  ]);

  const [estoqueProtese, setEstoqueProtese] = useState<ItemEstoque[]>([
    { id: 10, nome: 'CX Instrumental PJT (Joelho)', numCaixa: 'CX-011', tipo: 'Instrumental', status: 'Aguardando Revisão', local: 'Devolução', pendencias: ['Check-list incompleto'] },
    { id: 11, nome: 'CX Instrumental PTQ (Quadril)', numCaixa: 'CX-012', tipo: 'Instrumental', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 12, nome: 'Grade Femoral Joelho', numCaixa: 'CX-013', tipo: 'OPME', status: 'Repor', local: 'Devolução', pendencias: ['Fêmur Esq Tam 4', 'Insert Tibial Tam 4'] },
    { id: 13, nome: 'Raspas de Quadril', numCaixa: 'CX-014', tipo: 'Instrumental', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 14, nome: 'Caixa de Revisão Joelho', numCaixa: 'CX-015', tipo: 'Instrumental', status: 'Manutenção', local: 'Fabrica', pendencias: ['Guia de Corte Empenado'] },
    { id: 15, nome: 'Instrumental Ombro Reverso', numCaixa: 'CX-016', tipo: 'Instrumental', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 16, nome: 'Endoprótese Não Convencional', numCaixa: 'CX-017', tipo: 'Instrumental', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 17, nome: 'Grade Tibial (1-8)', numCaixa: 'CX-018', tipo: 'OPME', status: 'Repor', local: 'Expedição', pendencias: ['Tibia 3'] },
    { id: 18, nome: 'Caixa de Cimento', numCaixa: 'CX-019', tipo: 'Instrumental', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 19, nome: 'Motor Bateria Stryker', numCaixa: 'CX-020', tipo: 'Equipamento', status: 'Em Cirurgia', local: 'Sírio', pendencias: [] },
  ]);

  const [estoqueArtro, setEstoqueArtro] = useState<ItemEstoque[]>([
    { id: 20, nome: 'Torre de Vídeo Stryker 4K', numCaixa: 'EQ-001', tipo: 'Equipamento', status: 'Manutenção', local: 'Eng. Clínica', obs: 'Cabo de luz rompido', pendencias: ['Cabo de Fibra Ótica Quebrado'] },
    { id: 21, nome: 'Motor Shaver', numCaixa: 'EQ-002', tipo: 'Equipamento', status: 'Disponível', local: 'Estoque', obs: '', pendencias: [] },
    { id: 22, nome: 'Ótica 30 Graus', numCaixa: 'EQ-003', tipo: 'Equipamento', status: 'Em Cirurgia', local: 'Hosp. Alvorada', pendencias: [] },
    { id: 23, nome: 'Ótica 70 Graus', numCaixa: 'EQ-004', tipo: 'Equipamento', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 24, nome: 'Kit Cânulas Ombro', numCaixa: 'CX-021', tipo: 'Instrumental', status: 'Repor', local: 'Expedição', pendencias: ['Cânula Azul'] },
    { id: 25, nome: 'Kit Artroscopia Quadril', numCaixa: 'CX-022', tipo: 'Instrumental', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 26, nome: 'Bomba de Infusão', numCaixa: 'EQ-005', tipo: 'Equipamento', status: 'Disponível', local: 'Estoque', pendencias: [] },
    { id: 27, nome: 'Vaporizador (Radiofrequência)', numCaixa: 'EQ-006', tipo: 'Equipamento', status: 'Manutenção', local: 'Engenharia', pendencias: ['Pedal Falhando'] },
    { id: 28, nome: 'Pinças de Manguito', numCaixa: 'CX-023', tipo: 'Instrumental', status: 'Aguardando Revisão', local: 'Expurgo', pendencias: [] },
    { id: 29, nome: 'Kit Tornozelo Anterior', numCaixa: 'CX-024', tipo: 'Instrumental', status: 'Disponível', local: 'Estoque', pendencias: [] },
  ]);

  // Estados de Formulário
  const [nomeInst, setNomeInst] = useState('');
  const [telInst, setTelInst] = useState('');
  const [endInst, setEndInst] = useState('');
  const [nivelInst, setNivelInst] = useState('Pleno');
  const [habsInst, setHabsInst] = useState<string[]>([]);
  
  const [novoMaterial, setNovoMaterial] = useState({ item: '', categoria: 'TRAUMA', numCaixa: '', especialidade: 'TRAUMA' });
  const [novaCirurgia, setNovaCirurgia] = useState({ data: '', hora: '', hospital: '', medico: '', tipo: 'TRAUMA' });

  const categoriasEstoque = ['TRAUMA', 'PJT (Joelho)', 'PTQ (Quadril)', 'ARTROSCOPIA', 'COLUNA'];
  
  // --- LÓGICA DE STATUS INTELIGENTE ---
  const getStatusInstrumentador = (inst: Instrumentador) => {
    if (inst.emCirurgia) return { texto: 'Em Cirurgia', cor: 'bg-purple-100 text-purple-700 border-purple-200 animate-pulse' };
    const hoje = new Date().toISOString().split('T')[0];
    if (inst.folgasProgramadas.includes(hoje)) return { texto: 'Folga', cor: 'bg-yellow-100 text-yellow-700 border-yellow-200' };
    return { texto: 'Disponível', cor: 'bg-green-50 text-green-700 border-green-200' };
  };

  // --- ACTIONS GERAIS ---

  const handleAdicionarPreco = () => {
    if (!novoTipoCirurgia || !novoValorCirurgia) { notificar("Preencha tipo e valor", "error"); return; }
    const novoItem = { id: Date.now(), tipo: novoTipoCirurgia.toUpperCase(), valor: Number(novoValorCirurgia) };
    setTabelaPrecos([...tabelaPrecos, novoItem]);
    setNovoTipoCirurgia('');
    setNovoValorCirurgia('');
    notificar("Nova cirurgia adicionada à tabela!");
  };

  const handleRemoverPreco = (id: number) => {
    setTabelaPrecos(tabelaPrecos.filter(p => p.id !== id));
    notificar("Item removido da tabela.");
  };

  const reportarProblemaCaixa = (id: number, tipo: 'consumo' | 'quebra', categoria: 'trauma' | 'protese' | 'artroscopia') => {
    const atualizador = (prev: ItemEstoque[]) => prev.map(item => {
        if (item.id === id) {
            if (tipo === 'consumo') {
                notificar(`Caixa ${item.nome} bloqueada para Reposição!`);
                return { ...item, status: 'Repor' as const, pendencias: ['(Simulação) Itens gastos na cirurgia'] };
            } else {
                notificar(`CRÍTICO: Caixa ${item.nome} bloqueada para MANUTENÇÃO!`, 'error');
                return { ...item, status: 'Manutenção' as const, pendencias: ['(Simulação) Peça quebrada/danificada'] };
            }
        }
        return item;
    });

    if (categoria === 'trauma') setEstoqueTrauma(atualizador);
    if (categoria === 'protese') setEstoqueProtese(atualizador);
    if (categoria === 'artroscopia') setEstoqueArtro(atualizador);
  };

  const handleFinalizarRevisao = (id: number, categoria: 'trauma' | 'protese' | 'artroscopia') => {
    const atualizador = (prev: ItemEstoque[]) => prev.map(i => i.id === id ? { ...i, status: 'Disponível' as const, local: 'Estoque', pendencias: [] } : i);
    
    if (categoria === 'trauma') setEstoqueTrauma(atualizador);
    if (categoria === 'protese') setEstoqueProtese(atualizador);
    if (categoria === 'artroscopia') setEstoqueArtro(atualizador);
    
    notificar("Material revisado, reposto e liberado!");
  };

  const handleAgendarFolga = () => {
    if (!dataFolgaSelecionada || !showModalFolga.instId) return;
    setInstrumentadores(insts => insts.map(i => i.id === showModalFolga.instId ? { ...i, folgasProgramadas: [...i.folgasProgramadas, dataFolgaSelecionada] } : i));
    notificar(`Folga agendada para ${dataFolgaSelecionada}`);
    setShowModalFolga({ aberto: false, instId: null });
    setDataFolgaSelecionada('');
  };

  const removerInstrumentador = (id: number) => {
    setInstrumentadores(prev => prev.filter(i => i.id !== id));
    notificar("Instrumentador removido do sistema.", "error");
  };

  const tratarSolicitacaoRH = (solicitacao: SolicitacaoRH, acao: 'aprovar' | 'reprovar') => {
      if (acao === 'aprovar') {
          setInstrumentadores(prev => prev.map(inst => 
              inst.nome === solicitacao.tecnico 
              ? { ...inst, habilidades: [...inst.habilidades, solicitacao.habilidade] }
              : inst
          ));
          
          const currentSkills = JSON.parse(localStorage.getItem('orthoflow_user_skills') || '[]');
          if (!currentSkills.includes(solicitacao.habilidade)) {
              localStorage.setItem('orthoflow_user_skills', JSON.stringify([...currentSkills, solicitacao.habilidade]));
          }
          localStorage.setItem('orthoflow_trigger_levelup', 'true');

          notificar(`Habilidade ${solicitacao.habilidade} aprovada para ${solicitacao.tecnico}!`);
      } else {
          notificar(`Solicitação de ${solicitacao.tecnico} reprovida.`, 'error');
      }

      const novasSolicitacoes = solicitacoesRH.filter(s => s.id !== solicitacao.id);
      setSolicitacoesRH(novasSolicitacoes);
      localStorage.setItem('orthoflow_rh_requests', JSON.stringify(novasSolicitacoes));
      window.dispatchEvent(new Event("storage"));
  };

  const handleSalvarInstrumentador = async () => {
    const WEBHOOK_URL = '/api/proxy';
    if (!nomeInst || !endInst || !telInst) { notificar("Preencha todos os campos", "error"); return; }
    if (habsInst.length === 0) { notificar("Selecione ao menos uma habilidade", "error"); return; }

    notificar("Enviando dados...", "info");
    try {
        const response = await fetch(WEBHOOK_URL, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ acao: "cadastrar_instrumentador", nome: nomeInst, telefone: telInst, endereco: endInst, nivel: nivelInst, skills: habsInst })
        });
        const data = await response.json();
        const novo: Instrumentador = { 
            id: Date.now(), nome: nomeInst, telefone: telInst, endereco: endInst, nivel: nivelInst, habilidades: habsInst, 
            admissao: new Date().toISOString().split('T')[0], totalCirurgias: 0, saldoAReceber: 0, emCirurgia: false, folgasProgramadas: [] 
        };
        setInstrumentadores([novo, ...instrumentadores]);
        setNomeInst(''); setTelInst(''); setEndInst(''); setHabsInst([]);
        notificar("Cadastrado via N8N!");
    } catch (error) { 
        // Fallback
        const novo: Instrumentador = { 
            id: Date.now(), nome: nomeInst, telefone: telInst, endereco: endInst, nivel: nivelInst, habilidades: habsInst, 
            admissao: new Date().toISOString().split('T')[0], totalCirurgias: 0, saldoAReceber: 0, emCirurgia: false, folgasProgramadas: [] 
        };
        setInstrumentadores([novo, ...instrumentadores]);
        setNomeInst(''); setTelInst(''); setEndInst(''); setHabsInst([]);
        notificar("Erro de Conexão. Cadastrado Localmente.", "error"); 
    }
  };

  const handleCadastrarMaterial = () => {
    if (!novoMaterial.item) { notificar("Nome do item obrigatório", "error"); return; }
    const novoItem: ItemEstoque = { 
        id: Date.now(), 
        nome: novoMaterial.item, 
        status: 'Disponível', 
        local: 'Estoque', 
        pendencias: [], 
        tipo: 'Instrumental',
        numCaixa: novoMaterial.numCaixa
    };
    
    if (novoMaterial.categoria === 'TRAUMA') setEstoqueTrauma([...estoqueTrauma, novoItem]);
    if (novoMaterial.categoria === 'PJT (Joelho)' || novoMaterial.categoria === 'PTQ (Quadril)') setEstoqueProtese([...estoqueProtese, novoItem]);
    if (novoMaterial.categoria === 'ARTROSCOPIA') setEstoqueArtro([...estoqueArtro, novoItem]);
    
    setNovoMaterial({ item: '', categoria: 'TRAUMA', numCaixa: '', especialidade: 'TRAUMA' });
    notificar("Material adicionado!");
  };

  const handleNovoAgendamento = () => {
     if(!novaCirurgia.hospital) { notificar("Preencha todos os campos", "error"); return; }
     const preco = configEmpresa.pagarBonusPorCirurgia ? (tabelaPrecos.find(p => p.tipo === novaCirurgia.tipo)?.valor || 0) : 0;
     setCirurgias([{...novaCirurgia, id: Date.now(), valor: preco, instrumentador: 'A definir', status: 'Agendado', delegado: false}, ...cirurgias]);
     setShowModalCirurgia(false);
     notificar(configEmpresa.pagarBonusPorCirurgia ? `Agendado! Valor: R$ ${preco},00` : "Cirurgia Agendada!");
  };

  const delegarManualmente = (instNome: string) => {
    setCirurgias(cirurgias.map(c => c.id === showModalDelegar.cirurgiaId ? { ...c, instrumentador: instNome, delegado: true, status: 'Agendado' } : c));
    setShowModalDelegar({ aberto: false, cirurgiaId: null });
    notificar("Delegado com sucesso!");
  };

  const getCorStatusEstoque = (status: string) => {
    if (status === 'Manutenção') return 'border-l-4 border-l-red-500 bg-red-50'; 
    if (status === 'Repor') return 'border-l-4 border-l-yellow-500 bg-yellow-50'; 
    if (status.includes('Revisão')) return 'border-l-4 border-l-orange-500 bg-orange-50';
    if (status === 'Em Cirurgia') return 'border-l-4 border-l-purple-500 bg-purple-50';
    return 'border-l-4 border-l-cyan-500 bg-white';
  };

  const renderCardEstoque = (item: ItemEstoque, categoria: 'trauma' | 'protese' | 'artroscopia') => (
    <div key={item.id} className={`p-6 rounded-2xl border flex justify-between items-center shadow-sm relative overflow-hidden bg-white border-slate-200 ${getCorStatusEstoque(item.status)}`}>
        {(item.status === 'Manutenção' || item.status === 'Repor') && (
            <div className={`absolute top-0 left-0 w-full h-1.5 ${item.status === 'Manutenção' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
        )}
        <div>
            <div className="flex items-center gap-2 mb-1">
                <h4 className="font-black text-lg uppercase text-slate-800">{item.nome}</h4>
                {item.numCaixa && <span className="text-[10px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-500">SN: {item.numCaixa}</span>}
            </div>
            <p className="text-xs text-slate-500 italic flex items-center gap-2 mt-1"><MapPin size={12}/> {item.local}</p>
            {item.pendencias.length > 0 && (
                <div className={`mt-3 p-3 rounded-xl border ${item.status === 'Manutenção' ? 'bg-red-50 border-red-100 text-red-700' : 'bg-yellow-50 border-yellow-100 text-yellow-700'}`}>
                <p className="text-[9px] font-black uppercase mb-1 flex items-center gap-1">
                    {item.status === 'Manutenção' ? <AlertTriangle size={10}/> : <ClipboardCheck size={10}/>}
                    {item.status === 'Manutenção' ? 'PEÇA QUEBRADA / BLOQUEIO' : 'REPOR GASTO'}
                </p>
                {item.pendencias.map((p, idx) => <p key={idx} className="text-xs font-bold flex items-center gap-2">• {p}</p>)}
                </div>
            )}
        </div>
        <div className="text-right flex flex-col items-end gap-2 z-10">
            <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-lg bg-white/50 border`}>{item.status}</span>
            {item.status === 'Disponível' && (
            <div className="flex gap-2 mt-2">
                <button onClick={() => reportarProblemaCaixa(item.id, 'consumo', categoria)} className="text-[9px] bg-yellow-100 text-yellow-800 px-3 py-2 rounded-lg font-black uppercase hover:bg-yellow-200 transition-colors">📉 Gasto</button>
                <button onClick={() => reportarProblemaCaixa(item.id, 'quebra', categoria)} className="text-[9px] bg-red-100 text-red-800 px-3 py-2 rounded-lg font-black uppercase hover:bg-red-200 transition-colors">🚨 Quebra</button>
            </div>
            )}
            {(item.status === 'Repor' || item.status === 'Manutenção' || item.status === 'Aguardando Revisão') && (
                <button onClick={()=>handleFinalizarRevisao(item.id, categoria)} className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase hover:bg-green-600 hover:shadow-lg transition-all"><CheckCircle2 size={14}/> Conferir & Liberar</button>
            )}
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative pb-12">
      {toast && <Toast msg={toast.msg} type={toast.type as any} onClose={() => setToast(null)} />}

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-72 bg-white border-r border-slate-200 p-6 flex flex-col h-screen shadow-sm z-20">
          <h1 className="text-3xl font-black text-cyan-600 tracking-tighter italic text-center select-none mb-6">ORTHOFLOW</h1>
          
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-6">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-black uppercase text-slate-500">Bônus App</span>
              <button onClick={() => setConfigEmpresa({...configEmpresa, pagarBonusPorCirurgia: !configEmpresa.pagarBonusPorCirurgia})}>
                {configEmpresa.pagarBonusPorCirurgia ? <ToggleRight className="text-cyan-600" size={24}/> : <ToggleLeft className="text-slate-400" size={24}/>}
              </button>
            </div>
            <p className="text-[8px] text-slate-500">
                {configEmpresa.pagarBonusPorCirurgia ? 'Módulo Financeiro ATIVO' : 'Modo Apenas Operacional'}
            </p>
          </div>

          <nav className="flex flex-col gap-2 flex-1">
            <button onClick={() => setAbaAtiva('painel')} className={`flex items-center gap-3 p-4 rounded-2xl transition-all font-bold ${abaAtiva === 'painel' ? 'bg-cyan-50 text-cyan-700' : 'text-slate-500 hover:bg-slate-50'}`}><LayoutDashboard size={20}/> Painel Hoje</button>
            <button onClick={() => setAbaAtiva('futuras')} className={`flex items-center gap-3 p-4 rounded-2xl transition-all font-bold ${abaAtiva === 'futuras' ? 'bg-purple-50 text-purple-700' : 'text-slate-500 hover:bg-slate-50'}`}><Brain size={20}/> Avisos Cirúrgicos</button>
            <button onClick={() => setAbaAtiva('indicadores')} className={`flex items-center gap-3 p-4 rounded-2xl transition-all font-bold ${abaAtiva === 'indicadores' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}><BarChart3 size={20}/> Indicadores</button>
            <button onClick={() => setAbaAtiva('instrumentadores')} className={`flex items-center gap-3 p-4 rounded-2xl transition-all font-bold ${abaAtiva === 'instrumentadores' ? 'bg-cyan-50 text-cyan-700' : 'text-slate-500 hover:bg-slate-50'}`}><Users size={20}/> Equipe & RH</button>
            <button onClick={() => setAbaAtiva('estoque')} className={`flex items-center gap-3 p-4 rounded-2xl transition-all font-bold ${abaAtiva === 'estoque' ? 'bg-cyan-50 text-cyan-700' : 'text-slate-500 hover:bg-slate-50'}`}><Package size={20}/> Estoque Global</button>
            
            <div className="mt-auto space-y-2 mb-4">
                 {configEmpresa.pagarBonusPorCirurgia && (
                    <button onClick={() => setShowModalPrecos(true)} className="w-full flex items-center justify-center gap-2 bg-slate-100 border border-slate-200 text-slate-600 p-3 rounded-xl font-bold hover:bg-slate-200 transition-all text-xs"><DollarSign size={16} /> CONFIGURAR PREÇOS</button>
                 )}
                 <button onClick={() => setShowModalCirurgia(true)} className="w-full flex items-center justify-center gap-2 bg-white border-2 border-cyan-600 text-cyan-600 p-4 rounded-2xl font-black hover:bg-cyan-600 hover:text-white transition-all shadow-sm"><Plus size={20} /> NOVA CIRURGIA</button>
            </div>
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto p-8 pb-32">
          {abaAtiva === 'painel' && (
            <div className="space-y-8 animate-in fade-in duration-500">
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Card IA */}
                  <div className="bg-purple-50 border border-purple-100 p-6 rounded-[2rem] shadow-sm">
                      <div className="flex items-center gap-3 mb-4"><Brain className="text-purple-600" size={20}/><h3 className="text-lg font-black uppercase italic text-purple-900">Avisos Cirúrgicos</h3></div>
                      {solicitacoesIA.map(sol => (
                        <div key={sol.id} className="bg-white p-4 rounded-xl flex justify-between items-center mb-2 border border-purple-100 shadow-sm hover:shadow-md transition-all">
                           <div><p className="font-bold text-xs text-slate-700">{sol.tipo}</p><p className="text-[10px] text-slate-500">{sol.medico} • {sol.hospital}</p></div>
                           <button className="bg-purple-600 text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase">Aprovar</button>
                        </div>
                      ))}
                  </div>
                  
                  {/* Card RH */}
                  <div className="bg-cyan-50 border border-cyan-100 p-6 rounded-[2rem] shadow-sm">
                      <div className="flex items-center gap-3 mb-4"><UserCheck className="text-cyan-600" size={20}/><h3 className="text-lg font-black uppercase italic text-cyan-900">RH / Habilidades</h3></div>
                      {solicitacoesRH.length === 0 ? (
                          <p className="text-xs text-slate-400 font-medium italic text-center py-4">Nenhuma solicitação pendente.</p>
                      ) : (
                          solicitacoesRH.map(sol => (
                            <div key={sol.id} className="bg-white p-4 rounded-xl flex justify-between items-center mb-2 border border-cyan-100 shadow-sm hover:shadow-md transition-all">
                               <div><p className="font-bold text-xs text-slate-700">{sol.tecnico}</p><p className="text-[10px] text-cyan-600 uppercase font-black">Validar: {sol.habilidade}</p></div>
                               <div className="flex gap-2">
                                   <button onClick={() => tratarSolicitacaoRH(sol, 'reprovar')} className="bg-red-50 text-red-500 hover:bg-red-500 hover:text-white p-2 rounded-lg transition-colors"><ThumbsDown size={14}/></button>
                                   <button onClick={() => tratarSolicitacaoRH(sol, 'aprovar')} className="bg-green-50 text-green-600 hover:bg-green-600 hover:text-white p-2 rounded-lg transition-colors"><ThumbsUp size={14}/></button>
                               </div>
                            </div>
                          ))
                      )}
                  </div>
               </div>

               <div className="space-y-4">
                  <h2 className="text-3xl font-black uppercase tracking-tighter italic text-slate-800">
                      Operação do Dia
                  </h2>
                  {cirurgias.map((c) => (
                    <div key={c.id} className="bg-white border border-slate-200 p-6 rounded-3xl flex justify-between items-center group hover:border-cyan-300 hover:shadow-md transition-all">
                        <div className="flex gap-6 items-center">
                            <div className="text-center bg-slate-50 p-3 rounded-2xl border border-slate-100 min-w-[80px]"><p className="text-[10px] text-cyan-600 font-black">{c.data.split('-').reverse().join('/')}</p><p className="text-lg font-mono font-bold text-slate-800">{c.hora}</p></div>
                            <div>
                                <div className="flex items-center gap-2 text-cyan-600 font-bold text-[10px] uppercase"><Stethoscope size={14}/> {c.tipo}</div>
                                <h4 className="text-xl font-black text-slate-800">{c.medico}</h4>
                                <p className="text-slate-500 text-sm flex items-center gap-2 font-medium"><MapPin size={14}/> {c.hospital}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="flex flex-col items-end gap-2">
                                <p className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full inline-block">{c.instrumentador}</p>
                                <div className="flex gap-1">
                                    <button className="text-[9px] bg-purple-50 text-purple-600 px-2 py-1 rounded font-bold hover:bg-purple-100 border border-purple-200">Delegação IA</button>
                                    <button onClick={() => setShowModalDelegar({aberto: true, cirurgiaId: c.id})} className="text-[9px] bg-slate-800 text-white px-2 py-1 rounded font-bold hover:bg-slate-700">Delegação Manual</button>
                                </div>
                            </div>
                        </div>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {/* ABA AVISOS CIRÚRGICOS (ANTIGA FUTURAS) */}
          {abaAtiva === 'futuras' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
               <h2 className="text-4xl font-black uppercase italic tracking-tighter text-purple-700 mb-8">Avisos Cirúrgicos (IA)</h2>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {cirurgiasFuturas.map(c => (
                   <div key={c.id} className="bg-white p-7 rounded-[2.5rem] border border-slate-200 shadow-sm border-l-8 border-l-purple-500 hover:shadow-md transition-all">
                      <div className="flex justify-between items-start mb-6">
                        <span className="bg-purple-50 text-purple-600 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest">{c.data} • {c.hora}</span>
                        <ScanEye size={24} className="text-purple-200"/>
                      </div>
                      <h4 className="text-2xl font-black text-slate-800 uppercase italic leading-none tracking-tighter">{c.medico}</h4>
                      <p className="text-slate-500 text-sm font-bold mt-2">{c.hospital}</p>
                      <div className="mt-6 pt-6 border-t border-slate-100 flex justify-between items-center">
                         <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{c.tipo}</span>
                         <button className="text-[11px] font-black text-purple-600 hover:scale-105 transition-transform uppercase tracking-tighter">Confirmar Escala</button>
                      </div>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {/* ABA INDICADORES (NOVOS GRAFICOS) */}
          {abaAtiva === 'indicadores' && (
            <div className="space-y-8 animate-in fade-in duration-500">
               <h2 className="text-4xl font-black uppercase italic tracking-tighter text-slate-800 mb-8">Indicadores</h2>
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm">
                     <div className="flex justify-between items-center mb-10"><h4 className="text-xl font-black uppercase italic text-slate-700 tracking-widest">Atividade Hoje</h4><TrendingUp className="text-green-500" size={24}/></div>
                     {/* Gráfico de Barras Moderno */}
                     <div className="space-y-6">
                        <div>
                           <div className="flex justify-between text-xs font-black uppercase mb-1"><span>Realizado</span><span>30%</span></div>
                           <div className="w-full bg-slate-100 rounded-full h-4"><div className="bg-cyan-600 h-4 rounded-full w-[30%]"></div></div>
                        </div>
                        <div>
                           <div className="flex justify-between text-xs font-black uppercase mb-1"><span>Pendente</span><span>70%</span></div>
                           <div className="w-full bg-slate-100 rounded-full h-4"><div className="bg-purple-500 h-4 rounded-full w-[70%]"></div></div>
                        </div>
                        <div className="pt-4 flex justify-between">
                           <div className="text-center"><p className="text-2xl font-black text-slate-800">3</p><p className="text-[8px] font-bold uppercase text-slate-400">Finalizadas</p></div>
                           <div className="text-center"><p className="text-2xl font-black text-slate-800">7</p><p className="text-[8px] font-bold uppercase text-slate-400">A Fazer</p></div>
                           <div className="text-center"><p className="text-2xl font-black text-slate-800">10</p><p className="text-[8px] font-bold uppercase text-slate-400">Total</p></div>
                        </div>
                     </div>
                  </div>
                  <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm">
                     <div className="flex justify-between items-center mb-10"><h4 className="text-xl font-black uppercase italic text-slate-700 tracking-widest">Performance Mensal</h4><PieChart className="text-purple-500" size={24}/></div>
                     <div className="flex h-48 items-center justify-around">
                        <div className="relative w-40 h-40 rounded-full border-[15px] border-slate-100 border-t-cyan-600 border-r-purple-500 flex items-center justify-center">
                           <div className="text-center"><p className="text-3xl font-black">142</p><p className="text-[8px] font-black text-slate-400 uppercase">Cirurgias</p></div>
                        </div>
                        <div className="space-y-4">
                           <div className="flex items-center gap-3"><div className="w-4 h-4 bg-cyan-600 rounded"></div><span className="text-xs font-black uppercase">Realizadas (85)</span></div>
                           <div className="flex items-center gap-3"><div className="w-4 h-4 bg-purple-500 rounded"></div><span className="text-xs font-black uppercase">Futuras (57)</span></div>
                           <div className="pt-2"><input type="month" className="text-[10px] bg-slate-50 border border-slate-200 p-2 rounded font-bold uppercase w-full" /></div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {/* ABA EQUIPE (MANTIDA COM EXCLUIR E REGIAO) */}
          {abaAtiva === 'instrumentadores' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm h-fit">
                    <h2 className="text-2xl font-black mb-6 uppercase tracking-tighter text-cyan-600 italic">Novo Cadastro</h2>
                    <div className="space-y-4">
                       <div><label className="text-[10px] font-black uppercase text-slate-400 ml-2">Nome</label><input type="text" value={nomeInst} onChange={(e) => setNomeInst(e.target.value)} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-sm font-bold" placeholder="Nome Completo" /></div>
                       <div><label className="text-[10px] font-black uppercase text-slate-400 ml-2">Celular</label><input type="text" value={telInst} onChange={(e) => setTelInst(e.target.value)} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-sm font-bold" placeholder="(00) 00000-0000" /></div>
                       <div><label className="text-[10px] font-black uppercase text-slate-400 ml-2">Base</label><input type="text" value={endInst} onChange={(e) => setEndInst(e.target.value)} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-sm font-bold" placeholder="Ex: Zona Sul" /></div>
                       <div><label className="text-[10px] font-black uppercase text-slate-400 ml-2">Nível</label><div className="grid grid-cols-3 gap-2 mt-1">{['Júnior', 'Pleno', 'Sênior'].map(n => (<button key={n} onClick={() => setNivelInst(n)} className={`p-3 rounded-xl text-[10px] font-black border transition-all ${nivelInst === n ? 'bg-cyan-600 text-white' : 'bg-white border-slate-200 text-slate-400'}`}>{n.toUpperCase()}</button>))}</div></div>
                       <div>
                           <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Habilidades Técnicas</label>
                           <div className="bg-slate-50 rounded-xl p-3 space-y-3 mt-1 max-h-[300px] overflow-y-auto border border-slate-100">
                             {Object.entries(SKILL_DB).map(([cat, niveis]) => (
                                 <div key={cat} className="space-y-1">
                                     <p className="text-[9px] font-black text-cyan-600 uppercase tracking-widest sticky top-0 bg-slate-50 py-1 z-10">{cat}</p>
                                     {Object.entries(niveis).map(([niv, skills]) => (
                                         <div key={niv} className="pl-2 border-l-2 border-slate-200">
                                             <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">{niv}</p>
                                             <div className="flex flex-wrap gap-2">
                                                 {skills.map(s => {
                                                     const skillFull = `${cat} - ${s}`;
                                                     return (
                                                         <button key={s} onClick={() => setHabsInst(prev => prev.includes(skillFull) ? prev.filter(h => h !== skillFull) : [...prev, skillFull])} className={`text-[9px] px-2 py-1 rounded border transition-all ${habsInst.includes(skillFull) ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200'}`}>{s}</button>
                                                     )
                                                 })}
                                             </div>
                                         </div>
                                     ))}
                                 </div>
                             ))}
                           </div>
                       </div>
                       <button onClick={handleSalvarInstrumentador} className="w-full bg-cyan-600 text-white font-black p-5 rounded-xl uppercase text-xs hover:bg-cyan-700 mt-4">Cadastrar</button>
                    </div>
                 </div>

                 <div className="space-y-3 max-h-[800px] overflow-y-auto pr-2">
                    <h2 className="text-xl font-black px-2 uppercase tracking-tighter text-slate-700">Equipe & Escala</h2>
                    {instrumentadores.map(ins => {
                        const statusCalculado = getStatusInstrumentador(ins);
                        return (
                        <div key={ins.id} className="bg-white border border-slate-200 p-6 rounded-3xl flex justify-between group hover:shadow-md transition-all relative">
                            <div>
                               <div className="flex items-center gap-2"><p className="font-black text-lg text-slate-800">{ins.nome}</p><span className="text-[8px] font-black px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-600 border border-cyan-100">{ins.nivel}</span></div>
                               <p className="text-[10px] text-slate-500 uppercase flex items-center gap-1"><MapPin size={10}/> {ins.endereco}</p>
                               <div className="flex gap-1 mt-2 flex-wrap max-w-[200px]">
                                 {ins.habilidades.slice(0, 3).map(h => <span key={h} className="text-[8px] bg-slate-100 text-slate-500 px-1 rounded">{h.split(' - ')[1] || h}</span>)}
                                 {ins.habilidades.length > 3 && <span className="text-[8px] text-slate-400">+{ins.habilidades.length - 3}</span>}
                               </div>
                               
                               {configEmpresa.pagarBonusPorCirurgia && (
                                 <div className="mt-4 bg-green-50 p-2 rounded-lg border border-green-100 w-fit">
                                     <p className="text-[8px] font-black text-green-600 uppercase">A Receber</p>
                                     <p className="text-lg font-black text-green-700">R$ {ins.saldoAReceber},00</p>
                                 </div>
                               )}

                               <div className="flex gap-2 mt-2">
                                   <button onClick={() => setShowModalFolga({ aberto: true, instId: ins.id })} className="mt-3 flex items-center gap-1 text-[9px] font-black text-slate-400 hover:text-cyan-600 transition-colors bg-slate-50 px-2 py-1 rounded-lg border border-slate-100"><CalendarDays size={12}/> AGENDAR FOLGA</button>
                                   <button onClick={() => removerInstrumentador(ins.id)} className="mt-3 flex items-center gap-1 text-[9px] font-black text-red-300 hover:text-red-500 transition-colors bg-red-50 px-2 py-1 rounded-lg border border-red-100"><Trash2 size={12}/> EXCLUIR</button>
                               </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                               <div className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase h-fit border ${statusCalculado.cor}`}>{statusCalculado.texto}</div>
                               <button onClick={() => setInstrumentadores(prev => prev.map(p => p.id === ins.id ? {...p, emCirurgia: !p.emCirurgia} : p))} className="text-[8px] text-slate-300 hover:text-slate-500 font-bold flex items-center gap-1"><Timer size={10}/> Check-in/out</button>
                            </div>
                        </div>
                    )})}
                 </div>
              </div>
          )}

          {abaAtiva === 'estoque' && (
            <div className="space-y-8">
               <div className="flex justify-between items-center">
                 <h2 className="text-3xl font-black uppercase tracking-tighter italic text-slate-800">Central de Material</h2>
                 <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
                     <button onClick={() => setFiltroEstoque('trauma')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filtroEstoque === 'trauma' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}>Trauma</button>
                     <button onClick={() => setFiltroEstoque('protese')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filtroEstoque === 'protese' ? 'bg-purple-600 text-white' : 'text-slate-400'}`}>Prótese</button>
                     <button onClick={() => setFiltroEstoque('artroscopia')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filtroEstoque === 'artroscopia' ? 'bg-green-500 text-black' : 'text-slate-400'}`}>Artroscopia</button>
                     <button onClick={() => setFiltroEstoque('descartaveis')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filtroEstoque === 'descartaveis' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}>Descartáveis</button>
                 </div>
               </div>

               <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                  <div className="xl:col-span-1 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm h-fit">
                      <h2 className="text-2xl font-black mb-6 uppercase tracking-tighter text-cyan-600 italic">Novo Material</h2>
                      <div className="space-y-4">
                        <input type="text" value={novoMaterial.item} onChange={(e) => setNovoMaterial({...novoMaterial, item: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 text-sm font-bold outline-none" placeholder="Nome do Item/Caixa" />
                        <input type="text" value={novoMaterial.numCaixa || ''} onChange={(e) => setNovoMaterial({...novoMaterial, numCaixa: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 text-sm font-bold outline-none" placeholder="Nº da Caixa (SN)" />
                        <select value={novoMaterial.categoria} onChange={(e) => setNovoMaterial({...novoMaterial, categoria: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 text-sm outline-none">
                          {categoriasEstoque.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                        <button onClick={handleCadastrarMaterial} className="w-full bg-cyan-600 text-white font-black p-5 rounded-xl uppercase text-xs hover:bg-cyan-700">ADICIONAR</button>
                      </div>
                  </div>

                  <div className="xl:col-span-3 space-y-4">
                      {filtroEstoque === 'descartaveis' && (
                        <div className="bg-white p-6 rounded-[2.5rem] border-2 border-slate-100 border-l-8 border-l-cyan-600 shadow-sm relative overflow-hidden group">
                           <h4 className="text-2xl font-black text-slate-800 uppercase italic mb-4 tracking-tighter leading-none">Grade Implante Joelho</h4>
                           <div className="space-y-3 mb-6">
                             <div className="p-3 bg-slate-50 rounded-xl border border-slate-100"><p className="text-[10px] font-black text-cyan-600 uppercase mb-1 tracking-widest">Fêmur (1 a 8)</p><div className="flex flex-wrap gap-1">{[1,2,3,4,5,6,7,8].map(n=><span key={n} className="w-5 h-5 bg-white text-[8px] font-bold flex items-center justify-center border border-slate-200 rounded">{n}</span>)}</div></div>
                             <div className="p-3 bg-slate-50 rounded-xl border border-slate-100"><p className="text-[10px] font-black text-cyan-600 uppercase mb-1 tracking-widest">Tibial (1 a 8)</p><div className="flex flex-wrap gap-1">{[1,2,3,4,5,6,7,8].map(n=><span key={n} className="w-5 h-5 bg-white text-[8px] font-bold flex items-center justify-center border border-slate-200 rounded">{n}</span>)}</div></div>
                             <div className="p-3 bg-slate-50 rounded-xl border border-slate-100"><p className="text-[10px] font-black text-cyan-600 uppercase mb-1 tracking-widest">Inserts (9,11,13,15,18)</p><div className="flex flex-wrap gap-1">{[9,11,13,15,18].map(n=><span key={n} className="w-5 h-5 bg-white text-[8px] font-bold flex items-center justify-center border border-slate-200 rounded">{n}</span>)}</div></div>
                           </div>
                        </div>
                      )}

                      {filtroEstoque === 'trauma' && estoqueTrauma.map(item => renderCardEstoque(item, 'trauma'))}
                      {filtroEstoque === 'protese' && estoqueProtese.map(item => renderCardEstoque(item, 'protese'))}
                      {filtroEstoque === 'artroscopia' && estoqueArtro.map(item => renderCardEstoque(item, 'artroscopia'))}
                  </div>
               </div>
            </div>
          )}
        </main>
      </div>

      {/* ========== RODAPÉ FIXO PREMIUM ========== */}
      <footer className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-md border-t border-slate-100 py-3 text-center z-[50]">
         <div className="flex items-center justify-center gap-2 text-slate-400 uppercase tracking-widest text-[9px] font-black">
             <Code2 size={12} className="text-cyan-600"/>
             <span>Anubis Tech</span>
             <span className="text-slate-200 mx-1">|</span>
             <span className="font-medium text-slate-500 normal-case">Orthoflow Control System</span>
         </div>
      </footer>
      {/* ========================================= */}

      {showModalPrecos && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[160]">
           <div className="bg-white w-full max-w-md rounded-[2rem] p-6 space-y-4 shadow-2xl">
              <div className="flex justify-between items-center"><h3 className="text-xl font-black text-slate-800">Tabela de Preços 💰</h3><button onClick={() => setShowModalPrecos(false)}><X/></button></div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-4">
                 <p className="text-[10px] font-black uppercase text-slate-400 mb-2">Adicionar Novo</p>
                 <div className="flex gap-2">
                    <input type="text" placeholder="Nome (Ex: Mão)" value={novoTipoCirurgia} onChange={e => setNovoTipoCirurgia(e.target.value)} className="flex-1 p-2 rounded-lg border border-slate-200 text-xs font-bold" />
                    <input type="number" placeholder="R$" value={novoValorCirurgia} onChange={e => setNovoValorCirurgia(e.target.value)} className="w-20 p-2 rounded-lg border border-slate-200 text-xs font-bold" />
                    <button onClick={handleAdicionarPreco} className="bg-green-500 text-white p-2 rounded-lg font-black text-xs hover:bg-green-600">+</button>
                 </div>
              </div>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                 {tabelaPrecos.map((tp) => (
                   <div key={tp.id} className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                      <input 
                          type="text" 
                          defaultValue={tp.tipo} 
                          className="font-bold text-sm text-slate-700 bg-transparent outline-none w-full mr-2"
                          onBlur={(e) => {
                             setTabelaPrecos(prev => prev.map(p => p.id === tp.id ? {...p, tipo: e.target.value} : p));
                             notificar("Nome atualizado!");
                          }}
                      />
                      <div className="flex items-center gap-2">
                        <div className="flex items-center bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                            <span className="text-xs text-slate-400">R$</span>
                            <input type="number" defaultValue={tp.valor} className="w-12 text-right font-black text-slate-800 outline-none bg-transparent" 
                               onBlur={(e) => {
                                 setTabelaPrecos(prev => prev.map(p => p.id === tp.id ? {...p, valor: Number(e.target.value)} : p));
                                 notificar("Valor atualizado!");
                               }}
                            />
                        </div>
                        <button onClick={() => handleRemoverPreco(tp.id)} className="text-slate-300 hover:text-red-500"><Trash2 size={14}/></button>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      )}

      {showModalFolga.aberto && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[150]">
          <div className="bg-white w-full max-w-sm rounded-[2rem] p-6 space-y-4 shadow-2xl">
            <h3 className="text-xl font-black text-slate-800">Programar Folga 📅</h3>
            <input type="date" onChange={(e) => setDataFolgaSelecionada(e.target.value)} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 font-bold text-sm outline-none" />
            <div className="flex gap-2">
              <button onClick={() => setShowModalFolga({aberto: false, instId: null})} className="flex-1 bg-slate-100 text-slate-500 font-black p-4 rounded-xl text-xs">Cancelar</button>
              <button onClick={handleAgendarFolga} className="flex-1 bg-cyan-600 text-white font-black p-4 rounded-xl text-xs hover:bg-cyan-700">Confirmar</button>
            </div>
          </div>
        </div>
      )}

      {showModalCirurgia && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-[2.5rem] p-8 space-y-6 shadow-2xl">
            <h3 className="text-2xl font-black text-cyan-600 italic uppercase">Novo Agendamento</h3>
            <div className="grid grid-cols-2 gap-4">
              <input type="date" onChange={(e)=>setNovaCirurgia({...novaCirurgia, data:e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 font-bold text-sm" />
              <input type="time" onChange={(e)=>setNovaCirurgia({...novaCirurgia, hora:e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 font-bold text-sm" />
              <input type="text" placeholder="Hospital" onChange={(e)=>setNovaCirurgia({...novaCirurgia, hospital:e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl col-span-2 text-slate-800 font-bold text-sm" />
              <input type="text" placeholder="Médico" onChange={(e)=>setNovaCirurgia({...novaCirurgia, medico:e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl col-span-2 text-slate-800 font-bold text-sm" />
              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Tipo de Cirurgia</label>
                <select onChange={(e)=>setNovaCirurgia({...novaCirurgia, tipo:e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 font-bold text-sm outline-none">
                  {tabelaPrecos.map(t => <option key={t.id} value={t.tipo}>{t.tipo} {configEmpresa.pagarBonusPorCirurgia && `(R$ ${t.valor})`}</option>)}
                </select>
              </div>
            </div>
            <button onClick={handleNovoAgendamento} className="w-full bg-cyan-600 text-white font-black p-5 rounded-2xl uppercase text-sm hover:bg-cyan-700">Agendar</button>
          </div>
        </div>
      )}

      {showModalDelegar.aberto && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[110]">
           <div className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden border border-slate-200 shadow-2xl">
             <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between"><h3 className="font-black text-cyan-600">DELEGAR</h3><button onClick={()=>setShowModalDelegar({aberto:false, cirurgiaId:null})} className="text-slate-400 hover:text-red-500"><X/></button></div>
             <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto">
                 {instrumentadores.map(i => (
                    <button key={i.id} onClick={()=>delegarManualmente(i.nome)} className="w-full p-4 bg-white border border-slate-100 rounded-xl text-left hover:bg-cyan-50 flex justify-between group transition-all">
                       <div>
                          <span className="font-bold text-slate-800 group-hover:text-cyan-600 block">{i.nome}</span>
                          <span className="text-[8px] font-black text-slate-400 uppercase">{i.habilidades.slice(0,2).join(' • ')}</span>
                       </div>
                       <span className="text-xs text-slate-500">{getStatusInstrumentador(i).texto}</span>
                    </button>
                 ))}
             </div>
           </div>
        </div>
      )}
    </div>
  );
}