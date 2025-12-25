// /PAGES/preco-dinamico.js

// Função para calcular a distância usando a API do OpenRouteService
async function calcularDistancia(cepDestino) {
  const apiKey = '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'; // SUBSTITUA POR SUA CHAVE REAL
  const enderecoOrigem = 'Estr. Ferreira Guedes, 784 - Potuvera, Itapecerica da Serra - SP, 06882-700';
  
  try {
    // 1. Geocodificação do endereço de origem
    const respostaOrigem = await fetch(
      `https://api.openrouteservice.org/geocode/search?api_key=${apiKey}&text=${encodeURIComponent(enderecoOrigem)}`,
      {
        headers: {
          'Accept': 'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8'
        }
      }
    );

    if (!respostaOrigem.ok) {
      throw new Error(`Erro na geocodificação de origem: ${respostaOrigem.status}`);
    }

    // 2. Geocodificação do CEP de destino
    const respostaDestino = await fetch(
      `https://api.openrouteservice.org/geocode/search?api_key=${apiKey}&text=${encodeURIComponent(cepDestino)}`,
      {
        headers: {
          'Accept': 'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8'
        }
      }
    );

    if (!respostaDestino.ok) {
      throw new Error(`Erro na geocodificação de destino: ${respostaDestino.status}`);
    }

    const dataOrigem = await respostaOrigem.json();
    const dataDestino = await respostaDestino.json();

    // Verifica se temos coordenadas válidas
    if (!dataOrigem.features?.length || !dataDestino.features?.length) {
      throw new Error('Endereço ou CEP não encontrado');
    }

    const [lonOrigem, latOrigem] = dataOrigem.features[0].geometry.coordinates;
    const [lonDestino, latDestino] = dataDestino.features[0].geometry.coordinates;

    // 3. Cálculo da rota
    const respostaRota = await fetch(
      `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${apiKey}&start=${lonOrigem},${latOrigem}&end=${lonDestino},${latDestino}`,
      {
        headers: {
          'Accept': 'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8'
        }
      }
    );

    if (!respostaRota.ok) {
      throw new Error(`Erro no cálculo da rota: ${respostaRota.status}`);
    }

    const rotaData = await respostaRota.json();

    if (!rotaData.routes?.length) {
      throw new Error('Nenhuma rota encontrada');
    }

    // Retorna a distância em KM arredondada
    return Math.round(rotaData.routes[0].summary.distance / 1000);

  } catch (error) {
    console.error('Erro no cálculo de distância:', error);
    
    // Retorna uma distância padrão em caso de erro (600km = preço máximo)
    // Você pode ajustar essa lógica conforme necessário
    return 600;
  }
}

// Função para determinar o preço com base na distância
function determinarPreco(distancia) {
  if (distancia < 100) return 23.86;
  if (distancia <= 199) return 24.04;
  if (distancia <= 299) return 24.10;
  if (distancia <= 399) return 24.16;
  if (distancia <= 499) return 24.22;
  if (distancia <= 599) return 24.28;
  return 24.34; // acima de 600 km
}

// Função principal para ajustar preços
export async function ajustarPrecos(produtos) {
  let cepCliente = localStorage.getItem('cep_cliente');
  
  if (!cepCliente) {
    cepCliente = prompt('Por favor, informe seu CEP (somente números):');
    
    if (!cepCliente) {
      console.log('CEP não informado. Usando preços padrão.');
      return produtos;
    }

    // Formata o CEP (opcional)
    cepCliente = cepCliente.replace(/\D/g, ''); // Remove não-números
    if (cepCliente.length !== 8) {
      alert('CEP inválido. Por favor, insira um CEP com 8 dígitos.');
      return produtos;
    }

    localStorage.setItem('cep_cliente', cepCliente);
  }

  const distancia = await calcularDistancia(cepCliente);
  console.log(`Distância calculada: ${distancia} km`);

  const novoPreco = determinarPreco(distancia);
  
  // Aplica o novo preço a todos os produtos
  return produtos.map(produto => ({
    ...produto,
    price: novoPreco
  }));
}

// Função para alterar o CEP
export function alterarCep() {
  if (confirm('Deseja alterar o CEP para cálculo de frete?')) {
    localStorage.removeItem('cep_cliente');
    location.reload();
  }
}