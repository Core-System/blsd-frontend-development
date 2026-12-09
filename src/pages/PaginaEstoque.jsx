import React, { useCallback, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { listarProdutos, criarProduto, atualizarProduto } from '../services/produtoService';
import { registrarMovimentacao, listarMovimentacoes } from '../services/movimentacaoService';

import BarraDeNavegacaoLateral from '../components/BarraDeNavegacaoLateral';
import CartaoKPIEstoque from '../components/CartaoKPIEstoque';
import TabelaInventario from '../components/TabelaInventario';
import CartaoUltimasMovimentacoes from '../components/CartaoUltimasMovimentacoes';
import ModalConsumoServico from '../components/ModalConsumoServico';
import useDelayedLoading from '../hooks/useDelayedLoading';
import { Plus, Settings2 } from 'lucide-react';

const iconePlus = <Plus size={14} strokeWidth={2.5} aria-hidden="true" />;
const iconeConsumo = <Settings2 size={14} strokeWidth={2} aria-hidden="true" />;

export default function PaginaEstoque() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [modalConsumoAberto, setModalConsumoAberto] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalElementos, setTotalElementos] = useState(0);
  const [tamanhoPagina] = useState(10);
  
  const [novoProduto, setNovoProduto] = useState({ nome: '', preco: '', quantidade: '', unidadeMedida: 'UN' });
  const [movimentacoes, setMovimentacoes] = useState([]);
  const carregandoVisivel = useDelayedLoading(carregando);

  const carregarMovimentacoes = useCallback(async () => {
    try {
      const dados = await listarMovimentacoes();
      setMovimentacoes(dados);
    } catch (erro) {
      console.error("Erro ao buscar movimentações:", erro);
    }
  }, []);

  const carregarEstoque = useCallback(async () => {
    try {
      setCarregando(true);
      const dados = await listarProdutos({ page: paginaAtual, size: tamanhoPagina });
      setProdutos(Array.isArray(dados?.content) ? dados.content : []);
      setTotalPaginas(Number(dados?.totalPages ?? 1));
      setTotalElementos(Number(dados?.totalElements ?? (Array.isArray(dados?.content) ? dados.content.length : 0)));
    } catch (erro) {
      console.error("Erro ao buscar produtos:", erro);
      toast.error("Não foi possível carregar o estoque.");
    } finally {
      setCarregando(false);
    }
  }, [paginaAtual, tamanhoPagina]);

  useEffect(() => {
    carregarEstoque();
    carregarMovimentacoes();
  }, [carregarEstoque, carregarMovimentacoes]);

  async function handleRepor(id, quantidade) {
    try {
      await registrarMovimentacao({
        produtoId: id,
        tipo: 'ENTRADA',
        quantidade: quantidade,
        observacao: 'Reposição de estoque'
      });
      carregarEstoque();
      carregarMovimentacoes();
    } catch (erro) {
      toast.error(erro.response?.data?.message || "Não foi possível repor o estoque.");
    }
  }

async function handleBaixa(id, quantidade) {
    try {
      await registrarMovimentacao({
        produtoId: id,
        tipo: 'SAIDA',
        quantidade: quantidade,
        observacao: 'Baixa de estoque'
      });
      carregarEstoque();
      carregarMovimentacoes();
    } catch (erro) {
      toast.error(erro.response?.data?.message || "Não foi possível registrar a baixa.");
    }
  }

