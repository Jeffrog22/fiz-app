import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface ColunaFiltroMultiProps {
  coluna: string;
  label: string;
  valores: string[];
  selecionados: Set<string>;
  onMudar: (selecionados: string[]) => void;
}

const ColunaFiltroMulti: React.FC<ColunaFiltroMultiProps> = ({
  coluna, label, valores, selecionados, onMudar,
}) => {
  const [aberto, setAberto] = useState(false);
  const [rascunho, setRascunho] = useState(new Set(selecionados));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRascunho(new Set(selecionados));
  }, [selecionados]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setAberto(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleValor = (valor: string) => {
    const next = new Set(rascunho);
    if (next.has(valor)) next.delete(valor);
    else next.add(valor);
    setRascunho(next);
    onMudar([...next]);
  };

  const toggleTodos = () => {
    if (rascunho.size === valores.length && valores.length > 0) {
      setRascunho(new Set());
      onMudar([]);
    } else {
      setRascunho(new Set(valores));
      onMudar([...valores]);
    }
  };

  const limpar = () => {
    setRascunho(new Set());
    onMudar([]);
  };

  const qtd = rascunho.size;
  const ativo = qtd > 0;

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setAberto(!aberto)}
        className={`flex items-center gap-1 text-xs border rounded px-1 py-0.5 max-w-[110px] text-left ${
          ativo
            ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-300 text-primary-700 dark:text-primary-300'
            : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'
        }`}
      >
        {label}{ativo && (
          <span className="ml-1 text-[10px] font-semibold">({qtd})</span>
        )}
        <ChevronDown size={10} className={ativo ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'} />
      </button>

      {aberto && (
        <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded shadow-lg z-50">
          <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={qtd === valores.length && valores.length > 0}
                onChange={toggleTodos}
                className="rounded border-gray-300 dark:border-gray-600 text-primary-600 dark:text-primary-400"
              />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                Selecionar todos ({valores.length})
              </span>
            </div>
            <button
              type="button"
              onClick={limpar}
              className="text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded border border-red-100 dark:border-red-900/30 transition-colors"
              disabled={qtd === 0}
            >
              Limpar
            </button>
          </div>
          <div className="px-1 py-1 max-h-[35vh] overflow-y-auto">
            {valores.map((v) => (
              <label
                key={v}
                className="flex items-center gap-2 px-2 py-1.5 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={rascunho.has(v)}
                  onChange={() => toggleValor(v)}
                  className="rounded border-gray-300 dark:border-gray-600 text-primary-600 dark:text-primary-400"
                />
                <span className="text-xs">{v}</span>
              </label>
            ))}
            {valores.length === 0 && (
              <p className="px-2 py-2 text-xs text-gray-500 dark:text-gray-400">
                Nenhuma opção disponível.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ColunaFiltroMulti;
