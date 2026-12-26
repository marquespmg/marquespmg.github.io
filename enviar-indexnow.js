// enviar-indexnow.js
const HOST = "www.marquesvendaspmg.shop";
const KEY = "5d31e11484cf4a1fb5acc134aa0fd69f";

const urls = [
  "https://www.marquesvendaspmg.shop",
  "https://www.marquesvendaspmg.shop/produtos",
  "https://www.marquesvendaspmg.shop/quem-somos",
  "https://www.marquesvendaspmg.shop/ofertas",
  "https://www.marquesvendaspmg.shop/food-news",
];

async function enviarParaIndexNow() {
  console.log(`🚀 Enviando ${urls.length} URLs para o IndexNow...`);

  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: `https://${HOST}/${KEY}.txt`,
        urlList: urls,
      }),
    });

    if (response.status === 200 || response.status === 202) {
      console.log(`✅ Sucesso! Status: ${response.status}.`);
      console.log("O Bing foi notificado e vai rastrear essas URLs mais rápido.");
    } else {
      console.log(`❌ Falha. Status: ${response.status}.`);
    }
  } catch (error) {
    console.error("❌ Erro de rede:", error.message);
  }
}

enviarParaIndexNow();