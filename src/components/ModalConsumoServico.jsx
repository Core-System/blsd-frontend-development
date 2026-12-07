import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { listarProdutos } from '../services/produtoService';
import {
  listarConsumosServico,
  listarServicosParaConsumo,
  substituirConsumosServico,
} from '../services/consumoServicoService';

export default function ModalConsumoServico({ onClose }) {
  const [servicos, setServicos] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [servicoId, setServicoId] = useState('');
  const [consumos, setConsumos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    async function carregarOpcoes() {
      try {
        const [servicosDisponiveis, paginaProdutos] = await Promise.all([
          listarServicosParaConsumo(),
          listarProdutos({ page: 0, size: 100 }),
        ]);
        setServicos(servicosDisponiveis);
        setProdutos(paginaProdutos.content);
      } catch {
        toast.error('Não foi possível carregar serviços e produtos.');
      } finally {
        setCarregando(false);
      }
    }

    carregarOpcoes();
  }, []);

  async function handleSelecionarServico(event) {
    const id = event.target.value;
    setServicoId(id);
    setConsumos([]);
    if (!id) return;

    try {
      const existentes = await listarConsumosServico(id);
      setConsumos(existentes.map((item) => ({
        produtoId: String(item.produtoId),
        quantidade: item.quantidade == null ? '' : String(item.quantidade),
      })));
    } catch {
      toast.error('Não foi possível carregar a receita deste serviço.');
    }
  }

  function atualizarConsumo(index, campo, valor) {
    setConsumos((atuais) => atuais.map((item, itemIndex) => (
      itemIndex === index ? { ...item, [campo]: valor } : item
    )));
  }

  function adicionarConsumo() {
    setConsumos((atuais) => [...atuais, { produtoId: '', quantidade: '' }]);
  }

  function removerConsumo(index) {
    setConsumos((atuais) => atuais.filter((_, itemIndex) => itemIndex !== index));
  }

  async function handleSalvar(event) {
    event.preventDefault();
    const ids = consumos.map((item) => item.produtoId);
    if (!servicoId || consumos.length === 0 || ids.some((id) => !id)
      || new Set(ids).size !== ids.length
      || consumos.some((item) => !Number.isFinite(Number(item.quantidade)) || Number(item.quantidade) <= 0)) {
      toast.error('Informe produtos diferentes e quantidades maiores que zero.');
      return;
    }

    setSalvando(true);
    try {
      await substituirConsumosServico(
        servicoId,
        consumos.map((item) => ({
          produtoId: Number(item.produtoId),
          quantidade: Number(item.quantidade),
        }))
      );
      toast.success('Consumo do serviço atualizado.');
      onClose();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Não foi possível salvar o consumo do serviço.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
      <section className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#2C3E2D]">Consumo por serviço</h2>
            <p className="mt-1 text-sm text-gray-500">
              Defina os insumos descontados ao concluir cada atendimento. Revise as estimativas da demonstração.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-800" aria-label="Fechar">
            ✕
          </button>
        </div>

        {carregando ? (
          <p className="py-8 text-center text-sm text-gray-500">Carregando serviços e produtos...</p>
        ) : (
          <form onSubmit={handleSalvar} className="space-y-4">
            <div>
              <label htmlFor="servico-consumo" className="mb-1 block text-sm font-semibold text-gray-700">Serviço</label>
              <select
                id="servico-consumo"
                required
                value={servicoId}
                onChange={handleSelecionarServico}
                className="w-full rounded-lg border border-gray-300 p-3"
              >
                <option value="">Selecione um serviço</option>
                {servicos.map((servico) => (
                  <option key={servico.id} value={servico.id}>{servico.nome}</option>
                ))}
              </select>
            </div>

            {consumos.map((item, index) => {
              const produto = produtos.find((p) => String(p.id) === item.produtoId);
              return (
                <div key={`${index}-${item.produtoId}`} className="grid grid-cols-[1fr_120px_auto] items-end gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">Produto</label>
                    <select
                      required
                      value={item.produtoId}
                      onChange={(event) => atualizarConsumo(index, 'produtoId', event.target.value)}
                      className="w-full rounded-lg border border-gray-300 p-2.5 text-sm"
                    >
                      <option value="">Selecione</option>
                      {produtos.map((p) => (
                        <option
                          key={p.id}
                          value={p.id}
                          disabled={consumos.some((consumo, consumoIndex) => (
                            consumoIndex !== index && consumo.produtoId === String(p.id)
                          ))}
                        >
                          {p.nome} ({p.unidadeMedida})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">Quantidade</label>
                    <input
                      type="number"
                      required
                      min="0.001"
                      step="0.001"
                      value={item.quantidade}
                      onChange={(event) => atualizarConsumo(index, 'quantidade', event.target.value)}
                      className="w-full rounded-lg border border-gray-300 p-2.5 text-sm"
                    />
                    {produto && <span className="text-[10px] text-gray-500">{produto.unidadeMedida} por serviço</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => removerConsumo(index)}
                    className="mb-1 rounded-lg px-2 py-2 text-sm text-red-600 hover:bg-red-50"
                    aria-label="Remover produto"
                  >
                    Remover
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              disabled={!servicoId}
              onClick={adicionarConsumo}
              className="rounded-lg border border-[#576b5d] px-3 py-2 text-sm font-semibold text-[#576b5d] disabled:opacity-50"
            >
              Adicionar produto
            </button>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-600">
                Fechar
              </button>
              <button
                type="submit"
                disabled={salvando || !servicoId}
                className="rounded-lg bg-[#576b5d] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {salvando ? 'Salvando...' : 'Salvar consumo'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
