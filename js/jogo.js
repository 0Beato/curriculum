(function () {
  'use strict';

  const DATA = window.CURRICULO;
  criarMundo(DATA);

  // ---------- tela ----------
  const cv = document.getElementById('jogo');
  const ctx = cv.getContext('2d');
  const baixa = document.createElement('canvas');
  const lc = baixa.getContext('2d');
  let S = 3, VW = 0, VH = 0, DPR = 1;
  const cam = { x: 0, y: 0 };

  let zoomNivel = 0;
  function redimensionar() {
    DPR = window.devicePixelRatio || 1;
    cv.width = Math.round(innerWidth * DPR);
    cv.height = Math.round(innerHeight * DPR);
    const base = Math.max(2, Math.round(Math.min(cv.width / 420, cv.height / 250)));
    S = clamp(base + zoomNivel, 1, 9);
    zoomNivel = S - base;
    VW = Math.ceil(cv.width / S);
    VH = Math.ceil(cv.height / S);
    baixa.width = VW;
    baixa.height = VH;
  }
  addEventListener('resize', redimensionar);
  redimensionar();

  const toque = matchMedia('(pointer: coarse)').matches;

  // ---------- estado ----------
  const jog = { x: SPAWN.x, y: SPAWN.y, vista: 'frente', flip: false, anim: 0, passo: 0, andando: false, rota: [], alvo: null, travado: 0 };
  let visual = null, nomeVisitante = '';
  let jogando = false;
  let perto = null, sobre = null, marcador = null;
  const particulas = [];
  const teclas = new Set();

  // ---------- criação de avatar ----------
  const OPCOES = {
    pele: ['#f6d2b8', '#e8b48e', '#d9a07a', '#c98e64', '#9a6440', '#6b4127'],
    cabelo: ['curto', 'longo', 'cacheado', 'coque', 'careca'],
    cabeloCor: ['#2b1d14', '#3b2416', '#5a3520', '#a8652c', '#e3c06b', '#b8b8b8', '#c2413a', '#3d5fa8'],
    camisa: ['#d9534f', '#f0a33b', '#f2d64b', '#5cb85c', '#3c8dbc', '#7d5ba6', '#e9e4d8', '#232327'],
    calca: ['#3d4f7a', '#1d1d22', '#6b4a2f', '#7a8a5a', '#a33b3b']
  };

  const salvo = Visitas.carregarLocal();
  const look = Object.assign({ pele: '#e8b48e', cabelo: 'curto', cabeloCor: '#5a3520', camisa: '#d9534f', calca: '#3d4f7a', oculos: false, tatuagem: false, barba: false }, salvo && salvo.visual);

  const $ = id => document.getElementById(id);
  const criador = $('criador'), hud = $('hud'), painel = $('painel'), conteudo = $('painel-conteudo');
  if (salvo) {
    $('c-nome').value = salvo.nome || '';
    $('c-origem').value = salvo.origem || '';
  }
  $('c-oculos').checked = !!look.oculos;
  $('c-tatuagem').checked = !!look.tatuagem;
  $('c-barba').checked = !!look.barba;

  function montarCores(campo) {
    const caixaCores = criador.querySelector(`[data-campo="${campo}"]`);
    caixaCores.innerHTML = '';
    OPCOES[campo].forEach((cor, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'amostra' + (look[campo] === cor ? ' ativa' : '');
      b.style.background = cor;
      b.setAttribute('aria-label', tl('opcao', { n: i + 1 }));
      b.setAttribute('aria-pressed', look[campo] === cor ? 'true' : 'false');
      b.addEventListener('click', () => { look[campo] = cor; montarCores(campo); });
      caixaCores.appendChild(b);
    });
  }
  const montarTodasCores = () => ['pele', 'cabeloCor', 'camisa', 'calca'].forEach(montarCores);
  montarTodasCores();

  function atualizarCabelo() { $('c-cabelo').textContent = tl('cabelo_' + look.cabelo); }
  criador.querySelectorAll('[data-cabelo]').forEach(b => b.addEventListener('click', () => {
    const l = OPCOES.cabelo, i = l.indexOf(look.cabelo);
    look.cabelo = l[(i + Number(b.dataset.cabelo) + l.length) % l.length];
    atualizarCabelo();
  }));
  atualizarCabelo();
  $('c-oculos').addEventListener('change', e => { look.oculos = e.target.checked; });
  $('c-tatuagem').addEventListener('change', e => { look.tatuagem = e.target.checked; });
  $('c-barba').addEventListener('change', e => { look.barba = e.target.checked; });

  let vistaPreview = 0;
  criador.querySelectorAll('[data-girar]').forEach(b => b.addEventListener('click', () => {
    vistaPreview = (vistaPreview + Number(b.dataset.girar) + 4) % 4;
  }));

  const pv = $('c-preview'), pvc = pv.getContext('2d');
  function desenharPreview(t) {
    pvc.clearRect(0, 0, pv.width, pv.height);
    const vistas = [['frente', false], ['lado', false], ['costas', false], ['lado', true]];
    const [vista, flip] = vistas[vistaPreview];
    desenharPersonagem(pvc, 22, 44, look, { vista, flip, passo: Math.floor(t * 6) % 4 });
  }

  $('c-form').addEventListener('submit', e => {
    e.preventDefault();
    const nome = $('c-nome').value.trim().slice(0, 20);
    if (!nome) { $('c-nome').focus(); return; }
    nomeVisitante = nome;
    visual = Object.assign({}, look);
    Visitas.registrar({ nome, origem: $('c-origem').value, idioma: Idioma.atual, visual, quando: new Date().toISOString() });
    criador.classList.add('oculto');
    hud.classList.remove('oculto');
    $('h-nome').textContent = nome;
    jogando = true;
    cv.focus();
  });

  $('b-avatar').addEventListener('click', () => {
    jogando = false;
    teclas.clear();
    if (conversaAberta()) fecharConversa(false);
    criador.classList.remove('oculto');
    $('c-nome').focus();
  });
  $('b-lista').addEventListener('click', () => abrirConteudo(() => htmlLista()));
  $('b-amei').addEventListener('click', () => {
    if (Curtidas.amou()) abrirConteudo(htmlComputador);
    else amar();
  });
  $('b-bug').addEventListener('click', () => abrirConteudo(htmlComputador));

  // ---------- "amei": pulinho e corações ----------
  let pulo = 0, balaoAmor = 0;
  function amar() {
    const primeira = Curtidas.amar();
    if (painelAberto()) fecharPainel();
    pulo = 0.6;
    balaoAmor = primeira ? 2.2 : 0;
    const [px, py] = iso(jog.x, jog.y);
    const pc = Mundo.objetos.find(o => o.tipo === 'computador');
    const [cx, cy] = pc ? iso(pc.tx + 0.5, pc.ty + 0.5) : [px, py];
    for (let i = 0; i < 14; i++) {
      const doPc = i % 3 === 2;
      particulas.push({
        x: (doPc ? cx : px) + (Math.random() - 0.5) * 10,
        y: (doPc ? cy - 26 : py - 22) - Math.random() * 6,
        vx: (Math.random() - 0.5) * 18, vy: -14 - Math.random() * 16,
        vida: -i * 0.06, max: 1.6 + Math.random() * 0.6, g: -2,
        forma: 'coracao', cor: ['#ff4f7b', '#ff7aa0', '#ffb3c7'][i % 3], tam: 2
      });
    }
    atualizarBotaoAmei();
  }
  function atualizarBotaoAmei() {
    const b = $('b-amei');
    b.classList.toggle('amado', Curtidas.amou());
    b.setAttribute('aria-pressed', Curtidas.amou() ? 'true' : 'false');
  }

  // ---------- idioma ----------
  document.querySelectorAll('[data-idioma]').forEach(b => b.addEventListener('click', () => mudarIdioma(b.dataset.idioma)));
  $('b-idioma').addEventListener('click', () => mudarIdioma(Idioma.atual === 'pt' ? 'en' : 'pt'));

  function aplicarIdioma() {
    aplicarIdiomaHTML({ nome: esc(DATA.dono.nome) });
    atualizarBotaoAmei();
    document.title = tl('titulo_pagina', { nome: DATA.dono.nome });
    $('b-idioma').textContent = Idioma.atual === 'pt' ? 'EN' : 'PT';
    $('b-idioma').setAttribute('aria-label', Idioma.atual === 'pt' ? 'Switch to English' : 'Mudar para português');
    montarTodasCores();
    atualizarCabelo();
    dicaAtual = '';
    if (painelAberto() && painelAtual) { conteudo.innerHTML = painelAtual(); ajustarBarras(); }
    if (conversaAberta()) reiniciarFalaAtual();
  }
  document.addEventListener('idioma', aplicarIdioma);
  // totais chegaram do servidor: atualiza o painel aberto (mural ou computador)
  document.addEventListener('contadores', () => { if (painelAberto() && painelAtual && !conteudo.contains(document.activeElement)) { conteudo.innerHTML = painelAtual(); ajustarBarras(); } });
  // a largura das barras de progresso vem por atributo, já que a política de segurança bloqueia estilo embutido
  function ajustarBarras() {
    conteudo.querySelectorAll('[data-largura]').forEach(el => { el.style.width = Number(el.dataset.largura) + '%'; });
    conteudo.querySelectorAll('[data-cor]').forEach(el => { if (/^#[0-9a-f]{3,8}$/i.test(el.dataset.cor)) el.style.backgroundColor = el.dataset.cor; });
  }

  // ---------- painéis ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ex = v => esc(tx(v));
  let focoAnterior = null, painelAtual = null;

  // recebe uma função que gera o HTML, para poder redesenhar ao trocar de idioma
  function abrirConteudo(gerar) {
    painelAtual = gerar;
    conteudo.innerHTML = gerar();
    ajustarBarras();
    painel.classList.remove('oculto');
    teclas.clear();
    focoAnterior = document.activeElement;
    painel.querySelector('.fechar').focus();
    conteudo.scrollTop = 0;
  }
  function fecharPainel() {
    painel.classList.add('oculto');
    painelAtual = null;
    if (focoAnterior && focoAnterior.focus) focoAnterior.focus();
  }
  const painelAberto = () => !painel.classList.contains('oculto');
  painel.querySelector('.fechar').addEventListener('click', fecharPainel);
  painel.addEventListener('pointerdown', e => { if (e.target === painel) fecharPainel(); });

  function selo(p, prog) {
    const novo = p.novaFuncao ? ` <span class="selo novo">${esc(tl('selo_novo'))}</span>` : '';
    return seloBase(p, prog) + novo;
  }
  function seloBase(p, prog) {
    if (p.status === 'em_obra' && p.continuo) return `<span class="selo obra">${esc(tl('selo_lab'))}</span>`;
    if (p.status === 'em_obra') return `<span class="selo obra">${esc(tl('selo_obra', { p: prog }))}</span>`;
    if (p.status === 'terreno') return `<span class="selo terreno">${esc(tl('selo_terreno'))}</span>`;
    if (p.status === 'atual') return `<span class="selo atual">${esc(tl('selo_atual'))}</span>`;
    return `<span class="selo pronto">${esc(tl('selo_pronto'))}</span>`;
  }

  const linkSeguro = u => /^https?:\/\//i.test(u || '') ? u : '';

  function htmlPredio(b, nivel) {
    const p = b.dados, H = nivel || 2;
    let h = `<header class="cab">${selo(p, b.prog)}<h${H} ${H === 2 ? 'id="painel-titulo"' : ''}>${ex(p.nome)}</h${H}>`;
    if (p.subtitulo) h += `<p class="sub">${ex(p.subtitulo)}</p>`;
    h += '</header>';
    const meta = [p.emissor, tx(p.local), tx(p.periodo), typeof p.horas === 'number' ? `${p.horas}h` : ''].filter(Boolean);
    if (meta.length) h += `<p class="meta">${meta.map(esc).join(' · ')}</p>`;
    if (p.descricao) h += `<p class="desc">${ex(p.descricao)}</p>`;
    if (p.novaFuncao) {
      const f = p.novaFuncao;
      h += `<section class="nova-funcao"><h${H + 1}><span aria-hidden="true">➜ </span>${esc(tl('nova_funcao'))}: ${ex(f.nome)}</h${H + 1}>` +
        `<p class="meta">${[f.detalhe, tx(f.desde)].filter(Boolean).map(esc).join(' · ')}</p>` +
        `<ul class="topicos">${(f.itens || []).map(x => `<li>${ex(x)}</li>`).join('')}</ul></section>`;
    }
    const link = linkSeguro(p.link);
    if (link) h += `<p><a class="botao pequeno link-cert" href="${esc(link)}" target="_blank" rel="noopener">${esc(tl(p.repositorios ? 'ver_perfil_github' : 'ver_certificado'))}</a></p>`;
    if (p.repositorios && p.repositorios.length) h += htmlRepositorios(p.repositorios, H);
    if (p.status === 'em_obra' && !p.continuo) {
      h += `<div class="barra" role="progressbar" aria-valuenow="${b.prog}" aria-valuemin="0" aria-valuemax="100"><div data-largura="${b.prog}"></div><span>${b.prog}%</span></div>`;
    }
    if (p.etapas && p.etapas.length) {
      h += `<h${H + 1}>${esc(tl('etapas'))}</h${H + 1}><ul class="etapas">` +
        p.etapas.map(e => `<li class="${e.feito ? 'feito' : ''}"><span class="caixinha" aria-hidden="true"></span>${ex(e.nome)}<span class="sr">${esc(tl(e.feito ? 'concluida' : 'pendente'))}</span></li>`).join('') +
        '</ul>';
    }
    if (p.explorando && p.explorando.length) {
      h += `<h${H + 1}>${esc(tl('ultimamente'))}</h${H + 1}><ul class="topicos">${p.explorando.map(x => `<li>${ex(x)}</li>`).join('')}</ul>`;
    }
    for (const l of p.listas || []) {
      h += `<h${H + 1}>${ex(l.titulo)}</h${H + 1}><ul class="topicos">${l.itens.map(x => `<li>${ex(x)}</li>`).join('')}</ul>`;
    }
    if (p.habilidades && p.habilidades.length) {
      const certs = Object.fromEntries((p.certificados || []).map(c => [c.id, c]));
      h += `<h${H + 1}>${esc(tl('habilidades'))}</h${H + 1}><div class="habilidades">`;
      for (const g of p.habilidades) {
        h += `<section class="grupo-hab"><h${H + 2}>${ex(g.grupo)}</h${H + 2}><ul>`;
        for (const hab of g.itens) {
          const provas = (hab.provas || []).map(id => certs[id]).filter(Boolean);
          const titulo = provas.length ? ` title="${esc(tl('comprovado_por'))}: ${provas.map(c => esc(tx(c.nome))).join(', ')}"` : '';
          h += `<li class="${provas.length ? 'comprovada' : ''}"${titulo}>${ex(hab.nome)}${provas.length ? ` <span class="carimbo" aria-label="${esc(tl('comprovado_por'))}: ${provas.map(c => esc(c.emissor)).join(', ')}">✓ ${provas.map(c => esc(c.emissor)).join(', ')}</span>` : ''}</li>`;
        }
        h += '</ul></section>';
      }
      h += '</div>';
    }
    if (p.certificados && p.certificados.length) {
      h += `<h${H + 1}>${esc(tl('certificados'))}</h${H + 1}><ul class="certificados">`;
      for (const c of p.certificados) {
        const link = linkSeguro(c.link);
        h += `<li><span class="cert-nome">${ex(c.nome)}</span><span class="cert-emissor">${esc(c.emissor)}</span>` +
          (link ? `<a class="botao pequeno" href="${esc(link)}" target="_blank" rel="noopener">${esc(tl('ver_certificado'))}</a>` : '') + '</li>';
      }
      h += '</ul>';
    }
    if (p.eventos && p.eventos.length) {
      h += `<h${H + 1}>${esc(tl('eventos'))}</h${H + 1}><ul class="topicos">${p.eventos.map(x => `<li>${ex(x)}</li>`).join('')}</ul>`;
    }
    if (p.materias && p.materias.length) {
      const h2 = Math.min(H + 2, 6), h3 = Math.min(H + 3, 6);
      h += `<h${H + 1}>${esc(tl('materias_destaque'))}</h${H + 1}><div class="materias">`;
      for (const g of p.materias) {
        h += `<section class="grupo-materias"><h${h2}>${ex(g.grupo)}</h${h2}><div class="quadros pequenos">` +
          g.itens.map(m => `<article class="quadro"><h${h3}>${ex(m)}</h${h3}></article>`).join('') +
          '</div></section>';
      }
      h += '</div>';
    }
    if (p.quadros && p.quadros.length) {
      h += `<h${H + 1}>${esc(tl('na_parede'))}</h${H + 1}><div class="quadros">` +
        p.quadros.map(q => `<article class="quadro"><h${H + 2}>${ex(q.titulo)}</h${H + 2}>${q.texto ? `<p>${ex(q.texto)}</p>` : ''}</article>`).join('') +
        '</div>';
    }
    return h;
  }

  // Um cartão por repositório, com a barra de linguagens do jeito que o GitHub mostra.
  // Lista como quem olha o prédio: do andar mais alto até o térreo.
  function htmlRepositorios(repos, H) {
    let h = `<h${H + 1}>${esc(tl('repositorios'))}</h${H + 1}><ul class="repos">`;
    repos.map((r, i) => [r, i]).reverse().forEach(([r, i]) => {
      const ls = linguagensDe(r);
      const url = linkSeguro(r.url), site = linkSeguro(r.site);
      h += `<li class="repo"><div class="repo-cab"><h${H + 2}>${esc(r.nome)}</h${H + 2}><span class="andar">${esc(tl(i ? 'andar_n' : 'terreo', { n: i }))}</span></div>`;
      if (r.descricao) h += `<p class="desc">${ex(r.descricao)}</p>`;
      if (ls.length) {
        h += `<div class="linguagens" role="img" aria-label="${esc(ls.map(l => `${l.nome} ${l.pct.toFixed(1)}%`).join(', '))}">` +
          ls.map(l => `<span data-largura="${l.pct.toFixed(2)}" data-cor="${l.cor}"></span>`).join('') + '</div>' +
          `<ul class="legenda" aria-hidden="true">${ls.map(l => `<li><span class="bolinha" data-cor="${l.cor}"></span><b>${esc(l.nome)}</b> ${l.pct.toFixed(1)}%</li>`).join('')}</ul>`;
      } else {
        h += `<p class="meta sem-linguagem">${esc(tl('sem_linguagem'))}</p>`;
      }
      const botoes = [];
      if (url) botoes.push(`<a class="botao pequeno" href="${esc(url)}" target="_blank" rel="noopener">${esc(tl('ver_no_github'))}</a>`);
      if (site) botoes.push(`<a class="botao pequeno" href="${esc(site)}" target="_blank" rel="noopener">${esc(tl('ver_site'))}</a>`);
      if (botoes.length) h += `<p class="links-linha">${botoes.join(' ')}</p>`;
      h += '</li>';
    });
    return h + '</ul>';
  }

  function htmlContato() {
    const c = DATA.dono.contato || {};
    const itens = [];
    if (linkSeguro(c.linkedin)) itens.push(`<li><a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></li>`);
    if (linkSeguro(c.github)) itens.push(`<li><a href="${esc(c.github)}" target="_blank" rel="noopener">GitHub</a></li>`);
    if (c.email) itens.push(`<li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`);
    return `<header class="cab"><h2 id="painel-titulo">${esc(tl('contato'))}</h2><p class="sub">${esc(DATA.dono.nome)} · ${ex(DATA.dono.titulo)}</p></header>` +
      (itens.length ? `<ul class="links">${itens.join('')}</ul>` : `<p class="desc">${esc(tl('contato_breve'))}</p>`);
  }

  function htmlVisitas() {
    const total = Visitas.total === null ? '' :
      `<div class="placar"><div><p class="numero">${Visitas.total}</p><p>${esc(tl('mural_visitas'))}</p></div>` +
      `<div class="amor"><p class="numero">♥ ${Curtidas.total || 0}</p><p>${esc(tl('mural_amores'))}</p></div></div>`;
    return `<header class="cab"><h2 id="painel-titulo">${esc(tl('mural'))}</h2></header>${total}<p class="desc">${esc(tl('mural_obrigado', { nome: nomeVisitante }))}</p>`;
  }

  function htmlLista() {
    const d = DATA.dono;
    let h = `<header class="cab"><h2 id="painel-titulo">${esc(d.nomeCompleto || d.nome)}</h2><p class="sub">${ex(d.titulo)}</p></header>`;
    if (d.local) h += `<p class="meta">${esc(d.local)}</p>`;
    if (d.resumo) h += `<h3 class="grupo">${esc(tl('sobre'))}</h3><p class="desc">${ex(d.resumo)}</p>`;
    const links = [['LinkedIn ↗', d.contato && d.contato.linkedin], ['GitHub ↗', d.contato && d.contato.github], [tl('codigo_curto'), d.contato && d.contato.repositorio]].filter(([, u]) => linkSeguro(u));
    if (links.length) h += `<p class="links-linha">${links.map(([n, u]) => `<a class="botao pequeno" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(' ')}</p>`;
    for (const tr of Mundo.trilhas) {
      const bs = tr.itens.filter(b => !b.terreno);
      if (!bs.length) continue;
      h += `<h3 class="grupo">${ex(tr.nome)}</h3>`;
      for (const b of bs) h += `<section class="secao">${htmlPredio(b, 4)}</section>`;
    }
    return h;
  }

  function htmlTrilha(tr) {
    let h = `<header class="cab"><span class="selo pronto">${esc(tl('selo_trilha'))}</span><h2 id="painel-titulo">${ex(tr.nome)}</h2></header><ul class="trilha">`;
    for (const b of tr.itens) {
      const sub = b.dados.subtitulo && b.dados.status !== 'terreno' ? ' · ' + ex(b.dados.subtitulo) : '';
      h += `<li><button type="button" class="item-trilha" data-predio="${Mundo.predios.indexOf(b)}"><b>${ex(b.dados.nome)}${sub}</b><span>${esc(rotuloStatus(b))}</span></button></li>`;
    }
    return h + '</ul>';
  }

  conteudo.addEventListener('click', e => {
    const bt = e.target.closest('[data-predio]');
    if (!bt) return;
    const b = Mundo.predios[Number(bt.dataset.predio)];
    fecharPainel();
    irAte(b);
  });

  function htmlComputador() {
    const c = DATA.dono.contato || {};
    const linkedin = linkSeguro(c.linkedin);
    const amou = Curtidas.amou();
    const total = Curtidas.total === null ? '' : `<p class="numero">♥ ${Curtidas.total}</p>`;
    return `<header class="cab"><h2 id="painel-titulo">${esc(tl('computador_titulo'))}</h2></header>` +
      `<section class="acao amor">${total}<p class="desc">${esc(amou ? tl('ja_amou', { nome: nomeVisitante }) : tl('computador_intro'))}</p>` +
      (amou ? '' : `<button type="button" class="botao grande coracao" data-acao="amar">♥ ${esc(tl('amei'))}</button>`) + '</section>' +
      `<section class="acao bug"><h3>🐞 ${esc(tl('bug'))}</h3><p class="desc">${esc(tl('bug_texto'))}</p>` +
      (linkedin ? `<a class="botao" href="${esc(linkedin)}" target="_blank" rel="noopener">${esc(tl('bug_link'))}</a>` : `<p class="desc">${esc(tl('contato_breve'))}</p>`) + '</section>' +
      (linkSeguro(c.repositorio) ? `<section class="acao codigo"><h3>💻 ${esc(tl('codigo'))}</h3><p class="desc">${esc(tl('codigo_texto'))}</p><a class="botao" href="${esc(c.repositorio)}" target="_blank" rel="noopener">${esc(tl('codigo_link'))}</a></section>` : '');
  }
  conteudo.addEventListener('click', e => {
    if (e.target.closest('[data-acao="amar"]')) amar();
  });

  function abrir(alvo) {
    if (alvo.tipo === 'predio' && alvo.obra) iniciarConversa(alvo);
    else if (alvo.tipo === 'predio') abrirConteudo(() => htmlPredio(alvo));
    else if (alvo.clicavel === 'contato') abrirConteudo(htmlContato);
    else if (alvo.clicavel === 'computador') abrirConteudo(htmlComputador);
    else if (alvo.clicavel === 'visitas') abrirConteudo(htmlVisitas);
    else if (alvo.clicavel === 'trilha') abrirConteudo(() => htmlTrilha(alvo.trilha));
  }

  // ---------- conversa com o dono nas obras ----------
  // Uma fala por balão; o visitante avança com clique, Enter ou espaço.
  const conversa = $('conversa'), falaEl = $('conversa-fala'), seta = $('cv-seguir');
  const botoesFim = $('conversa-botoes');
  const retratoCv = $('retrato'), retratoCtx = retratoCv.getContext('2d'), retratoImg = $('retrato-img');
  const conv = { predio: null, falas: [], i: 0, mostrado: 0, t: 0 };
  $('conversa-nome').textContent = DATA.dono.nome;
  const retratos = [].concat(DATA.dono.retrato || []).filter(Boolean);
  if (retratos.length) {
    retratos.forEach(src => { const im = new Image(); im.src = src; });
    retratoImg.style.backgroundImage = `url("${retratos[0]}")`;
    retratoImg.classList.remove('oculto');
    retratoCv.classList.add('oculto');
    retratoImg.parentElement.classList.add('com-foto');
  }
  let retratoAtual = 0;
  const conversaAberta = () => !conversa.classList.contains('oculto');

  function visitasAnteriores(b) {
    try { return Number(localStorage.getItem('conversa:' + b.dados.id) || 0); } catch (e) { return 0; }
  }
  function marcarVisita(b) {
    try { localStorage.setItem('conversa:' + b.dados.id, String(visitasAnteriores(b) + 1)); } catch (e) { /* navegação privada */ }
  }

  function montarFalas(b, voltou) {
    const vars = { nome: nomeVisitante, obra: tx(b.dados.nome), p: b.prog };
    const proprias = voltou ? b.dados.falaRetorno : b.dados.fala;
    const base = proprias ? [].concat(tx(proprias)) : tl(voltou ? 'fala_retorno' : 'fala_primeira');
    const falas = Tema.fala ? base.concat(tl(Tema.fala)) : base;
    return falas.map(s => preencher(s, vars));
  }

  function mostrarFala(i) {
    conv.i = i;
    conv.mostrado = 0;
    falaEl.textContent = '';
    falaEl.setAttribute('aria-label', conv.falas[i]);
    const ultima = i === conv.falas.length - 1;
    botoesFim.classList.toggle('invisivel', !ultima);
    seta.classList.add('oculto');
  }

  function iniciarConversa(b) {
    conv.predio = b;
    conv.voltou = visitasAnteriores(b) > 0;
    conv.falas = montarFalas(b, conv.voltou);
    conv.t = 0;
    retratoAtual = -1;
    marcarVisita(b);
    mostrarFala(0);
    if (b.trab.modo !== 'falando') b.trab.modo = 'indo';
    conversa.classList.remove('oculto');
    teclas.clear();
    jog.rota = [];
    seta.focus();
  }

  function reiniciarFalaAtual() {
    if (!conv.predio) return;
    conv.falas = montarFalas(conv.predio, conv.voltou);
    mostrarFala(Math.min(conv.i, conv.falas.length - 1));
  }

  function avancarConversa() {
    const texto = conv.falas[conv.i];
    if (conv.mostrado < texto.length) {
      conv.mostrado = texto.length;
      falaEl.textContent = texto;
      return;
    }
    if (conv.i < conv.falas.length - 1) mostrarFala(conv.i + 1);
  }

  function fecharConversa(verProgresso) {
    const b = conv.predio;
    conversa.classList.add('oculto');
    if (b) b.trab.modo = 'voltando';
    conv.predio = null;
    if (verProgresso && b) abrirConteudo(() => htmlPredio(b));
    else cv.focus();
  }

  function atualizarConversa(dt, tempo) {
    if (!conversaAberta()) return;
    conv.t += dt;
    const texto = conv.falas[conv.i];
    const chegou = conv.predio && conv.predio.trab.modo === 'falando';
    if ((chegou || conv.t > 1.5 || conv.i > 0) && conv.mostrado < texto.length) {
      // pausa curta depois de pontuação deixa a fala mais natural
      const anterior = texto[Math.floor(conv.mostrado) - 1];
      const vel = /[.!?…]/.test(anterior || '') ? 8 : /[,:]/.test(anterior || '') ? 16 : 38;
      conv.mostrado = Math.min(texto.length, conv.mostrado + dt * vel);
      falaEl.textContent = texto.slice(0, Math.floor(conv.mostrado));
    }
    const completa = conv.mostrado >= texto.length;
    const ultima = conv.i === conv.falas.length - 1;
    seta.classList.toggle('oculto', !completa || ultima);
    if (completa && ultima && document.activeElement === seta) $('cv-ver').focus();
    const falando = conv.mostrado > 0 && !completa;
    const boca = falando && Math.floor(tempo * 9) % 2 === 1 ? 1 : 0;
    const piscar = (tempo % 4) < 0.15;
    if (retratos.length) {
      const i = Math.floor(conv.t / 1.6) % retratos.length;
      if (i !== retratoAtual) { retratoAtual = i; retratoImg.style.backgroundImage = `url("${retratos[i]}")`; }
    } else pintarRetrato(retratoCtx, DATA.dono.visual, boca, piscar);
  }

  $('conversa-texto').addEventListener('click', e => { if (!e.target.closest('#conversa-botoes')) avancarConversa(); });
  seta.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); avancarConversa(); } });
  $('cv-ver').addEventListener('click', () => fecharConversa(true));
  $('cv-fechar').addEventListener('click', () => fecharConversa(false));

  // ---------- entrada ----------
  const MAPA_TECLAS = {
    arrowup: [-1, -1], w: [-1, -1], arrowdown: [1, 1], s: [1, 1],
    arrowleft: [-1, 1], a: [-1, 1], arrowright: [1, -1], d: [1, -1]
  };

  addEventListener('keydown', e => {
    if (!jogando) return;
    if (painelAberto()) { if (e.key === 'Escape') fecharPainel(); return; }
    if (conversaAberta()) {
      if (e.key === 'Escape') fecharConversa(false);
      else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) { avancarConversa(); e.preventDefault(); }
      return;
    }
    if (e.target.closest && e.target.closest('input, select, textarea, button, a')) return;
    const k = e.key.toLowerCase();
    if (k === '+' || k === '=') { zoom(1); e.preventDefault(); return; }
    if (k === '-' || k === '_') { zoom(-1); e.preventDefault(); return; }
    if (MAPA_TECLAS[k]) { teclas.add(k); jog.rota = []; jog.alvo = null; e.preventDefault(); }
    if ((k === 'e' || k === 'enter' || k === ' ') && perto) { abrir(perto); e.preventDefault(); }
  });
  addEventListener('keyup', e => teclas.delete(e.key.toLowerCase()));
  addEventListener('blur', () => teclas.clear());

  function telaParaMundo(cx, cy) {
    const r = cv.getBoundingClientRect();
    return [((cx - r.left) * DPR) / S + cam.x, ((cy - r.top) * DPR) / S + cam.y];
  }

  function alvoEm(wx, wy) {
    for (const o of Mundo.objetos) {
      if (!o.clicavel) continue;
      const [sx, sy] = iso(o.tx + 0.5, o.ty + 0.5);
      if (wx > sx - 14 && wx < sx + 14 && wy > sy - 32 && wy < sy + 2) return o;
    }
    {
      const [ex, ey] = iso(Hebe.x, Hebe.y);
      if (wx > ex - 10 && wx < ex + 10 && wy > ey - 14 && wy < ey + 3) return Hebe;
    }
    let achado = null;
    for (const b of Mundo.predios) {
      if (dentroDoPoligono(wx, wy, silhueta(b)) && (!achado || compararProfundidade(b, achado) > 0)) achado = b;
    }
    return achado;
  }

  function silhueta(b) {
    const l = b.lote, h = b.alturaClique;
    const W = iso(l.x0, l.y1), S2 = iso(l.x1, l.y1), E = iso(l.x1, l.y0), N = iso(l.x0, l.y0);
    return [W, S2, E, subir(E, h), subir(N, h + b.RH * 0.5), subir(W, h)];
  }
  function dentroDoPoligono(x, y, pts) {
    let d = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d;
    }
    return d;
  }

  function pontoDeEntrada(alvo) {
    if (alvo.tipo === 'predio') return alvo.ent;
    return { x: alvo.tx + 0.5, y: alvo.ty + 1.5 };
  }

  function irAte(alvo) {
    const e = pontoDeEntrada(alvo);
    if (Math.hypot(e.x - jog.x, e.y - jog.y) < 1.3) { abrir(alvo); return; }
    const rota = buscarCaminho(jog.x, jog.y, e.x, e.y);
    if (!rota) { abrir(alvo); return; }
    jog.rota = rota;
    jog.alvo = alvo;
    marcador = { x: e.x, y: e.y, t: 0 };
  }

  function clicar(cx, cy) {
    if (!jogando || painelAberto()) return;
    if (conversaAberta()) fecharConversa(false);
    const [wx, wy] = telaParaMundo(cx, cy);
    const alvo = alvoEm(wx, wy);
    if (alvo === Hebe) { latir(); return; }
    if (alvo) { irAte(alvo); return; }
    const tx = (wx / HW + wy / HH) / 2, ty = (wy / HH - wx / HW) / 2;
    const rota = buscarCaminho(jog.x, jog.y, tx, ty);
    if (rota) {
      if (rota.length && posicaoLivre(tx, ty)) rota[rota.length - 1] = { x: tx, y: ty };
      jog.rota = rota;
      jog.alvo = null;
      marcador = { x: tx, y: ty, t: 0 };
    }
  }

  // ---------- zoom ----------
  function zoom(d) {
    const antes = S;
    zoomNivel += d;
    redimensionar();
    if (S !== antes) { sobre = null; }
  }
  $('b-zoom-mais').addEventListener('click', () => zoom(1));
  $('b-zoom-menos').addEventListener('click', () => zoom(-1));
  let rodaAcumulada = 0;
  cv.addEventListener('wheel', e => {
    e.preventDefault();
    rodaAcumulada += e.deltaY;
    if (Math.abs(rodaAcumulada) >= 60) { zoom(rodaAcumulada < 0 ? 1 : -1); rodaAcumulada = 0; }
  }, { passive: false });

  // toque e mouse: clique no soltar, pinça com dois dedos
  const ponteiros = new Map();
  let pinca = null, arrastou = false;
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    arrastou = false;
    if (ponteiros.size === 2) {
      const [a, b] = [...ponteiros.values()];
      pinca = { dist: Math.hypot(a.x - b.x, a.y - b.y) };
    }
  });
  cv.addEventListener('pointermove', e => {
    const p = ponteiros.get(e.pointerId);
    if (p) {
      p.x = e.clientX; p.y = e.clientY;
      if (Math.hypot(p.x - p.x0, p.y - p.y0) > 10) arrastou = true;
      if (pinca && ponteiros.size === 2) {
        const [a, b] = [...ponteiros.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist / pinca.dist > 1.25) { zoom(1); pinca.dist = dist; }
        else if (dist / pinca.dist < 0.8) { zoom(-1); pinca.dist = dist; }
      }
    }
    if (!jogando || e.pointerType === 'touch') return;
    const [wx, wy] = telaParaMundo(e.clientX, e.clientY);
    sobre = alvoEm(wx, wy);
    cv.style.cursor = sobre ? 'pointer' : 'default';
  });
  const soltar = e => {
    const p = ponteiros.get(e.pointerId);
    ponteiros.delete(e.pointerId);
    if (!p) return;
    if (pinca) { if (ponteiros.size === 0) pinca = null; return; }
    if (!arrastou && e.type === 'pointerup') clicar(e.clientX, e.clientY);
  };
  cv.addEventListener('pointerup', soltar);
  cv.addEventListener('pointercancel', soltar);

  // ---------- atualização ----------
  const VEL = 3.4;

  function atualizar(dt) {
    let dx = 0, dy = 0;
    for (const k of teclas) { const v = MAPA_TECLAS[k]; if (v) { dx += v[0]; dy += v[1]; } }
    let seguindo = false;
    if (!dx && !dy && jog.rota.length) {
      const p = jog.rota[0];
      const ddx = p.x - jog.x, ddy = p.y - jog.y, dist = Math.hypot(ddx, ddy);
      if (dist < 0.1) {
        jog.rota.shift();
        if (!jog.rota.length && jog.alvo) { const a = jog.alvo; jog.alvo = null; abrir(a); }
      } else { dx = ddx; dy = ddy; seguindo = true; }
    }
    const len = Math.hypot(dx, dy);
    jog.andando = len > 0;
    if (jog.andando) {
      let passo = VEL * dt;
      if (seguindo) passo = Math.min(passo, len);
      const nx = jog.x + dx / len * passo, ny = jog.y + dy / len * passo;
      const ax = jog.x, ay = jog.y;
      if (posicaoLivre(nx, jog.y)) jog.x = nx;
      if (posicaoLivre(jog.x, ny)) jog.y = ny;
      const movido = Math.hypot(jog.x - ax, jog.y - ay);
      if (seguindo && movido < passo * 0.2) {
        jog.travado += dt;
        if (jog.travado > 0.4) {
          jog.rota = [];
          if (jog.alvo) { const a = jog.alvo; jog.alvo = null; abrir(a); }
        }
      } else jog.travado = 0;
      const u = dx - dy, v = dx + dy;
      if (Math.abs(u) > Math.abs(v) * 1.5) { jog.vista = 'lado'; jog.flip = u < 0; }
      else { jog.vista = v < 0 ? 'costas' : 'frente'; jog.flip = u < 0; }
      jog.anim += dt * 9;
      jog.passo = Math.floor(jog.anim) % 4;
    } else {
      jog.passo = 0;
    }

    perto = null;
    for (const b of Mundo.predios) if (Math.hypot(b.ent.x - jog.x, b.ent.y - jog.y) < 1.3) perto = b;
    for (const o of Mundo.objetos) {
      if (o.clicavel && Math.hypot(o.tx + 0.5 - jog.x, o.ty + 1.5 - jog.y) < 1.1) perto = o;
    }

    if (marcador) { marcador.t += dt; if (marcador.t > 1.2 || !jog.rota.length) marcador = null; }
    atualizarDica();
  }

  let dicaAtual = '';
  function atualizarDica() {
    let txt;
    if (perto) {
      const nome = perto.tipo === 'predio' ? tx(perto.dados.nome) : perto.chave ? tl(perto.chave) : tx(perto.nome);
      txt = tl(toque ? 'dica_perto_toque' : 'dica_perto', { nome });
    } else {
      txt = tl(toque ? 'dica_toque' : 'dica');
    }
    if (txt !== dicaAtual) { $('dica').textContent = txt; dicaAtual = txt; }
  }

  // ---------- desenho ----------
  const NUVENS = [[0, 40, 70, 24], [520, 260, 90, 30], [980, 120, 60, 20], [1400, 380, 80, 26]];
  const semMovimento = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BORBOLETAS = [[9, 13, '#f2f2f2'], [27, 9, '#f5d33f'], [12, 26, '#f2f2f2'], [29, 29, '#f5a3c0']];

  function desenhar(t) {
    const [px, py] = iso(jog.x, jog.y);
    cam.x = Math.round(px - VW / 2);
    cam.y = Math.round(py - 16 - VH / 2);

    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.fillStyle = '#2d6a78';
    lc.fillRect(0, 0, VW, VH);
    lc.setTransform(1, 0, 0, 1, -cam.x, -cam.y);

    // ondas no mar ao redor
    for (let y = Math.floor(cam.y / 24) * 24; y < cam.y + VH; y += 24) {
      for (let x = Math.floor(cam.x / 40) * 40; x < cam.x + VW; x += 40) {
        const off = ((x * 7 + y * 13) % 40 + 40) % 40;
        const f = (t * 0.6 + off / 40) % 1;
        if (f < 0.5) ret(lc, x + off * 0.5 + f * 6, y + (off % 24), 4, 1, '#3f8291');
      }
    }

    lc.drawImage(Mundo.chao, -Mundo.GX, 0);

    for (const [x, y, s] of Mundo.agua) {
      const f = (t * 0.7 + s * 10) % 3;
      if (f < 1) {
        const [sx, sy] = iso(x + 0.3 + s * 0.4, y + 0.5);
        ret(lc, sx - 2 + Math.round(f * 3), sy, 3, 1, '#bfe6f5');
      }
    }

    if (marcador) {
      const [mx, my] = iso(marcador.x, marcador.y);
      const a = 1 - marcador.t / 1.2, r = 3 + Math.round(marcador.t * 3);
      lc.globalAlpha = a;
      linha(lc, mx - r * 2, my, mx, my - r, '#fff3b0');
      linha(lc, mx, my - r, mx + r * 2, my, '#fff3b0');
      linha(lc, mx + r * 2, my, mx, my + r, '#fff3b0');
      linha(lc, mx, my + r, mx - r * 2, my, '#fff3b0');
      lc.globalAlpha = 1;
    }

    const R = [];
    const lista = [];
    for (const o of Mundo.objetos) {
      if (o.tipo === 'predio') {
        const q = o.bbox;
        if (q.x1 < cam.x || q.x0 > cam.x + VW || q.y1 < cam.y || q.y0 > cam.y + VH) continue;
      } else {
        const [sx, sy] = iso(o.tx + 0.5, o.ty + 0.5);
        if (sx < cam.x - 30 || sx > cam.x + VW + 30 || sy < cam.y - 10 || sy > cam.y + VH + 50) continue;
      }
      lista.push(o);
    }
    const eu = { tipo: 'jogador', x0: jog.x - 0.2, x1: jog.x + 0.2, y0: jog.y - 0.2, y1: jog.y + 0.2 };
    lista.push(eu);
    lista.push(Object.assign(Hebe, { tipo: 'cachorro', x0: Hebe.x - 0.2, x1: Hebe.x + 0.2, y0: Hebe.y - 0.2, y1: Hebe.y + 0.2 }));
    lista.sort(compararProfundidade);

    for (const o of lista) {
      if (o.tipo === 'predio') desenharPredio(lc, o, t, R, particulas, DATA.dono);
      else if (o.tipo === 'cachorro') desenharHebe(lc, t, R);
      else if (o.tipo === 'jogador') {
        if (visual) {
          const pz = pulo > 0 ? Math.round(Math.sin((1 - pulo / 0.6) * Math.PI) * 7) : 0;
          if (pz) elipse(lc, px, py, 5 - pz / 3, 2, 'rgba(25,45,15,0.2)');
          desenharPersonagem(lc, px, py - pz, visual, { vista: pz ? 'frente' : jog.vista, flip: jog.flip, passo: pz ? 0 : jog.passo });
          R.push({ x: px, y: py - 30 - pz, texto: nomeVisitante, tipo: 'nome' });
          if (balaoAmor > 0) R.push({ x: px, y: py - 44 - pz, texto: tl('obrigado_amor'), tipo: 'balao' });
        }
      } else desenharObjeto(lc, o, t, R);
    }

    for (const p of particulas) {
      if (p.vida < 0) continue;
      lc.globalAlpha = Math.max(0, 1 - p.vida / p.max);
      if (p.forma === 'coracao') {
        const x = Math.round(p.x), y = Math.round(p.y);
        ret(lc, x - 2, y - 1, 2, 1, p.cor); ret(lc, x + 1, y - 1, 2, 1, p.cor);
        ret(lc, x - 2, y, 5, 1, p.cor); ret(lc, x - 1, y + 1, 3, 1, p.cor); ret(lc, x, y + 2, 1, 1, p.cor);
      } else ret(lc, p.x, p.y, p.tam, p.tam, p.cor);
    }
    lc.globalAlpha = 1;

    if (!Tema.semBorboletas) for (const [bx, by, cor] of BORBOLETAS) {
      const [sx, sy] = iso(bx + Math.sin(t * 0.3 + bx) * 1.5, by + Math.cos(t * 0.23 + by) * 1.5);
      const x = sx, y = sy - 10 + Math.sin(t * 3 + bx) * 3;
      if (Math.floor(t * 9 + bx) % 2) { ret(lc, x - 2, y, 2, 2, cor); ret(lc, x + 1, y, 2, 2, cor); }
      else { ret(lc, x - 1, y, 1, 2, cor); ret(lc, x + 1, y, 1, 2, cor); }
      ret(lc, x, y, 1, 2, '#3b2a20');
    }

    lc.globalAlpha = Tema.natal ? 0.025 : 0.07;
    for (const [ox, oy, rx, ry] of NUVENS) {
      const x = ((ox + t * 6) % 1800) - 800, y = oy;
      elipse(lc, x, y, rx, ry, '#0b1f10');
      elipse(lc, x + rx * 0.6, y - 6, rx * 0.6, ry * 0.7, '#0b1f10');
    }
    lc.globalAlpha = 1;

    if (Tema.nome) {
      lc.setTransform(1, 0, 0, 1, 0, 0);
      desenharCeu(lc, VW, VH, t, semMovimento);
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(baixa, 0, 0, VW * S, VH * S);
    desenharRotulos(R);
  }

  function fonte(px, peso) { return `${peso || 600} ${Math.round(px)}px "Pixelify Sans", monospace`; }

  function desenharRotulos(R) {
    const fs = Math.max(15 * DPR, S * 5);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // o canvas não obedece ao CSS: um separador invisível depois do "f" impede a ligadura quebrada da fonte
    const semLiga = t => typeof t === 'string' ? t.replace(/f(?=[filt])/g, 'f‌') : t;
    for (const r0 of R) {
      const r = Object.assign({}, r0, { texto: semLiga(r0.texto), sub: semLiga(r0.sub) });
      const x = Math.round((r.x - cam.x) * S), y = Math.round((r.y - cam.y) * S);
      if (x < -300 || x > cv.width + 300 || y < -80 || y > cv.height + 80) continue;
      if (S <= 1 && r.tipo !== 'predio' && r.tipo !== 'balao') continue;
      if (r.tipo === 'balao') {
        ctx.font = fonte(fs * 0.85);
        const w = ctx.measureText(r.texto).width + fs * 0.8, h = fs * 1.3, b = Math.max(2, Math.round(fs * 0.12));
        ctx.fillStyle = '#2b1a10';
        ctx.fillRect(x - w / 2 - b, y - h / 2 - b, w + 2 * b, h + 2 * b);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - w / 2, y - h / 2, w, h);
        ctx.fillStyle = '#2b1a10';
        ctx.fillText(r.texto, x, y);
      } else if (r.tipo === 'nome' || r.tipo === 'dono' || r.tipo === 'pet') {
        ctx.font = fonte(fs * (r.tipo === 'pet' ? 0.75 : 0.9));
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(3, fs * 0.28);
        ctx.strokeStyle = '#2b1a10';
        ctx.strokeText(r.texto, x, y);
        ctx.fillStyle = r.tipo === 'dono' ? '#ffe36b' : r.tipo === 'pet' ? '#ffd6e4' : '#ffffff';
        ctx.fillText(r.texto, x, y);
      } else if (r.tipo === 'faixa') {
        faixa(x, y, r.texto, fs, r.cor, r.predio === sobre || r.predio === perto, r.largura * S);
      } else {
        const alvo = r.predio || r.objeto;
        const destaque = alvo && (alvo === sobre || alvo === perto);
        if (r.soDestaque && !destaque) continue;
        placa(x, y, r.texto, S <= 1 ? '' : r.sub, fs * (r.tipo === 'objeto' ? 0.85 : 1), destaque);
      }
    }
  }

  // Faixa de pano na frente do telhado, inclinada como a fachada (a fachada desce meio pixel a cada pixel andado)
  // Faixa de pano na frente do telhado, inclinada como a fachada (a fachada desce meio pixel a cada pixel andado).
  // Nome comprido quebra em duas linhas para não passar muito da largura do prédio.
  function faixa(x, y, texto, fs, cor, destaque, maxW) {
    fs *= 0.9;
    ctx.font = fonte(fs);
    const pad = fs * 0.6;
    let linhas = [texto];
    if (ctx.measureText(texto).width + pad * 2 > maxW && texto.includes(' ')) {
      const ps = texto.split(' ');
      let melhor = null;
      for (let i = 1; i < ps.length; i++) {
        const l = [ps.slice(0, i).join(' '), ps.slice(i).join(' ')];
        const larg = Math.max(...l.map(t => ctx.measureText(t).width));
        if (!melhor || larg < melhor.larg) melhor = { l, larg };
      }
      linhas = melhor.l;
    }
    const tw = Math.max(...linhas.map(t => ctx.measureText(t).width));
    const esc = Math.max(0.75, Math.min(1, (maxW - pad * 2) / tw));
    fs *= esc;
    ctx.font = fonte(fs);
    const w = Math.round(tw * esc + pad * 2), lh = fs * 1.05, h = Math.round(fs * 0.4 + lh * linhas.length);
    const b = Math.max(2, Math.round(S * 0.6)), corte = Math.round(Math.min(h, fs * 1.35) * 0.35);
    ctx.save();
    ctx.setTransform(1, 0.5, 0, 1, x, y);
    const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
    const pano = (d, cor) => {
      ctx.fillStyle = cor;
      ctx.beginPath();
      ctx.moveTo(x0 - corte + d, y0 + d); ctx.lineTo(x1 + corte - d, y0 + d);
      ctx.lineTo(x1 + d * 0.5, 0); ctx.lineTo(x1 + corte - d, y1 - d);
      ctx.lineTo(x0 - corte + d, y1 - d); ctx.lineTo(x0 - d * 0.5, 0);
      ctx.closePath(); ctx.fill();
    };
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x0 + b, y0 + b, w, h);
    pano(0, destaque ? '#f2c230' : tom(cor, -0.35));
    pano(b, destaque ? '#fff4cf' : '#f6e3b4');
    ctx.fillStyle = tom(cor, -0.1);
    ctx.fillRect(x0, y1 - b * 2, w, b);
    ctx.fillStyle = '#3b2414';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    linhas.forEach((t, i) => ctx.fillText(t, 0, (i - (linhas.length - 1) / 2) * lh - b * 0.5));
    ctx.restore();
  }

  function placa(x, y, texto, sub, fs, destaque) {
    ctx.font = fonte(fs);
    const w1 = ctx.measureText(texto).width;
    let w2 = 0;
    if (sub) { ctx.font = fonte(fs * 0.85, 400); w2 = ctx.measureText(sub).width; }
    const pad = fs * 0.55;
    const w = Math.round(Math.max(w1, w2) + pad * 2);
    const h = Math.round(fs * 1.25 + (sub ? fs * 0.95 : 0) + pad * 0.6);
    const x0 = Math.round(x - w / 2), y0 = Math.round(y - h);
    const b = Math.max(2, Math.round(S * 0.7));
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x0 + b, y0 + b, w, h);
    ctx.fillStyle = destaque ? '#f2c230' : '#6b3a1e';
    ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = destaque ? '#fff4cf' : '#f6e3b4';
    ctx.fillRect(x0 + b, y0 + b, w - 2 * b, h - 2 * b);
    ctx.fillStyle = destaque ? '#f2c230' : '#6b3a1e';
    ctx.beginPath();
    ctx.moveTo(x - b * 2, y0 + h);
    ctx.lineTo(x + b * 2, y0 + h);
    ctx.lineTo(x, y0 + h + b * 2);
    ctx.fill();
    ctx.fillStyle = '#3b2414';
    ctx.font = fonte(fs);
    ctx.fillText(texto, x, y0 + pad * 0.3 + fs * 0.7);
    if (sub) {
      ctx.fillStyle = '#7a5230';
      ctx.font = fonte(fs * 0.85, 400);
      ctx.fillText(sub, x, y0 + pad * 0.3 + fs * 1.25 + fs * 0.45);
    }
  }

  // ---------- laço ----------
  let anterior = performance.now();
  function quadro(agora) {
    const dt = Math.min(0.05, (agora - anterior) / 1000);
    anterior = agora;
    const t = agora / 1000;
    if (jogando && !painelAberto() && !conversaAberta()) atualizar(dt);
    for (const b of Mundo.predios) if (b.obra) atualizarTrabalhador(b, t, dt);
    atualizarHebe(dt, t, jog, particulas);
    atualizarConversa(dt, t);
    if (pulo > 0) pulo = Math.max(0, pulo - dt);
    if (balaoAmor > 0) balaoAmor -= dt;
    for (let i = particulas.length - 1; i >= 0; i--) {
      const p = particulas[i];
      p.vida += dt;
      if (p.vida > p.max) { particulas.splice(i, 1); continue; }
      if (p.vida < 0) continue;
      if (p.forma === 'coracao') p.vx *= 0.96;
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    desenhar(t);
    if (!criador.classList.contains('oculto')) desenharPreview(t);
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
  aplicarIdioma();
  $('c-nome').focus();
})();
