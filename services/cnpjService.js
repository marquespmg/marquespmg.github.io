// src/services/cnpjService.js
export const consultarCNPJ = async (cnpj) => {
  try {
    const cnpjLimpo = cnpj.replace(/\D/g, '');
    console.log('🔍 Consultando CNPJ:', cnpjLimpo);
    
    if (cnpjLimpo.length !== 14) {
      console.error('CNPJ inválido:', cnpjLimpo);
      return null;
    }
    
    // ========== TENTATIVA 1: BrasilAPI ==========
    let response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpjLimpo}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    let data;
    
    if (response.ok) {
      data = await response.json();
      console.log('📦 Dados do CNPJ (BrasilAPI):', data);
    } else {
      console.log('🔄 BrasilAPI falhou, tentando ReceitaWS...');
      
      response = await fetch(`https://receitaws.com.br/v1/cnpj/${cnpjLimpo}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        console.error('❌ Todas as APIs falharam');
        return null;
      }
      
      data = await response.json();
      console.log('📦 Dados do CNPJ (ReceitaWS):', data);
    }
    
    if (data.status === 'ERROR' || data.message || !data.uf) {
      console.error('❌ CNPJ não encontrado:', data);
      return null;
    }
    
    // ========== MONTA O RESULTADO ========== //
    // Se o logradouro estiver vazio, permite que o usuário preencha manualmente
    let logradouro = data.logradouro || '';
    let numero = data.numero || '';
    let complemento = data.complemento || '';
    let bairro = data.bairro || '';
    
    // Se não tem logradouro, tenta buscar pelo CEP
    if (!logradouro && data.cep) {
      try {
        console.log('🔄 Buscando logradouro pelo CEP:', data.cep);
        const cepResponse = await fetch(`https://cep.awesomeapi.com.br/json/${data.cep}`);
        if (cepResponse.ok) {
          const cepData = await cepResponse.json();
          if (cepData && cepData.address) {
            logradouro = cepData.address;
            console.log('✅ Logradouro encontrado pelo CEP:', logradouro);
          }
        }
      } catch (e) {
        console.log('⚠️ Erro ao buscar CEP:', e.message);
      }
    }
    
    // Se ainda estiver vazio, deixa vazio para o usuário preencher
    if (!logradouro) {
      console.log('⚠️ Logradouro não encontrado - usuário precisará preencher manualmente');
    }
    
    return {
      razao_social: data.razao_social || data.nome || '',
      nome_fantasia: data.nome_fantasia || data.fantasia || data.razao_social || '',
      cep: data.cep || '',
      logradouro: logradouro,
      numero: numero,
      complemento: complemento,
      bairro: bairro,
      cidade: data.municipio || data.cidade || '',
      uf: data.uf || '',
      telefone: data.ddd_telefone_1 || data.telefone || data.ddd || ''
    };
  } catch (error) {
    console.error('❌ Erro ao consultar CNPJ:', error);
    return null;
  }
};