(() => { const src = String.raw`(function () {
const NF = {}; const esp = (ms) => new Promise((r) => setTimeout(r, ms));
NF._frame = () => { const f = document.querySelector('iframe[src*="notaFiscalCompra"]'); if (!f) throw new Error('iframe notaFiscalCompra não encontrado'); return f; };
NF._doc = () => NF._frame().contentDocument; NF._win = () => NF._frame().contentWindow; NF._jq = () => NF._win().jQuery;
NF._clique = (el) => { if (!el) return false; const win = NF._win(); const r = el.getBoundingClientRect(); ['mousedown', 'mouseup', 'click'].forEach((t) => el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: win, clientX: r.left + 5, clientY: r.top + 5 }))); return true; };
NF._dbl = (el) => { const win = NF._win(); const r = el.getBoundingClientRect(); ['mousedown', 'mouseup', 'click', 'dblclick'].forEach((t) => el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: win, clientX: r.left + 5, clientY: r.top + 5 }))); };
NF._setValor = (el, v, kd) => { Object.getOwnPropertyDescriptor(el.ownerDocument.defaultView.HTMLInputElement.prototype, 'value').set.call(el, v); const $ = NF._jq(); if (kd) { $(el).trigger('keydown'); $(el).trigger('keypress'); } $(el).trigger('change'); $(el).trigger('blur'); };
NF.abrirFiltro = () => { const d = NF._doc(); const p = d.querySelector('.panel-group'); if (p && getComputedStyle(p).display === 'none') { const t = d.querySelector('i.icone-direcao'); if (t) t.click(); } };
NF.buscarPorNumero = (n) => { NF.abrirFiltro(); const d = NF._doc(); NF._setValor(d.getElementById('numeroDocumento'), String(n)); d.getElementById('botaoPesquisar').click(); };
NF.abrirNota = (n) => { const t = Array.from(NF._doc().querySelectorAll('#gridNotaFiscalCompra tbody tr[role=row]')).find((r) => r.innerText.includes(String(n))); if (!t) return false; NF._dbl(t.querySelector('td')); return true; };
NF.listarNotasNaGrid = () => Array.from(NF._doc().querySelectorAll('#gridNotaFiscalCompra tbody tr[role=row]')).map((r) => Array.from(r.querySelectorAll('td')).map((td) => td.innerText.trim())).filter((c) => c.some((x) => x));
NF.notasPorEmissao = async (data, f) => { NF.abrirFiltro(); const d = NF._doc(); d.getElementById('botaoLimparFiltros').click(); await esp(800); NF._setValor(d.getElementById('numeroDocumento'), ''); NF._setValor(d.getElementById('dataInicialEmissao'), data); NF._setValor(d.getElementById('dataFinalEmissao'), data); d.getElementById('botaoPesquisar').click(); await esp(3500); const l = NF.listarNotasNaGrid(); return f ? l.filter((c) => c.join(' ').toUpperCase().includes(String(f).toUpperCase())) : l; };
NF.notasPendentes = async (ini, fim) => { NF.abrirFiltro(); const d = NF._doc(); d.getElementById('botaoLimparFiltros').click(); await esp(800); NF._setValor(d.getElementById('numeroDocumento'), ''); NF._setValor(d.getElementById('dataInicialEmissao'), ini); NF._setValor(d.getElementById('dataFinalEmissao'), fim); d.querySelectorAll('input[name="filtro.situacoes[]"]').forEach((cb) => { cb.checked = ['INCONSISTENTE', 'PENDENTE_ENTREGA'].includes(cb.value); }); d.getElementById('botaoPesquisar').click(); await esp(4000); const k = (dt) => dt.split('/').reverse().join(''); const dia = (dt) => { const [a, b, c] = dt.split('/'); return Date.UTC(+c, +b - 1, +a) / 864e5; }; const l = NF.listarNotasNaGrid().map((c) => ({ n: c[11], dt: c[13], f: c[8].slice(0, 28), s: c[15], v: c[25] })); return l.map((x) => { const irm = l.filter((y) => y !== x && y.f === x.f && Math.abs(dia(y.dt) - dia(x.dt)) <= 3); return [x.n, x.dt, x.f, x.s, x.v].join(' | ') + (irm.length ? ' | ⚠ BONIF/DEVOLUÇÃO? mesmo fornecedor: ' + irm.map((y) => y.n + ' ' + y.v).join(', ') : ''); }).sort((a, b) => k(b.split(' | ')[1]).localeCompare(k(a.split(' | ')[1]))); };
NF.lerObservacao = () => Array.from(NF._doc().querySelectorAll('textarea')).map((t) => t.value).filter(Boolean)[0] || '';
NF.preencherOperacao = (c) => NF._setValor(NF._doc().getElementById('codigoDaOperacao'), String(c), true);
NF.fecharDropdowns = () => { const $ = NF._jq(); $('.select2-container--open').each(function () { $(this).find('select').select2('close'); }); };
NF.preencherEntradaHoje = () => { const h = new Date(); NF._setValor(NF._doc().getElementById('dataEntrada'), String(h.getDate()).padStart(2, '0') + '/' + String(h.getMonth() + 1).padStart(2, '0') + '/' + h.getFullYear(), true); };
NF.irParaAba = (n) => { const t = Array.from(NF._doc().querySelectorAll('a')).find((a) => a.offsetParent !== null && a.innerText.trim() === n); if (t) t.click(); return !!t; };
NF.listarItens = () => NF._jq()('#gridProdutos').jqGrid('getRowData').map((r) => ({ seq: r.sequencial, cod: r.codigoDoProduto, desc: r.descricaoDoProduto, un: r.unidadeDoItem, itensUnid: r.quantidadeDeItensNaUnidade, qtd: r.quantidade, emb: r.valorDaEmbalagem }));
NF.abrirItem = (s) => { const row = NF._doc().getElementById('gridProdutos').querySelector('[id="' + s + '"]'); if (!row) return false; NF._dbl(row.querySelector('td')); return true; };
NF.fecharItem = () => { const m = Array.from(NF._doc().querySelectorAll('div')).find((d) => d.offsetParent !== null && /Item de Nota Fiscal/.test(d.innerText || '')); if (!m) return false; return NF._clique(m.querySelector('.k-i-close, [class*="close"]')); };
NF.confirmar = (t) => { t = t || 'Sim'; let b = Array.from(NF._doc().querySelectorAll('button')).find((x) => x.innerText.trim() === t && x.offsetParent !== null); if (!b) b = Array.from(document.querySelectorAll('button')).find((x) => x.innerText.trim() === t && x.offsetParent !== null); return b ? NF._clique(b) : false; };
NF.gravar = () => NF._clique(NF._doc().getElementById('botaoGravar'));
NF.preencherContaAPagarPadrao = () => { const $ = NF._jq(), d = NF._doc(); $('#especieDocumento').select2('open'); $('#especieDocumento').val('1').trigger('change'); const c = d.getElementById('selectCategoria-1'); const o = c ? Array.from(c.options).find((x) => x.text.includes('> 32')) : null; if (o) $('#selectCategoria-1').val(o.value).trigger('change'); const a = d.getElementById('codigoDoAgente'); if (a) NF._setValor(a, '0', true); const p = d.getElementById('percentualCategoria-1'); if (p) NF._setValor(p, '100'); };
NF.gravarContaAPagar = () => NF._clique(NF._doc().getElementById('btn_salvar_contaAPagar'));
NF.abrirReferencia = async (ref) => { const d = NF._doc(); const td = Array.from(d.querySelectorAll('td[aria-describedby="grid_erro"]')).find((e) => e.textContent.includes('"' + ref + '"') && /identificado/i.test(e.textContent)); if (!td) return null; NF._dbl(td); await esp(3000); const m = Array.from(d.querySelectorAll('.modal, [role=dialog]')).filter((e) => e.offsetParent !== null && /Referência do Fornecedor/.test(e.innerText)).pop(); if (!m) return null; const v = (id) => (m.querySelector('#' + id) || {}).value; return { produto: v('codigoDoProduto') + ' ' + v('descricaoDoProduto'), referencia: v('referenciaFornecedor') + ' ' + v('descricaoDaReferencia') }; };
NF.vincularReferencia = async (q) => { const d = NF._doc(), $ = NF._jq(); const m = Array.from(d.querySelectorAll('.modal, [role=dialog]')).filter((e) => e.offsetParent !== null && /Referência do Fornecedor/.test(e.innerText)).pop(); $(m.querySelector('#unidadeDoFornecedor')).val('UN').trigger('change'); const x = m.querySelector('#qtdItensFornecedor'); x.focus(); x.value = String(q || 1); $(x).trigger('keyup').trigger('change').trigger('blur'); await esp(500); NF._clique(m.querySelector('#adicionaReferenciaDoFornecedorAoProduto')); await esp(3000); };
NF.relacionar = async (txt, cod) => { const d = NF._doc(), $ = NF._jq(); const td = Array.from(d.querySelectorAll('td[aria-describedby="grid_erro"]')).find((t) => t.textContent.includes(txt)); if (!td) return 'erro não achado'; NF._dbl(td); await esp(2500); NF.confirmar('Sim'); await esp(3000); const m = Array.from(d.querySelectorAll('.modal, [role=dialog]')).filter((e) => e.offsetParent !== null).pop(); const c = m.querySelector('#codigoDoProduto'); c.focus(); c.value = String(cod); $(c).trigger('keydown').trigger('keyup').trigger('change').trigger('blur'); await esp(2500); const desc = m.querySelector('#descricaoDoProduto').value; await NF.vincularReferencia(1); await esp(1500); if (dialogos().some((x) => /principal/i.test(x))) { NF.confirmar('Não'); await esp(1500); } return desc; };
NF.trocarCfopItens = async (cfop) => { const d = NF._doc(), $ = NF._jq(); const res = []; const mi = () => Array.from(d.querySelectorAll('div')).filter((x) => x.offsetParent !== null && /Item de Nota Fiscal/.test(x.innerText || '') && x.querySelector('input')).pop(); for (const it of NF.listarItens()) { let m = mi(); if (!m || m.querySelector('#sequencial').value !== it.seq) { if (m) { NF.fecharItem(); await esp(1200); } NF.abrirItem(it.seq); await esp(3000); m = mi(); } $('#cfopDoItem').select2('open'); await esp(2000); $('#cfopDoItem').select2('close'); const tem = Array.from(d.getElementById('cfopDoItem').options).some((o) => o.value === String(cfop)); if (tem) $('#cfopDoItem').val(String(cfop)).trigger('change'); await esp(600); NF._clique(m.querySelector('#adicionaItemNaGrid')); await esp(2500); const msgs = Array.from(d.querySelectorAll('.modal, .bootbox')).filter((e) => e.offsetParent !== null && !/Item de Nota Fiscal/.test(e.innerText)).map((e) => e.innerText); if (msgs.some((x) => /Sim/.test(x) && !/sucesso/.test(x))) { NF.confirmar('Sim'); await esp(2000); } if (Array.from(d.querySelectorAll('.modal, .bootbox')).some((e) => e.offsetParent !== null && /sucesso/.test(e.innerText))) { NF.confirmar('Ok'); await esp(1500); } if (mi()) { NF.fecharItem(); await esp(1500); } res.push(it.seq + ':' + (tem ? d.getElementById('cfopDoItem').value : 'sem')); } return res; };
const dialogos = () => Array.from(NF._doc().querySelectorAll('.bootbox')).filter((e) => e.offsetParent !== null).map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 200)); NF.dialogos = dialogos;
NF._modalItem = () => Array.from(NF._doc().querySelectorAll('div')).filter((x) => x.offsetParent !== null && /Item de Nota Fiscal/.test(x.innerText || '') && x.querySelector('#quantidadeDeItensNaUnidade')).pop();
NF.ultimaCompra = async (s) => { if (NF._modalItem()) { NF.fecharItem(); await esp(1500); } NF.abrirItem(String(s)); await esp(3500); const m = NF._modalItem(); if (!m) return null; const v = (id) => (m.querySelector('#' + id) || {}).value; return { ultQtd: v('quantidadeDaUltimaCompra'), ultValor: v('valorDaUltimaCompra') }; };
NF.setItensUnid = async (s, val) => { let m = NF._modalItem(); if (!m || m.querySelector('#sequencial').value !== String(s)) { if (m) { NF.fecharItem(); await esp(1500); } NF.abrirItem(String(s)); await esp(3500); m = NF._modalItem(); } if (!m) return 'sem modal'; NF._setValor(m.querySelector('#quantidadeDeItensNaUnidade'), String(val)); await esp(500); NF._clique(Array.from(m.querySelectorAll('button, input[type=button]')).find((b) => (b.innerText || b.value || '').trim() === 'Atualizar')); await esp(2500); if (dialogos().some((x) => /Sim/.test(x))) { NF.confirmar('Sim'); await esp(2500); } if (NF._modalItem()) { NF.fecharItem(); await esp(1500); } return (NF.listarItens().find((i) => i.seq === String(s)) || {}).itensUnid; };
NF.setLote = async (l) => { const o = []; for (const [s, v] of l) o.push(s + ':' + await NF.setItensUnid(s, v)); return o; };
NF.gravarNota = async () => { NF.gravar(); await esp(5000); for (let k = 0; k < 3; k++) { const dl = dialogos(); if (!dl.some((x) => /continuar/.test(x))) break; NF.confirmar('Sim'); await esp(5000); } const d = NF._doc(); return { condicao: (d.getElementById('condicaoPagamento') || {}).value, titulos: Array.from(d.querySelectorAll('tr')).filter((r) => r.offsetParent !== null && /\d{2}\/\d{2}\/\d{4}/.test(r.innerText) && /R\$/.test(r.innerText)).map((r) => r.innerText.replace(/\s+/g, ' ').slice(0, 60)), dialogos: dialogos() }; };
NF.efetivarEAbrirAjuste = async (manter) => { if (!manter) { NF.preencherContaAPagarPadrao(); await esp(1500); } NF.gravarContaAPagar(); await esp(4000); if (dialogos().some((x) => /efetiva/.test(x))) NF.confirmar('Sim'); let dl = []; for (let i = 0; i < 40; i++) { await esp(1500); dl = dialogos(); if (dl.some((x) => /ajuste de pre/i.test(x))) break; if (dl.some((x) => /sucesso|já utilizado/i.test(x))) NF.confirmar('Ok'); } if (!dl.some((x) => /ajuste de pre/i.test(x))) return { erro: 'sem ajuste', dl }; NF.confirmar('Sim'); await esp(8000); const t = NF._doc().body.innerText.replace(/\s+/g, ' '); const i = t.indexOf('Produtos Custos'); return { grid: i < 0 ? null : t.slice(i + 120).replace(/TIPO 2.*?(?=\d{14} -|$)/g, '| ').replace(/0000000+/g, '').slice(0, 4000) }; };
NF.fecharAjusteSemGravar = async () => { NF._clique(NF._doc().getElementById('btn_cancelar')); await esp(2000); if (dialogos().some((x) => /Sim/.test(x))) { NF.confirmar('Sim'); await esp(2000); } for (let i = 0; i < 4; i++) { const r = NF._doc().getElementById('cancelarRomaneioPreco'); if (r && r.getClientRects().length) { NF._clique(r); await esp(1500); break; } await esp(1000); } };
NF.lista = async () => { location.hash = '#/vf?r=%2FnotaFiscalCompra%2Findex%3Ft%3D' + Date.now(); await esp(8000); };
NF.reavaliar = async () => { NF._clique(NF._doc().getElementById('valida')); for (let i = 0; i < 16 && !NF._doc().getElementById('gridProdutos'); i++) await esp(1500); await esp(3000); return !!NF._doc().getElementById('gridProdutos'); };
NF.erros = () => Array.from(NF._doc().querySelectorAll('td[aria-describedby="grid_erro"]')).map((t) => t.textContent.trim().slice(0, 140));
NF.vincularRefsEAN = async () => { const out = []; for (let k = 0; k < 30; k++) { const td = Array.from(NF._doc().querySelectorAll('td[aria-describedby="grid_erro"]')).find((t) => /identificado pelo ean/i.test(t.textContent)); if (!td) break; const ref = (td.textContent.match(/fornecedor "([^"]+)"/i) || [])[1]; const a = await NF.abrirReferencia(ref); if (!a) { out.push(ref + ' sem modal'); break; } await NF.vincularReferencia(1); await esp(1500); if (dialogos().some((x) => /principal/i.test(x))) { NF.confirmar('Não'); await esp(1500); } const p = Array.from(NF._doc().querySelectorAll('.modal,[role=dialog]')).filter((e) => e.offsetParent !== null && /Pesquisa/.test(e.innerText)).pop(); if (p) { const r = Array.from(p.querySelectorAll('tbody tr')).find((x) => x.offsetParent !== null && x.innerText.trim()); if (r) { NF._dbl(r.querySelector('td')); await esp(2500); } } out.push(ref + ': ' + a.produto); } return out; };
NF.urlsNovos = async () => { const w = NF._win(); const urls = []; w.open = (u) => { urls.push(u); return null; }; const alvo = () => Array.from(NF._doc().querySelectorAll('td[aria-describedby="grid_erro"]')).filter((t) => /n[ãa]o configurado em produto/i.test(t.textContent) && !/identificado/i.test(t.textContent)); const n = alvo().length; const nomes = []; for (let k = 0; k < n; k++) { const td = alvo()[k]; if (!td) break; nomes.push(td.textContent.slice(0, 90)); NF._dbl(td); await esp(2500); NF.confirmar('Não'); await esp(2500); NF.confirmar('Ok'); await esp(2000); } return nomes.map((x, i) => [(urls[i] || '').split('idItemNota=')[1], x]); };
NF.preencherPrincipal = async (op) => { op = String(op || '1'); const $ = NF._jq(); NF.irParaAba('Principal'); await esp(1500); NF.preencherOperacao(op); await esp(2500); $('#cfopDaNota').select2('open'); await esp(3000); NF.fecharDropdowns(); $('#local').select2('open'); await esp(2500); NF.fecharDropdowns(); $('#cfopDaNota').val({ '1': '1403', '5': '1910', '11': '1202' }[op] || '1403').trigger('change'); $('#local').val('1').trigger('change'); NF.fecharDropdowns(); await esp(800); NF.preencherEntradaHoje(); await esp(1500); NF.irParaAba('Itens'); await esp(3000); return $('#cfopDaNota').val(); };
NF.itensComUlt = async () => { const out = []; for (const it of NF.listarItens()) { const u = await NF.ultimaCompra(it.seq); out.push([it.seq, it.cod, it.desc.slice(0, 40), 'iu ' + it.itensUnid, 'qtd ' + it.qtd, it.emb, u && u.ultQtd ? u.ultQtd + '@' + u.ultValor : ''].join('|')); } if (NF._modalItem()) NF.fecharItem(); return out; };
NF.prepararNota = async (n, op, rapido) => { NF.buscarPorNumero(n); await esp(4000); if (!NF.abrirNota(n)) return { erro: 'não achada' }; await esp(8000); if (!NF._doc().getElementById('gridProdutos')) return { erros: NF.erros() }; const c = NF.lerObservacao(); const m = c.match(/.{0,60}(BONIF|BNF|DEVOLU|VENCIMENTO|COND|PAG|PRAZO|SOMENTE).{0,100}/i); await NF.preencherPrincipal(op); const obs = (/BONIF|BNF/i.test(c) ? '⚠ BONIFICAÇÃO NA OBS: ' : '') + (m ? m[0] : c.slice(0, 120)); if (rapido) return { obs, itens: NF.listarItens().map((it) => [it.seq, it.cod, it.desc.slice(0, 40), 'iu ' + it.itensUnid, 'qtd ' + it.qtd, it.emb].join('|')) }; return { obs, itens: await NF.itensComUlt() }; };
NF.ultLote = async (seqs) => { const out = []; for (const s of seqs) { const u = await NF.ultimaCompra(s); out.push(s + ':' + (u && u.ultQtd ? u.ultQtd + '@' + u.ultValor : '-')); } if (NF._modalItem()) NF.fecharItem(); return out; };
NF.aVista = async () => { const d = NF._doc(), $ = NF._jq(); $('#condicaoPagamento').val('A_PRAZO').trigger('change'); await esp(800); $('#condicaoPagamento').val('A_VISTA').trigger('change'); await esp(1500); NF.preencherContaAPagarPadrao(); await esp(1500); NF._clique(d.getElementById('gerarTitulos')); await esp(2500); return Array.from(d.querySelectorAll('tr')).filter((r) => r.offsetParent !== null && /R\$/.test(r.innerText)).map((r) => r.innerText.replace(/\s+/g, ' ').slice(0, 60)); };
NF.titulos = async (n, venc) => { const d = NF._doc(); NF.preencherContaAPagarPadrao(); await esp(1500); NF._setValor(d.getElementById('numeroDeTitulos'), String(n), true); if (venc) NF._setValor(d.getElementById('vencimento'), venc, true); await esp(800); NF._clique(d.getElementById('gerarTitulos')); await esp(2500); return { dl: dialogos(), t: Array.from(d.querySelectorAll('tr')).filter((r) => r.offsetParent !== null && /R\$/.test(r.innerText)).map((r) => r.innerText.replace(/\s+/g, ' ').slice(0, 60)) }; };
NF.fecharConta = async () => { const m = Array.from(NF._doc().querySelectorAll('.modal')).filter((e) => e.offsetParent !== null && /Conta a Pagar/.test(e.innerText)).pop(); if (m) { NF._clique(m.querySelector('.close')); await esp(2500); } if (dialogos().length) { NF.confirmar('Ok'); await esp(1500); } };
NF.lancarBonificada = async () => { await NF.preencherPrincipal('5'); NF.abrirItem(NF.listarItens()[0].seq); await esp(4000); const cf = await NF.trocarCfopItens('1910'); await esp(1500); await NF.gravarNota(); if (dialogos().some((x) => /efetiva/.test(x))) NF.confirmar('Sim'); let dl = []; for (let i = 0; i < 25; i++) { await esp(1500); dl = dialogos(); if (dl.some((x) => /ajuste de pre/i.test(x))) break; if (dl.some((x) => /sucesso/i.test(x))) NF.confirmar('Ok'); } if (dl.some((x) => /ajuste de pre/i.test(x))) { NF.confirmar('Não'); await esp(2000); } return { cf, fim: dl }; };
NF.lerNotaEfetivada = async (numero, emissao, filtro) => { await NF.notasPorEmissao(emissao, filtro); const doc = NF._doc(); const row = Array.from(doc.querySelectorAll('#gridNotaFiscalCompra tbody tr[role=row]')).find((r) => r.innerText.includes(String(numero))); if (!row) return 'não achei'; NF._clique(row.querySelector('td')); await esp(800); NF._clique(Array.from(doc.querySelectorAll('button')).find((x) => x.innerText.trim() === 'Ajustar Preço')); await esp(8000); const t = NF._doc().body.innerText.replace(/\s+/g, ' '); const i = t.indexOf('Produtos Custos'); const res = i < 0 ? t.slice(0, 300) : t.slice(i + 120).replace(/TIPO 2.*?(?=\d{14} -|$)/g, '| ').replace(/0000000+/g, '').slice(0, 5000); NF._clique(NF._doc().getElementById('btn_cancelar')); await esp(2000); if (dialogos().some((x) => /Sim/.test(x))) { NF.confirmar('Sim'); await esp(2000); } return res; };
NF.itensEfetivada = async (numero, emissao, filtro) => { await NF.notasPorEmissao(emissao, filtro); const g = NF._jq()(NF._doc().getElementById('gridNotaFiscalCompra')).data('kendoGrid'); const it = g.dataSource.data().find((x) => JSON.stringify(x).includes(String(numero))); if (!it) return 'não achei'; const h = await (await fetch('/notaFiscalCompra/visualiza/' + it.codigo)).text(); return h.split('myDataItens.push({').slice(1).map((b) => { const v = (k) => (b.match(new RegExp(k + ':\\s*"([^"]*)"')) || [])[1]; return [v('sequencial'), v('codigoDoProduto'), (v('descricaoDoProduto') || '').slice(0, 30), 'iu ' + v('quantidadeDeItensNaUnidade'), 'q ' + v('quantidade'), v('valorDaEmbalagem'), v('valorTotalDoItem')].join('|'); }); };
NF.entrada = async (n) => { const r = await NF.prepararNota(n, '1', true); if (!r || r.erro || r.erros) return Object.assign({ num: String(n) }, r || {}); const x = await XML.itens(); const k = ['vDesc', 'vFrete', 'vSeg', 'vOutro', 'vST', 'vFCPST', 'vIPI']; const xi = (x.itens || []).map((i) => { const o = { n: i.n, xProd: i.xProd.slice(0, 40), uCom: i.uCom, qCom: i.qCom, uTrib: i.uTrib, qTrib: i.qTrib, vProd: i.vProd }; k.forEach((c) => { if (i[c]) o[c] = i[c]; }); if (i.inf) o.inf = i.inf.slice(0, 60); return o; }); return { num: String(n), itens: r.itens, obs: (r.obs || '').slice(0, 200), xml: { vNF: x.vNF, itens: xi } }; };
NF.gravarEEfetivar = async () => { const g = await NF.gravarNota(); if (!g || !g.titulos || !g.titulos.length) return { parado: 'sem título/boleto — conferir antes de efetivar', g }; const e = await NF.efetivarEAbrirAjuste(); if (!e || !e.grid) return { titulos: g.titulos, e }; await NF.fecharAjusteSemGravar(); return { titulos: g.titulos, dialogos: g.dialogos, grid: e.grid }; };
window.NF = NF;
})();
window.bg = (fn) => { window._bg = { done: false }; Promise.resolve().then(fn).then((r) => { window._bg = { done: true, r }; }, (e) => { window._bg = { done: true, r: 'ERRO ' + e }; }); return 'iniciado'; };
window.esperarBg = async (s) => { for (let i = 0; i < (s || 25) && !(window._bg && window._bg.done); i++) await new Promise((r) => setTimeout(r, 1000)); return window._bg && window._bg.done ? window._bg.r : 'rodando'; };
'NF ok';
(function () {
const CAD = {};
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
CAD._frame = function () {
const f = Array.from(document.querySelectorAll('iframe')).find((x) => x.src.includes('/produto/cadastro'));
if (!f) throw new Error('iframe de cadastro de produto não encontrado');
return f;
};
CAD._doc = () => CAD._frame().contentDocument;
CAD._win = () => CAD._frame().contentWindow;
CAD._jq = () => CAD._win().jQuery;
CAD._clique = function (el, dbl) {
const w = CAD._win();
const rc = el.getBoundingClientRect();
const tipos = dbl ? ['mousedown', 'mouseup', 'click', 'dblclick'] : ['mousedown', 'mouseup', 'click'];
tipos.forEach((t) => el.dispatchEvent(new w.MouseEvent(t, { bubbles: true, cancelable: true, view: w, clientX: rc.left + 5, clientY: rc.top + 5 })));
};
CAD._modal = () => Array.from(CAD._doc().querySelectorAll('.modal, [role=dialog]')).filter((e) => e.offsetParent !== null).pop();
CAD._aba = function (nome) {
const a = Array.from(CAD._doc().querySelectorAll('a')).find((x) => x.offsetParent !== null && x.innerText.trim() === nome);
a.click();
};
CAD._select = async function (id, valor) {
const $ = CAD._jq();
const el = CAD._doc().getElementById(id);
if (el.options.length <= 1 && $('#' + id).data('select2')) {
$('#' + id).select2('open'); await espera(1800); $('#' + id).select2('close');
}
$('#' + id).val(valor).trigger('change');
await espera(600);
return (el.options[el.selectedIndex] || {}).text;
};
CAD.cadastrarPadrao = async function (secao) {
const d = CAD._doc();
const $ = CAD._jq();
const r = {};
secao = String(parseInt(secao, 10)); // select usa "1", não "01" (senão Seção fica vazia e o Gravar falha calado)
r.codigo = d.getElementById('codigo').value;
r.descricao = d.getElementById('descricao').value;
r.secao = await CAD._select('secao', String(secao));
const pd = d.getElementById('permiteDesconto'); if (pd && !pd.checked) { pd.click(); $(pd).trigger('change'); }
r.unCompra = await CAD._select('unidadeDeCompra', 'UN');
r.unVenda = await CAD._select('unidadeDeVenda', 'UN');
CAD._aba('Impostos'); await espera(1200);
r.ncm = d.getElementById('codigoNomeclaturaMercosul').value + ' ' + d.getElementById('descricaoNomeclaturaMercosul').value;
r.cest = (d.getElementById('comboCest').options[d.getElementById('comboCest').selectedIndex] || {}).text;
const sf = d.getElementById('codigoDaSituacaoFiscal');
sf.value = '1'; $(sf).trigger('keydown').trigger('keyup').trigger('change').trigger('blur');
await espera(1800);
r.situacaoFiscal = d.getElementById('descricaoDaSituacaoFiscal').value;
CAD._clique(d.getElementById('adicionarRegime')); await espera(2000);
await CAD._select('lojaRegime', '1'); await espera(1200);
await CAD._select('regimeProduto', '3');
CAD._clique(d.getElementById('adicionaRegime')); await espera(1800);
for (const sigla of ['PIS', 'COFINS']) {
CAD._clique(d.getElementById('adicionaImpostoFederal')); await espera(2000);
let m = CAD._modal();
CAD._clique(m.querySelector('#btnPopupPesquisaImpostoFederal')); await espera(2000);
m = CAD._modal();
const row = Array.from(m.querySelectorAll('tbody tr')).find((x) => x.offsetParent !== null && new RegExp('\\b' + sigla + '\\b').test(x.innerText));
if (row) { CAD._clique(row.querySelector('td')); await espera(400); CAD._clique(d.getElementById('adicionarNovoImposto')); await espera(1800); }
m = CAD._modal();
if (m) { const x = m.querySelector('.close'); if (x) CAD._clique(x); await espera(800); }
}
CAD._clique(d.getElementById('pesquisaDeNatureza')); await espera(2200);
let m = CAD._modal();
const cod = m.querySelector('[name="naturezaDeImpostoFederal.codigo"]');
cod.value = '409'; $(cod).trigger('change');
CAD._clique(m.querySelector('#botaoPesquisarPopup')); await espera(2200);
const n409 = m.querySelector('tbody tr[id="409"]');
if (n409) { CAD._clique(n409.querySelector('td')); await espera(400); CAD._clique(m.querySelector('#selecionarPopupPesquisa')); await espera(1800); }
r.natureza = d.getElementById('codigoDaNatureza').value;
const txt = d.body.innerText.replace(/\n\s*\n/g, '\n');
r.regime = /ERBENE CHAVES SOUSA ME\s+3 - ALIQUOTA EFETIVA/i.test(txt);
r.pis = /\bPIS\s+PIS 98/.test(txt.replace(/\t/g, ' '));
r.cofins = /\bCOFINS\s+COFINS 98/.test(txt.replace(/\t/g, ' '));
CAD._aba('Fornecedor'); await espera(1200);
const linha = Array.from(d.querySelectorAll('tr')).find((x) => x.offsetParent !== null && /^\d+ - /.test(x.innerText.trim()) && x.querySelector('td'));
if (linha) {
CAD._clique(linha.querySelector('td'), true); await espera(2200);
await CAD._select('unidadeDoFornecedor', 'UN');
r.qtdItensFornecedor = d.getElementById('qtdItensFornecedor').value;
CAD._clique(d.getElementById('adicionaItemDeFornecedorNaGrid')); await espera(1800);
r.fornecedor = linha.innerText.replace(/\s+/g, ' ').trim();
}
return r;
};
CAD.gravar = async function () {
const d = CAD._doc();
CAD._clique(d.getElementById('botaoGravar')); await espera(4000);
return Array.from(d.querySelectorAll('.modal, .bootbox, [role=dialog]')).filter((e) => e.offsetParent !== null).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 300));
};
CAD.gravarComCorrecao = async function () {
const d = CAD._doc(), $ = CAD._jq(); const passos = [];
const fecharOk = async () => { const ok = Array.from(d.querySelectorAll('.modal button, .bootbox button')).find((b) => b.offsetParent !== null && b.innerText.trim() === 'Ok'); if (ok) CAD._clique(ok); await espera(800); };
const natureza409 = async () => {
CAD._aba('Impostos'); await espera(1200); if (d.getElementById('codigoDaNatureza').value === '409') return;
CAD._clique(d.getElementById('pesquisaDeNatureza')); await espera(2200); const m = CAD._modal();
const cod = m.querySelector('[name="naturezaDeImpostoFederal.codigo"]'); cod.value = '409'; $(cod).trigger('change');
CAD._clique(m.querySelector('#botaoPesquisarPopup')); await espera(2200);
const n = m.querySelector('tbody tr[id="409"]'); if (n) { CAD._clique(n.querySelector('td')); await espera(400); CAD._clique(m.querySelector('#selecionarPopupPesquisa')); await espera(1800); }
};
for (let k = 0; k < 3; k++) {
const g = await CAD.gravar(); passos.push(g.join(' | ').slice(0, 80));
if (g.some((x) => /sucesso/i.test(x))) return passos;
await fecharOk();
if (g.some((x) => /CEST/i.test(x))) {
CAD._aba('Impostos'); await espera(1200); const ncm = d.getElementById('codigoNomeclaturaMercosul').value;
CAD._clique(d.getElementById('pesquisaNomeclaturaMercosul')); await espera(2500); let m = CAD._modal();
const p = Array.from(m.querySelectorAll('button,input[type=button]')).find((b) => /Pesquisar/i.test(b.innerText || b.value)); if (p) { CAD._clique(p); await espera(2500); }
m = CAD._modal(); const row = m.querySelector('tbody tr[id="' + ncm + '"]') || Array.from(m.querySelectorAll('tbody tr')).find((r) => r.offsetParent !== null && r.id);
CAD._clique(row.querySelector('td')); await espera(400); CAD._clique(m.querySelector('#selecionarPopupPesquisa')); await espera(2500);
await natureza409(); continue;
}
if (g.some((x) => /natureza/i.test(x))) { await natureza409(); continue; }
return passos;
}
return passos;
};
CAD.marcarPeso = async function () {
const d = CAD._doc(), $ = CAD._jq(); CAD._aba('Principal'); await espera(1500);
const cod = d.getElementById('codigo').value; const desc = d.getElementById('descricao');
if (!desc.value.trim().endsWith(' ' + cod)) { desc.value = desc.value.trim() + ' ' + cod; $(desc).trigger('change').trigger('blur'); }
const rad = Array.from(d.querySelectorAll('input[name="produto.pesoVariavel"]')).find((c) => c.value === 'SIM'); CAD._clique(rad); rad.checked = true; $(rad).trigger('change'); await espera(800);
return { desc: desc.value, peso: Array.from(d.querySelectorAll('input[name="produto.pesoVariavel"]')).filter((c) => c.checked).map((c) => c.value) };
};
CAD.cadastrarLote = async function (lista) {
const out = [];
for (const [n, s, op] of lista) {
try {
location.hash = '/vf?r=/produto/cadastro/novo&p=idItemNota=' + n + '&t=' + Date.now(); await espera(9000);
const r = await CAD.cadastrarPadrao(s); let pz = null; if (op && op.peso) pz = await CAD.marcarPeso();
const g = await CAD.gravarComCorrecao();
out.push({ cod: CAD._doc().getElementById('codigo').value, desc: (pz && pz.desc) || r.descricao, secao: r.secao, ok: g.some((x) => /sucesso/i.test(x)), g: g.join('|').slice(-60) });
} catch (e) { out.push({ n, erro: String(e) }); }
}
return out;
};
window.CAD = CAD;
})();
(function () {
const esp = (ms) => new Promise((r) => setTimeout(r, ms));
window.PROD = {
f: () => document.querySelector('iframe[src*="produto"]'),
clique(w, el, dbl) { const rc = el.getBoundingClientRect(); (dbl ? ['mousedown', 'mouseup', 'click', 'dblclick'] : ['mousedown', 'mouseup', 'click']).forEach((t) => el.dispatchEvent(new w.MouseEvent(t, { bubbles: true, cancelable: true, view: w, clientX: rc.left + 5, clientY: rc.top + 5 }))); },
async abrir(cod) {
let f = PROD.f(), d = f.contentDocument, w = f.contentWindow, $ = w.jQuery;
d.getElementById('codigo').value = String(cod); $('#codigo').trigger('change'); d.getElementById('botaoPesquisar').click();
const primeira = (r) => Array.from(r.querySelectorAll('td')).find((t) => t.innerText.trim());
const aberto = (dd) => { const de = dd.getElementById('descricao'); return de && de.value && dd.getElementById('codigo').value === String(cod) && Array.from(dd.querySelectorAll('a')).some((a) => a.offsetParent !== null && a.innerText.trim() === 'Fornecedor'); };
let ok = false, clicou = false;
for (let i = 0; i < 25 && !ok; i++) {
await esp(1000); f = PROD.f(); d = f.contentDocument;
if (aberto(d)) { ok = true; break; }
if (!clicou) { const row = Array.from(d.querySelectorAll('table tbody tr[role=row]')).find((r) => { const t = primeira(r); return t && t.innerText.trim() === String(cod); }); if (row) { PROD.clique(f.contentWindow, primeira(row), true); clicou = true; } }
}
if (!ok) throw new Error('não achei ' + cod);
await esp(1500); f = PROD.f(); d = f.contentDocument;
Array.from(d.querySelectorAll('a')).find((a) => a.offsetParent !== null && a.innerText.trim() === 'Fornecedor').click(); await esp(1500);
return PROD.listar();
},
listar() {
const d = PROD.f().contentDocument;
return { cod: d.getElementById('codigo').value, desc: d.getElementById('descricao').value, fornecedores: Array.from(d.querySelectorAll('tr')).filter((r) => r.offsetParent !== null && r.querySelector('td') && /^\d+ - /.test(r.innerText.trim())).map((r) => r.innerText.replace(/\s+/g, ' ').trim()) };
},
async qtdItensFornecedor(txt, valor) {
const f = PROD.f(), d = f.contentDocument, w = f.contentWindow, $ = w.jQuery;
const norm = (t) => t.replace(/\s+/g, ' ').trim().toUpperCase(); const row = Array.from(d.querySelectorAll('tr')).find((r) => r.offsetParent !== null && r.querySelector('td') && norm(r.innerText).includes(norm(txt))); if (!row) return 'fornecedor não encontrado';
PROD.clique(w, row.querySelector('td'), true); await esp(2500);
const q = d.getElementById('qtdItensFornecedor'); q.focus(); q.value = String(valor); $(q).trigger('keyup').trigger('change').trigger('blur'); await esp(500);
PROD.clique(w, d.getElementById('adicionaItemDeFornecedorNaGrid')); await esp(2000); return PROD.listar();
},
async gravar() {
const f = PROD.f(), d = f.contentDocument, w = f.contentWindow; PROD.clique(w, d.getElementById('botaoGravar')); await esp(4000);
return Array.from(d.querySelectorAll('.modal, .bootbox, [role=dialog]')).filter((e) => e.offsetParent !== null).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200));
},
async gravarCompleto() {
const g = await PROD.gravar(); if (!g.some((x) => /natureza de imposto federal/i.test(x))) return g;
const f = PROD.f(), d = f.contentDocument, w = f.contentWindow, $ = w.jQuery; const ck = (el) => PROD.clique(w, el);
const ok = Array.from(d.querySelectorAll('.modal button, .bootbox button')).find((b) => b.offsetParent !== null && b.innerText.trim() === 'Ok'); if (ok) ck(ok); await esp(1000);
Array.from(d.querySelectorAll('a')).find((a) => a.offsetParent !== null && a.innerText.trim() === 'Impostos').click(); await esp(1500);
const sel = async (id, v) => { if (d.getElementById(id).options.length <= 1 && $('#' + id).data('select2')) { $('#' + id).select2('open'); await esp(1800); $('#' + id).select2('close'); } $('#' + id).val(v).trigger('change'); await esp(600); };
const modal = () => Array.from(d.querySelectorAll('.modal, [role=dialog]')).filter((e) => e.offsetParent !== null).pop();
if (!/3 - ALIQUOTA EFETIVA/i.test(d.body.innerText)) {
ck(d.getElementById('adicionarRegime')); await esp(2000); await sel('lojaRegime', '1'); await esp(1200); await sel('regimeProduto', '3'); ck(d.getElementById('adicionaRegime')); await esp(1800);
}
if (d.getElementById('codigoDaNatureza').value !== '409') {
ck(d.getElementById('pesquisaDeNatureza')); await esp(2200); const m = modal();
const cod = m.querySelector('[name="naturezaDeImpostoFederal.codigo"]'); cod.value = '409'; $(cod).trigger('change');
ck(m.querySelector('#botaoPesquisarPopup')); await esp(2200);
const n = m.querySelector('tbody tr[id="409"]'); if (n) { ck(n.querySelector('td')); await esp(400); ck(m.querySelector('#selecionarPopupPesquisa')); await esp(1800); }
}
return ['(completou Regime/Natureza)'].concat(await PROD.gravar());
},
async qtdLote(lista, fornTxt) {
const out = [];
for (const [c, v, ref] of lista) {
try {
location.hash = '#/vf?r=%2Fproduto%2Fcadastro%3Ft%3D' + Date.now(); await esp(7000);
const l = await PROD.abrir(c); const f = l.fornecedores.filter((x) => x.toUpperCase().includes(fornTxt.toUpperCase()) && (!ref || new RegExp(' ' + ref + ' ').test(x + ' ')));
if (f.length !== 1) { out.push(c + ' PULEI: ' + f.length + ' linhas ' + fornTxt + ' ' + f.join(' || ')); continue; }
const un = (f[0].match(/ ([A-Z]{1,4}) [\d.,]+ \S+ (PRINCIPAL|SECUND)/) || [])[1];
if (!un || /^(KG|L|LT|GRS|G|M|MIL|ML)$/.test(un)) { out.push(c + ' PULEI: unidade ' + un); continue; }
if (new RegExp(' ' + v + '(,000)? ').test(f[0])) { out.push(c + ' já ' + v); continue; }
const a = await PROD.qtdItensFornecedor(f[0], v); const g = await PROD.gravarCompleto();
out.push(c + ' → ' + v + ' ' + (g.some((x) => /sucesso/i.test(x)) ? 'OK' : g.join('|').slice(-60)));
} catch (e) { out.push(c + ' erro ' + e); }
}
return out;
},
};
})();
(function () {
window.FAM = {
espera: (ms) => new Promise((r) => setTimeout(r, ms)),
botao(txt, ultimo) {
const b = Array.from(document.querySelectorAll('button')).filter((x) => x.offsetParent !== null && x.innerText.trim() === txt);
return ultimo ? b[b.length - 1] : b[0];
},
clicar(el) {
const r = el.getBoundingClientRect();
['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((t) => el.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, view: window, clientX: r.left + 10, clientY: r.top + 10 })));
},
focarDescricao() {
const i = Array.from(document.querySelectorAll('main input[type=text]')).find((x) => x.offsetParent !== null);
i.focus(); i.select(); return !!i;
},
async abrirPainelEFocar() {
FAM.clicar(FAM.botao('Adicionar produtos')); await FAM.espera(1500);
const lab = Array.from(document.querySelectorAll('*')).find((e) => e.children.length === 0 && /Buscar produto/.test(e.textContent));
let p = lab, inp = null;
for (let k = 0; k < 5 && p; k++) { p = p.parentElement; inp = p && p.querySelector('input'); if (inp) break; }
if (!inp) return false;
inp.focus(); inp.select(); return document.activeElement === inp;
},
resultado() {
const t = document.body.innerText; const i = t.lastIndexOf('Resultado');
return i < 0 ? '' : t.slice(i, i + 300).replace(/\s+/g, ' ');
},
async marcarCodigo(cod) {
const el = Array.from(document.querySelectorAll('*')).find((e) => e.children.length === 0 && e.textContent.trim() === String(cod) && e.closest('[id^="table-busca-produtos"], table'));
let q = el, cb = null;
for (let k = 0; k < 8 && q; k++) { q = q.parentElement; cb = q && q.querySelector('.shr-checkbox'); if (cb) break; }
if (!cb) return false;
cb.querySelector('.shr-checkbox__label').click(); await FAM.espera(500);
return !!cb.querySelector('.--checked');
},
async salvarPainel() { FAM.botao('Salvar', true).click(); await FAM.espera(6000); },
lista(nome) { return (document.body.innerText.split('Produtos / ' + nome)[1] || '').split('Voltar')[0].replace(/\s+/g, ' '); },
async salvarFamilia() { FAM.botao('Salvar').click(); await FAM.espera(3500); return location.href; },
digitar(inp, txt) { const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; inp.focus(); setter.call(inp, txt); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'a' })); inp.dispatchEvent(new Event('change', { bubbles: true })); },
inputBusca() { const lab = Array.from(document.querySelectorAll('*')).find((e) => e.children.length === 0 && /Buscar produto/.test(e.textContent)); let p = lab, inp = null; for (let k = 0; k < 5 && p; k++) { p = p.parentElement; inp = p && p.querySelector('input'); if (inp) break; } return inp; },
async criar(nome, buscas) {
const log = []; const desc = Array.from(document.querySelectorAll('main input[type=text]')).find((x) => x.offsetParent !== null); FAM.digitar(desc, nome); await FAM.espera(600);
FAM.botao('Próximo').click(); await FAM.espera(2500);
if (!document.body.innerText.includes('Produtos / ' + nome)) return { erro: 'nao avancou', log };
for (const b of buscas) {
await FAM.abrirPainelEFocar(); FAM.digitar(FAM.inputBusca(), b.q); await FAM.espera(3000);
const marc = {}; for (const c of b.cods) marc[c] = await FAM.marcarCodigo(c);
log.push({ q: b.q, res: FAM.resultado().slice(0, 60), marc });
if (Object.values(marc).some(Boolean)) await FAM.salvarPainel(); else await FAM.espera(6000);
}
const lista = FAM.lista(nome); const todos = buscas.flatMap((b) => b.cods);
const faltam = todos.filter((c) => !new RegExp('\\b' + c + '\\b').test(lista));
let url = null; if (!faltam.length) url = await FAM.salvarFamilia();
return { log, lista, faltam, url };
},
async adicionar(cods) {
FAM.botao('Próximo').click(); await FAM.espera(2500); const nome = (document.body.innerText.match(/Produtos \/ ([^\n]+)/) || [])[1]; const antes = FAM.lista(nome);
const log = []; for (const c of cods) { await FAM.abrirPainelEFocar(); FAM.digitar(FAM.inputBusca(), c); await FAM.espera(3000); const m = await FAM.marcarCodigo(c); log.push(c + ':' + m); if (m) await FAM.salvarPainel(); else await FAM.espera(6000); }
const lista = FAM.lista(nome); const faltam = cods.filter((c) => !new RegExp('\\b' + c + '\\b').test(lista)); let url = null; if (!faltam.length) url = await FAM.salvarFamilia();
return { nome, antes, lista, log, faltam, url };
},
async nova(nome, cods, qNome) {
location.hash = '#/familiaProdutos'; await FAM.espera(3000); location.hash = '#/familiaProdutos/cadastro'; await FAM.espera(5000);
const desc = Array.from(document.querySelectorAll('main input[type=text]')).find((x) => x.offsetParent !== null); FAM.digitar(desc, nome); await FAM.espera(600);
FAM.botao('Próximo').click(); await FAM.espera(2500);
if (!document.body.innerText.includes('Produtos / ' + nome)) return { erro: 'nao avancou' };
return FAM._incluir(nome, cods.map(String), qNome || nome);
},
async add(codFam, cods, qNome) {
location.hash = '#/familiaProdutos'; await FAM.espera(3000); location.hash = '#/familiaProdutos/cadastro/' + codFam; await FAM.espera(6000);
FAM.botao('Próximo').click(); await FAM.espera(2500); const nome = (document.body.innerText.match(/Produtos \/ ([^\n]+)/) || [])[1];
return FAM._incluir(nome, cods.map(String), qNome || nome);
},
async _incluir(nome, cods, qNome) {
const log = [];
for (const c of cods) {
if (new RegExp('\\b' + c + '\\b').test(FAM.lista(nome))) { log.push(c + ':já'); continue; }
await FAM.abrirPainelEFocar(); FAM.digitar(FAM.inputBusca(), c); await FAM.espera(3000); let m = await FAM.marcarCodigo(c);
if (!m && qNome) { FAM.digitar(FAM.inputBusca(), qNome); await FAM.espera(3000); m = await FAM.marcarCodigo(c); if (m) log.push(c + ':pelo nome'); }
log.push(c + ':' + m); if (m) await FAM.salvarPainel(); else { const x = FAM.botao('Cancelar', true); if (x) x.click(); await FAM.espera(1500); }
}
const lista = FAM.lista(nome); const faltam = cods.filter((c) => !new RegExp('\\b' + c + '\\b').test(lista)); let url = null; if (!faltam.length) url = await FAM.salvarFamilia();
return { nome, log, faltam, url };
},
async lote(l) { const o = []; for (const [n, c, q] of l) { const r = await FAM.nova(n, c, q); o.push(n + ': faltam ' + JSON.stringify(r.faltam || r.erro) + ' url ' + r.url); } return o; },
};
})();
window.REAJ = {
f: () => document.querySelector('iframe[src*="reajusteDePreco"]'),
esp: (ms) => new Promise((r) => setTimeout(r, ms)),
async _set(id, v) { const f = REAJ.f(), d = f.contentDocument, $ = f.contentWindow.jQuery; const el = d.getElementById(id); el.focus(); el.value = v; $(el).trigger('keydown').trigger('keyup').trigger('change').trigger('blur'); await REAJ.esp(2300); },
async precoFamilia(cod, preco) {
const f = REAJ.f(), d = f.contentDocument, w = f.contentWindow, $ = w.jQuery; const esp = REAJ.esp;
await REAJ._set('codigoDaLoja', '1'); await REAJ._set('codigoDoProduto', String(cod));
if (!d.getElementById('descricaoDoProduto').value) { await esp(2500); await REAJ._set('codigoDaLoja', '1'); await REAJ._set('codigoDoProduto', String(cod)); }
const antes = { prod: d.getElementById('descricaoDoProduto').value, venda: d.getElementById('venda1').value, custo: d.getElementById('custoProduto').value };
const v = d.getElementById('venda1'); v.focus(); v.value = preco; $(v).trigger('keydown').trigger('keypress').trigger('input').trigger('keyup').trigger('change').trigger('blur'); await esp(1000);
const depois = d.getElementById('venda1').value; if (depois !== preco) return { antes, depois, erro: 'valor nao aceito' };
const clique = (el) => { const rc = el.getBoundingClientRect(); ['mousedown', 'mouseup', 'click'].forEach((t) => el.dispatchEvent(new w.MouseEvent(t, { bubbles: true, cancelable: true, view: w, clientX: rc.left + 5, clientY: rc.top + 5 }))); };
const vis = () => Array.from(d.querySelectorAll('.modal, .bootbox, [role=dialog]')).filter((e) => e.offsetParent !== null);
const btn = (txt) => { for (const m of vis().reverse()) { const b = Array.from(m.querySelectorAll('button,input[type=button]')).find((x) => (x.innerText || x.value || '').trim() === txt && x.offsetParent !== null); if (b) return b; } return null; };
const log = []; clique(d.getElementById('btn_salvar')); await esp(3000);
for (let k = 0; k < 6; k++) {
const txt = vis().map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 90)).join(' | '); log.push(txt);
if (/sucesso/i.test(txt)) { const b = btn('Ok'); if (b) clique(b); await esp(1000); break; }
if (/Fam[ií]lia|outras lojas|menor que o Custo/i.test(txt)) { const b = btn('Sim'); if (b) { clique(b); await esp(3000); continue; } }
const c = vis().map((m) => m.querySelector('#btn_confirmar')).find((x) => x); if (c) { clique(c); await esp(3000); continue; }
break;
}
return { cod, antes: antes.venda, depois, custo: antes.custo, familia: log.some((x) => /Fam[ií]lia/i.test(x)), sucesso: log.some((x) => /sucesso/i.test(x)) };
},
async aplicarLote(lista) { const out = []; for (const [c, p] of lista) { try { const r = await REAJ.precoFamilia(c, p); out.push(c + ' ' + r.antes + '→' + r.depois + ' fam:' + r.familia + ' ok:' + r.sucesso + (r.erro ? ' ' + r.erro : '')); } catch (e) { out.push(c + ' erro ' + e); } await REAJ.esp(3000); } return out; },
async ir() { location.hash = '#/vf?r=%2FreajusteDePreco%2Fedita%3Ft%3D' + Date.now(); await REAJ.esp(8000); },
async lerVenda(cods) { const d = REAJ.f().contentDocument; const o = {}; await REAJ._set('codigoDaLoja', '1'); for (const c of cods) { await REAJ._set('codigoDoProduto', String(c)); o[c] = d.getElementById('venda1').value; REAJ._custo[c] = (d.getElementById('custoProduto') || {}).value || ''; } return o; },
_custo: {}, // custo gravado de cada código lido pelo lerVenda (CONF.custos() devolve) — 04/12/2026
};
window.bg = (fn) => { window._bg = { done: false }; Promise.resolve().then(fn).then((r) => { window._bg = { done: true, r }; }, (e) => { window._bg = { done: true, r: 'ERRO ' + e }; }); return 'iniciado'; };
window.esperarBg = async (s) => { for (let i = 0; i < (s || 25) && !(window._bg && window._bg.done); i++) await new Promise((r) => setTimeout(r, 1000)); return window._bg && window._bg.done ? window._bg.r : 'rodando'; };
window.MOV = (function(){
const esp = (ms) => new Promise((r) => setTimeout(r, ms));
const ctx = () => { const f = PROD.f(); return { f, d: f.contentDocument, w: f.contentWindow, $: f.contentWindow.jQuery }; };
const dlg = (d) => Array.from(d.querySelectorAll('.modal, .bootbox, [role=dialog]')).filter(e => e.offsetParent !== null);
const botao = (d, t) => Array.from(d.querySelectorAll('.modal button, .bootbox button')).find(b => b.offsetParent !== null && b.innerText.trim() === t);
const aba = (d, t) => Array.from(d.querySelectorAll('a')).find(a => a.offsetParent !== null && a.innerText.trim() === t).click();
async function abrir(cod) {
location.hash = '#/vf?r=%2Fproduto%2Fcadastro%3Ft%3D' + Date.now(); await esp(8000);
let { d, w, $ } = ctx();
d.getElementById('codigo').value = String(cod); $('#codigo').trigger('change'); d.getElementById('botaoPesquisar').click();
let row; for (let i = 0; i < 15 && !row; i++) { await esp(1000); row = Array.from(d.querySelectorAll('table tbody tr[role=row]')).find(r => { const t = Array.from(r.querySelectorAll('td')).find(x => x.innerText.trim()); return t && t.innerText.trim() === String(cod); }); }
if (!row) throw 'não achei ' + cod;
PROD.clique(w, Array.from(row.querySelectorAll('td')).find(t => t.innerText.trim()), true);
for (let i = 0; i < 20; i++) { await esp(1000); ({ d } = ctx()); if (d.getElementById('gridProdutoAux') && d.getElementById('codigo').value === String(cod) && d.getElementById('descricao').value) break; }
await esp(1500); ({ d } = ctx());
if (d.getElementById('codigo').value !== String(cod)) throw 'abriu errado ' + d.getElementById('codigo').value;
}
function ler() {
const { d } = ctx();
const aux = Array.from(d.querySelectorAll('#gridProdutoAux tr.jqgrow')).map(r => { const o = {}; r.querySelectorAll('input').forEach(i => o[i.name.split('.').pop()] = i.value); return o; });
const forn = Array.from(d.querySelectorAll('#gridFornecedor tr.jqgrow')).map(r => { const o = {}; r.querySelectorAll('input').forEach(i => o[i.name.replace('referenciaDoFornecedor[].', '')] = i.value); return o; });
return { cod: d.getElementById('codigo').value, desc: d.getElementById('descricao').value, aux, forn };
}
async function excluirTudo(gridId, btnId, abaNome) {
const { d, w, $ } = ctx(); aba(d, abaNome); await esp(1000);
for (let i = 0; i < 20; i++) {
const r = d.querySelector('#' + gridId + ' tr.jqgrow'); if (!r) break;
PROD.clique(w, Array.from(r.querySelectorAll('td')).find(t => t.offsetParent !== null)); await esp(500);
$('#' + btnId).click(); await esp(1200); const s = botao(d, 'Sim'); if (!s) throw 'sem confirmação ' + gridId; PROD.clique(w, s); await esp(1200);
}
}
async function addForn(o, nivel) {
const { d, w, $ } = ctx(); aba(d, 'Fornecedor'); await esp(1000);
$('#adicionarFornecedor').click(); await esp(1500);
const c = d.getElementById('codigoFornecedor'); c.focus(); c.value = o['fornecedor.codigo']; $(c).trigger('change').trigger('blur'); await esp(2500);
const s = $('#unidadeDoFornecedor'); if (d.getElementById('unidadeDoFornecedor').options.length <= 1) { s.select2('open'); await esp(2000); s.select2('close'); }
s.val(o.unidade).trigger('change'); await esp(400);
const q = d.getElementById('qtdItensFornecedor'); q.focus(); q.value = o.quantidade.replace(/,000$/, ''); $(q).trigger('keyup').trigger('change').trigger('blur');
const r = d.getElementById('referenciaFornecedor'); r.focus(); r.value = o.referencia; $(r).trigger('keyup').trigger('change').trigger('blur');
$('#niveisFornecedor').val(nivel).trigger('change'); await esp(400);
PROD.clique(w, d.getElementById('adicionaItemDeFornecedorNaGrid')); await esp(2000);
const m = dlg(d).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 150)); if (m.length) { const ok = botao(d, 'Ok'); if (ok) PROD.clique(w, ok); await esp(600); }
return m;
}
async function addEan(cod, fator) {
const { d, w, $ } = ctx(); aba(d, 'Principal'); await esp(1000);
$('#adicionarAuxiliar').click(); await esp(1500);
$('#tipoDeProdutoAuxiliar').val('EAN').trigger('change'); await esp(300);
const e = d.getElementById('entradaDoCodAux'); e.focus(); e.value = cod; $(e).trigger('keyup').trigger('change');
const fa = d.getElementById('fatorDoCodAux'); fa.value = String(parseFloat(fator) || 1); $(fa).trigger('change');
const t = d.getElementById('eanTributado'); if (t.checked) t.click();
await esp(300); PROD.clique(w, d.getElementById('botaoConfirmaCodigoAux')); await esp(1500);
const m = dlg(d).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 150)); if (m.length) { const ok = botao(d, 'Ok'); if (ok) PROD.clique(w, ok); await esp(600); }
return m;
}
async function mover(a, b) {
const log = { a, b };
await abrir(a); const A = ler(); log.A = A;
await excluirTudo('gridProdutoAux', 'excluirAuxiliar', 'Principal');
await excluirTudo('gridFornecedor', 'excluirFornecedor', 'Fornecedor');
log.gravouA = (await PROD.gravarCompleto()).join(' | ');
localStorage['MOV_' + a] = JSON.stringify(A);
if (!/sucesso/i.test(log.gravouA)) return log;
return completarB(b, A, log);
}
async function completarB(b, A, log) {
log = log || { b };
await abrir(b); const B = ler(); log.Bantes = B;
log.forn = [];
for (const o of A.forn) {
if (B.forn.some(x => x['fornecedor.codigo'] === o['fornecedor.codigo'] && x.referencia === o.referencia)) { log.forn.push('já tinha ' + o['fornecedor.codigo'] + '/' + o.referencia); continue; }
log.forn.push(o['fornecedor.codigo'] + '/' + o.referencia + ' ' + JSON.stringify(await addForn(o, B.forn.length ? 'SECUNDARIO' : o.nivel)));
}
log.ean = [];
for (const x of A.aux) log.ean.push(x.codigo + ' ' + JSON.stringify(await addEan(x.codigo, x.fator)));
log.gravouB = (await PROD.gravarCompleto()).join(' | ');
log.Bdepois = ler();
return log;
}
return { abrir, ler, mover, completarB };
})();
window.CONF = {
async nota(numero, emissao) {
await NF.lista();
if (emissao) await NF.notasPorEmissao(emissao);
else { // sem data: procura pelo nº em 2026 inteiro (todas as situações)
NF.abrirFiltro(); const d0 = NF._doc(); d0.getElementById('botaoLimparFiltros').click(); await new Promise((r) => setTimeout(r, 800));
NF._setValor(d0.getElementById('numeroDocumento'), String(numero)); NF._setValor(d0.getElementById('dataInicialEmissao'), '01/01/2026');
NF._setValor(d0.getElementById('dataFinalEmissao'), new Date().toLocaleDateString('pt-BR'));
d0.querySelectorAll('input[name="filtro.situacoes[]"]').forEach((cb) => { cb.checked = false; });
d0.getElementById('botaoPesquisar').click(); await new Promise((r) => setTimeout(r, 4000));
}
const g = NF._jq()(NF._doc().getElementById('gridNotaFiscalCompra')).data('kendoGrid');
const it0 = g.dataSource.data().find((x) => String(x.numeroDoDocumento) === String(numero));
const it = it0 && (it0.toJSON ? it0.toJSON() : it0);
if (!it) return { erro: 'nota ' + numero + ' não achada em ' + emissao + ' (se está PENDENTE, ver tecnico.md armadilhas)' };
const h = await (await fetch('/notaFiscalCompra/visualiza/' + it.codigo)).text();
const itens = h.split('myDataItens.push({').slice(1).map((b) => {
const v = (k) => (b.match(new RegExp(k + ':\\s*"([^"]*)"')) || [])[1] || '';
return { seq: v('sequencial'), cod: v('codigoDoProduto'), desc: v('descricaoDoProduto'), un: v('unidadeDoItem'),
iu: v('quantidadeDeItensNaUnidade'), qtd: v('quantidade'), emb: v('valorDaEmbalagem'), total: v('valorTotalDoItem'), cfop: v('cfopDoItem'),
desconto: v('valorDoDescontoNaoTributado'), frete: v('valorDoFrete'), ipi: v('valorDoIPI'), outras: v('valorOutrasDespesas'), st: v('valorDoICMSComSubstituicaoTributaria') };
});
const d = (s) => { const t = new Date(s); return s && !isNaN(t) ? t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0') : ''; };
return { numero: String(numero), codigo: it.codigo, fornecedor: it.fornecedor, cnpj: it.cnpj, situacao: it.situacao,
emissao: d(it.dataDaEmissao), entrada: d(it.dataDeOperacao), valor: it.valor, operacao: it.operacaoFiscal && it.operacaoFiscal.codigo, itens };
},
async vendas(cods) {
location.hash = '#/'; await new Promise((r) => setTimeout(r, 1500)); // sempre recarregar (tela parada devolve vazio — 03/12)
location.hash = '#/vf?r=%2FreajusteDePreco%2Fedita'; await new Promise((r) => setTimeout(r, 7000));
return await REAJ.lerVenda(cods.map(String));
},
custos() { return { ...REAJ._custo }; },
async fim(cods) { const vendas = await CONF.vendas(cods); return JSON.stringify({ vendas, custos: CONF.custos() }); },
async notaJ(numero, emissao) { return JSON.stringify(await CONF.nota(numero, emissao)); }, // depois do CONF.vendas: custo GRAVADO de cada código → "custos" do JSON
async caixas(lista, fornTxt) {
const out = {};
for (const [c, cx] of lista) {
try {
location.hash = '#/'; await new Promise((r) => setTimeout(r, 1500)); location.hash = '#/vf?r=%2Fproduto%2Fcadastro';
await new Promise((r) => setTimeout(r, 6000));
const l = await PROD.abrir(c);
const linha = l.fornecedores.find((x) => x.toUpperCase().includes(fornTxt.toUpperCase())) || '';
const m = linha.match(/\b(UN|CX|FD|KG|PCT|DP|CT)\s+([\d.,]+)/);
out[c] = { esperado: String(cx), gravado: m ? m[2] : null, linha };
} catch (e) { out[c] = { esperado: String(cx), gravado: null, erro: e.message }; }
}
return out;
},
};
'CONF ok';
window.RENOME = async (lista) => { const esp=(ms)=>new Promise(r=>setTimeout(r,ms)); const out=[];
for (const [c,n] of lista) { try {
location.hash='#/'; await esp(1500); location.hash='#/vf?r=%2Fproduto%2Fcadastro';
for (let i=0;i<20;i++){ await esp(1000); const f=PROD.f(); if (f && f.contentDocument && f.contentDocument.getElementById('botaoPesquisar')) break; }
await esp(1000);
await PROD.abrir(c); const f=PROD.f(), d=f.contentDocument, $=f.contentWindow.jQuery;
const antes=d.getElementById('descricao').value; const nome=n.slice(0,80);
$('#descricao').val(nome).trigger('change'); $('#descReduzida').val(nome.slice(0,20)).trigger('change'); await esp(500);
const g = await PROD.gravarCompleto(); out.push(c+': '+antes+' -> '+nome+' | '+g.join(' | '));
} catch(e){ out.push(c+': ERRO '+e.message); } }
return out; };
(function () {
const esp = (ms) => new Promise((r) => setTimeout(r, ms));
window.CL2 = {
async um(m, desc, eans, peso) {
location.hash = '#/vf?r=%2Fproduto%2Fcadastro%3Ft%3D' + Date.now(); await esp(9000); try { await PROD.abrir(m); } catch (e) {} await esp(1500);
let d = PROD.f().contentDocument, w = PROD.f().contentWindow;
if (d.getElementById('codigo').value !== String(m)) return { desc, erro: 'não abriu modelo' };
PROD.clique(w, d.getElementById('btn_clonar')); await esp(3500); d = PROD.f().contentDocument; w = PROD.f().contentWindow;
PROD.clique(w, d.getElementById('confirmaClonagem')); await esp(10000);
const f = PROD.f(); d = f.contentDocument; w = f.contentWindow; const $ = w.jQuery; const cod = d.getElementById('codigo').value;
if (cod === String(m)) return { desc, erro: 'clone falhou' };
const aba = (t) => Array.from(d.querySelectorAll('a')).find((a) => a.offsetParent !== null && a.innerText.trim() === t).click();
aba('Impostos'); await esp(1200);
if (d.getElementById('codigoDaNatureza').value !== '409') {
PROD.clique(w, d.getElementById('pesquisaDeNatureza')); await esp(2200);
const mm = Array.from(d.querySelectorAll('.modal,[role=dialog]')).filter((e) => e.offsetParent !== null).pop();
const c = mm.querySelector('[name="naturezaDeImpostoFederal.codigo"]'); c.value = '409'; $(c).trigger('change');
PROD.clique(w, mm.querySelector('#botaoPesquisarPopup')); await esp(2200);
const n = mm.querySelector('tbody tr[id="409"]'); if (n) { PROD.clique(w, n.querySelector('td')); await esp(400); PROD.clique(w, mm.querySelector('#selecionarPopupPesquisa')); await esp(1800); }
}
aba('Principal'); await esp(800);
const de = d.getElementById('descricao'); de.value = peso ? desc + ' ' + cod : desc; $(de).trigger('change').trigger('blur');
const pd = d.getElementById('permiteDesconto'); if (pd && !pd.checked) { pd.click(); $(pd).trigger('change'); }
const rad = Array.from(d.querySelectorAll('input[name="produto.pesoVariavel"]')).find((c) => c.value === (peso ? 'SIM' : 'NAO'));
if (rad && !rad.checked) { PROD.clique(w, rad); rad.checked = true; $(rad).trigger('change'); await esp(600); }
const msgs = []; let i = 0;
for (const ean of eans || []) {
$('#adicionarAuxiliar').click(); await esp(1500); $('#tipoDeProdutoAuxiliar').val('EAN').trigger('change'); await esp(300);
const e = d.getElementById('entradaDoCodAux'); e.focus(); e.value = ean; $(e).trigger('keyup').trigger('change');
const fa = d.getElementById('fatorDoCodAux'); fa.value = '1'; $(fa).trigger('change');
const t = d.getElementById('eanTributado'); if (i === 0 && !t.checked) t.click(); if (i > 0 && t.checked) t.click(); await esp(300);
PROD.clique(w, d.getElementById('botaoConfirmaCodigoAux')); await esp(1500);
const dl = Array.from(d.querySelectorAll('.bootbox')).filter((x) => x.offsetParent !== null).map((x) => x.innerText.replace(/\s+/g, ' ').slice(0, 90));
if (dl.length) { msgs.push(ean + ':' + dl.join('|')); const ok = Array.from(d.querySelectorAll('.bootbox button')).find((b) => b.offsetParent !== null && b.innerText.trim() === 'Ok'); if (ok) { PROD.clique(w, ok); await esp(600); } }
i++;
}
const aux = d.querySelectorAll('#gridProdutoAux tr.jqgrow').length; const g = await PROD.gravarCompleto();
return { cod, desc: de.value, aux, msgs, ok: g.some((x) => /sucesso/i.test(x)), g: g.join('|').slice(-100) };
},
};
})();
(function () {
const esp = (ms) => new Promise((r) => setTimeout(r, ms));
window.__saldoApi = async (c) => { const u = '/ajusteDeEstoque/buscaSaldo?' + new URLSearchParams({ codigoDaLoja: 1, codigoDoProduto: c, codigoDoLocal: 1, data: new Date().toLocaleDateString('pt-BR') }); return c + '=' + (await (await fetch(u, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })).text()).replace(/"/g, ''); };
const abrir = async (cod) => { location.hash = '/vf?r=%2Fproduto%2Fcadastro&t=' + Date.now(); await esp(8000); for (let k = 0; k < 2; k++) { try { await PROD.abrir(cod); } catch (e) {} const dd = PROD.f().contentDocument; if (dd.getElementById('codigo')?.value === cod && dd.getElementById('descricao')?.value) return true; } return false; };
window.__secao = async (cod, sec) => { if (!await abrir(cod)) return cod + ' não abriu'; const f = PROD.f(), d = f.contentDocument, $ = f.contentWindow.jQuery; Array.from(d.querySelectorAll('a')).find((a) => a.offsetParent && a.innerText.trim() === 'Principal').click(); await esp(1000); const antes = $('#secao option:selected').text(); $('#secao').select2('open'); await esp(2000); $('#secao').select2('close'); $('#secao').val(sec).trigger('change'); await esp(800); const g = await PROD.gravarCompleto(); return cod + ' ' + antes + ' → ' + $('#secao option:selected').text() + ' | ' + g.join('|').slice(-45); };
window.__rendF = async (cod, fund) => { if (!await abrir(cod)) return cod + ' não abriu'; const f = PROD.f(), d = f.contentDocument, w = f.contentWindow, $ = w.jQuery; PROD.clique(w, d.getElementById('composicao_RENDIMENTO')); await esp(1500); const u = d.getElementById('fatorRendimentoUND'), c = d.getElementById('fatorRendimentoCusto'); u.value = fund; $(u).trigger('change').trigger('blur'); c.value = '1'; $(c).trigger('change').trigger('blur'); await esp(800); const g = await PROD.gravarCompleto(); return cod + ' und=' + u.value + ' custo=' + c.value + ' → ' + g.join('|').slice(-45); };
window.__lancRend = async (mp, q, comps, obs) => {
location.hash = '/vf?r=%2Frendimento%2Fnovo&t=' + Date.now(); await esp(9000);
const f = document.querySelector('iframe[src*="rendimento"]'); const d = f.contentDocument, w = f.contentWindow, $ = w.jQuery;
const lj = d.getElementById('codigoDaLojaDoRendimento'); lj.value = '1'; $(lj).trigger('change').trigger('blur'); await esp(3500);
const sel = d.getElementById('localDalojaDoRendimento'); const c = sel.nextElementSibling?.querySelector('.select2-selection'); if (c) c.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true })); await esp(2500); try { $(sel).select2('close'); } catch (e) {} $(sel).val('1').trigger('change'); await esp(800);
const fu = d.getElementById('codigoDoFuncionarioDoRendimento'); fu.value = '2'; $(fu).trigger('change').trigger('blur'); await esp(2000);
const o = d.getElementById('observacaoDoRendimento'); o.value = obs || ''; $(o).trigger('change');
PROD.clique(w, d.getElementById('adicionaLinhaMateriaPrima')); await esp(2500); const x = d.getElementById('codigoDoProdutoDoProdutoMateriaPrima'); x.value = mp; $(x).trigger('change').trigger('blur'); await esp(3500); const qq = d.getElementById('quantidadeDoProdutoMateriaPrima'); qq.value = q; $(qq).trigger('change').trigger('blur'); await esp(500); PROD.clique(w, d.getElementById('adicionarProdutoMateriaPrimaNaGrid')); await esp(3000);
for (const cc of comps) { PROD.clique(w, d.getElementById('adicionaLinhaRendimentosDoProduto')); await esp(2500); const y = d.getElementById('codigoDoRendimentoDoProduto'); y.value = cc; $(y).trigger('change').trigger('blur'); await esp(3500); const z = d.getElementById('quantidadeDoRendimentoDoProduto'); z.value = q; $(z).trigger('change').trigger('blur'); await esp(500); PROD.clique(w, d.getElementById('adicionarRendimentosDoProdutoNaGrid')); await esp(3500); const m = [...d.querySelectorAll('.modal')].filter((e) => getComputedStyle(e).display != 'none').pop(); if (m && m.querySelector('#codigoDoRendimentoDoProduto')) m.querySelector('button.close')?.click(); await esp(800); }
return [d.body.innerText.replace(/\s+/g, ' ').match(/Matéria Prima Código.{0,420}/)?.[0], ['quebraDaQuantidadeDosRendimentos', 'totalDaQuantidadeDosRendimentos', 'totalDaMateriaPrima'].map((i) => d.getElementById(i).value).join(' / ')];
};
window.__gravarRend = async () => { const f = document.querySelector('iframe[src*="rendimento"]'); const d = f.contentDocument, w = f.contentWindow, $ = w.jQuery; const vis = () => [...d.querySelectorAll('.modal,.bootbox')].filter((e) => getComputedStyle(e).display != 'none').map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 100)); $('#btn_gravar_rendimento').trigger('click'); await esp(3000); const x = d.getElementById('idDataProducao'); if (!x.value) { x.value = new Date().toLocaleDateString('pt-BR'); $(x).trigger('change'); } $('#btnGravarDataProducaoDoRendimento').trigger('click'); await esp(3000); const a = vis(); const b = [...d.querySelectorAll('.bootbox button')].find((b) => b.innerText.trim() === 'Sim'); if (b) { PROD.clique(w, b); await esp(4000); } return [a, vis()]; };
})();
(function () {
if (window.VIVO && window.VIVO.t) clearInterval(window.VIVO.t);
const V = window.VIVO = { log: [], caiu: null, t: null };
const ping = async () => {
const h = new Date().toLocaleTimeString('pt-BR');
try {
const r = await fetch('/produto/cadastro/temControlaEstoque?codigoDoProduto=1', { headers: { 'X-Requested-With': 'XMLHttpRequest' }, cache: 'no-store' });
const s = (await r.text()).trim();
const ok = r.ok && s.length < 50;
V.log.push(h + (ok ? ' ok' : ' CAIU ' + r.status)); if (V.log.length > 20) V.log.shift();
if (!ok && !V.caiu) V.caiu = h;
if (ok) V.caiu = null;
} catch (e) { V.log.push(h + ' erro ' + e); }
};
V.t = setInterval(ping, 240000); ping();
})();
window.XML = {
async itens(codigo) {
if (!codigo) { const e = NF._doc().getElementById('codigo'); codigo = e && e.value; }
if (!codigo) return { erro: 'sem codigo da nota' };
const x = await (await fetch('/notaFiscalCompra/xml?codigo=' + codigo)).text();
const num = (b, k) => { const m = b.match(new RegExp('<' + k + '>([^<]*)</' + k + '>')); return m ? parseFloat(m[1]) || 0 : 0; };
const txt = (b, k) => { const m = b.match(new RegExp('<' + k + '>([^<]*)</' + k + '>')); return m ? m[1] : ''; };
const itens = [...x.matchAll(/<det nItem="(\d+)">([\s\S]*?)<\/det>/g)].map((m) => {
const b = m[2];
return { n: m[1], cProd: txt(b, 'cProd'), ean: txt(b, 'cEAN'), xProd: txt(b, 'xProd'), cfop: txt(b, 'CFOP'),
uCom: txt(b, 'uCom'), qCom: num(b, 'qCom'), uTrib: txt(b, 'uTrib'), qTrib: num(b, 'qTrib'),
vProd: num(b, 'vProd'), vDesc: num(b, 'vDesc'), vFrete: num(b, 'vFrete'), vSeg: num(b, 'vSeg'), vOutro: num(b, 'vOutro'),
vST: num(b, 'vICMSST'), vFCPST: num(b, 'vFCPST'), vIPI: num(b, 'vIPI'), cst: txt(b, 'CST'), inf: txt(b, 'infAdProd').slice(0, 120) };
});
const t = (x.match(/<ICMSTot>([\s\S]*?)<\/ICMSTot>/) || [])[1] || '';
return { codigo: String(codigo), vNF: num(t, 'vNF'), vProd: num(t, 'vProd'), vST: num(t, 'vST'), vIPI: num(t, 'vIPI'), itens };
},
};
'XML ok';
(function () {
const esp = (ms) => new Promise((r) => setTimeout(r, ms));
const A = window.AUTO = { st: null };
A.roda = (fn) => { if (A.st && !A.st.done) return 'JÁ TEM TRABALHO RODANDO: ' + A.st.passo; const s = A.st = { done: false, entregue: false, passo: 'início', r: null }; Promise.resolve().then(() => fn(s)).then((r) => { s.r = r; }, (e) => { s.r = { erro: String(e), passo: s.passo }; }).then(() => { s.done = true; }); return 'iniciado'; };
A.espera = async (seg) => { const s = A.st; if (!s) return 'nada rodando'; for (let i = 0; i < (seg || 38) && !s.done; i++) await esp(1000); if (!s.done) return 'rodando: ' + s.passo; if (s.entregue) return 'ok (já entregue; AUTO.st.r repete)'; s.entregue = true; return JSON.stringify(s.r); };
const natOp = async () => { const e = NF._doc().getElementById('codigo'); if (!e || !e.value) return ''; const x = await (await fetch('/notaFiscalCompra/xml?codigo=' + e.value)).text(); const t = (k) => (x.match(new RegExp('<' + k + '>([^<]*)</' + k + '>')) || [])[1] || ''; const cf = [...new Set([...x.matchAll(/<CFOP>(\d+)<\/CFOP>/g)].map((m) => m[1]))]; const n = t('natOp'), fin = t('finNFe'); return (/BONIF|BRINDE|DOA[CÇ]/i.test(n) || cf.some((c) => /^[56]910$/.test(c)) ? '⚠ BONIFICAÇÃO: ' : '') + (fin === '4' ? '⚠ DEVOLUÇÃO: ' : '') + n + ' ' + cf.join(','); };
A.entradas = (nums) => A.roda(async (s) => { const out = []; for (const n of nums) { s.passo = 'entrada ' + n; try { await NF.lista(); const r = await NF.entrada(String(n)); try { r.natOp = await natOp(); } catch (e) {} out.push(r); } catch (e) { out.push({ num: String(n), erro: String(e) }); } } await NF.lista(); return out; });
A.efetivar = (notas) => A.roda(async (s) => { const out = []; for (const x of notas) { const o = { num: String(x.num), lote: x.lote || [] }; out.push(o); try {
s.passo = 'nota ' + o.num + ': abrir'; await NF.lista(); const p = await NF.prepararNota(o.num, x.op || '1', true); if (p.erro || p.erros) { o.erro = p.erro || p.erros; continue; }
if (x.lote && x.lote.length) { s.passo = 'nota ' + o.num + ': caixas'; const l = await NF.setLote(x.lote); const ruim = x.lote.filter(([q, v]) => { const i = NF.listarItens().find((y) => y.seq === String(q)); return !i || Math.abs(parseFloat(i.itensUnid.replace(/\./g, '').replace(',', '.')) - parseFloat(String(v).replace(',', '.'))) > 0.001; }); if (ruim.length) { o.erro = 'caixa não gravou (nota NÃO gravada): ' + JSON.stringify(ruim) + ' ' + l.join(' '); continue; } }
s.passo = 'nota ' + o.num + ': gravar e efetivar'; if (x.aVista) { const g = await NF.gravarNota(); const tt = await NF.aVista(); if (!tt.length) { o.parado = 'à vista não gerou título'; continue; } o.titulos = tt; const e = await NF.efetivarEAbrirAjuste(true); if (!e || !e.grid) { o.erro = e; continue; } o.grid = e.grid; await NF.fecharAjusteSemGravar(); } else Object.assign(o, await NF.gravarEEfetivar()); if (o.grid && o.grid.length >= 4000) o.aviso = 'grade cortada em 4000: tecnico.md "Nota grande"';
} catch (e) { o.erro = String(e) + ' em ' + s.passo; } } return out; });
const enviar = async (s) => {
s.passo = 'enviar ao caixa'; location.hash = '#/'; await esp(1500); location.hash = '#/vf?r=%2Fsynch%2Fsincronizacao'; await esp(8000);
const f = [...document.querySelectorAll('iframe')].find((i) => (i.src || '').includes('synch/sincronizacao')); if (!f) return { erro: 'tela de sincronização não abriu' };
const w = f.contentWindow, d = f.contentDocument; const l = d.querySelector('#checkLoja1'); if (!l) return { erro: 'loja não apareceu' }; if (!l.checked) PROD.clique(w, l); await esp(800);
PROD.clique(w, d.querySelector('#sincronizacaoTotal')); await esp(2500); const quer = ['checkPRODUTO', 'checkPRECO', 'checkPOSICAO_ESTOQUE', 'enviaCargaAposSincronizacao'];
const cb = [...d.querySelectorAll('input[type=checkbox]')].filter((c) => c.offsetParent && c.id !== 'checkLoja1'); for (const c of cb) if (c.checked !== quer.includes(c.id)) PROD.clique(w, c); await esp(500);
const ok = quer.every((q) => (d.getElementById(q) || {}).checked) && cb.filter((c) => c.checked).length === quer.length; if (!ok) return { erro: 'opções erradas, não confirmei', marcadas: cb.filter((c) => c.checked).map((c) => c.id) };
PROD.clique(w, d.querySelector('#confirmacaoSincronizacaoTotal')); await esp(6000); const t = d.body.innerText; const st = (t.match(/PENDENTE|OFFLINE/g) || [])[0] || '?'; return { enviado: /PENDENTE/.test(t), status: st, pct: (t.match(/\d+%/) || [])[0] || '' };
};
A.enviar = () => A.roda(enviar);
A._ean = async ([cod, ean, fator, trib], teste) => {
location.hash = '#/'; await esp(1500); location.hash = '#/vf?r=%2Fproduto%2Fcadastro'; await esp(7000); try { await PROD.abrir(String(cod)); } catch (e) {} await esp(800);
const f = PROD.f(), d = f.contentDocument, w = f.contentWindow, $ = w.jQuery; if ((d.getElementById('codigo') || {}).value !== String(cod)) return { cod, ean, erro: 'produto não abriu' };
const vis = () => [...d.querySelectorAll('.bootbox')].filter((x) => x.offsetParent !== null).map((x) => x.innerText.replace(/\s+/g, ' ').slice(0, 120)); const ok = () => { const b = [...d.querySelectorAll('.bootbox button')].find((x) => x.offsetParent !== null && x.innerText.trim() === 'Ok'); if (b) PROD.clique(w, b); };
const grade = () => [...d.querySelectorAll('#gridProdutoAux tr.jqgrow')].map((r) => r.innerText.replace(/\s+/g, ' ').trim()); const tem = () => [...d.querySelectorAll('#gridProdutoAux tr.jqgrow td')].some((c) => c.textContent.trim().replace(/^0+/, '') === String(ean).replace(/^0+/, ''));  const desc = d.getElementById('descricao').value; if (tem()) return { cod, ean, desc, ok: true, ja: true };
for (const tipo of ['EAN', 'LITERAL']) {
$('#adicionarAuxiliar').click(); await esp(1500); $('#tipoDeProdutoAuxiliar').val(tipo).trigger('change'); await esp(300); const e = d.getElementById('entradaDoCodAux'); e.focus(); e.value = ean; $(e).trigger('keyup').trigger('change'); const fa = d.getElementById('fatorDoCodAux'); fa.value = String(fator || 1); $(fa).trigger('change');
const t = d.getElementById('eanTributado'); if (t && t.checked !== (trib === 'S' && tipo === 'EAN')) t.click(); await esp(300); PROD.clique(w, d.getElementById('botaoConfirmaCodigoAux')); await esp(1500);
const dl = vis(); if (dl.length) { ok(); await esp(700); if (tipo === 'EAN' && dl.some((x) => /inv[aá]lido/i.test(x))) continue; return { cod, ean, desc, erro: dl.join('|') }; }
if (!tem()) return { cod, ean, desc, erro: 'não entrou na grade' }; if (teste) return { cod, ean, desc, ok: true, teste: true, tipo, grade: grade() };
const g = await PROD.gravarCompleto(); return { cod, ean, desc, tipo, fator: String(fator || 1), ok: g.some((x) => /sucesso/i.test(x)), msg: g.join('|').slice(-80) };
} return { cod, ean, desc, erro: 'EAN e LITERAL recusados' };
};
A.celular = (l, envia) => A.roda(async (s) => { const o = { precos: [], eans: [] };
if ((l.precos || []).length) { s.passo = 'preços'; location.hash = '#/'; await esp(1500); location.hash = '#/vf?r=%2FreajusteDePreco%2Fedita'; await esp(9000); for (const [c, p] of l.precos) { s.passo = 'preço ' + c; try { const r = await REAJ.precoFamilia(String(c), p); o.precos.push({ cod: String(c), prod: (r.antes && r.antes.prod) || '', antes: r.antes && r.antes.venda ? r.antes.venda : r.antes, depois: r.depois, fam: !!r.familia, ok: !!r.sucesso, erro: r.erro }); } catch (e) { o.precos.push({ cod: String(c), ok: false, erro: String(e) }); } await esp(3000); } }
for (const x of l.eans || []) { s.passo = 'código ' + x[1]; try { o.eans.push(await A._ean(x)); } catch (e) { o.eans.push({ cod: x[0], ean: x[1], ok: false, erro: String(e) }); } }
const tudo = [...o.precos, ...o.eans]; if (envia) o.caixa = tudo.length && tudo.every((x) => x.ok) ? await enviar(s) : { erro: 'NÃO enviei: tem item sem ok' }; return o; });
})();
'AUTO ok';
'ferramentas ok: ' + ['NF','CAD','PROD','FAM','REAJ','MOV','CONF','RENOME','CL2','XML','AUTO'].filter(k=>window[k]).join(',')`; try { localStorage.TUDO_toolkit = src; } catch (e) {} try { const r = indexedDB.open('vfkit', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => r.result.transaction('k', 'readwrite').objectStore('k').put(src, 'tudo'); } catch (e) {} return eval(src); })()
