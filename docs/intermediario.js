/* =========================================================
   Intermediário de produtos — Cloudflare Workers (grátis)
   ---------------------------------------------------------
   Consulta bases de códigos de barras guardando as chaves em
   SEGREDO (elas nunca aparecem no site) e só atende o site do app.

   Ordem: primeiro as bases com chave e limite diário (cada uma só
   é usada se a chave estiver em Settings → Variables and Secrets),
   depois as abertas, sem chave:

     SI5_TOKEN       (Secret) SI5 Global — 100 consultas/dia grátis
     KODEBAR_KEY     (Secret) Kodebar — 50 consultas/dia grátis
     OSCBR_USUARIO   (Secret) OSCBR API GTIN — só pessoa jurídica (CNPJ);
     OSCBR_SENHA     (Secret)   sem as chaves fica desligada
     COSMOS_TOKEN    (Secret) Cosmos (Bluesoft) — exige franquia
     BRAVE_TOKEN     (Secret) Brave Search — busca de imagens (opcional; US$ 5 de créditos grátis/mês)
     ORIGEM          (Text)   ex.: https://rudagabriel.github.io

     Abertas: catálogos públicos de lojas (plataforma VTEX: Cobasi,
     Carrefour, drogarias…) e UPCitemdb (base internacional).

   Endereços:
     GET /produto?gtin=7891000100103
         → { gtin, nome, marca, foto, fonte, fonteFoto, fontes } (formato único)
     GET /busca?q=arroz tio joao
         → { produtos: [{ nome, marca, foto, fonte }] } (lojas + Open Food Facts)
     GET /imagem?url=https://...
         → a imagem com permissão para o app guardar uma cópia no aparelho
     GET /foto?gtin=...&fonte=oscbr
         → a foto (para bases que exigem a chave até na imagem)
     GET /?gtin=...  e  GET /?q=texto
         → Cosmos direto (compatibilidade)
     GET /status
         → quais bases estão configuradas (sem mostrar chaves)
     GET /lojas?gtin=...
         → diagnóstico: o que cada loja respondeu

   Respostas ficam no cache da Cloudflare (7 dias; "não achei",
   1 dia). Base que estourar a cota diária fica pausada até a
   meia-noite (horário de Brasília).
   ========================================================= */

const UM_DIA = 24 * 60 * 60;
const CACHE_ACHADO = 7 * UM_DIA;
const CACHE_NAO_ACHADO = UM_DIA;
const CACHE_CURTO = 60 * 60; // 1 hora

// Segundos até a próxima meia-noite em Brasília (UTC-3)
function ateMeiaNoiteBrasilia() {
	const agora = Date.now();
	const brasilia = new Date(agora - 3 * 3600 * 1000);
	const proxima = Date.UTC(brasilia.getUTCFullYear(), brasilia.getUTCMonth(), brasilia.getUTCDate() + 1) + 3 * 3600 * 1000;
	return Math.max(60, Math.round((proxima - agora) / 1000));
}

const limpar = t => String(t ?? "").replace(/\s+/g, " ").trim();
const urlHttps = u => (typeof u === "string" && /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : "");

// Memória de reserva (vale enquanto o Worker estiver "quente"), além do cache da Cloudflare
const memoria = new Map();

async function lerCache(chave) {
	const m = memoria.get(chave);
	if (m && m.ate > Date.now()) return new Response(m.corpo, { status: m.status, headers: m.cabecalhos });
	memoria.delete(chave);
	try {
		return await caches.default.match(new Request(`https://cache.intermediario/${chave}`));
	} catch {
		return undefined;
	}
}
async function gravarCache(ctx, chave, resposta, segundos) {
	const corpo = await resposta.arrayBuffer();
	const cabecalhos = Object.fromEntries(resposta.headers);
	// Memória do Worker é pequena (128 MB): só guarda respostas leves (JSON); imagens ficam só no cache da Cloudflare
	if (corpo.byteLength <= 64 * 1024) {
		if (memoria.size > 500) memoria.clear();
		memoria.set(chave, { corpo, status: resposta.status, cabecalhos, ate: Date.now() + segundos * 1000 });
	}
	const r = new Response(corpo, { status: resposta.status, headers: { ...cabecalhos, "Cache-Control": `public, max-age=${segundos}` } });
	try { ctx.waitUntil(caches.default.put(new Request(`https://cache.intermediario/${chave}`), r)); } catch { /* sem cache */ }
}
async function pausada(fonte) {
	return !!(await lerCache(`pausa/${fonte}`));
}
function pausar(ctx, fonte) {
	return gravarCache(ctx, `pausa/${fonte}`, new Response("1"), ateMeiaNoiteBrasilia());
}

/** Busca JSON com tempo limite; devolve { status, dados }. */
async function buscar(url, cabecalhos, limiteMs = 8000) {
	const controle = new AbortController();
	const tempo = setTimeout(() => controle.abort(), limiteMs);
	try {
		const r = await fetch(url, { headers: { Accept: "application/json", ...cabecalhos }, signal: controle.signal });
		const texto = await r.text().catch(() => "");
		let dados = null;
		try { dados = JSON.parse(texto); } catch { /* não é JSON */ }
		return { status: r.status, dados, texto: texto.slice(0, 300) };
	} catch (e) {
		return { status: 0, dados: null, texto: String(e?.message || e).slice(0, 200) };
	} finally {
		clearTimeout(tempo);
	}
}

