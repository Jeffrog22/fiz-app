import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import type { ChamadaLog, Aluno, Turma, CalendarioEvento } from '../../types';
import api from '../../utils/api';
import { formatarNomeMobile } from '../../utils/formatters';
import {
  isDataFutura,
  isDataPassada,
  ehAnotacaoIndividual,
  alunoEstavaNaTurma,
  resolverStatusCelula,
} from '../../utils/chamadaUtils';
import AnotacoesModal from '../modals/AnotacoesModal';
import JustificativaModal from '../modals/JustificativaModal';
import { StickyNote, History, Trash2 } from 'lucide-react';

type PresencaStatus = 'presente' | 'falta' | 'justificado' | 'cancelado' | 'feriado' | 'ponte' | 'reuniao' | 'evento' | 'ferias' | 'fora_periodo' | undefined;

const STATUS_CYCLE: (PresencaStatus)[] = [
  'presente',
  'falta',
  'justificado',
  undefined,
];

const STATUS_COLORS: Record<string, string> = {
  presente: 'bg-green-100 hover:bg-green-200 text-green-800 dark:bg-green-900/30 dark:hover:bg-green-800/50 dark:text-green-400',
  falta: 'bg-red-100 hover:bg-red-200 text-red-800 dark:bg-red-900/30 dark:hover:bg-red-800/50 dark:text-red-400',
  justificado: 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800 dark:bg-yellow-900/30 dark:hover:bg-yellow-800/50 dark:text-yellow-400',
  cancelado: 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
  feriado: 'bg-red-200 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  ponte: 'bg-orange-200 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  reuniao: 'bg-blue-200 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  evento: 'bg-purple-200 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  ferias: 'bg-yellow-200 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
};

const STATUS_SYMBOLS: Record<string, string> = {
  presente: 'P',
  falta: 'F',
  justificado: 'J',
  cancelado: 'C',
  feriado: 'Fd',
  ponte: 'Po',
  reuniao: 'Re',
  evento: 'Ev',
  ferias: 'Férias',
  fora_periodo: '',
};

const TIPO_EVENTO_CORES: Record<string, string> = {
  feriado: 'bg-red-100 border-red-300 text-red-700 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400',
  ponte: 'bg-orange-100 border-orange-300 text-orange-700 dark:bg-orange-900/30 dark:border-orange-800 dark:text-orange-400',
  reuniao: 'bg-blue-100 border-blue-300 text-blue-700 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-400',
  evento: 'bg-purple-100 border-purple-300 text-purple-700 dark:bg-purple-900/30 dark:border-purple-800 dark:text-purple-400',
  ferias: 'bg-yellow-100 border-yellow-300 text-yellow-700 dark:bg-yellow-900/30 dark:border-yellow-800 dark:text-yellow-400',
};

interface CardAulaRecord {
  condicao_clima?: string;
  temperatura_externa?: number;
  temperatura_piscina?: number;
  cloro_ppm?: number;
}

interface EnrollmentPeriod {
  id: string;
  aluno_id: string;
  turma_id?: string | null;
  data_inicio: string;
  data_fim?: string | null;
  motivo: string;
  nivel?: string;
}

interface DataGridProps {
  alunos: Aluno[];
  dias: string[];
  logs: Record<string, Record<string, Record<number, ChamadaLog>>>;
  indiceAtual: number;
  turma?: Turma | null;
  eventos?: CalendarioEvento[];
  cardAulaData?: Record<string, Record<number, CardAulaRecord>>;
  turmaGrupoId?: string;
  enrollmentPeriods?: Record<string, EnrollmentPeriod[]>;
  onTogglePresenca: (alunoId: string, data: string, status: PresencaStatus) => void;
  onUpdateAnotacao: (alunoId: string, data: string, anotacao: string) => void;
  onDateHeaderClick: (data: string) => void;
  onDateHeaderDoubleClick?: (data: string) => void;
  selectedDate?: string;
  alunosComAnotacao?: Set<string>;
  alunosComAtestadoAnotacao?: Set<string>;
  onAnotacaoChange?: (alunoId: string) => void;
  onSaveJustificativa?: (alunoId: string, data: string, motivo: string, dias?: number) => void;
  onClearJustificativa?: (alunoId: string, data: string) => void;
  onNomeDoubleClick?: (aluno: Aluno) => void;
  onAfastamento?: (alunoId: string, dias: number) => void;
  retroativo?: boolean;
  somenteLeitura?: boolean;
  alunoDestacado?: string;
}

