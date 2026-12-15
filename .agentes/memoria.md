
## 2026-12-11 — Foto nova no hero + certificado Git/GitHub (Site - Portifólio)
- Status: concluído, aprovado pelo revisor, publicado na main (origin RaiEduardoC/portfolio-rai).
- Alterados: assets/foto_perfil.jpeg (nova foto; vale p/ hero, avatar da sidebar e favicon, ?v=2), index.html (card "Formação Git e GitHub", href com %23/%20), style.css (hero p/ foto clara + grid de 7 certificados).
- Decisões: projeto correto é Site - Portifólio (Portfolio-Web é outro site Next.js; alterações feitas lá foram desfeitas a pedido do Raí).
- Pendências (baixas): rosto cortado entre ~521-760px de largura; cabelo levemente cortado em telas mais altas que 16:9; PDF Excel Extremo existe sem card.

## 2026-12-14 — Certificado Algoritmos e Lógica (Hashtag) no Site - Portifólio
- Status: concluído, aprovado pelo revisor; sem commit/push (aguarda OK do Raí).
- Alterados: index.html (card "Formação Algoritmos e Lógica de Programação" + competência "Algoritmos & lógica de programação" em Desenvolvimento), Certificados/Certificado (Algoritmos e Lógica) #Hashtag Treinamentos.pdf (novo).
- Decisões: grid 3+3+2 com 8 cards, style.css intacto; card no mesmo padrão do Git/GitHub (sem datas/ID).
- Pendências (baixas): não testado no navegador; seção Formação/README não citam o curso; PDF Excel Extremo sem card; PDFs ~10 MB.
## 2026-12-14 — Orby Finanças (MVP-SaaS) no Site - Portifólio
- Status: concluído, aprovado pelo revisor; sem commit/push (aguarda OK do Raí).
- Alterados: index.html (#projetos: Orby vira card destaque 01 com link https://orby-financas.vercel.app/, demais 02–05; #competencias/Desenvolvimento: +FastAPI & PostgreSQL, +Next.js, React & TypeScript), style.css (.highlights, .project .tags, .project-link).
- Decisões: sem link do repositório (visibilidade desconhecida); só fatos verificados no código do MVP.
- Pendências: visual não conferido (360px/desktop); link cai em /login (sem demo); card longo.
## 2026-12-14 — Seção de vídeo imersiva (scroll) entre Projetos e Certificados
- Status: concluído; revisor sem bug médio/alto + 1 rodada de ajustes; smoke test do Head em 1440 e 360 OK. Sem commit/push (aguarda OK do Raí).
- Alterados: index.html (script inline no head -> html.immersive; <section class="immersion"> sem id), style.css (bloco imersão + .projects minmax(0,1fr) corrigindo overflow em 768px), script.js (bloco rAF/IntersectionObserver), novos assets/video/imersao.mp4 (5,9 MB) e imersao-poster.jpg.
- Decisões: 250svh com palco sticky; card cresce até tela cheia, legenda, escurece; botões Pausa/Som acessíveis; reduced-motion/Save-Data/sem JS = estático com controles; fora do menu lateral.
- Pendências: vídeo de IA com textos distorcidos ("Datamate"); sem ffmpeg p/ recomprimir (~1 MB atom free); não testado Safari/iOS/Firefox; git add de assets/video/ antes do deploy.
## 2026-12-15 — Correção da tela cinza na imersão (vídeo dashboard-3d)
- Status: corrigido; revisor aprovou (só baixas); Head testou com servidor Range/206 em 1440 e 360 (readyState 4, tocando). Sem commit/push (aguarda OK).
- Alterados: script.js (near só define preload; start/stop; watchdog 2,5 s com até 2 retries; ignora AbortError), index.html (preload="metadata"), style.css (.immersion-frame com poster de fundo).
- Causa: load() do observer "near" corria com play() e o vídeo ficava preso em readyState 0 em produção (Vercel 206).
- Entre execuções (sem /time): som removido, cores vivas (filter), vídeo trocado p/ dashboard-3d.mp4, mobile 16:9 sem corte — commits 097970d, dfc7ef8, cb14e94.
- Pendências baixas: controles nativos ficam ocultos se autoplay bloquear (iOS economia); watchdog não cobre pausado com dados; attempts não zera.