async function handleEditar(id, dados) {
    try {
      await atualizarProduto(id, dados);
      carregarEstoque();
      carregarMovimentacoes();
    } catch {
      toast.error("Não foi possível editar o produto.");
    }
  }

  async function handleSalvarProduto(e) {
    e.preventDefault();
    try {
      const produtoSalvo = await criarProduto({
        nome: novoProduto.nome,
        preco: parseFloat(novoProduto.preco),
        quantidade: 0,
        unidadeMedida: novoProduto.unidadeMedida,
      });
      
      if (produtoSalvo && produtoSalvo.id) {
        await registrarMovimentacao({
          produtoId: produtoSalvo.id,
          tipo: 'ENTRADA',
          quantidade: parseFloat(novoProduto.quantidade),
          observacao: 'Estoque inicial'
        });
      }

      setModalAberto(false);
      setNovoProduto({ nome: '', preco: '', quantidade: '', unidadeMedida: 'UN' });
      
      carregarEstoque();
      carregarMovimentacoes();
    } catch (erro) {
      console.error("Erro ao salvar:", erro);
      toast.error(erro.response?.data?.message || "Não foi possível cadastrar o produto. Verifique se o nome já existe.");
    }
  }

  const totalItens = totalElementos;
  const statusCritico = produtos.filter(p => p.quantidade <= 5).length;
  const baixoEstoque = produtos.filter(p => p.quantidade > 5 && p.quantidade <= 12).length;

  return (
    <div className="min-h-screen bg-[#f5f4ec] font-sans">
      <BarraDeNavegacaoLateral />

      <main className="min-h-screen bg-[#f5f4ec] pb-28 lg:ml-[152px] lg:mt-14 lg:min-h-[calc(100vh-56px)] lg:overflow-y-auto lg:pb-0">
        <div className="mx-auto max-w-[1300px] px-4 py-7 sm:px-6">

          <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                Gestão <span className="mx-1.5 text-gray-300">›</span> <span className="text-[#2C3E2D]">Estoque</span>
              </p>
              <h1 className="text-2xl font-black leading-tight text-gray-900 sm:text-3xl">
                Controle de Estoque
              </h1>
              <p className="text-sm text-gray-500 mt-1.5 max-w-sm">
                Gerencie insumos e materiais de alta performance.
              </p>
            </div>

            <div className="mt-1 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <button
                onClick={() => setModalConsumoAberto(true)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#576b5d] px-4 py-2.5 text-sm font-bold text-[#576b5d] transition-colors hover:bg-white sm:w-auto"
              >
                {iconeConsumo}
                Consumo por serviço
              </button>
              <button
                onClick={() => setModalAberto(true)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B8982A] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#a07f22] sm:w-auto"
              >
                {iconePlus}
                Adicionar Produto
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            <CartaoKPIEstoque tipo="total" rotulo="Total de Itens" valor={carregandoVisivel ? "..." : String(totalItens).padStart(2, '0')} />
            <CartaoKPIEstoque tipo="critico" rotulo="Status Crítico" valor={carregandoVisivel ? "..." : String(statusCritico).padStart(2, '0')} destaque={statusCritico > 0} />
            <CartaoKPIEstoque tipo="baixo" rotulo="Baixo Estoque" valor={carregandoVisivel ? "..." : String(baixoEstoque).padStart(2, '0')} />
          </div>

          <div className="mb-4">
            <TabelaInventario
              produtos={produtos}
              carregando={carregando}
              mostrarSpinner={carregandoVisivel}
              onBaixa={handleBaixa}
              onRepor={handleRepor}
              onEditar={handleEditar}
              paginaAtual={paginaAtual}
              totalPaginas={totalPaginas}
              totalElementos={totalElementos}
              tamanhoPagina={tamanhoPagina}
              aoMudarPagina={setPaginaAtual}
            />
          </div>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12">
              <CartaoUltimasMovimentacoes movimentacoes={movimentacoes} />
            </div>
          </div>

        </div>
      </main>

      {modalAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-[#2C3E2D]" style={{ fontFamily: 'Georgia, serif' }}>Novo Produto</h3>
              <button onClick={() => setModalAberto(false)} className="text-gray-400 hover:text-gray-800 cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSalvarProduto} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nome do Produto</label>
                <input 
                  type="text" required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#576b5d]"
                  value={novoProduto.nome}
                  onChange={e => setNovoProduto({...novoProduto, nome: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Preço (R$)</label>
                  <input 
                    type="number" step="0.01" required min="0"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#576b5d]"
                    value={novoProduto.preco}
                    onChange={e => setNovoProduto({...novoProduto, preco: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Quantidade</label>
                  <input 
                    type="number" required min="0.001" step="0.001"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#576b5d]"
                    value={novoProduto.quantidade}
                    onChange={e => setNovoProduto({...novoProduto, quantidade: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Unidade de estoque</label>
                <select
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#576b5d]"
                  value={novoProduto.unidadeMedida}
                  onChange={e => setNovoProduto({...novoProduto, unidadeMedida: e.target.value})}
                >
                  <option value="UN">Unidade (UN)</option>
                  <option value="FRASCO">Frasco</option>
                  <option value="PAR">Par</option>
                  <option value="CAIXA">Caixa</option>
                  <option value="ML">Mililitro (ML)</option>
                  <option value="G">Grama (G)</option>
                </select>
              </div>

              <button type="submit" className="w-full mt-6 bg-[#576b5d] hover:bg-[#4a5e50] text-white font-bold py-3 rounded-xl transition-colors cursor-pointer">
                Salvar Produto
              </button>
            </form>
          </div>
        </div>
      )}
      {modalConsumoAberto && (
        <ModalConsumoServico onClose={() => setModalConsumoAberto(false)} />
      )}
    </div>
  );
}