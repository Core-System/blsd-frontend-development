import React, { useState } from 'react';
import Paginacao from './Paginacao';
import LoadingSpinner from './LoadingSpinner';
import { Download, Filter, MoreHorizontal } from 'lucide-react';

const iconeFiltrar = <Filter size={14} strokeWidth={2} aria-hidden="true" />;
const iconeExportar = <Download size={14} strokeWidth={2} aria-hidden="true" />;
const iconePonto = <MoreHorizontal size={14} strokeWidth={2} aria-hidden="true" />;

function calcularStatus(quantidade) {
  if (quantidade <= 5) return 'CRÍTICO';
  if (quantidade <= 12) return 'BAIXO';
  return 'NORMAL';
}

const statusCfg = {
  NORMAL:  { bg: 'bg-green-100', cor: 'text-green-700', dot: 'bg-green-500' },
  BAIXO:   { bg: 'bg-amber-100', cor: 'text-amber-700', dot: 'bg-amber-500' },
  CRÍTICO: { bg: 'bg-red-100',   cor: 'text-red-700',   dot: 'bg-red-500'   },
};

export default function TabelaInventario({
  produtos = [],
  carregando = false,
  mostrarSpinner = false,
  onBaixa,
  onRepor,
  onEditar,
  paginaAtual = 0,
  totalPaginas = 1,
  totalElementos = 0,
  tamanhoPagina = 10,
  aoMudarPagina,
}) {
  const [menuAberto, setMenuAberto] = useState(null);

  const [modalRepor, setModalRepor]   = useState(false);
  const [produtoAtivo, setProdutoAtivo] = useState(null);
  const [qtdRepor, setQtdRepor]       = useState('');

  const [modalEditar, setModalEditar] = useState(false);
  const [dadosEditar, setDadosEditar] = useState({ nome: '', preco: '', quantidade: '' });

  const [modalBaixa, setModalBaixa] = useState(false);
  const [qtdBaixa, setQtdBaixa] = useState('');

  function abrirRepor(produto) {
    setProdutoAtivo(produto);
    setQtdRepor('');
    setMenuAberto(null);
    setModalRepor(true);
  }

  function abrirEditar(produto) {
    setProdutoAtivo(produto);
    setDadosEditar({ nome: produto.nome, preco: produto.preco, quantidade: produto.quantidade });
    setMenuAberto(null);
    setModalEditar(true);
  }

function abrirBaixa(produto) {
    setProdutoAtivo(produto);
    setQtdBaixa('');
    setMenuAberto(null);
    setModalBaixa(true);
  }

  function handleConfirmarBaixa(e) {
    e.preventDefault();
    onBaixa(produtoAtivo.id, parseFloat(qtdBaixa));
    setModalBaixa(false);
  }

  function handleConfirmarRepor(e) {
    e.preventDefault();
    onRepor(produtoAtivo.id, parseFloat(qtdRepor));
    setModalRepor(false);
  }

  function handleConfirmarEditar(e) {
    e.preventDefault();
    onEditar(produtoAtivo.id, {
      nome: dadosEditar.nome,
      preco: parseFloat(dadosEditar.preco),
      quantidade: parseFloat(dadosEditar.quantidade),
      unidadeMedida: produtoAtivo.unidadeMedida,
    });
    setModalEditar(false);
  }

  return (
    <>
      <div className="bg-white border border-[#e8e6d9] rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-900">Inventário Recente</h2>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 hover:text-[#2C3E2D] transition-colors">
              {iconeFiltrar} FILTRAR
            </button>
            <button className="flex items-center gap-1.5 text-[11px] font-semibold text-[#2C3E2D] hover:text-[#1a2a1b] transition-colors">
              {iconeExportar} EXPORTAR
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[500px]">
          <div className="mb-1 grid grid-cols-[2fr_0.8fr_0.8fr_0.4fr] gap-2 border-b border-[#e8e6d9] pb-2">
            {['PRODUTO', 'QUANTIDADE', 'STATUS', 'AÇÕES'].map(col => (
              <span key={col} className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2">{col}</span>
            ))}
          </div>

          {carregando && (
            <div className="space-y-3 py-6">
              {mostrarSpinner && <LoadingSpinner size="small" label="Carregando estoque" showLabel />}
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="grid grid-cols-[2fr_0.8fr_0.8fr_0.4fr] items-center gap-2">
                  <div className="flex items-center gap-3 px-1">
                    <div className="h-8 w-8 rounded-lg bg-gray-100 animate-pulse" />
                    <div className="h-3 w-28 rounded bg-gray-100 animate-pulse" />
                  </div>
                  <div className="h-3 w-12 rounded bg-gray-100 animate-pulse" />
                  <div className="h-6 w-20 rounded-full bg-gray-100 animate-pulse" />
                  <div className="h-3 w-3 rounded-full bg-gray-100 animate-pulse justify-self-center" />
                </div>
              ))}
            </div>
          )}
          {!carregando && produtos.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f4ec] text-lg">📦</div>
              <p className="text-sm font-medium text-[#536558]">Nenhum produto cadastrado.</p>
              <p className="text-xs text-[#7d8d83]">Cadastre novos itens para começar a gestão de estoque.</p>
            </div>
          )}

          {!carregando && produtos.map((p) => {
            const status = calcularStatus(p.quantidade);
            const st = statusCfg[status];
            return (
              <div
                key={p.id}
                className="grid grid-cols-[2fr_0.8fr_0.8fr_0.4fr] items-center gap-2 rounded-lg border-b border-[#f0eeea] px-1 py-3.5 transition-colors last:border-0 hover:bg-[#fafaf7]"
              >
                <div className="flex items-center gap-3 px-1">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm bg-gray-100">📦</div>
                  <span className="text-sm font-semibold text-gray-800">{p.nome}</span>
                </div>
                <span className="text-sm font-bold text-gray-800 px-2">
                  {Number(p.quantidade).toLocaleString('pt-BR', { maximumFractionDigits: 3 })} {p.unidadeMedida}
                </span>
                <div className="px-2">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${st.bg} ${st.cor}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`}/>
                    {status}
                  </span>
                </div>
                <div className="relative px-2">
                  <button
                    onClick={() => setMenuAberto(menuAberto === p.id ? null : p.id)}
                    className="p-1 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                  >
                    {iconePonto}
                  </button>
                  {menuAberto === p.id && (
                    <div className="absolute right-0 top-7 bg-white border border-[#e8e6d9] rounded-lg shadow-lg z-10 py-1 min-w-[120px]">
                      <button onClick={() => abrirEditar(p)}   className="w-full text-left px-3 py-1.5 text-xs text-gray-700 hover:bg-[#f5f4ec] cursor-pointer">Editar</button>
                      <button onClick={() => abrirRepor(p)}    className="w-full text-left px-3 py-1.5 text-xs text-gray-700 hover:bg-[#f5f4ec] cursor-pointer">Repor</button>
                      <button onClick={() => abrirBaixa(p)} className="w-full text-left px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 cursor-pointer">Dar Baixa</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </div>

        {!carregando && produtos.length > 0 && (
          <Paginacao
            paginaAtual={Number(paginaAtual) + 1}
            totalPaginas={Math.max(1, Number(totalPaginas) || 1)}
            totalElementos={Number(totalElementos) || produtos.length}
            tamanhoPagina={Number(tamanhoPagina) || 10}
            aoMudarPagina={(pagina) => aoMudarPagina?.(pagina - 1)}
            carregando={carregando}
          />
        )}
      </div>

      {modalRepor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#2C3E2D]">Repor Estoque</h3>
              <button onClick={() => setModalRepor(false)} className="text-gray-400 hover:text-gray-800 cursor-pointer">✕</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">Produto: <span className="font-semibold text-gray-800">{produtoAtivo?.nome}</span></p>
            <form onSubmit={handleConfirmarRepor} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Quantidade a adicionar</label>
                <input
                  type="number" required min="0.001" step="0.001"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#576b5d]"
                  value={qtdRepor}
                  onChange={e => setQtdRepor(e.target.value)}
                />
              </div>
              <button type="submit" className="w-full bg-[#576b5d] hover:bg-[#4a5e50] text-white font-bold py-3 rounded-xl transition-colors cursor-pointer">
                Confirmar Reposição
              </button>
            </form>
          </div>
        </div>
      )}

      {modalBaixa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-red-600">Dar Baixa no Estoque</h3>
              <button onClick={() => setModalBaixa(false)} className="text-gray-400 hover:text-gray-800 cursor-pointer">✕</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Produto: <span className="font-semibold text-gray-800">{produtoAtivo?.nome}</span>
              <br/>
              <span className="text-xs">Estoque atual: {produtoAtivo?.quantidade} {produtoAtivo?.unidadeMedida}</span>
            </p>
            <form onSubmit={handleConfirmarBaixa} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Quantidade a retirar</label>
                <input
                  type="number"
                  required 
                  min="0.001"
                  step="0.001"
                  max={produtoAtivo?.quantidade}
                  className="w-full p-3 border border-red-200 focus:border-red-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-200"
                  value={qtdBaixa}
                  onChange={e => setQtdBaixa(e.target.value)}
                  placeholder={`Máx: ${produtoAtivo?.quantidade} ${produtoAtivo?.unidadeMedida}`}
                />
              </div>
              <button type="submit" className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-colors cursor-pointer">
                Confirmar Saída
              </button>
            </form>
          </div>
        </div>
      )}

      {modalEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#2C3E2D]">Editar Produto</h3>
              <button onClick={() => setModalEditar(false)} className="text-gray-400 hover:text-gray-800 cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleConfirmarEditar} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nome</label>
                <input
                  type="text" required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#576b5d]"
                  value={dadosEditar.nome}
                  onChange={e => setDadosEditar({...dadosEditar, nome: e.target.value})}
                />
              </div>
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Preço (R$)</label>
                  <input
                    type="number" step="0.01" required min="0"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#576b5d]"
                    value={dadosEditar.preco}
                    onChange={e => setDadosEditar({...dadosEditar, preco: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Quantidade</label>
                  <input
                    type="number"
                    disabled
                    className="w-full p-3 border border-gray-200 bg-gray-100 text-gray-500 rounded-lg cursor-not-allowed"
                    value={dadosEditar.quantidade}
                  />
                  <p className="text-[10px] text-gray-500 mt-1 leading-tight">
                    A quantidade só pode ser alterada via movimentação (Repor).
                  </p>
                </div>
                
              </div>
              <button type="submit" className="w-full bg-[#576b5d] hover:bg-[#4a5e50] text-white font-bold py-3 rounded-xl transition-colors cursor-pointer mt-4">
                Salvar Alterações
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}