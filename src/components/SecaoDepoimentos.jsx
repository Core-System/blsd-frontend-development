import { useCallback, useEffect, useRef, useState } from 'react';
import { listarAvaliacoes } from '../services/avaliacaoService';
import { toast } from 'sonner';

function Estrelas({ nota }) {
  const notaValida = Math.min(5, Math.max(0, Number(nota) || 0));

  return (
    <div className="flex gap-1 text-sm" aria-label={`Avaliação: ${notaValida} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((estrela) => (
        <span key={estrela} className={estrela <= notaValida ? 'text-[#B8982A]' : 'text-gray-200'}>
          ★
        </span>
      ))}
    </div>
  );
}

function iniciais(nome) {
  return (nome || '?').split(' ').slice(0, 2).map((parte) => parte[0]).join('').toUpperCase();
}

function urlFotoCompleta(urlFoto) {
  if (!urlFoto) return null;
  if (urlFoto.startsWith('http') || urlFoto.startsWith('blob:')) return urlFoto;
  return `${urlFoto.startsWith('/') ? '' : '/'}${urlFoto}`;
}

export default function SecaoDepoimentos() {
  const [depoimentos, setDepoimentos] = useState([]);
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(1);
  const timerRef = useRef(null);

  useEffect(() => {
    const atualizarVisiveis = () => setVisible(window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
    atualizarVisiveis();
    window.addEventListener('resize', atualizarVisiveis);
    return () => window.removeEventListener('resize', atualizarVisiveis);
  }, []);

  useEffect(() => {
    let ativo = true;
    const buscarDados = async () => {
      try {
        const dados = await listarAvaliacoes();
        if (ativo) {
          setDepoimentos(Array.isArray(dados) ? dados : []);
        }
      } catch {
        if (ativo) {
          toast.error('Não foi possível carregar as avaliações.');
        }
      }
    };
    buscarDados();
    window.addEventListener('novaAvaliacaoFeita', buscarDados);
    return () => {
      ativo = false;
      window.removeEventListener('novaAvaliacaoFeita', buscarDados);
    };
  }, []);

  const totalSlides = Math.max(1, depoimentos.length - visible + 1);
  const mudarSlide = useCallback(
    (direcao) => setCurrent((valor) => (valor + direcao + totalSlides) % totalSlides),
    [totalSlides],
  );

  useEffect(() => {
    if (totalSlides <= 1) return undefined;
    timerRef.current = setInterval(() => mudarSlide(1), 5000);
    return () => clearInterval(timerRef.current);
  }, [mudarSlide, totalSlides]);

  const depoimentosDemonstrativos = depoimentos.some((depoimento) => depoimento.demonstracao);

  return (
    <section id="depoimentos" className="bg-[#f5f3eb] px-6 py-20 sm:px-10 lg:px-16 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.28em] text-[#B8982A]">
              {depoimentosDemonstrativos ? 'Avaliações demonstrativas' : 'Experiências reais'}
            </p>
            <h2 className="font-lora text-4xl font-semibold text-[#1d2f26] sm:text-5xl">Cuidado que permanece.</h2>
            {depoimentosDemonstrativos && (
              <p className="mt-2 text-xs text-[#68766b]">Textos fictícios usados apenas para demonstração do sistema.</p>
            )}
          </div>
          <p className="max-w-xs text-sm leading-6 text-[#68766b]">Cada atendimento é construído para que você se sinta vista, acolhida e segura.</p>
        </div>

        <div className="overflow-hidden" onMouseEnter={() => clearInterval(timerRef.current)} onMouseLeave={() => { timerRef.current = setInterval(() => mudarSlide(1), 5000); }}>
          <div className="flex gap-5 transition-transform duration-500 ease-out" style={{ transform: `translateX(-${current * (100 / visible)}%)` }}>
            {depoimentos.map((depoimento) => (
              <article key={depoimento.id || depoimento.clienteNome} className="relative min-w-0 bg-white p-7 shadow-[0_12px_30px_rgba(35,45,38,0.05)]" style={{ flex: `0 0 calc((100% - ${(visible - 1) * 20}px) / ${visible})` }}>
                <span className="absolute right-6 top-2 font-lora text-6xl leading-none text-[#d8c98e]/50">“</span>
                <Estrelas nota={depoimento.nota} />
                <p className="mt-5 min-h-[112px] text-sm leading-7 text-[#4d5c51]">{depoimento.descricao}</p>
                <span className="mt-5 inline-block border border-[#d8c98e] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#8d7625]">{depoimento.servicos?.[0] || 'Experiência Blessed 7'}</span>
                <div className="mt-7 flex items-center gap-3 border-t border-[#ece9df] pt-5">
                  {urlFotoCompleta(depoimento.clienteUrlFoto) ? (
                    <img
                      src={urlFotoCompleta(depoimento.clienteUrlFoto)}
                      alt=""
                      className="h-9 w-9 rounded-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                        event.currentTarget.nextElementSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div
                    className={`h-9 w-9 items-center justify-center rounded-full bg-[#e5dfc6] text-[10px] font-bold text-[#756329] ${urlFotoCompleta(depoimento.clienteUrlFoto) ? 'hidden' : 'flex'}`}
                  >
                    {iniciais(depoimento.clienteNome)}
                  </div>
                  <span className="text-xs font-bold text-[#2C3E2D]">{depoimento.clienteNome}</span>
                </div>
              </article>
            ))}
          </div>
          {depoimentos.length === 0 && (
            <p className="py-8 text-center text-sm text-[#68766b]">Ainda não há avaliações para exibir.</p>
          )}
        </div>

        {totalSlides > 1 && <div className="mt-9 flex items-center justify-center gap-4">
          <button type="button" onClick={() => mudarSlide(-1)} aria-label="Depoimento anterior" className="text-lg text-[#2C3E2D] transition hover:text-[#B8982A]">←</button>
          <span className="text-[10px] font-bold tracking-[0.2em] text-[#879188]">{String(current + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}</span>
          <button type="button" onClick={() => mudarSlide(1)} aria-label="Próximo depoimento" className="text-lg text-[#2C3E2D] transition hover:text-[#B8982A]">→</button>
        </div>}
      </div>
    </section>
  );
}
