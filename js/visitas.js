'use strict';

// Visitas, curtidas e a conexão com o Supabase.
// Sem configuração em js/config.js, tudo funciona só localmente e os totais aparecem como "em breve".

const Backend = {
  ativo() {
    const c = window.SUPABASE || {};
    return /^https:\/\/[\w-]+\.supabase\.co$/.test((c.url || '').replace(/\/$/, '')) && !!c.chave;
  },

  async pedir(caminho, corpo, prefer) {
    const c = window.SUPABASE;
    const r = await fetch(c.url.replace(/\/$/, '') + '/rest/v1/' + caminho, {
      method: 'POST',
      headers: {
        apikey: c.chave,
        // chaves antigas (anon, em formato JWT) também vão no Authorization; as novas (sb_publishable_) só no apikey
        ...(/^eyJ/.test(c.chave) ? { Authorization: 'Bearer ' + c.chave } : {}),
        'Content-Type': 'application/json',
        ...(prefer ? { Prefer: prefer } : {})
      },
      body: JSON.stringify(corpo || {})
    });
    if (!r.ok) throw new Error('Supabase ' + r.status);
    return r.status === 204 ? null : r.json();
  }
};

// Identificador anônimo deste navegador, para contar pessoas e não cliques.
function idVisitante() {
  try {
    let id = localStorage.getItem('visitante-id');
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16));
      localStorage.setItem('visitante-id', id);
    }
    return id;
  } catch (e) {
    return null;
  }
}

const Visitas = {
  total: null,

  texto() {
    return this.total === null ? tl('em_breve') : tl(this.total === 1 ? 'visitantes_1' : 'visitantes', { n: this.total });
  },

  registrar(visitante) {
    try {
      localStorage.setItem('visitante', JSON.stringify(visitante));
    } catch (e) { /* navegação privada */ }
    const id = idVisitante();
    if (!Backend.ativo() || !id) return;
    Backend.pedir('visitas', {
      visitante: id,
      nome: String(visitante.nome || '').slice(0, 20),
      origem: String(visitante.origem || '').slice(0, 20),
      idioma: visitante.idioma === 'en' ? 'en' : 'pt'
    }, 'return=minimal').then(() => Contadores.carregar()).catch(() => {});
  },

  carregarLocal() {
    try {
      return JSON.parse(localStorage.getItem('visitante') || 'null');
    } catch (e) {
      return null;
    }
  }
};

// "Amei": cada visitante pode amar uma vez.
const Curtidas = {
  total: null,
  efeito: 0, // momento da última curtida, para animar a tela do computador

  amou() {
    try { return localStorage.getItem('amei') === '1'; } catch (e) { return false; }
  },

  amar() {
    if (this.amou()) return false;
    try { localStorage.setItem('amei', '1'); } catch (e) { /* navegação privada */ }
    if (this.total !== null) this.total++;
    this.efeito = performance.now() / 1000;
    const id = idVisitante();
    if (Backend.ativo() && id) {
      // curtida repetida volta como conflito (409) e é ignorada no catch
      Backend.pedir('curtidas', { visitante: id }, 'return=minimal')
        .then(() => Contadores.carregar()).catch(() => {});
    }
    return true;
  },

  texto() {
    if (this.total !== null) return tl(this.total === 1 ? 'amaram_1' : 'amaram', { n: this.total });
    return this.amou() ? tl('voce_amou') : tl('deixe_amor');
  }
};

const Contadores = {
  async carregar() {
    if (!Backend.ativo()) return;
    try {
      const r = await Backend.pedir('rpc/contadores');
      if (r && typeof r.visitas === 'number') Visitas.total = r.visitas;
      if (r && typeof r.curtidas === 'number') Curtidas.total = r.curtidas;
      document.dispatchEvent(new CustomEvent('contadores'));
    } catch (e) { /* sem conexão: continua mostrando "em breve" */ }
  }
};

Contadores.carregar();
