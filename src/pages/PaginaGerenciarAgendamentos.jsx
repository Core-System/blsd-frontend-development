import React, { useEffect, useState, useMemo } from 'react';
import BarraDeNavegacaoLateral from '../components/BarraDeNavegacaoLateral';
import BarraFiltrosAgendamento from '../components/BarraFiltrosAgendamento';
import CalendarioAgendamento from '../components/CalendarioAgendamento';
import CartaoVisaoGeral from '../components/CartaoVisaoGeral';
import CartaoListaAgendamentos from '../components/CartaoListaAgendamentos';
import CartaoKPI from '../components/CartaoKPI';
import { listarConsultas } from '../services/gerencAgendamentoService';
import { toast } from 'sonner';
import useDelayedLoading from '../hooks/useDelayedLoading';
import { CalendarDays } from 'lucide-react';

const iconCalendar = <CalendarDays size={14} strokeWidth={2} aria-hidden="true" />;

function getMesAno(date) {
  return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

function formatarDataApi(date) {
  const ano = date.getFullYear();
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const dia = String(date.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export default function PaginaGerenciarAgendamentos() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando]     = useState(true);
  const [paginaAtual, setPaginaAtual]   = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalElementos, setTotalElementos] = useState(0);
  const [tamanhoPagina] = useState(15);

  const [filtroPaciente,    setFiltroPaciente]    = useState('');
  const [filtroPeriodo,     setFiltroPeriodo]     = useState('Todos os dias');
  const [filtroProcedimento,setFiltroProcedimento]= useState('Todos');
  const [filtroStatus,      setFiltroStatus]      = useState('Ver todos');
  const [filtroDia, setFiltroDia] = useState({ dia: null, mes: null });
  const carregandoVisivel = useDelayedLoading(carregando);

  function atualizarAgendamento(atualizado) {
    setAgendamentos((atuais) => atuais.map((agendamento) => (
      agendamento.id === atualizado.id ? { ...agendamento, ...atualizado } : agendamento
    )));
  }

  useEffect(() => {
    async function carregar() {
      try {
        setCarregando(true);
        const statusMap = { Confirmado: 'PENDENTE', Pendente: 'PENDENTE', Completo: 'CONCLUIDA', Cancelado: 'CANCELADA' };
        const statusParam = filtroStatus === 'Ver todos' ? '' : (statusMap[filtroStatus] || filtroStatus.toUpperCase());
        const pagina = Math.max(0, paginaAtual);
        const agora = new Date();
        let inicio = '';
        let fim = '';
        if (filtroDia.dia !== null && filtroDia.mes !== null) {
          const ano = Math.floor(filtroDia.mes / 100);
          const mes = filtroDia.mes % 100;
          const selecionado = new Date(ano, mes, filtroDia.dia);
          inicio = formatarDataApi(selecionado);
          fim = formatarDataApi(new Date(ano, mes, filtroDia.dia + 1));
        } else if (filtroPeriodo === 'Hoje') {
          inicio = formatarDataApi(agora);
          fim = formatarDataApi(new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1));
        } else if (filtroPeriodo === 'Este mês') {
          inicio = formatarDataApi(new Date(agora.getFullYear(), agora.getMonth(), 1));
          fim = formatarDataApi(new Date(agora.getFullYear(), agora.getMonth() + 1, 1));
        } else if (filtroPeriodo === 'Esta semana') {
          inicio = formatarDataApi(new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - 7));
          fim = formatarDataApi(new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 8));
        }
        const resposta = await listarConsultas({
          page: pagina,
          size: tamanhoPagina,
          status: statusParam,
          busca: filtroPaciente,
          procedimento: filtroProcedimento === 'Todos' ? '' : filtroProcedimento,
          inicio,
          fim,
        });

        const registros = Array.isArray(resposta?.content) ? resposta.content : [];
        setAgendamentos(registros);
        setTotalPaginas(Number(resposta?.totalPages ?? 1));
        setTotalElementos(Number(resposta?.totalElements ?? registros.length));
      } catch (e) {
        console.error('Erro ao carregar agendamentos:', e);
        toast.error('Não foi possível carregar os agendamentos.');
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [paginaAtual, tamanhoPagina, filtroPaciente, filtroStatus, filtroProcedimento, filtroPeriodo, filtroDia]);

  const filtrados = agendamentos;

  const procedimentoTop = useMemo(() => {
    const contagem = {};
    agendamentos.forEach((a) => {
      (a.servicos || []).forEach((s) => { contagem[s] = (contagem[s] || 0) + 1; });
    });
    const top = Object.entries(contagem).sort((a, b) => b[1] - a[1])[0];
    return top ? top[0] : '—';
  }, [agendamentos]);

  const mesAtual = getMesAno(new Date());
  const mesCapitalizado = mesAtual.charAt(0).toUpperCase() + mesAtual.slice(1);

  return (
    <div className="min-h-screen bg-[#f5f4ec] font-sans">
      <BarraDeNavegacaoLateral />

      <main className="min-h-screen bg-[#f5f4ec] pb-28 lg:ml-[152px] lg:pb-0">
        <div className="mx-auto max-w-[1300px] px-4 py-7 sm:px-6">

          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                Gestão
                <span className="mx-1.5 text-gray-300">›</span>
                <span className="text-[#2C3E2D]">Agendamentos</span>
              </p>
              <h1 className="text-2xl font-black leading-tight text-gray-900 sm:text-3xl">
                Gerenciar<br />Agendamentos
              </h1>
            </div>
            <div className="mt-1">
              <div className="flex items-center gap-2 px-3 py-2 bg-white border border-[#e8e6d9] rounded-lg text-xs font-semibold text-gray-600">
                {iconCalendar}
                <span>{mesCapitalizado}</span>
              </div>
            </div>
          </div>

          <div className="mb-5">
            <BarraFiltrosAgendamento
              paciente={filtroPaciente}      onPaciente={setFiltroPaciente}
              periodo={filtroPeriodo}         onPeriodo={setFiltroPeriodo}
              procedimento={filtroProcedimento} onProcedimento={setFiltroProcedimento}
              status={filtroStatus}           onStatus={setFiltroStatus}
            />
          </div>

          <div className="grid grid-cols-12 gap-4 mb-4">
            <div className="col-span-12 lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
              <CalendarioAgendamento
                agendamentos={agendamentos}
                onDiaSelecionado={setFiltroDia}
              />
              <CartaoVisaoGeral
                total={filtrados.length}
                procedimentoTop={procedimentoTop}
                carregando={carregando}
                mostrarSpinner={carregandoVisivel}
              />
            </div>
            <div className="col-span-12 lg:col-span-8 xl:col-span-9">
              <CartaoListaAgendamentos
                agendamentos={filtrados}
                carregando={carregandoVisivel}
                paginaAtual={paginaAtual}
                totalPaginas={totalPaginas}
                totalElementos={totalElementos}
                tamanhoPagina={tamanhoPagina}
                aoMudarPagina={setPaginaAtual}
                aoAtualizarAgendamento={atualizarAgendamento}
              />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 sm:col-span-6">
              <CartaoKPI
                icone="tendencia"
                valor={carregandoVisivel ? '...' : `${agendamentos.length}`}
                rotulo="Total de Agendamentos"
                descricao="no histórico completo"
              />
            </div>
            <div className="col-span-12 sm:col-span-6">
              <CartaoKPI
                icone="ampulheta"
                valor={carregandoVisivel ? '...' : `${filtrados.filter(a => (a.statusConsulta || 'PENDENTE') === 'PENDENTE').length}`}
                unidade="pendentes"
                rotulo="Agendamentos Pendentes"
              />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
