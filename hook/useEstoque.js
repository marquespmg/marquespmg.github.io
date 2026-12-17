// hook/useEstoque.js
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

function parseEstoque(valor) {
  if (!valor) return 0;
  return parseFloat(String(valor).replace(/\./g, '').replace(',', '.')) || 0;
}

export function useEstoque() {
  const [estoqueMap, setEstoqueMap] = useState({});
  const [mapaMap, setMapaMap] = useState({});
  const [pesosMap, setPesosMap] = useState({});
  const [reservasMap, setReservasMap] = useState({});
  const [loading, setLoading] = useState(true);

  const carregarTudo = async () => {
    try {
      const [estoqueRes, mapaRes, pesosRes, reservasRes] = await Promise.all([
        fetch('/estoque.json').then(r => r.ok ? r.json() : {}),
        fetch('/mapa.json').then(r => r.ok ? r.json() : []),
        fetch('/pesos.json').then(r => r.ok ? r.json() : {}),
        supabase.from('estoque_reservado').select('id_pmg, quantidade_kg'),
      ]);

      setEstoqueMap(estoqueRes || {});

      const m = {};
      (mapaRes || []).forEach(item => { m[item.idSite] = item.idPMG; });
      setMapaMap(m);

      setPesosMap(pesosRes || {});

      const r = {};
      (reservasRes.data || []).forEach(item => {
        r[item.id_pmg] = Number(item.quantidade_kg) || 0;
      });
      setReservasMap(r);
    } catch (err) {
      console.error('Erro ao carregar estoque/mapa/pesos/reservas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarTudo();

    const channel = supabase
      .channel('estoque_reservado_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'estoque_reservado' },
        (payload) => {
          const novo = payload.new;
          const antigo = payload.old;
          const idPMG = novo?.id_pmg ?? antigo?.id_pmg;

          if (idPMG) {
            setReservasMap(prev => ({
              ...prev,
              [idPMG]: novo ? Number(novo.quantidade_kg) || 0 : 0,
            }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // ========== QUANTIDADE LÍQUIDA (estoque - reservado) ==========
  const getQuantidade = (idSite) => {
    const idPMG = mapaMap[idSite];
    if (!idPMG) return null;

    const item = estoqueMap[idPMG];
    if (!item) return null;
    if (item.success === false) return null;

    const texto = item.estoque;
    if (texto === undefined || texto === null) return null;

    const brutoKg = parseEstoque(texto);
    const reservadoKg = reservasMap[idPMG] || 0;
    const liquidoKg = Math.max(0, brutoKg - reservadoKg);

    const pesoInfo = pesosMap[idSite];
    if (pesoInfo && pesoInfo.pesoKg && pesoInfo.pesoKg > 0) {
      return Math.floor(liquidoKg / pesoInfo.pesoKg);
    }

    return Math.floor(liquidoKg);
  };

  const temEstoque = (idSite) => {
    const qtd = getQuantidade(idSite);
    if (qtd === null) return true;
    return qtd >= 4;
  };

  const estaDisponivel = (idSite) => {
    const qtd = getQuantidade(idSite);
    if (qtd === null) return true;
    return qtd >= 1;
  };

  // ========== 🆕 PESO POR PEÇA (KG) ==========
  // Retorna 1 se o produto não for pesável (unidade = kg)
  // Retorna pesoKg (ex: 4) se for pesável (muçarela 4kg, etc.)
  const getPesoKg = (idSite) => {
    const pesoInfo = pesosMap[idSite];
    return pesoInfo?.pesoKg || 1;
  };

  return {
    temEstoque,
    estaDisponivel,
    getQuantidade,
    getPesoKg,       // 🆕 AQUI!
    loading,
    recarregar: carregarTudo,
  };
}
