// src/services/cepService.js
export const consultarCEP = async (cep) => {
  try {
    const cepLimpo = cep.replace(/\D/g, '').trim();
    console.log('🔍 Consultando CEP:', cepLimpo);
    
    if (cepLimpo.length !== 8) {
      console.error('CEP inválido:', cepLimpo);
      return null;
    }
    
    // ========== TENTATIVA 1: API do CEP Aberto (AwesomeAPI) ==========
    try {
      const response = await fetch(`https://cep.awesomeapi.com.br/json/${cepLimpo}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('📦 Dados do CEP (AwesomeAPI):', data);
        
        if (data && data.city) {
          // Se o logradouro estiver vazio, tenta buscar novamente com o CEP sem o 000
          if (!data.address || data.address === '') {
            console.log('🔄 Logradouro vazio, tentando CEP alternativo...');
            
            // Tenta com os primeiros 5 dígitos + 000
            const cepBase = cepLimpo.substring(0, 5) + '000';
            if (cepBase !== cepLimpo) {
              const response2 = await fetch(`https://cep.awesomeapi.com.br/json/${cepBase}`);
              if (response2.ok) {
                const data2 = await response2.json();
                if (data2 && data2.address) {
                  console.log('📦 Dados do CEP alternativo:', data2);
                  return {
                    cep: data.cep || cepLimpo,
                    logradouro: data2.address || '',
                    bairro: data2.district || data.district || '',
                    cidade: data.city || '',
                    uf: data.state || ''
                  };
                }
              }
            }
          }
          
          return {
            cep: data.cep || cepLimpo,
            logradouro: data.address || data.address_name || '',
            bairro: data.district || '',
            cidade: data.city || '',
            uf: data.state || ''
          };
        }
      }
    } catch (e) {
      console.log('⚠️ AwesomeAPI falhou:', e.message);
    }
    
    // ========== TENTATIVA 2: ViaCEP ==========
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      
      if (response.ok) {
        const data = await response.json();
        
        if (!data.erro && data.localidade) {
          console.log('📦 Dados do CEP (ViaCEP):', data);
          
          // Se o logradouro estiver vazio, tenta sem o 000
          if (!data.logradouro || data.logradouro === '') {
            const cepBase = cepLimpo.substring(0, 5) + '000';
            if (cepBase !== cepLimpo) {
              const response2 = await fetch(`https://viacep.com.br/ws/${cepBase}/json/`);
              if (response2.ok) {
                const data2 = await response2.json();
                if (!data2.erro && data2.logradouro) {
                  console.log('📦 Dados do CEP alternativo (ViaCEP):', data2);
                  return {
                    cep: data.cep || cepLimpo,
                    logradouro: data2.logradouro || '',
                    bairro: data2.bairro || data.bairro || '',
                    cidade: data.localidade || '',
                    uf: data.uf || ''
                  };
                }
              }
            }
          }
          
          return {
            cep: data.cep || cepLimpo,
            logradouro: data.logradouro || '',
            bairro: data.bairro || '',
            cidade: data.localidade || '',
            uf: data.uf || ''
          };
        }
      }
    } catch (e) {
      console.log('⚠️ ViaCEP falhou:', e.message);
    }
    
    // ========== TENTATIVA 3: Mapeamento manual (fallback) ==========
    console.log('🔄 APIs falharam, usando mapeamento manual...');
    
    // Lista expandida de CEPs conhecidos
    const cepsConhecidos = {
      // SP - Interior
      '12980': { cidade: 'Joanópolis', uf: 'SP', logradouro: 'Praça da Matriz', bairro: 'Centro' },
      '12970': { cidade: 'Piracaia', uf: 'SP', logradouro: 'Rua Coronel Pedroso', bairro: 'Centro' },
      '12960': { cidade: 'Piracaia', uf: 'SP', logradouro: 'Rua Coronel Pedroso', bairro: 'Centro' },
      '12940': { cidade: 'Extrema', uf: 'MG', logradouro: 'Rua Presidente Vargas', bairro: 'Centro' },
      '12950': { cidade: 'Extrema', uf: 'MG', logradouro: 'Rua Presidente Vargas', bairro: 'Centro' },
      
      // SP - Grande SP
      '06850': { cidade: 'Itapecerica da Serra', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06800': { cidade: 'Embu das Artes', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06810': { cidade: 'Embu das Artes', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06820': { cidade: 'Embu das Artes', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06830': { cidade: 'Embu das Artes', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06840': { cidade: 'Embu das Artes', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06700': { cidade: 'Cotia', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06710': { cidade: 'Cotia', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06720': { cidade: 'Cotia', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06730': { cidade: 'Cotia', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06600': { cidade: 'Jandira', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06610': { cidade: 'Jandira', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06620': { cidade: 'Jandira', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06300': { cidade: 'Carapicuíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06310': { cidade: 'Carapicuíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06320': { cidade: 'Carapicuíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06330': { cidade: 'Carapicuíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06340': { cidade: 'Carapicuíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06400': { cidade: 'Barueri', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06410': { cidade: 'Barueri', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06420': { cidade: 'Barueri', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06430': { cidade: 'Barueri', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06440': { cidade: 'Barueri', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06450': { cidade: 'Barueri', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06460': { cidade: 'Barueri', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06470': { cidade: 'Barueri', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06480': { cidade: 'Barueri', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06500': { cidade: 'Santana de Parnaíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06510': { cidade: 'Santana de Parnaíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06520': { cidade: 'Santana de Parnaíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06530': { cidade: 'Santana de Parnaíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06540': { cidade: 'Santana de Parnaíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
      '06550': { cidade: 'Santana de Parnaíba', uf: 'SP', logradouro: 'Rua da Matriz', bairro: 'Centro' },
    };
    
    // Tenta encontrar pelo prefixo do CEP
    const prefixo = cepLimpo.substring(0, 5);
    const cidadeEncontrada = cepsConhecidos[prefixo];
    
    if (cidadeEncontrada) {
      console.log('✅ Cidade encontrada no mapeamento manual:', cidadeEncontrada);
      return {
        cep: cepLimpo,
        logradouro: cidadeEncontrada.logradouro || '',
        bairro: cidadeEncontrada.bairro || '',
        cidade: cidadeEncontrada.cidade,
        uf: cidadeEncontrada.uf
      };
    }
    
    console.error('❌ CEP não encontrado em nenhuma fonte');
    return null;
    
  } catch (error) {
    console.error('❌ Erro ao consultar CEP:', error);
    return null;
  }
};