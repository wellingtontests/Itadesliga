// Robô: baixa jogos, classificação e artilharia do football-data.org e salva como JSON na raiz do site.
// Roda no GitHub Actions (Node 20+). O token vem do segredo FOOTBALL_DATA_TOKEN.
import { writeFile } from 'node:fs/promises';

const TOKEN = process.env.FOOTBALL_DATA_TOKEN;
if (!TOKEN) { console.error('Faltou o segredo FOOTBALL_DATA_TOKEN.'); process.exit(1); }

const SEASON = '2026';
const LIGAS = { bl: 'BL1', sa: 'SA' };   // Bundesliga e Serie A
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function baixar(url) {
  const r = await fetch(url, { headers: { 'X-Auth-Token': TOKEN } });
  if (!r.ok) throw new Error(r.status + ' em ' + url);
  return r.json();
}

let falhou = false;
for (const [sigla, codigo] of Object.entries(LIGAS)) {
  const base = `https://api.football-data.org/v4/competitions/${codigo}`;
  const pedidos = [
    ['jogos', `${base}/matches?season=${SEASON}`],
    ['classificacao', `${base}/standings?season=${SEASON}`],
    ['artilharia', `${base}/scorers?limit=50&season=${SEASON}`],
  ];
  for (const [nome, url] of pedidos) {
    try {
      const dados = await baixar(url);
      await writeFile(`${nome}-${sigla}.json`, JSON.stringify(dados));
      console.log('ok', `${nome}-${sigla}.json`);
    } catch (e) { console.error('erro', nome, sigla, e.message); falhou = true; }
    await sleep(7000);   // plano grátis: 10 pedidos por minuto
  }
}
if (falhou) process.exitCode = 1;