const DataGrid: React.FC<DataGridProps> = ({
  alunos,
  dias,
  logs,
  indiceAtual,
  turma,
  eventos,
  cardAulaData,
  turmaGrupoId,
  onTogglePresenca,
  onUpdateAnotacao,
  onDateHeaderClick,
  onDateHeaderDoubleClick,
  selectedDate,
  alunosComAnotacao,
  onAnotacaoChange,
  onSaveJustificativa,
  onClearJustificativa,
  alunosComAtestadoAnotacao,
  onNomeDoubleClick,
  onAfastamento,
  enrollmentPeriods,
  retroativo = false,
  somenteLeitura = false,
  alunoDestacado,
}) => {
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dateHeaderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleNomeClickTimer = useCallback((aluno: Aluno) => {
    if (somenteLeitura) return;
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
      onNomeDoubleClick?.(aluno);
      return;
    }
    clickTimerRef.current = setTimeout(() => {
      clickTimerRef.current = null;
      setAnotacoesModalAluno(aluno);
    }, 250);
  }, [onNomeDoubleClick, somenteLeitura]);

  const handleDateHeaderClickTimer = useCallback((dia: string) => {
    if (dateHeaderTimerRef.current) {
      clearTimeout(dateHeaderTimerRef.current);
      dateHeaderTimerRef.current = null;
      onDateHeaderDoubleClick?.(dia);
      return;
    }
    onDateHeaderClick(dia);
    dateHeaderTimerRef.current = setTimeout(() => {
      dateHeaderTimerRef.current = null;
    }, 250);
  }, [onDateHeaderClick, onDateHeaderDoubleClick]);

  useEffect(() => {
    if (!alunoDestacado) return;
    const el = document.querySelector<HTMLElement>(`td[data-aluno-id="${alunoDestacado}"]`);
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [alunoDestacado, alunos]);

  const [editandoAnotacao, setEditandoAnotacao] = useState<{
    alunoId: string;
    data: string;
  } | null>(null);

  const [anotacaoTemp, setAnotacaoTemp] = useState('');
  const [historicoAberto, setHistoricoAberto] = useState<Aluno | null>(null);
  const [exclusaoModal, setExclusaoModal] = useState<{ aluno: Aluno; faltasMes: number } | null>(null);
  const [anotacoesModalAluno, setAnotacoesModalAluno] = useState<Aluno | null>(null);
  const [justificativaModal, setJustificativaModal] = useState<{
    aluno: Aluno; data: string; motivo?: string;
  } | null>(null);

  const eventosPorData = useCallback((data: string): CalendarioEvento[] => {
    if (!eventos) return [];
    return eventos.filter((e) => e.data === data);
  }, [eventos]);

  const foraDoPeriodo = useCallback(
    (alunoId: string, data: string): boolean => {
      return !alunoEstavaNaTurma(enrollmentPeriods?.[alunoId], turmaGrupoId, data);
    },
    [enrollmentPeriods, turmaGrupoId]
  );

  const getStatus = useCallback(
    (alunoId: string, data: string): PresencaStatus => {
      const alunoLog = logs[alunoId]?.[data]?.[indiceAtual];
      const turmaLog = turmaGrupoId ? logs[turmaGrupoId]?.[data]?.[indiceAtual] : undefined;
      return resolverStatusCelula({
        foraDoPeriodo: foraDoPeriodo(alunoId, data),
        evento: eventosPorData(data)[0]?.tipo,
        statusAluno: alunoLog?.status,
        statusTurma: turmaLog?.status,
      }) as PresencaStatus;
    },
    [logs, eventosPorData, indiceAtual, turmaGrupoId, foraDoPeriodo]
  );

  const getOrigem = useCallback(
    (alunoId: string, data: string): string | undefined => {
      return logs[alunoId]?.[data]?.[indiceAtual]?.origem;
    },
    [logs, indiceAtual]
  );

  const getAnotacao = useCallback(
    (alunoId: string, data: string): string | undefined => {
      if (foraDoPeriodo(alunoId, data)) return undefined;
      return logs[alunoId]?.[data]?.[indiceAtual]?.motivo;
    },
    [logs, indiceAtual, foraDoPeriodo]
  );

  const getCondicaoClima = useCallback(
    (data: string): string | undefined => {
      const diaRecords = cardAulaData?.[data];
      if (!diaRecords) return undefined;
      // Exact match for current indice
      if (diaRecords[indiceAtual]?.condicao_clima) {
        return diaRecords[indiceAtual].condicao_clima;
      }
      // Propagation: log mais recentemente salvo (criado_em DESC)
      // que tenha indice_aula <= atual
      const values = Object.values(diaRecords)
        .filter((r: any) => r.indice_aula <= indiceAtual)
        .sort((a: any, b: any) =>
          new Date(b.criado_em || 0).getTime() - new Date(a.criado_em || 0).getTime()
        );
      if (values.length > 0 && values[0].condicao_clima) {
        return values[0].condicao_clima;
      }
      return undefined;
    },
    [cardAulaData, indiceAtual]
  );

  const temAlgumLog = useCallback(
    (data: string): boolean => {
      for (const alunoId of Object.keys(logs)) {
        if (logs[alunoId]?.[data]?.[indiceAtual]?.status) return true;
      }
      return false;
    },
    [logs, indiceAtual]
  );

  const getTooltipText = useCallback(
    (alunoId: string, data: string): string | undefined => {
      const status = getStatus(alunoId, data);
      const motivo = getAnotacao(alunoId, data);
      if (status === 'fora_periodo') return 'Aluno não estava nesta turma nesta data';
      if (!status && !motivo) return undefined;

      const dataEventos = eventosPorData(data);
      if (dataEventos.length > 0) {
        const ev = dataEventos[0];
        let text = `${ev.tipo}${ev.descricao ? `: ${ev.descricao}` : ''}`;
        if (motivo) text += ` — ${motivo}`;
        return text;
      }

      const logEntry = logs[alunoId]?.[data]?.[indiceAtual]
        || (turmaGrupoId ? logs[turmaGrupoId]?.[data]?.[indiceAtual] : undefined);
      const turmaLog = turmaGrupoId ? logs[turmaGrupoId]?.[data]?.[indiceAtual] : undefined;

      const partes: string[] = [];

      if (status === 'cancelado') {
        partes.push('Cancelado');
        const ocorrencia = logEntry?.tipo_ocorrencia || turmaLog?.tipo_ocorrencia;
        const motivoFinal = logEntry?.motivo || turmaLog?.motivo;
        const tipoSelect = logEntry?.tipo_select || turmaLog?.tipo_select;
        if (ocorrencia) partes.push(`Ocorrência: ${ocorrencia}`);
        if (motivoFinal && motivoFinal !== motivo) partes.push(`Motivo: ${motivoFinal}`);
        if (tipoSelect) partes.push(tipoSelect === 'geral' ? 'Geral' : 'Pessoal');
      } else if (status === 'justificado') {
        partes.push('Justificado');
        const motivoFinal = logEntry?.motivo || turmaLog?.motivo;
        if (motivoFinal && motivoFinal !== motivo) partes.push(`Motivo: ${motivoFinal}`);
      } else if (status === 'presente' || status === 'falta') {
        partes.push(status === 'presente' ? 'Presente' : 'Falta');
        const clima = cardAulaData?.[data]?.[indiceAtual];
        if (clima?.condicao_clima) {
          partes.push(`Clima: ${clima.condicao_clima}`);
          if (clima.temperatura_piscina) partes.push(`Piscina: ${clima.temperatura_piscina}°C`);
        }
        if (logEntry?.origem === 'extrapolado') partes.push('(extrapolado)');
      }

      if (motivo && ehAnotacaoIndividual({ motivo, status, tipo_ocorrencia: logEntry?.tipo_ocorrencia, tipo_select: logEntry?.tipo_select })) {
        partes.push(`Anotação: ${motivo}`);
      }

      return partes.length > 0 ? partes.join(' — ') : (motivo || status || undefined);
    },
    [getStatus, getAnotacao, eventosPorData, logs, turmaGrupoId, indiceAtual, cardAulaData]
  );

  const contarFaltasMes = useCallback((alunoId: string): number => {
    let count = 0;
    for (const dia of dias) {
      if (getStatus(alunoId, dia) === 'falta') count++;
    }
    return count;
  }, [dias, getStatus]);

  const temAnotacao = useCallback((alunoId: string): boolean => {
    for (const dia of dias) {
      if (foraDoPeriodo(alunoId, dia)) continue;
      const log = logs[alunoId]?.[dia]?.[indiceAtual];
      if (ehAnotacaoIndividual(log)) return true;
    }
    return false;
  }, [dias, logs, indiceAtual, foraDoPeriodo]);

  const listarJustificativas = useCallback((alunoId: string): { data: string; motivo?: string }[] => {
    const lista: { data: string; motivo?: string }[] = [];
    for (const dia of dias) {
      if (foraDoPeriodo(alunoId, dia)) continue;
      const log = logs[alunoId]?.[dia]?.[indiceAtual];
      if (log?.status === 'justificado') lista.push({ data: dia, motivo: log.motivo });
    }
    return lista;
  }, [dias, logs, indiceAtual, foraDoPeriodo]);

  const temJustificativa = useCallback((alunoId: string): boolean => {
    return listarJustificativas(alunoId).length > 0;
  }, [listarJustificativas]);

  const isEventoCalendario = useCallback((data: string): boolean => {
    return eventosPorData(data).length > 0;
  }, [eventosPorData]);

  const diaFocoJustificativa = useCallback((): string | null => {
    if (selectedDate && dias.includes(selectedDate)) return selectedDate;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const hojeStr = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
    const proximo = dias.find((d) => d >= hojeStr);
    if (proximo) return proximo;
    return dias.length > 0 ? dias[dias.length - 1] : null;
  }, [dias, selectedDate]);

  const handleCellClick = useCallback(
    (alunoId: string, data: string) => {
      if (somenteLeitura) return;
      if (isDataFutura(data)) return;
      const current = getStatus(alunoId, data);
      if (current === 'feriado' || current === 'ponte' || current === 'reuniao' || current === 'evento' || current === 'ferias' || current === 'cancelado' || current === 'fora_periodo') return;
      // Bloqueia toggle se aluno tem atestado vencido
      const aluno = alunos.find((a) => a.id === alunoId);
      if (aluno && atestadoProximoVencer(aluno)) {
        const diff = aluno.data_atestado ? diasRestantes(aluno.data_atestado) : 0;
        if (diff < 0) return;
      }
      // Bloqueia toggle se aluno não tem ParQ (aptidão)
      if (aluno && semParQ(aluno)) return;
      const studentLogEntry = logs[alunoId]?.[data]?.[indiceAtual];
      const isManual = studentLogEntry?.origem === 'manual';
      if (isManual && studentLogEntry?.status) {
        const currentIndex = STATUS_CYCLE.indexOf(studentLogEntry.status);
        const nextStatus = STATUS_CYCLE[(currentIndex + 1) % STATUS_CYCLE.length];
        onTogglePresenca(alunoId, data, nextStatus);
      } else {
        onTogglePresenca(alunoId, data, 'presente');
      }
    },
    [getStatus, onTogglePresenca, logs, indiceAtual, somenteLeitura]
  );

  const handleNomeClick = useCallback((aluno: Aluno) => {
    setAnotacoesModalAluno(aluno);
  }, []);

  const handleAnotacaoBlur = useCallback(
    (alunoId: string, data: string) => {
      if (editandoAnotacao && anotacaoTemp !== undefined) {
        onUpdateAnotacao(alunoId, data, anotacaoTemp);
      }
      setEditandoAnotacao(null);
      setAnotacaoTemp('');
    },
    [editandoAnotacao, anotacaoTemp, onUpdateAnotacao]
  );

  const handleExcluir = async (aluno: Aluno) => {
    try {
      await api.delete(`/alunos/${aluno.id}`, { data: { motivo: 'falta' } });
      setExclusaoModal(null);
      window.location.reload();
    } catch (err) {
      console.error('Erro ao excluir aluno', err);
    }
  };

  const statusToSymbol = (status: PresencaStatus): string => {
    return STATUS_SYMBOLS[status || ''] || '';
  };

  const capacity = turma?.capacidade || alunos.length;
  const lotacao = alunos.length;

  const atestadoProximoVencer = useCallback((aluno: Aluno): boolean => {
    if (!aluno.atestado_medico || !aluno.data_atestado) return false;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const vencimento = new Date(aluno.data_atestado);
    vencimento.setHours(0, 0, 0, 0);
    const diff = Math.ceil((vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
    return diff <= 60;
  }, []);

  const diasRestantes = useCallback((dataAtestado: string): number => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const vencimento = new Date(dataAtestado);
    vencimento.setHours(0, 0, 0, 0);
    return Math.ceil((vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
  }, []);

  const semParQ = (aluno: Aluno): boolean => aluno.par_q !== true;

  const nomes = useMemo(() => alunos.map((a) => a.nome), [alunos]);

  return (
    <>
      <div className="overflow-x-auto bg-white rounded-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th className="sticky left-0 bg-gray-50 px-4 py-2 text-left font-medium text-gray-500 min-w-[160px] z-10 dark:bg-gray-900 dark:text-gray-400">
                Aluno
              </th>
              {dias.map((dia) => {
                const futura = isDataFutura(dia);
                const temLog = temAlgumLog(dia);
                const diaEventos = eventosPorData(dia);
                const hasEvento = diaEventos.length > 0;
                const selecionada = selectedDate === dia;
                return (
                  <th
                    key={dia}
                    className={`px-2 py-1 text-center font-medium min-w-[40px] ${
                      futura ? 'text-gray-300 dark:text-gray-600' : 'text-gray-500 dark:text-gray-400'
                    } ${selecionada ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                  >
                    <button
                      type="button"
                      data-tour="dia-chamada"
                      onClick={() => !futura && handleDateHeaderClickTimer(dia)}
                      disabled={futura}
                      className={`block w-full text-center ${
                        !futura
                          ? 'cursor-pointer hover:text-primary-600 dark:hover:text-primary-400'
                          : 'cursor-default'
                      }`}
                      title={
                        futura
                          ? 'Data futura'
                          : `Clique simples para selecionar, duplo para abrir CardAula`
                      }
                    >
                      <span className="text-xs font-bold">
                        {new Date(dia + 'T12:00:00').getDate()}
                      </span>
                    </button>
                    {hasEvento && (
                      <span
                        className={`mt-0.5 inline-block max-w-[44px] truncate rounded border px-1 text-[8px] leading-tight ${
                          TIPO_EVENTO_CORES[diaEventos[0].tipo] ||
                          'bg-gray-100 border-gray-300 text-gray-600 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300'
                        }`}
                        title={diaEventos
                          .map((e) => `${e.tipo}${e.descricao ? `: ${e.descricao}` : ''}`)
                          .join(' | ')}
                      >
                        {diaEventos[0].tipo}
                      </span>
                    )}
                  </th>
                );
              })}
              {!somenteLeitura && (
                <th className="sticky right-0 bg-gray-50 px-2 py-2 text-center font-medium text-gray-500 min-w-[70px] z-10 dark:bg-gray-900 dark:text-gray-400">
                  Ações
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {alunos.map((aluno) => {
              const faltasMes = contarFaltasMes(aluno.id);
              const diaFoco = diaFocoJustificativa();
              const justificativaBloqueada = !!diaFoco && foraDoPeriodo(aluno.id, diaFoco);
              return (
                <tr key={aluno.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td
                    data-aluno-id={aluno.id}
                    className={`sticky left-0 bg-white px-4 py-2 font-medium whitespace-nowrap z-10 dark:bg-gray-800 ${
                      somenteLeitura ? 'cursor-default' : 'cursor-pointer'
                    } ${
                      somenteLeitura
                        ? 'text-gray-800 dark:text-gray-100'
                        : alunosComAtestadoAnotacao?.has(aluno.id) || atestadoProximoVencer(aluno)
                        ? 'text-red-700 dark:text-red-400'
                        : semParQ(aluno)
                        ? 'text-amber-700 dark:text-amber-400'
                        : temAnotacao(aluno.id) || (alunosComAnotacao?.has(aluno.id))
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-gray-800 dark:text-gray-100'
                    } ${aluno.id === alunoDestacado ? 'ring-2 ring-primary-500 bg-blue-50 dark:bg-blue-900/20' : ''}`}
                    style={
                      somenteLeitura
                        ? undefined
                        : alunosComAtestadoAnotacao?.has(aluno.id) || atestadoProximoVencer(aluno)
                        ? { backgroundColor: '#fecaca' }
                        : semParQ(aluno)
                        ? { backgroundColor: '#fef3c7' }
                        : temAnotacao(aluno.id) || (alunosComAnotacao?.has(aluno.id))
                        ? { backgroundColor: '#eff6ff' }
                        : undefined
                    }
                    onClick={() => handleNomeClickTimer(aluno)}
                    title={
                      somenteLeitura
                        ? undefined
                        : alunosComAtestadoAnotacao?.has(aluno.id) || atestadoProximoVencer(aluno)
                        ? aluno.data_atestado
                          ? (() => {
                              const d = diasRestantes(aluno.data_atestado!);
                              return d >= 0
                                ? `Alerta: atestado vence em ${d} dias`
                                : `Atestado vencido há ${Math.abs(d)} dias`;
                            })()
                          : 'Alerta: atestado próximo ao vencimento'
                        : semParQ(aluno)
                        ? 'ParQ pendente — aluno sem aptidão (ParQ) para participar'
                        : 'Clique para ver anotações, duplo clique para ir ao aluno'
                    }
                  >
                    <span className="sm:hidden">{formatarNomeMobile(aluno.nome, nomes)}</span>
                    <span className="hidden sm:inline">{aluno.nome}</span>
                  </td>
                  {dias.map((dia) => {
                    const status = getStatus(aluno.id, dia);
                    const futura = isDataFutura(dia);
                    const isCalendario = status === 'feriado' || status === 'ponte' || status === 'reuniao' || status === 'evento' || status === 'ferias' || status === 'cancelado';
                    const bloqueadoParQ = !somenteLeitura && semParQ(aluno);
                    const retroBloqueia = !somenteLeitura && !retroativo && isDataPassada(dia) && !isCalendario && status !== 'fora_periodo' && !bloqueadoParQ;
                    return (
                      <td key={dia} className="px-2 py-1 text-center border-r border-gray-100 dark:border-gray-800">
                        <div className="flex flex-col items-center gap-0.5">
                          <button
                            onClick={() => handleCellClick(aluno.id, dia)}
                            aria-disabled={somenteLeitura || futura || isCalendario || bloqueadoParQ || status === 'fora_periodo' || retroBloqueia}
                            title={status === 'fora_periodo' ? 'Aluno não estava nesta turma nesta data' : retroBloqueia ? 'Ative o Lançamento retroativo para marcar esta data' : bloqueadoParQ && !status ? 'ParQ pendente — registre o ParQ do aluno' : getTooltipText(aluno.id, dia)}
                            style={retroBloqueia ? { cursor: 'not-allowed' } : undefined}
                            className={`rounded-md font-bold transition-all ${
                              futura
                                ? 'w-7 h-7 text-xs bg-gray-50 text-gray-200 cursor-not-allowed dark:bg-gray-700 dark:text-gray-600'
                                : status === 'fora_periodo'
                                ? 'w-7 h-7 text-xs bg-gray-50 text-transparent border border-gray-100 cursor-not-allowed opacity-60 dark:bg-gray-700 dark:border-gray-700 dark:text-transparent'
                                : bloqueadoParQ
                                ? status
                                  ? `${STATUS_COLORS[status]} w-7 h-7 text-xs cursor-not-allowed ${getOrigem(aluno.id, dia) === 'extrapolado' ? 'border border-dashed border-amber-400' : ''}`
                                  : 'w-7 h-7 text-xs bg-gray-100 text-gray-300 cursor-not-allowed dark:bg-gray-700 dark:text-gray-600'
                                : isCalendario
                                ? `${STATUS_COLORS[status || '']} ${status === 'ferias' ? 'text-[9px] px-1 py-0.5' : 'w-7 h-7 text-xs'} cursor-default`
                                : somenteLeitura
                                ? status
                                  ? `${STATUS_COLORS[status]} w-7 h-7 text-xs cursor-default`
                                  : 'w-7 h-7 text-xs bg-gray-100 text-gray-400 cursor-default dark:bg-gray-700 dark:text-gray-500'
                                : status
                                ? `${STATUS_COLORS[status]} w-7 h-7 text-xs cursor-pointer ${getOrigem(aluno.id, dia) === 'extrapolado' ? 'border border-dashed border-amber-400' : ''}`
                                : 'w-7 h-7 text-xs bg-gray-100 hover:bg-gray-200 text-gray-400 cursor-pointer dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-500'
                            }`}
                          >
                            {futura ? '-' : statusToSymbol(status)}
                          </button>
                        </div>
                      </td>
                    );
                  })}
                  {!somenteLeitura && (
                  <td className="sticky right-0 bg-white px-2 py-1 text-center z-10 dark:bg-gray-800">
                    <div className="flex gap-1 justify-center">
                      <button
                        onClick={() => {
                          if (diaFoco && !justificativaBloqueada) {
                            setJustificativaModal({ aluno, data: diaFoco, motivo: getAnotacao(aluno.id, diaFoco) ?? undefined });
                          }
                        }}
                        disabled={justificativaBloqueada}
                        className={`p-1 rounded transition-colors ${
                          justificativaBloqueada
                            ? 'text-yellow-300 opacity-40 cursor-not-allowed dark:text-yellow-700'
                            : temJustificativa(aluno.id)
                            ? 'bg-yellow-100 text-yellow-700 ring-1 ring-yellow-400 dark:bg-yellow-900/50 dark:text-yellow-300 dark:ring-yellow-600'
                            : 'text-yellow-600 hover:bg-yellow-100 dark:text-yellow-400 dark:hover:bg-yellow-900/50'
                        }`}
                        title={justificativaBloqueada ? 'Aluno não estava nesta turma nesta data' : 'Justificativa'}
                        aria-label="Justificativa"
                      >
                        <StickyNote size={14} />
                      </button>
                      <button
                        onClick={() => setHistoricoAberto(aluno)}
                        className="p-1 text-blue-600 rounded hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-900/50"
                        title="Histórico de presença"
                        aria-label="Histórico de presença"
                      >
                        <History size={14} />
                      </button>
                      {faltasMes >= 3 && (
                        <button
                          onClick={() => setExclusaoModal({ aluno, faltasMes })}
                          className="p-1 text-red-600 rounded hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/50"
                          title="Excluir (3+ faltas no mês)"
                          aria-label="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {alunos.length > 0 && (
        <div className="text-xs bg-gray-50 px-4 py-3 rounded border border-gray-200 space-y-1 dark:bg-gray-900 dark:border-gray-700">
          <div className="flex justify-between text-gray-500 dark:text-gray-400">
            <span>Lotação</span>
            <span className="font-medium">{lotacao}/{capacity}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
            <div
              className={`h-2.5 rounded-full transition-all ${
                lotacao > capacity
                  ? 'bg-red-500'
                  : lotacao === capacity
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
              }`}
              style={{ width: `${Math.min((lotacao / (capacity || 1)) * 100, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-gray-400 dark:text-gray-500">
            <span>
              {lotacao > capacity
                ? `${lotacao - capacity} excedente(s)`
                : lotacao === capacity
                ? 'Turma lotada'
                : `${capacity - lotacao} vaga(s)`}
            </span>
          </div>
        </div>
      )}

      {historicoAberto && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 dark:bg-black/60" onClick={() => setHistoricoAberto(null)}>
          <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-xl m-4 dark:bg-gray-800 dark:shadow-black/20" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">Histórico: {formatarNomeMobile(historicoAberto.nome)}</h3>
              <button onClick={() => setHistoricoAberto(null)} className="text-gray-400 hover:text-gray-600 text-xl dark:text-gray-500 dark:hover:text-gray-400">&times;</button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-3 rounded dark:bg-gray-900">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Total de Aulas</p>
                  <p className="text-lg font-bold text-gray-800 dark:text-gray-100">{dias.length}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded dark:bg-gray-900">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Faltas no Mês</p>
                  <p className="text-lg font-bold text-red-600 dark:text-red-400">{contarFaltasMes(historicoAberto.id)}</p>
                </div>
              </div>
              <p className="text-xs text-gray-400 italic dark:text-gray-500">Dados do período atual de {dias.length} dias.</p>
            </div>
          </div>
        </div>
      )}

      <AnotacoesModal
        aberto={!!anotacoesModalAluno}
        aluno={anotacoesModalAluno}
        onClose={() => setAnotacoesModalAluno(null)}
        onAnotacaoChange={onAnotacaoChange}
        onAfastamento={onAfastamento}
      />

      <JustificativaModal
        aberto={!!justificativaModal}
        aluno={justificativaModal?.aluno || null}
        data={justificativaModal?.data || ''}
        indiceAula={indiceAtual}
        motivoAtual={justificativaModal?.motivo}
        justificativas={listarJustificativas(justificativaModal?.aluno?.id || '')}
        onClose={() => setJustificativaModal(null)}
        onSave={(alunoId, data, motivo, dias) => {
          onSaveJustificativa?.(alunoId, data, motivo, dias);
          setJustificativaModal(null);
        }}
        onClearJustificativa={(alunoId, jdata) => onClearJustificativa?.(alunoId, jdata)}
      />

      {exclusaoModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 dark:bg-black/60" onClick={() => setExclusaoModal(null)}>
          <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-xl m-4 dark:bg-gray-800 dark:shadow-black/20" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-800 mb-2 dark:text-gray-100">Excluir Aluno</h3>
            <p className="text-sm text-gray-600 mb-4 dark:text-gray-400">
              <strong>{formatarNomeMobile(exclusaoModal.aluno.nome)}</strong> possui <strong>{exclusaoModal.faltasMes} faltas</strong> neste mês.
              Deseja enviar para a lista de exclusões?
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setExclusaoModal(null)}
                className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700">Cancelar</button>
              <button onClick={() => handleExcluir(exclusaoModal.aluno)}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800">Excluir</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DataGrid;