/* ---------- Bases ---------- */
const BASES = [
	{
		id: "si5", nome: "SI5 Global",
		ativa: env => !!env.SI5_TOKEN,
		async consultar(gtin, env) {
			const r = await buscar(`https://global.si5.com.br/api/produtos/${gtin}`, { Authorization: `Bearer ${env.SI5_TOKEN}` });
			const p = r.dados && (r.dados.produto !== undefined ? r.dados : r.dados.data || r.dados);
			return { status: r.status, nome: limpar(p?.produto || p?.nome), marca: limpar(p?.marca), foto: urlHttps(p?.imagem_url), texto: r.texto };
		}
	},
	{
		id: "kodebar", nome: "Kodebar",
		ativa: env => !!env.KODEBAR_KEY,
		async consultar(gtin, env) {
			const r = await buscar(`https://kodebar.korvensistemas.com.br/gtin/lookup?gtin=${gtin}`, { "X-API-Key": env.KODEBAR_KEY });
			const p = r.dados?.produto || r.dados?.data || r.dados;
			return { status: r.status, nome: limpar(p?.nome || p?.name), marca: limpar(p?.marca || p?.brand), foto: urlHttps(p?.thumbnail || p?.imagem || p?.image), texto: r.texto };
		}
	},
	{
		id: "oscbr", nome: "OSCBR (API GTIN)",
		ativa: env => !!(env.OSCBR_USUARIO && env.OSCBR_SENHA),
		async consultar(gtin, env, ctx, origemPedido) {
			const token = await tokenOscbr(env, ctx);
			if (!token) return { status: 401, texto: "não foi possível obter o token da OSCBR (usuário/senha?)" };
			const r = await buscar(`https://gtin.rscsistemas.com.br/api/gtin/infor/${gtin}`, { Authorization: `Bearer ${token}` });
			const p = r.dados;
			// A foto da OSCBR também exige o token: o app pega pelo próprio intermediário
			const foto = p?.link_foto ? `${origemPedido}/foto?gtin=${gtin}&fonte=oscbr` : "";
			return { status: r.status, nome: limpar(p?.nome), marca: limpar(p?.marca), foto, texto: r.texto };
		}
	},
	{
		id: "cosmos", nome: "Cosmos (Bluesoft)",
		ativa: env => !!env.COSMOS_TOKEN,
		async consultar(gtin, env) {
			const cab = { "X-Cosmos-Token": env.COSMOS_TOKEN, "User-Agent": "Cosmos-API-Request", "Content-Type": "application/json" };
			let r = await buscar(`https://cosmos.bluesoft.com.br/api/gtins/${gtin}.json`, cab);
			if (r.status !== 200 && r.status !== 404 && r.status !== 429) r = await buscar(`https://api.cosmos.bluesoft.com.br/gtins/${gtin}.json`, cab);
			const p = r.dados;
			return { status: r.status, nome: limpar(p?.description), marca: limpar(p?.brand?.name), foto: urlHttps(p?.thumbnail), texto: r.texto };
		}
	},
	// ----- Abertas (sem chave): só depois das bases acima -----
	{
		id: "lojas", nome: "Lojas (catálogo público)",
		ativa: () => true,
		async consultar(gtin) {
			const respostas = await consultarLojas(`?fq=alternateIds_Ean:${gtin}`, gtin);
			// Prefere a ordem da lista; nome de uma loja, foto da primeira que tiver
			const achados = respostas.flatMap(r => r.produtos);
			const comNome = achados.find(a => a.nome);
			if (!comNome) return { status: respostas.some(r => r.respondeu) ? 404 : 0, texto: "nenhuma loja tem este código" };
			const comFoto = achados.find(a => a.foto);
			return { status: 200, nome: comNome.nome, marca: comNome.marca, foto: comFoto?.foto || "", nomeFonte: comNome.fonte, nomeFonteFoto: comFoto?.fonte };
		}
	},
	{
		id: "upcitemdb", nome: "UPCitemdb",
		ativa: () => true,
		async consultar(gtin) {
			const r = await buscar(`https://api.upcitemdb.com/prod/trial/lookup?upc=${gtin}`, CABECALHO_LOJA);
			const item = Array.isArray(r.dados?.items) ? r.dados.items[0] : null;
			if (r.status === 200 && !item) return { status: 404 };
			const foto = (Array.isArray(item?.images) ? item.images : []).map(urlHttps).find(Boolean) || "";
			return { status: r.status, nome: limpar(item?.title), marca: limpar(item?.brand), foto, texto: r.texto };
		}
	},
	{
		id: "cosmos-site", nome: "Cosmos (página pública)",
		ativa: () => true,
		async consultar(gtin) {
			// A página do produto no site do Cosmos (não usa a cota da API)
			const r = await buscarPagina(`https://cosmos.bluesoft.com.br/produtos/${gtin}`);
			if (!r.html) return { status: r.status || 0 };
			const p = dadosDaPagina(r.html, gtin);
			if (!p.nome || /n[ãa]o encontrad|p[áa]gina n[ãa]o/i.test(p.nome)) return { status: 404 };
			return { status: 200, nome: limparTituloProduto(p.nome, gtin), marca: p.marca, foto: p.foto };
		}
	},
	{
		id: "web", nome: "Pesquisa na web",
		ativa: () => true,
		async consultar(gtin, env) {
			const achado = await pesquisarNaWeb(gtin, env);
			// Buscador fora do ar/bloqueado: não é "não encontrado" (não grava no cache)
			if (!achado) return { status: 0 };
			if (achado.vazio) return { status: 404 };
			return { status: 200, nome: achado.nome, marca: achado.marca || "", foto: achado.foto || "", nomeFonte: achado.fonte, nomeFonteFoto: achado.fonteFoto || achado.fonte, alternativas: achado.alternativas || [] };
		}
	}
];

/* ---------- Pesquisa na web (automática, sem a pessoa abrir o Google) ----------
   1) Bing (formato RSS) e, de reserva, DuckDuckGo: títulos e endereços dos resultados
      para o código de barras entre aspas.
   2) Abre as primeiras páginas de loja e lê os dados do produto (JSON-LD/og:image).
      Nome e foto confirmados só quando a página traz o MESMO código de barras.
   3) Sem confirmação, usa o nome que mais se repete nos títulos (consenso de 2+ sites). */
const SITES_IGNORADOS = /(google\.|bing\.|duckduckgo\.|youtube\.|scribd\.|slideshare\.|issuu\.|facebook\.|instagram\.|twitter\.|x\.com|tiktok\.|pinterest\.|wikipedia\.|reclameaqui\.|\.pdf($|\?))/i;
const PALAVRAS_LOJA = /\b(compre|comprar|oferta|ofertas|promo[cç][aã]o|pre[cç]o|menor pre[cç]o|frete gr[aá]tis|em at[eé]|parcelado|loja|site oficial|entrega|delivery|cupom)\b/i;

function decodificarHtml(t) {
	return String(t || "")
		.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
		.replace(/<[^>]+>/g, " ")
		.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
		.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
		.replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
		.replace(/\s+/g, " ").trim();
}

/** "Leite Condensado Moça 395g | Nestlé - Carrefour" → "Leite Condensado Moça 395g" */
function limparTituloProduto(titulo, gtin) {
	let t = decodificarHtml(titulo);
	const semZeros = String(gtin || "").replace(/\D/g, "").replace(/^0+/, "");
	if (semZeros) t = t.replace(new RegExp(`\\b0*${semZeros}\\b`, "g"), " ");
	const partes = t.split(/\s+[|–—]\s+|\s+-\s+|\s+::\s+/).map(p => p.trim()).filter(Boolean);
	// Fica com o primeiro trecho que parece nome de produto (2+ palavras, sem jargão de loja)
	const bom = partes.find(p => p.split(/\s+/).length >= 2 && !PALAVRAS_LOJA.test(p) && !/^(ean|gtin|c[oó]digo)/i.test(p)) || partes[0] || "";
	return limpar(bom.replace(/^(ean|gtin|c[oó]digo( de barras)?)\s*[:\-]?\s*/i, "").replace(/[\s,;:–—-]+$/, "")).slice(0, 120);
}

