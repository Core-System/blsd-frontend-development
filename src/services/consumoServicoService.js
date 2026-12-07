import api from './api';

export async function listarServicosParaConsumo() {
  const { data } = await api.get('/servico', { params: { page: 0, size: 100 } });
  if (!Array.isArray(data?.content)) {
    throw new Error('Resposta inválida ao carregar serviços.');
  }
  return data.content;
}

export async function listarConsumosServico(servicoId) {
  const { data } = await api.get(`/servico/${servicoId}/consumos`);
  return data;
}

export async function substituirConsumosServico(servicoId, consumos) {
  const { data } = await api.put(`/servico/${servicoId}/consumos`, { consumos });
  return data;
}
