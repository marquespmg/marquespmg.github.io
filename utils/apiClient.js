// utils/apiClient.js - VERSÃO CORRIGIDA
const API_KEY = 'c1e5a1a4d3a6bd78366d93b01f2d3c41'; // SUA CHAVE AQUI

// IMPORTANTE: A API do Portal da Transparência tem endpoints diferentes
// Vou usar um endpoint mais adequado para CNPJ
export const apiClient = {
  async buscarCNPJ(filtros = {}) {
    console.log('Filtros recebidos:', filtros);
    
    // Construir URL base
    let url = 'https://api.portaldatransparencia.gov.br/api-de-dados/cnpj?';
    
    // Adicionar parâmetros básicos
    const params = new URLSearchParams({
      pagina: filtros.pagina || 1,
      itensPorPagina: Math.min(filtros.itensPorPagina || 50, 100) // Máximo 100
    });
    
    // Adicionar filtros específicos
    if (filtros.uf) params.append('uf', filtros.uf);
    if (filtros.municipio) params.append('municipio', filtros.municipio);
    if (filtros.porte) params.append('porte', filtros.porte);
    if (filtros.situacaoCadastral) params.append('situacao', filtros.situacaoCadastral);
    if (filtros.razaoSocial) params.append('razaoSocial', filtros.razaoSocial);
    if (filtros.nomeFantasia) params.append('nomeFantasia', filtros.nomeFantasia);
    if (filtros.cnae) params.append('cnae', filtros.cnae);
    
    url += params.toString();
    
    console.log('URL da API:', url);
    
    try {
      const response = await fetch(url, {
        headers: {
          'chave-api-dados': API_KEY,
          'Accept': 'application/json'
        }
      });

      console.log('Status da resposta:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Erro da API:', errorText);
        throw new Error(`API retornou status ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('Dados recebidos (primeiros 2):', data.slice(0, 2));
      return data;
      
    } catch (error) {
      console.error('Erro completo na busca:', error);
      throw error;
    }
  }
};