/** Lê nome, marca, foto e códigos de uma página de produto (JSON-LD "Product", senão Open Graph). */
function dadosDaPagina(html, gtin) {
	const saida = { nome: "", marca: "", foto: "", gtins: [], confirmado: false };
	const blocos = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
	const produtos = [];
	const visitar = n => {
		if (!n || typeof n !== "object") return;
		if (Array.isArray(n)) return n.forEach(visitar);
		const tipo = [].concat(n["@type"] || []).join(",");
		if (/Product/i.test(tipo)) produtos.push(n);
		if (n["@graph"]) visitar(n["@graph"]);
		if (n.mainEntity) visitar(n.mainEntity);
		if (n.itemListElement) visitar(n.itemListElement);
		if (n.item) visitar(n.item);
	};
	for (const b of blocos) { try { visitar(JSON.parse(b.trim())); } catch { /* JSON inválido: ignora */ } }
	const codigosDe = p => [p.gtin13, p.gtin14, p.gtin12, p.gtin8, p.gtin, p.sku, p.mpn, ...[].concat(p.offers || []).map(o => o?.gtin13 || o?.gtin)].map(x => String(x || "").replace(/\D/g, "")).filter(Boolean);
	const certo = produtos.find(p => codigosDe(p).some(c => mesmoGtin(c, gtin))) || (produtos.length === 1 ? produtos[0] : null);
	if (certo) {
		saida.nome = limpar(decodificarHtml(certo.name));
		const marca = certo.brand;
		saida.marca = limpar(decodificarHtml(typeof marca === "string" ? marca : marca?.name));
		const img = [].concat(certo.image || []).map(i => (typeof i === "string" ? i : i?.url || i?.contentUrl)).find(Boolean);
		saida.foto = urlHttps(String(img || "").replace(/^\/\//, "https://").replace(/^http:\/\//i, "https://"));
		saida.gtins = codigosDe(certo);
		saida.confirmado = saida.gtins.some(c => mesmoGtin(c, gtin));
	}
	const meta = nome => {
		const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${nome}["'][^>]*content=["']([^"']+)["']`, "i"))
			|| html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${nome}["']`, "i"));
		return m ? decodificarHtml(m[1]) : "";
	};
	if (!saida.nome) saida.nome = meta("og:title") || decodificarHtml((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]);
	if (!saida.foto) saida.foto = urlHttps(meta("og:image").replace(/^\/\//, "https://").replace(/^http:\/\//i, "https://"));
	// Sem JSON-LD com o código: confirma se a própria página mostra o código de barras
	if (!saida.confirmado && gtin) saida.confirmado = new RegExp(`\\b0*${String(gtin).replace(/^0+/, "")}\\b`).test(html.replace(/<script[\s\S]*?<\/script>/gi, " "));
	return saida;
}

const CABECALHO_NAVEGADOR = {
	"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
	"Accept-Language": "pt-BR,pt;q=0.9,en;q=0.5",
	Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
};

/** Baixa uma página (HTML/XML) com tempo limite e tamanho máximo. */
async function buscarPagina(url, limiteMs = 7000) {
	const controle = new AbortController();
	const tempo = setTimeout(() => controle.abort(), limiteMs);
	try {
		const r = await fetch(url, { headers: CABECALHO_NAVEGADOR, signal: controle.signal, redirect: "follow" });
		if (!r.ok) return { status: r.status, html: "" };
		const tipo = r.headers.get("Content-Type") || "";
		if (!/html|xml|text/i.test(tipo)) return { status: 415, html: "" };
		const html = (await r.text()).slice(0, 1500000);
		return { status: r.status, html };
	} catch {
		return { status: 0, html: "" };
	} finally {
		clearTimeout(tempo);
	}
}

/** O endereço da imagem traz um código de barras (8 a 14 dígitos) DIFERENTE do procurado? */
function fotoDeOutroCodigo(foto, gtin) {
	const alvo = String(gtin || "").replace(/\D/g, "").replace(/^0+/, "");
	if (!alvo) return false;
	const codigos = (String(foto || "").match(/(?<!\d)\d{8,14}(?!\d)/g) || []).map(c => c.replace(/^0+/, ""));
	// Só conta números com cara de GTIN brasileiro/internacional (prefixos 789/790 ou 12–14 dígitos)
	const gtins = codigos.filter(c => /^(789|790)\d{10}$/.test(c) || (c.length >= 12 && c.length <= 14));
	return gtins.length > 0 && !gtins.includes(alvo);
}

/** Endereço que claramente não é foto de produto (avatar, logo, ícone, banner, perfil de usuário). */
const FOTO_NAO_PRODUTO = /\/(users?|avatars?|profiles?|perfil|logos?|icons?|sprites?|banners?|emoji)\b|[_./-](avatar|logo|icon|favicon|sprite|banner|placeholder)[_./-]/i;
const fotoSuspeita = (foto, gtin) => FOTO_NAO_PRODUTO.test(String(foto || "")) || fotoDeOutroCodigo(foto, gtin);

/** O texto cita o código de barras (com ou sem zeros à esquerda)? */
function citaCodigo(texto, gtin) {
	const semZeros = String(gtin || "").replace(/\D/g, "").replace(/^0+/, "");
	return !!semZeros && new RegExp(`(^|\\D)0*${semZeros}(\\D|$)`).test(String(texto || ""));
}

/** Resultados de busca: [{ titulo, link, citaCodigo }] (Bing RSS; reserva: DuckDuckGo HTML).
 *  citaCodigo: o título, o link ou o trecho do resultado mostra o código procurado. */
async function resultadosDaWeb(consulta, gtin = "") {
	const q = encodeURIComponent(consulta);
	// Os três ao mesmo tempo (um costuma bloquear o Worker; esperar um por um demorava demais)
	const [bing, ddg, lite] = await Promise.all([
		buscarPagina(`https://www.bing.com/search?format=rss&setlang=pt-BR&cc=BR&q=${q}`, 5000),
		buscarPagina(`https://html.duckduckgo.com/html/?q=${q}&kl=br-pt`, 5000),
		buscarPagina(`https://lite.duckduckgo.com/lite/?q=${q}&kl=br-pt`, 5000)
	]);
	const lista = [];
	const semTags = h => decodificarHtml(String(h || "").replace(/<[^>]+>/g, " "));
	const juntar = (titulo, link, trecho = "") => {
		const destino = link.match(/[?&]uddg=([^&]+)/);
		if (destino) { try { link = decodeURIComponent(destino[1]); } catch { /* link quebrado */ } }
		if (link.startsWith("//")) link = "https:" + link;
		if (titulo && /^https?:/i.test(link) && !lista.some(x => x.link === link)) {
			lista.push({ titulo, link, citaCodigo: !!gtin && (citaCodigo(titulo, gtin) || citaCodigo(link, gtin) || citaCodigo(trecho, gtin)) });
		}
	};
	for (const m of bing.html.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
		juntar(decodificarHtml((m[1].match(/<title>([\s\S]*?)<\/title>/i) || [])[1]), decodificarHtml((m[1].match(/<link>([\s\S]*?)<\/link>/i) || [])[1]), semTags((m[1].match(/<description>([\s\S]*?)<\/description>/i) || [])[1]));
	}
	// DuckDuckGo: o trecho de cada resultado vai do link até o próximo resultado
	const comTrechos = (html, re) => {
		const achados = [...html.matchAll(re)];
		achados.forEach((m, i) => juntar(semTags(m[2]), decodificarHtml(m[1]), semTags(html.slice(m.index + m[0].length, achados[i + 1]?.index ?? m.index + 4000))));
	};
	comTrechos(ddg.html, /<a[^>]+class="[^"]*result__a[^"]*"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi);
	comTrechos(lite.html, /<a[^>]+href="([^"]+)"[^>]*class=['"]result-link['"][^>]*>([\s\S]*?)<\/a>/gi);
	const respondeu = !!(bing.html || ddg.html || lite.html);
	return { respondeu, lista: lista.filter(x => !SITES_IGNORADOS.test(x.link)).slice(0, 10) };
}

/** Lê os itens de imagem do Bing (atributo m="{...}" com murl/t/purl). */
function lerImagensBing(html) {
	const lista = [];
	for (const m of String(html || "").matchAll(/\sm="(\{[^"]*\})"/g)) {
		try {
			const d = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
			const foto = urlHttps(String(d.murl || "").replace(/^http:\/\//i, "https://"));
			const titulo = decodificarHtml(String(d.t || "").replace(/[\ue000-\ue001]/g, ""));
			if (foto && titulo && !SITES_IGNORADOS.test(d.purl || "")) lista.push({ titulo, foto, pagina: String(d.purl || ""), fonte: "Bing Imagens" });
		} catch { /* item com JSON quebrado: ignora */ }
		if (lista.length >= 30) break;
	}
	return lista;
}

/** Imagens do DuckDuckGo (precisa do "vqd" da página de busca). */
async function imagensDuckDuckGo(consulta) {
	const q = encodeURIComponent(consulta);
	let vqd = "";
	for (let tentativa = 0; tentativa < 2 && !vqd; tentativa++) {
		const pagina = await buscarPagina(`https://duckduckgo.com/?q=${q}&iax=images&ia=images&kl=br-pt`, 5000);
		vqd = (pagina.html.match(/vqd=["']?([0-9a-z_-]+)["']?/i) || [])[1] || "";
	}
	if (!vqd) return { respondeu: false, lista: [] };
	const r = await buscar(`https://duckduckgo.com/i.js?l=br-pt&o=json&q=${q}&vqd=${encodeURIComponent(vqd)}&f=,,,,,&p=1`, { ...CABECALHO_NAVEGADOR, Accept: "application/json", Referer: "https://duckduckgo.com/" }, 7000);
	const resultados = Array.isArray(r.dados?.results) ? r.dados.results : [];
	const lista = resultados.slice(0, 30).map(x => ({
		titulo: decodificarHtml(x?.title || ""),
		foto: urlHttps(String(x?.image || "").replace(/^http:\/\//i, "https://")),
		pagina: String(x?.url || ""),
		fonte: "DuckDuckGo Imagens"
	})).filter(x => x.titulo && x.foto && !SITES_IGNORADOS.test(x.pagina));
	return { respondeu: r.status === 200, lista };
}

/**
 * Imagens do Yandex (sem chave). A página traz, para cada imagem, o título, o trecho e a
 * página de origem — usados para conferir se a imagem é mesmo do produto.
 * Formato: ..."snippet":{"title":…,"text":…,"url":…},"detail_url":"…","img_href":"<imagem original>"...
 */
function lerImagensYandex(html) {
	// Os dados ficam DENTRO de um atributo (data-state): só converte as entidades, sem tirar as tags
	const texto = String(html || "")
		.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
	const lista = [];
	for (const m of texto.matchAll(/"snippet":(\{[^{}]*\}),"detail_url":"[^"]*","img_href":"([^"]+)"/g)) {
		let s = null;
		try { s = JSON.parse(m[1]); } catch { continue; }
		const foto = urlHttps(String(m[2] || "").replace(/^\/\//, "https://").replace(/^http:\/\//i, "https://"));
		const pagina = String(s?.url || "");
		const titulo = decodificarHtml(String(s?.title || "").replace(/<[^>]+>/g, ""));
		if (foto && titulo && !SITES_IGNORADOS.test(pagina) && !lista.some(x => x.foto === foto)) {
			lista.push({ titulo, foto, pagina, texto: decodificarHtml(String(s?.text || "").replace(/<[^>]+>/g, "")), fonte: "Yandex Imagens" });
		}
		if (lista.length >= 30) break;
	}
	return lista;
}

async function imagensYandex(consulta) {
	const p = await buscarPagina(`https://yandex.com/images/search?text=${encodeURIComponent(consulta)}`, 6000);
	// Verificação "não sou robô": conta como fora do ar (não como "não achei")
	if (!p.html || /showcaptcha|SmartCaptcha|checkcaptcha/i.test(p.html.slice(0, 20000))) return { respondeu: false, lista: [] };
	return { respondeu: true, lista: lerImagensYandex(p.html) };
}

/**
 * Imagens do Brave Search (opcional): só com a chave em BRAVE_TOKEN (Secret).
 * Sem a chave fica desligado — nada é consultado.
 */
async function imagensBrave(consulta, env) {
	if (!env?.BRAVE_TOKEN) return { respondeu: false, lista: [] };
	const r = await buscar(`https://api.search.brave.com/res/v1/images/search?q=${encodeURIComponent(consulta)}&count=30&country=BR&search_lang=pt-br&safesearch=strict`,
		{ Accept: "application/json", "X-Subscription-Token": env.BRAVE_TOKEN }, 7000);
	if (r.status === 429) return { respondeu: false, lista: [] };
	const resultados = Array.isArray(r.dados?.results) ? r.dados.results : [];
	const lista = resultados.map(x => ({
		titulo: decodificarHtml(String(x?.title || "")),
		foto: urlHttps(String(x?.properties?.url || x?.thumbnail?.src || "").replace(/^http:\/\//i, "https://")),
		pagina: String(x?.url || ""),
		texto: "",
		fonte: "Brave Imagens"
	})).filter(x => x.titulo && x.foto && !SITES_IGNORADOS.test(x.pagina));
	return { respondeu: r.status === 200, lista };
}

/** Junta as listas de vários buscadores, alternando entre eles (um de cada) e sem repetir a mesma imagem. */
function juntarImagens(listas, maximo = 60) {
	const saida = [];
	const vistas = new Set();
	for (let i = 0; saida.length < maximo && listas.some(l => i < l.length); i++) {
		for (const l of listas) {
			const im = l[i];
			if (!im || vistas.has(im.foto)) continue;
			vistas.add(im.foto);
			saida.push(im);
			if (saida.length >= maximo) break;
		}
	}
	return saida;
}

/**
 * Imagens na web por um texto (nome do produto ou código de barras), em vários buscadores ao mesmo
 * tempo: Bing, Yandex, DuckDuckGo e, com chave, Brave. Cada um que falhar é ignorado.
 * (O Google não entra: a busca dele exige JavaScript e a API oficial foi fechada para novos usos.)
 */
async function imagensDaWeb(consulta, env) {
	const q = encodeURIComponent(consulta);
	const vazio = { respondeu: false, lista: [] };
	const [bing, yandex, ddg, brave] = await Promise.all([
		buscarPagina(`https://www.bing.com/images/async?q=${q}&first=0&count=35&mmasync=1&setlang=pt-BR&cc=BR`, 5000)
			.then(p => ({ respondeu: !!p.html, lista: lerImagensBing(p.html) })).catch(() => vazio),
		imagensYandex(consulta).catch(() => vazio),
		imagensDuckDuckGo(consulta).catch(() => vazio),
		imagensBrave(consulta, env).catch(() => vazio)
	]);
	const todos = [bing, yandex, ddg, brave];
	return { respondeu: todos.some(r => r.respondeu), lista: juntarImagens(todos.map(r => r.lista)) };
}

const palavrasDe = t => limpar(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter(p => p.length > 2 && !/^\d+$/.test(p));

async function pesquisarNaWeb(gtin, env) {
	// Páginas da web e imagens de vários buscadores ao mesmo tempo, todos pelo código de barras
	const [web, imagens] = await Promise.all([resultadosDaWeb(`"${gtin}"`, gtin), imagensDaWeb(gtin, env)]);
	if (!web.respondeu && !imagens.respondeu) return null;
	const resultados = web.lista;
	// Abre as 3 primeiras páginas e procura uma que confirme o código de barras
	const paginas = await Promise.all(resultados.slice(0, 3).map(async r => {
		const p = await buscarPagina(r.link, 6000);
		return p.html ? { ...dadosDaPagina(p.html, gtin), site: new URL(r.link).hostname.replace(/^www\./, "") } : null;
	}));
	const confirmada = paginas.find(p => p?.confirmado && p.nome);
	// Outras páginas que confirmam o código também viram opções para a pessoa escolher
	const confirmadas = paginas.filter(p => p?.confirmado && p.nome)
		.map(p => ({ nome: limparTituloProduto(p.nome, gtin), fonte: `Pesquisa na web (${p.site})` }));
	if (confirmada) {
		const fotoConfirmada = paginas.find(p => p?.confirmado && p.foto);
		return { nome: limparTituloProduto(confirmada.nome, gtin), marca: confirmada.marca, foto: fotoConfirmada?.foto || "", fonte: `Pesquisa na web (${confirmada.site})`, fonteFoto: fotoConfirmada ? `Pesquisa na web (${fotoConfirmada.site})` : "", alternativas: confirmadas.slice(1) };
	}
	// Sem página confirmada: só valem títulos de resultados que CITAM o código (no título, link ou trecho).
	// Quando o buscador não acha o código, ele devolve resultados aleatórios ("Brilho do visor do Windows 11"):
	// esses não podem virar nome de produto, nem por consenso entre si.
	const site = link => { try { return new URL(link).hostname.replace(/^www\./, ""); } catch { return ""; } };
	// Imagens só apoiam (e dão a foto) — a não ser que o título ou a página da imagem cite o código
	const daImagem = imagens.lista.map(im => ({ nome: limparTituloProduto(im.titulo, gtin), foto: im.foto, site: site(im.pagina), citaCodigo: citaCodigo(im.titulo, gtin) || citaCodigo(im.pagina, gtin) || citaCodigo(im.texto, gtin) }))
		.filter(c => palavrasDe(c.nome).length >= 2);
	const doCodigo = [
		...resultados.filter(r => r.citaCodigo).map(r => ({ nome: limparTituloProduto(r.titulo, gtin), foto: "", site: site(r.link) })),
		...daImagem.filter(c => c.citaCodigo)
	].filter(c => palavrasDe(c.nome).length >= 2);
	if (!doCodigo.length) return { vazio: true };
	const candidatos = [...doCodigo, ...daImagem];
	// O nome (entre os que citam o código) com mais apoio dos outros títulos
	const pontuados = doCodigo.map(c => {
		const pt = new Set(palavrasDe(c.nome));
		const apoio = candidatos.filter(o => o !== c && palavrasDe(o.nome).filter(p => pt.has(p)).length >= 2).length;
		return { ...c, apoio };
	}).sort((a, b) => b.apoio - a.apoio || a.nome.length - b.nome.length);
	const melhor = pontuados[0];
	// Foto: somente a imagem que CITA o código; entre elas, a de título mais parecido com o nome.
	// Imagem cujo endereço traz OUTRO código de barras é de outro produto (ex.: a versão "light"): nunca entra.
	const pm = new Set(palavrasDe(melhor.nome));
	const comFoto = candidatos
		.filter(c => c.foto && !fotoSuspeita(c.foto, gtin))
		.map(c => ({ c, cita: c.citaCodigo || citaCodigo(c.foto, gtin) ? 1 : 0, n: palavrasDe(c.nome).filter(p => pm.has(p)).length }))
		.filter(x => x.cita)
		.sort((a, b) => b.cita - a.cita || b.n - a.n)[0]?.c;
	return {
		nome: melhor.nome, marca: "", foto: comFoto?.foto || "",
		fonte: melhor.site ? `Pesquisa na web (${melhor.site})` : "Pesquisa na web",
		fonteFoto: comFoto ? `DuckDuckGo Imagens${comFoto.site ? ` (${comFoto.site})` : ""}` : "",
		alternativas: pontuados.slice(1, 5).map(c => ({ nome: c.nome, fonte: c.site ? `Pesquisa na web (${c.site})` : "Pesquisa na web" }))
	};
}

/* ---------- Lojas com catálogo público (VTEX) ----------
   Lojas na plataforma VTEX publicam o catálogo em
   /api/catalog_system/pub/products/search (sem chave). A resposta só é
   aceita se o EAN do item for exatamente o pedido: uma loja que ignorar
   o filtro não consegue empurrar um produto errado. */
const LOJAS_VTEX = [
	{ nome: "Carrefour Mercado", host: "mercado.carrefour.com.br" },
	{ nome: "Cobasi", host: "www.cobasi.com.br" },
	{ nome: "Petz", host: "www.petz.com.br" },
	{ nome: "Drogaria São Paulo", host: "www.drogariasaopaulo.com.br" },
	{ nome: "Drogarias Pacheco", host: "www.drogariaspacheco.com.br" },
	{ nome: "Pague Menos", host: "www.paguemenos.com.br" },
	{ nome: "Época Cosméticos", host: "www.epocacosmeticos.com.br" },
	{ nome: "Zona Sul", host: "www.zonasul.com.br" },
	{ nome: "Sonda", host: "www.sondadelivery.com.br" },
	{ nome: "Super Nosso", host: "www.supernosso.com" },
	{ nome: "Atacadão", host: "www.atacadao.com.br" },
	{ nome: "Drogaria Araujo", host: "www.araujo.com.br" },
	{ nome: "Ultrafarma", host: "www.ultrafarma.com.br" },
	{ nome: "Drogaria Venancio", host: "www.drogariavenancio.com.br" },
	{ nome: "Mambo", host: "www.mambo.com.br" },
	{ nome: "Hirota", host: "www.hirotaemcasa.com.br" }
];
const CABECALHO_LOJA = { "User-Agent": "Mozilla/5.0 (compatible; ControleDeVencimento/1.0; +https://rudagabriel.github.io)" };
const mesmoGtin = (a, b) => {
	const x = String(a || "").replace(/\D/g, "").replace(/^0+/, "");
	return !!x && x === String(b || "").replace(/\D/g, "").replace(/^0+/, "");
};
/** Imagem da VTEX em tamanho menor (480 px): /arquivos/ids/123/ → /arquivos/ids/123-480-480/ */
const imagemVtex = u => urlHttps(String(u || "").replace(/^http:\/\//i, "https://").replace(/(\/arquivos\/ids\/\d+)\//, "$1-480-480/"));

/** Lê a lista de produtos da VTEX; com gtin, só aceita o item com aquele EAN. */
function lerVtex(lista, gtin, loja) {
	const saida = [];
	for (const p of Array.isArray(lista) ? lista : []) {
		for (const item of Array.isArray(p?.items) ? p.items : []) {
			if (gtin && !mesmoGtin(item?.ean, gtin)) continue;
			const nome = limpar(p?.productName || item?.nameComplete || item?.name);
			if (!nome) continue;
			const imagem = Array.isArray(item?.images) ? item.images[0]?.imageUrl : "";
			saida.push({ nome, marca: limpar(p?.brand), foto: imagemVtex(imagem), fonte: loja.nome });
			break; // um item por produto basta
		}
	}
	return saida;
}

async function consultarLojas(caminho, gtin, limiteMs = 6000) {
	const respostas = await Promise.all(LOJAS_VTEX.map(async loja => {
		const r = await buscar(`https://${loja.host}/api/catalog_system/pub/products/search${caminho}`, CABECALHO_LOJA, limiteMs);
		const respondeu = (r.status === 200 || r.status === 206) && Array.isArray(r.dados);
		return { loja: loja.nome, status: r.status, respondeu, produtos: respondeu ? lerVtex(r.dados, gtin, loja) : [] };
	}));
	return respostas;
}

async function tokenOscbr(env, ctx) {
	const guardado = await lerCache("token/oscbr");
	if (guardado) return (await guardado.text()) || "";
	const basico = btoa(`${env.OSCBR_USUARIO}:${env.OSCBR_SENHA}`);
	try {
		const r = await fetch("https://gtin.rscsistemas.com.br/oauth/token", { method: "POST", headers: { Authorization: `Basic ${basico}`, Accept: "application/json" } });
		if (!r.ok) return "";
		const { token } = await r.json();
		if (!token) return "";
		await gravarCache(ctx, "token/oscbr", new Response(token), 50 * 60); // vale 1 h; renova antes
		return token;
	} catch {
		return "";
	}
}

/* ---------- Nome abreviado (mesma regra do app, em produtos.js) ----------
   "DES BOM AR AER EMB ECON", "Cr Trat Novex", "Desod. Rexona": cadastros de ERP.
   Fica de reserva — outra base pode ter o nome completo. */
const CURTAS_REAIS = new Set(["bom", "boa", "ar", "pao", "sal", "cha", "mel", "gas", "gel", "kit", "uva", "rum", "gin", "ovo", "po", "mao", "pe", "lar", "sol", "mar", "cor", "air", "oil", "max", "top", "pet", "sem", "com", "de", "da", "do", "e", "em", "no", "na", "kg", "ml", "lt", "un", "und", "g", "l", "x",
	"omo", "ype", "bic", "lux", "axe", "tio", "rei", "uau", "zero", "diet", "light"]);
const ABREVIACOES = new Set(["desod", "shamp", "cond", "refrig", "refri", "bisc", "achoc", "choc", "deterg", "amac", "desinf", "tradic", "trad", "integ", "orig", "trat", "sabon", "lavand", "alim", "past", "emb", "econ", "pct", "unid", "bdj", "sach", "lamin", "absorv", "hidrat", "protet", "antitransp"]);
function nomeAbreviado(nome) {
	const bruto = String(nome || "");
	if (/\b[a-zà-ú]{2,7}\.(?=\s|$)/i.test(bruto)) return true;
	const temMinusculas = /[a-zà-ú]/.test(bruto);
	const palavras = bruto.split(/[^A-Za-zÀ-ú]+/)
		.filter(p => p && !(temMinusculas && p.length >= 2 && p === p.toUpperCase()))
		.map(p => p.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase())
		.filter(p => p && !CURTAS_REAIS.has(p));
	const curtas = palavras.filter(p => p.length <= 3 || ABREVIACOES.has(p)).length;
	return curtas >= 2 || (curtas >= 1 && palavras.length >= 3 && curtas / palavras.length >= 0.34);
}

/* ---------- Rotas ---------- */
const BASES_ABERTAS = new Set(["lojas", "upcitemdb", "cosmos-site", "web"]);

/**
 * /produto?gtin=…  → o melhor nome e foto (para quando a pessoa lê o código).
 * /produto?gtin=…&todas=1 → também "nomes": todas as opções achadas em todas as bases e na web,
 *   para a pessoa escolher (botão ✨). Gasta 1 consulta de cada base com chave.
 */
async function rotaProduto(gtin, env, ctx, origemPedido, json, todas = false) {
	// "produto5/": resultados antigos (com foto que não citava o código) não valem mais
	const chaveCache = `produto5${todas ? "t" : ""}/${gtin}`;
	const emCache = await lerCache(chaveCache);
	if (emCache) return json(emCache.status, await emCache.json());
	const resultado = { gtin, nome: "", marca: "", foto: "", fonte: "", fonteFoto: "", fontes: [], nomes: [] };
	const juntarNome = (nome, marca, fonte) => {
		nome = limpar(nome);
		if (!nome) return;
		const chave = nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
		if (!chave || resultado.nomes.some(n => n.chave === chave)) return;
		resultado.nomes.push({ chave, nome, marca: limpar(marca), fonte, abreviado: nomeAbreviado(nome) });
	};
	const tentativas = [];
	let algumaRespondeu = false;
	const aproveitar = (base, r) => {
		tentativas.push({ fonte: base.id, status: r.status });
		if (r.status === 200 || r.status === 404 || r.status === 204) algumaRespondeu = true;
		if (r.status !== 200) return;
		// Nome completo tem prioridade; o abreviado só fica se nenhuma base tiver outro
		if (r.nome && (!resultado.nome || (nomeAbreviado(resultado.nome) && !nomeAbreviado(r.nome)))) {
			resultado.nome = r.nome; resultado.marca = r.marca; resultado.fonte = r.nomeFonte || base.nome;
		}
		if (!resultado.foto && r.foto && !fotoSuspeita(r.foto, gtin)) { resultado.foto = r.foto; resultado.fonteFoto = r.nomeFonteFoto || r.nomeFonte || base.nome; }
		if (r.nome || r.foto) resultado.fontes.push(r.nomeFonte || base.nome);
		if (r.nome) juntarNome(r.nome, r.marca, r.nomeFonte || base.nome);
		for (const alt of r.alternativas || []) juntarNome(alt.nome, "", alt.fonte || base.nome);
	};
	// Bases com chave (cota diária): uma de cada vez, e para assim que tiver nome e foto
	for (const base of BASES.filter(b => !BASES_ABERTAS.has(b.id))) {
		if (!base.ativa(env)) continue;
		if (await pausada(base.id)) { tentativas.push({ fonte: base.id, status: "pausada até meia-noite" }); continue; }
		const r = await base.consultar(gtin, env, ctx, origemPedido);
		if (r.status === 429) { tentativas.push({ fonte: base.id, status: 429 }); await pausar(ctx, base.id); continue; }
		aproveitar(base, r);
		if (!todas && resultado.nome && !nomeAbreviado(resultado.nome) && resultado.foto) break;
	}
	// Bases abertas (sem cota): todas ao mesmo tempo, na ordem da lista para escolher
	// (também quando o nome achado é abreviado: alguma pode ter o nome completo)
	if (todas || !resultado.nome || nomeAbreviado(resultado.nome) || !resultado.foto) {
		const abertas = BASES.filter(b => BASES_ABERTAS.has(b.id) && b.ativa(env));
		const respostas = await Promise.all(abertas.map(b => b.consultar(gtin, env, ctx, origemPedido).catch(() => ({ status: 0 }))));
		abertas.forEach((b, i) => aproveitar(b, respostas[i]));
	}
	// Opções: nomes completos primeiro (na ordem das bases), abreviados no fim
	resultado.nomes = [...resultado.nomes.filter(n => !n.abreviado), ...resultado.nomes.filter(n => n.abreviado)]
		.map(({ chave, ...n }) => n);
	if (resultado.nome || resultado.foto) {
		await gravarCache(ctx, chaveCache, new Response(JSON.stringify(resultado), { status: 200, headers: { "Content-Type": "application/json" } }), CACHE_ACHADO);
		return json(200, resultado);
	}
	if (algumaRespondeu) {
		const corpo = { erro: "não encontrado", gtin, tentativas };
		await gravarCache(ctx, chaveCache, new Response(JSON.stringify(corpo), { status: 404, headers: { "Content-Type": "application/json" } }), CACHE_NAO_ACHADO);
		return json(404, corpo);
	}
	// Nenhuma base respondeu (cotas, rede, chaves): o app tenta de novo mais tarde
	const semCota = tentativas.length && tentativas.every(t => t.status === 429 || t.status === "pausada até meia-noite");
	return json(semCota ? 429 : 502, { erro: tentativas.length ? "bases indisponíveis" : "nenhuma base configurada", tentativas });
}

async function rotaFoto(gtin, fonte, env, ctx, cors) {
	const base = BASES.find(b => b.id === fonte);
	if (fonte !== "oscbr" || !base?.ativa(env)) return new Response("fonte", { status: 400, headers: cors });
	const chave = `foto/${fonte}/${gtin}`;
	let foto = await lerCache(chave);
	if (!foto) {
		const token = await tokenOscbr(env, ctx);
		if (!token) return new Response("token", { status: 502, headers: cors });
		const r = await fetch(`https://gtin.rscsistemas.com.br/api/gtin/img/${gtin}`, { headers: { Authorization: `Bearer ${token}` } });
		if (r.status !== 200) return new Response("sem foto", { status: 404, headers: cors });
		const bytes = await r.arrayBuffer();
		const tipo = r.headers.get("Content-Type") || "image/png";
		await gravarCache(ctx, chave, new Response(bytes, { headers: { "Content-Type": tipo } }), 30 * UM_DIA);
		foto = new Response(bytes, { headers: { "Content-Type": tipo } });
	}
	const saida = new Response(foto.body, foto);
	for (const [k, v] of Object.entries(cors)) saida.headers.set(k, v);
	saida.headers.set("Cache-Control", "public, max-age=2592000");
	return saida;
}

/** Busca por nome: lojas (VTEX) + Open Food Facts mundial. */
/* Relevância de um nome achado para o nome procurado (mesma regra do app, em fotos.js):
   a 1ª palavra (tipo do produto) precisa aparecer; abreviações valem pelo começo da palavra. */
const VAZIAS_BUSCA = new Set(["de", "da", "do", "das", "dos", "e", "com", "sem", "para", "a", "o", "as", "os", "em", "no", "na", "tipo", "un", "und", "c", "s", "produto"]);
const termosBusca = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
	.replace(/\b\d+([.,]\d+)?\s*(ml|l|lt|g|gr|kg|mg|un|und|cm|m|mm|w|v)\b/g, " ")
	.split(/[^a-z0-9]+/).filter(p => p.length > 1 && !VAZIAS_BUSCA.has(p) && !/^\d+$/.test(p))
	.map(p => (p.length > 4 && /[^s]s$/.test(p) ? p.slice(0, -1) : p));
function relevancia(procurado, achado) {
	const pa = [...new Set(termosBusca(procurado))], pb = [...new Set(termosBusca(achado))];
	if (!pa.length || !pb.length) return 0;
	const casa = t => pb.some(w => w === t || (t.length >= 3 && w.length >= 3 && (w.startsWith(t) || t.startsWith(w))));
	const comuns = pa.filter(casa).length;
	// Nome achado com 1 palavra ("Álcool 96%") não vale nota cheia para uma busca com marca
	const base = comuns / Math.min(pa.length, Math.max(pb.length, 2));
	if (!casa(pa[0])) return Math.min(0.3, base);
	if (comuns < 2 && Math.min(pa.length, pb.length) >= 2) return Math.min(0.5, base);
	return Math.min(1, base);
}
const RELEVANTE = 0.6; // com 2+ palavras procuradas, só o tipo em comum (0,5) não basta: outra marca não conta
const casaTermo = (t, w) => w === t || (t.length >= 3 && w.length >= 3 && (w.startsWith(t) || t.startsWith(w)));
const QUALIFICADORES = new Set(["sem", "com", "c", "p", "para", "porta", "anti", "contra", "livre", "de", "do", "da", "dos", "das", "s", "zero"]); // "Vinagre de Álcool" não é álcool
/** Mesmo tipo de produto: a 1ª palavra procurada aparece como o produto, não como detalhe ("Enxaguante Sem Álcool"). */
function mesmoTipo(procurado, achado) {
	const pa = termosBusca(procurado);
	if (!pa.length) return false;
	// 1ª palavra abreviada ("Des"): casa com "Descascado", "Desinfetante"… sem ela escrita igual, exige
	// mais palavras do nome em comum
	if (pa[0].length <= 3 && pa.length >= 2) {
		const pb = termosBusca(achado);
		if (!pb.includes(pa[0])) {
			const outras = [...new Set(pa.slice(1))].filter(t => pb.some(w => casaTermo(t, w))).length;
			return outras >= Math.min(2, pa.length - 1);
		}
	}
	const bruto = String(achado || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
	return bruto.some((w, i) => casaTermo(pa[0], w.length > 4 && /[^s]s$/.test(w) ? w.slice(0, -1) : w) && !QUALIFICADORES.has(bruto[i - 1] || ""));
}
/** Ordem: relevância; empate → tipo logo no começo, mesmos números ("96"), nome mais curto. */
function pontuacao(procurado, achado) {
	const numeros = t => new Set(String(t || "").match(/\d+/g) || []);
	const na = numeros(procurado), nb = numeros(achado);
	let mesmos = 0;
	for (const n of na) if (nb.has(n)) mesmos++;
	const pa = termosBusca(procurado), pb = termosBusca(achado);
	const noComeco = pa.length && pb.slice(0, 2).some(w => casaTermo(pa[0], w)) ? 1 : 0;
	return relevancia(procurado, achado) + noComeco * 0.08 + Math.min(mesmos, 2) * 0.05 - Math.min(pb.length, 12) * 0.002;
}

async function rotaBusca(q, ctx, json, env) {
	const chave = `busca10/${q.toLowerCase()}`; // muda o número quando a regra de relevância muda (ignora o cache antigo)
	const emCache = await lerCache(chave);
	if (emCache) return json(200, await emCache.json());
	const termos = encodeURIComponent(q);
	// Começam já (em paralelo com as lojas) para a resposta não demorar; só são usados se precisar
	const porWebJa = (async () => {
		const { respondeu, lista } = await resultadosDaWeb(`${q} produto`);
		// Só abre links cujo título já tem a ver com o nome (o buscador às vezes devolve qualquer coisa)
		const uteis = lista.filter(r => mesmoTipo(q, r.titulo)).slice(0, 3);
		const paginas = await Promise.all(uteis.map(async r => {
			const pg = await buscarPagina(r.link, 5000);
			return pg.html ? { ...dadosDaPagina(pg.html, ""), site: new URL(r.link).hostname.replace(/^www\./, "") } : null;
		}));
		return { respondeu, paginas, links: lista.length };
	})().catch(() => ({ respondeu: false, paginas: [], links: 0 }));
	const imagensJa = imagensDaWeb(q, env).catch(() => ({ respondeu: false, lista: [] }));
	const [lojas, off] = await Promise.all([
		consultarLojas(`?ft=${termos}&_from=0&_to=9`, "", 7000),
		buscar(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${termos}&search_simple=1&action=process&json=1&page_size=12&fields=product_name,product_name_pt,brands,image_front_url,image_url&lc=pt`, CABECALHO_LOJA, 9000)
	]);
	let produtos = lojas.flatMap(r => r.produtos.slice(0, 5));
	for (const p of Array.isArray(off.dados?.products) ? off.dados.products : []) {
		const nome = limpar(p?.product_name_pt || p?.product_name);
		const foto = urlHttps(p?.image_front_url) || urlHttps(p?.image_url);
		if (nome && foto) produtos.push({ nome, marca: limpar(String(p?.brands || "").split(",")[0]), foto, fonte: "Open Food Facts" });
	}
	// Só conta o que tem a ver com o nome (as lojas devolvem qualquer item que divida uma palavra)
	const relevantes = () => produtos.filter(x => relevancia(q, `${x.nome} ${x.marca || ""}`) >= RELEVANTE);
	let webRespondeu = false, lojas2 = [], webLinks = 0, webPaginas = 0, imagensRespondeu = false, imagensAchadas = 0, amostra = [];
	if (relevantes().length < 6) {
		// Pouca coisa que preste: ao mesmo tempo, (1) as lojas de novo só pelo tipo do produto
		// ("álcool" em vez de "álcool santa cruz 96", que as lojas confundem com "sementes santa cruz")
		// e (2) a pesquisa na web com páginas de produto
		const termos = termosBusca(q);
		const tipo = termos[0] || "";
		const porTipo = termos.length >= 2 && tipo.length >= 3
			? consultarLojas(`?ft=${encodeURIComponent(tipo)}&_from=0&_to=19`, "", 7000)
			: Promise.resolve([]);
		const [r1, r2, r3] = await Promise.all([porTipo, porWebJa, imagensJa]);
		lojas2 = r1;
		for (const x of lojas2.flatMap(r => r.produtos)) if (!produtos.some(p => p.foto === x.foto)) produtos.push(x);
		webRespondeu = r2.respondeu;
		webLinks = r2.links;
		webPaginas = r2.paginas.filter(pg => pg?.foto).length;
		imagensRespondeu = r3.respondeu;
		imagensAchadas = r3.lista.length;
		amostra = [...r3.lista.slice(0, 4).map(i => `${i.fonte}: ${i.titulo}`), ...r2.paginas.filter(Boolean).map(pg => `página: ${pg.nome || "(sem nome)"}${pg.foto ? "" : " (sem foto)"}`)];
		for (const im of r3.lista) {
			if (produtos.some(x => x.foto === im.foto)) continue;
			let site = "";
			try { site = new URL(im.pagina).hostname.replace(/^www\./, ""); } catch { /* sem página */ }
			produtos.push({ nome: limparTituloProduto(im.titulo, ""), marca: "", foto: im.foto, fonte: `${im.fonte || "Imagens da web"}${site ? ` (${site})` : ""}` });
		}
		for (const pg of r2.paginas) {
			if (pg?.foto && pg.nome && !produtos.some(x => x.foto === pg.foto)) produtos.push({ nome: limparTituloProduto(pg.nome, ""), marca: pg.marca || "", foto: pg.foto, fonte: `Pesquisa na web (${pg.site})` });
		}
	}
	const algumaRespondeu = lojas.some(r => r.respondeu) || lojas2.some(r => r.respondeu) || off.status === 200 || webRespondeu || imagensRespondeu;
	if (!algumaRespondeu) return json(502, { erro: "busca indisponível" });
	// Só o mesmo tipo de produto, do mais parecido para o menos, um por nome (várias lojas vendem o mesmo)
	const vistos = new Set();
	produtos = produtos
		.filter(x => x.foto && mesmoTipo(q, x.nome))
		.map(x => ({ x, p: pontuacao(q, `${x.nome} ${x.marca || ""}`) }))
		.sort((a, b) => b.p - a.p)
		.map(({ x }) => x)
		.filter(x => { const k = termosBusca(x.nome).join(" "); if (vistos.has(k)) return false; vistos.add(k); return true; });
	// "consultas": só para conferir de onde veio cada coisa (o app ignora)
	const corpo = {
		produtos: produtos.slice(0, 40),
		consultas: { lojas: lojas.filter(r => r.respondeu).length, lojasPeloTipo: lojas2.filter(r => r.respondeu).length, web: webRespondeu ? `${webLinks} links, ${webPaginas} páginas com foto` : "não respondeu", imagens: imagensRespondeu ? `${imagensAchadas} imagens` : "não respondeu", openFoodFacts: off.status, amostra }
	};
	// Nada bem parecido (ou as imagens falharam): guarda só 1 hora, para uma nova tentativa buscar de novo
	const bom = produtos.some(x => relevancia(q, `${x.nome} ${x.marca || ""}`) >= RELEVANTE) && (imagensRespondeu || relevantes().length >= 6);
	await gravarCache(ctx, chave, new Response(JSON.stringify(corpo), { headers: { "Content-Type": "application/json" } }), bom ? CACHE_ACHADO : CACHE_CURTO);
	return json(200, corpo);
}

/** Repassa uma imagem com permissão (CORS) para o app guardar a cópia no aparelho. */
const MAX_IMAGEM = 5 * 1024 * 1024;
async function rotaImagem(alvo, ctx, cors) {
	if (!urlHttps(alvo) || alvo.length > 1500) return new Response("url", { status: 400, headers: cors });
	const chave = `imagem/${alvo}`;
	let resposta = await lerCache(chave);
	if (!resposta) {
		const controle = new AbortController();
		const tempo = setTimeout(() => controle.abort(), 10000);
		try {
			const r = await fetch(alvo, { headers: { ...CABECALHO_LOJA, Accept: "image/*" }, signal: controle.signal, redirect: "follow" });
			const tipo = (r.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
			if (!r.ok || !/^image\/(jpeg|png|webp|gif|avif)$/.test(tipo)) return new Response("não é imagem", { status: 404, headers: cors });
			if (Number(r.headers.get("Content-Length") || 0) > MAX_IMAGEM) return new Response("grande demais", { status: 413, headers: cors });
			const bytes = await r.arrayBuffer();
			if (bytes.byteLength > MAX_IMAGEM) return new Response("grande demais", { status: 413, headers: cors });
			await gravarCache(ctx, chave, new Response(bytes, { headers: { "Content-Type": tipo } }), 30 * UM_DIA);
			resposta = new Response(bytes, { headers: { "Content-Type": tipo } });
		} catch {
			return new Response("falhou", { status: 502, headers: cors });
		} finally {
			clearTimeout(tempo);
		}
	}
	const saida = new Response(resposta.body, resposta);
	for (const [k, v] of Object.entries(cors)) saida.headers.set(k, v);
	saida.headers.set("Cache-Control", "public, max-age=2592000");
	return saida;
}

async function rotaCosmosDireto(url, env, ctx, json) {
	if (!env.COSMOS_TOKEN) return json(404, { erro: "cosmos não configurado" });
	if (await pausada("cosmos")) return json(429, { erro: "cosmos pausado até meia-noite" });
	const gtin = (url.searchParams.get("gtin") || "").replace(/\D/g, "");
	const q = (url.searchParams.get("q") || "").trim();
	let caminho;
	if (/^\d{8,14}$/.test(gtin)) caminho = `/gtins/${gtin}.json`;
	else if (q.length >= 3 && q.length <= 80) caminho = `/products?query=${encodeURIComponent(q)}`;
	else return json(400, { erro: "use /produto?gtin=, ?gtin= ou ?q=" });
	const chave = `cosmos${caminho}`;
	const emCache = await lerCache(chave);
	if (emCache) return json(200, await emCache.json());
	const cab = { "X-Cosmos-Token": env.COSMOS_TOKEN, "User-Agent": "Cosmos-API-Request", "Content-Type": "application/json" };
	let r = await buscar(`https://cosmos.bluesoft.com.br/api${caminho}`, cab);
	if (r.status !== 200 && r.status !== 404 && r.status !== 429) r = await buscar(`https://api.cosmos.bluesoft.com.br${caminho}`, cab);
	if (r.status === 200 && r.dados) {
		await gravarCache(ctx, chave, new Response(JSON.stringify(r.dados), { headers: { "Content-Type": "application/json" } }), CACHE_ACHADO);
		return json(200, r.dados);
	}
	if (r.status === 429) await pausar(ctx, "cosmos");
	return json(r.status === 404 ? 404 : r.status === 429 ? 429 : 502, { erro: `cosmos ${r.status}`, detalhe: r.texto });
}

/* Versão do intermediário, informada em /status. Trocar a cada alteração deste arquivo. */
const VERSAO = "20261224-02";

/* Código de circulação interna da loja (prefixo 2): não identifica produto em base pública.
   Mesma regra de produtos.js (codigoInterno). */
function codigoInterno(c) {
	if (/^\d{8}$/.test(c)) return c.startsWith("2");
	return /^\d{12,14}$/.test(c) && /^0?2/.test(c.padStart(14, "0").slice(1));
}

export default {
	async fetch(pedido, env, ctx) {
		const origemPermitida = env.ORIGEM || "https://rudagabriel.github.io";
		const origem = pedido.headers.get("Origin") || "";
		const cors = {
			"Access-Control-Allow-Origin": origemPermitida,
			"Access-Control-Allow-Methods": "GET, OPTIONS",
			"Access-Control-Allow-Headers": "Accept",
			"Vary": "Origin"
		};
		const json = (status, corpo) => new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });
		if (pedido.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
		if (pedido.method !== "GET") return json(405, { erro: "método" });
		// Só o site do app pode usar (evita que outros gastem as suas cotas)
		if (origem && origem !== origemPermitida) return json(403, { erro: "origem" });

		const url = new URL(pedido.url);
		const origemPedido = `${url.protocol}//${url.host}`;
		const gtin = (url.searchParams.get("gtin") || "").replace(/\D/g, "");
		try {
			// Antes de qualquer cache ou base: não gasta cota nem devolve resultado antigo errado
			if (url.pathname !== "/status" && codigoInterno(gtin)) return json(404, { erro: "código interno da loja", gtin });
			if (url.pathname === "/status") {
				const bases = {};
				for (const b of BASES) bases[b.id] = !b.ativa(env) ? "sem chave" : (await pausada(b.id)) ? "pausada até meia-noite" : "ativa";
				// Buscadores de imagem (pelo código e pelo nome): os abertos sempre; o Brave só com a chave
				bases["imagens-bing"] = "ativa"; bases["imagens-yandex"] = "ativa"; bases["imagens-duckduckgo"] = "ativa";
				bases["imagens-brave"] = env.BRAVE_TOKEN ? "ativa" : "sem chave";
				return json(200, { versao: VERSAO, bases, origem: origemPermitida });
			}
			if (url.pathname === "/produto") {
				if (!/^\d{8,14}$/.test(gtin)) return json(400, { erro: "gtin inválido" });
				return await rotaProduto(gtin, env, ctx, origemPedido, json, url.searchParams.get("todas") === "1");
			}
			if (url.pathname === "/busca") {
				const q = limpar(url.searchParams.get("q")).slice(0, 80);
				if (q.length < 3) return json(400, { erro: "texto curto" });
				return await rotaBusca(q, ctx, json, env);
			}
			if (url.pathname === "/imagem") return await rotaImagem(url.searchParams.get("url") || "", ctx, cors);
			if (url.pathname === "/lojas") {
				if (!/^\d{8,14}$/.test(gtin)) return json(400, { erro: "gtin inválido" });
				const respostas = await consultarLojas(`?fq=alternateIds_Ean:${gtin}`, gtin);
				return json(200, { gtin, lojas: respostas.map(r => ({ loja: r.loja, status: r.status, respondeu: r.respondeu, achou: r.produtos[0] || null })) });
			}
			if (url.pathname === "/foto") {
				if (!/^\d{8,14}$/.test(gtin)) return json(400, { erro: "gtin inválido" });
				return await rotaFoto(gtin, url.searchParams.get("fonte") || "", env, ctx, cors);
			}
			return await rotaCosmosDireto(url, env, ctx, json);
		} catch (e) {
			return json(500, { erro: "falha interna", detalhe: String(e?.message || e).slice(0, 200) });
		}
	}
};
