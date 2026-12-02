/* ============================================================
   CredyFast — caja.js  |  Módulo de Caja (NUEVO — Fase B)
   Cajero: saldo, retiros, venta contado, vaciar cartera
   Supervisor+: corte de caja
   ============================================================ */

const Caja = (() => {

  let _saldoData = null;
  let _productos = [];

  function render() {
    const user  = State.get('user');
    const esSup = ['SuperUsuario','Supervisor'].includes(user?.rol);
    const puedeArqueo = ['SuperUsuario', 'Supervisor', 'Cajero'].includes(user?.rol);

    return `
    <div>
      <div class="section-header">
        <h2>Caja</h2>
        <button class="btn btn-outline btn-sm" id="caja-refresh">↻ Actualizar</button>
      </div>

      <div class="caja-layout">

        <!-- Panel izquierdo: saldo + acciones -->
        <div>
          <div class="card" style="margin-bottom:14px">
            ${!esSup && user?.rol === 'Cajero' ? `
            <div class="saldo-display" style="background:var(--cf-surface);border-bottom:1px solid var(--cf-border)">
              <div class="saldo-label" style="font-size:.82rem;opacity:.7">Revisa bien los billetes</div>
              <div class="saldo-main" style="font-size:1.1rem;letter-spacing:0">Modo Cajero</div>
              <div class="saldo-sub" style="color:var(--cf-muted);font-size:.78rem">Si detectas billetes falsos, escribe "FALSO" con plumon permanente en todo el billete</div>
            </div>` : `
            <div class="saldo-display">
              <div class="saldo-label">Saldo en Caja (Efectivo)</div>
              <div class="saldo-main" id="saldo-main">—</div>
              <div class="saldo-sub" id="saldo-sub"></div>
            </div>`}
            <div style="padding:14px">
              <button class="caja-action-btn" id="btn-caja-pago">
                <span class="caja-btn-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="6" y1="15" x2="10" y2="15"/></svg></span>
                <div><div>Registrar Pago</div><div style="font-size:.75rem;font-weight:400;color:var(--cf-muted)">Ir al POS</div></div>
              </button>
              <button class="caja-action-btn" id="btn-caja-contado">
                <span class="caja-btn-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg></span>
                <div><div>Venta de Contado</div><div style="font-size:.75rem;font-weight:400;color:var(--cf-muted)">Venta directa</div></div>
              </button>
              <button class="caja-action-btn" id="btn-caja-retiro">
                <span class="caja-btn-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/><path d="m15 4 3-3m0 0h-3m3 0v3"/></svg></span>
                <div><div>Retiro</div><div style="font-size:.75rem;font-weight:400;color:var(--cf-muted)">Retiro de caja</div></div>
              </button>

              ${puedeArqueo ? `
              <button class="caja-action-btn" id="btn-caja-arqueo">
                <span class="caja-btn-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h18"/></svg></span>
                <div><div>Arqueo de Caja</div><div style="font-size:.75rem;font-weight:400;color:var(--cf-muted)">Conteo físico</div></div>
              </button>` : ''}

              ${esSup ? `
              <button class="caja-action-btn" id="btn-caja-corte">
                <span class="caja-btn-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></span>
                <div><div>Corte de Caja</div><div style="font-size:.75rem;font-weight:400;color:var(--cf-muted)">Reporte del día</div></div>
              </button>` : ''}
            </div>
          </div>

          <!-- Saldo cobradores en campo -->
          <div class="card">
            <div class="card-header">
              <h3><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:6px"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>Cobradores en Campo</h3>
            </div>
            <div id="caja-cobradores"><div class="table-empty">Cargando…</div></div>
          </div>
        </div>

        <!-- Panel derecho: movimientos -->
        <div>
          <div class="card">
            <div class="card-header">
              <h3>Movimientos del Día</h3>
              <div style="display:flex;gap:8px">
                <select id="caja-filtro-tipo" class="btn btn-outline btn-sm" style="font-weight:500">
                  <option value="">Todos</option>
                  <option value="INGRESO">Ingresos</option>
                  <option value="EGRESO">Egresos</option>
                </select>
              </div>
            </div>
            <div id="caja-movimientos"><div class="table-empty">Cargando…</div></div>
          </div>
        </div>
      </div>

      <!-- Modal: Retiro -->
      <div id="modal-retiro" class="hidden" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:200;display:flex;align-items:center;justify-content:center;padding:16px">
        <div class="card" style="width:100%;max-width:400px">
          <div class="card-header"><h3>Retiro de Caja</h3><button class="btn btn-ghost btn-sm" id="modal-retiro-close">✕</button></div>
          <div class="card-body">
            <div class="form-group">
              <label>Tipo de retiro *</label>
              <select id="retiro-tipo">
                <option value="Retiro de respaldo">Retiro de respaldo</option>
                <option value="Retiro de supervisor">Retiro de supervisor</option>
              </select>
            </div>
            <div class="form-group">
              <label>Monto ($) *</label>
              <input type="number" id="retiro-monto" class="input-lg" min="0.01" step="0.01" placeholder="0.00">
            </div>
            <div class="form-group">
              <label>Comentarios</label>
              <input type="text" id="retiro-comentarios" placeholder="Motivo del retiro…">
            </div>
            <button class="btn btn-danger btn-full" id="btn-retiro-confirm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:6px"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>Confirmar Retiro
            </button>
          </div>
        </div>
      </div>

      <!-- Modal: Venta de Contado -->
      <div id="modal-contado" class="hidden" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:200;display:flex;align-items:center;justify-content:center;padding:16px">
        <div class="card" style="width:100%;max-width:540px">
          <div class="card-header">
            <h3>Venta de Contado</h3>
            <button class="btn btn-ghost btn-sm" id="modal-contado-close">✕</button>
          </div>
          <div class="card-body" id="contado-form-body">
            <!-- Barra de Filtros de Producto -->
            <div style="background:var(--cf-bg);border:1px solid var(--cf-border);border-radius:var(--radius-sm);padding:10px 12px;margin-bottom:12px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <span style="font-size:0.75rem;font-weight:700;color:var(--cf-text-secondary);text-transform:uppercase;letter-spacing:0.5px;display:flex;align-items:center;gap:5px">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                  Filtros de Búsqueda
                </span>
                <button type="button" class="btn btn-ghost btn-sm" id="btn-contado-limpiar-filtros" style="font-size:0.72rem;padding:2px 8px;height:auto">
                  ✕ Limpiar filtros
                </button>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <div>
                  <label style="font-size:0.72rem;font-weight:600;color:var(--cf-muted);margin-bottom:2px;display:block">ID Producto</label>
                  <input type="text" id="contado-filtro-id" placeholder="Ej: IDP00038..." class="input-sm" style="width:100%;font-size:0.8rem">
                </div>
                <div>
                  <label style="font-size:0.72rem;font-weight:600;color:var(--cf-muted);margin-bottom:2px;display:block">Tipo</label>
                  <select id="contado-filtro-tipo" class="input-sm" style="width:100%;font-size:0.8rem;padding:4px 8px">
                    <option value="">-- Todos los tipos --</option>
                  </select>
                </div>
                <div>
                  <label style="font-size:0.72rem;font-weight:600;color:var(--cf-muted);margin-bottom:2px;display:block">Marca</label>
                  <input type="text" id="contado-filtro-marca" placeholder="Ej: Samsung..." class="input-sm" style="width:100%;font-size:0.8rem">
                </div>
                <div>
                  <label style="font-size:0.72rem;font-weight:600;color:var(--cf-muted);margin-bottom:2px;display:block">Modelo Comercial</label>
                  <input type="text" id="contado-filtro-modelo" placeholder="Ej: Galaxy A54..." class="input-sm" style="width:100%;font-size:0.8rem">
                </div>
              </div>
              <div id="contado-filtro-conteo" style="font-size:0.72rem;color:var(--cf-muted);margin-top:6px;text-align:right"></div>
            </div>

            <div class="form-group">
              <label>Producto *</label>
              <select id="contado-producto" style="font-size:0.85rem"><option value="">-- Selecciona un producto --</option></select>
            </div>
            <div id="contado-precio-info" class="hidden" style="background:var(--cf-bg);border-radius:var(--radius-sm);padding:12px;margin-bottom:12px;font-size:.87rem"></div>

            <!-- Sección Código de Descuento -->
            <div id="contado-desc-wrapper" style="margin-bottom:12px;background:var(--cf-bg);border:1px dashed var(--cf-border);border-radius:var(--radius-sm);padding:10px">
              <div id="contado-desc-toggle-header" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer">
                <span style="font-size:0.82rem;font-weight:600;color:var(--cf-primary);display:flex;align-items:center;gap:6px">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>
                  ¿Código de descuento / autorización?
                </span>
                <span id="contado-desc-toggle-icon" style="font-size:0.75rem;color:var(--cf-muted)">▼</span>
              </div>
              <div id="contado-desc-inputs-area" class="hidden" style="margin-top:8px">
                <div style="display:flex;gap:6px">
                  <input type="text" id="contado-codigo-input" placeholder="6 dígitos..." maxlength="6" class="input-sm" style="font-family:monospace;font-weight:700;letter-spacing:2px;text-align:center;font-size:1.05rem;flex:1">
                  <button type="button" class="btn btn-outline btn-sm" id="btn-contado-validar-codigo">Validar</button>
                  <button type="button" class="btn btn-ghost btn-sm hidden" id="btn-contado-quitar-codigo" title="Quitar descuento">✕</button>
                </div>
                <div id="contado-codigo-feedback" class="hidden" style="font-size:0.78rem;margin-top:6px;line-height:1.3"></div>
              </div>
            </div>

            <div class="form-group" id="contado-tipo-pago-group">
              <label>Tipo de pago *</label>
              <div class="toggle-group" id="contado-toggle-grupo">
                <button class="toggle-btn active" id="contado-efectivo" data-tipo="Efectivo" type="button">💵 Efectivo (Caja)</button>
                <button class="toggle-btn" id="contado-transfer" data-tipo="Transferencia_o_deposito" type="button">🏦 Transferencia / Depósito</button>
              </div>
              <div id="contado-tipo-aviso" style="font-size:0.78rem;color:var(--cf-muted);margin-top:6px">
                💵 Efectivo: Dinero físico entregado en mostrador. Se suma al Saldo en Caja.
              </div>
            </div>
            <button class="btn btn-success btn-full" id="btn-contado-confirm">Confirmar Venta</button>
          </div>
          <!-- Contenedor resultado y ticket post-venta -->
          <div class="card-body hidden" id="contado-ticket-result" style="text-align:center">
            <div style="margin-bottom:8px">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <h4 style="margin:0 0 6px 0;color:var(--cf-primary)">¡Venta de Contado Registrada!</h4>
            <div id="contado-res-detalle" style="background:var(--cf-bg);border-radius:var(--radius-sm);padding:12px;margin:12px 0 16px;font-size:.88rem;line-height:1.5"></div>
            <div style="display:flex;flex-direction:column;gap:10px">
              <button class="btn btn-primary btn-full" id="btn-contado-print-termica" style="font-size:1rem;padding:12px">
                🖨 Imprimir Ticket (Térmica 80mm)
              </button>
              <button class="btn btn-outline btn-full hidden" id="btn-contado-ver-pdf" style="font-size:0.9rem">
                📄 Ver PDF de Respaldo
              </button>
              <button class="btn btn-ghost btn-full" id="btn-contado-nueva-venta" style="margin-top:4px">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal: Vaciar Cartera -->
      <div id="modal-cartera" class="hidden" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:200;display:flex;align-items:center;justify-content:center;padding:16px">
        <div class="card" style="width:100%;max-width:420px">
          <div class="card-header"><h3>Vaciar Cartera Cobrador</h3><button class="btn btn-ghost btn-sm" id="modal-cartera-close">✕</button></div>
          <div class="card-body" id="cartera-body"></div>
        </div>
      </div>

      <!-- Modal: Corte de Caja -->
      <div id="modal-corte" class="hidden" style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:200;display:flex;align-items:center;justify-content:center;padding:16px">
        <div class="card" style="width:100%;max-width:440px">
          <div class="card-header"><h3>Corte de Caja</h3><button class="btn btn-ghost btn-sm" id="modal-corte-close">✕</button></div>
          <div class="card-body" id="corte-body"></div>
        </div>
      </div>
    </div>`;
  }

  function init() {
    _loadSaldo();
    _loadMovimientos();
    _loadCobradores();

    on('caja-refresh',       'click', () => { _loadSaldo(); _loadMovimientos(); _loadCobradores(); });
    on('caja-filtro-tipo',   'change', _loadMovimientos);
    on('btn-caja-pago',      'click', () => Router.navigate('#/pos'));
    on('btn-caja-retiro',    'click', _openRetiro);
    on('btn-caja-contado',   'click', _openContado);
    on('btn-caja-corte',     'click', _openCorte);

    if ($('btn-caja-arqueo')) {
      on('btn-caja-arqueo', 'click', () => {
        ArqueoModal.open('espontaneo', (res) => {
          if (res) { _loadSaldo(); _loadMovimientos(); _loadCobradores(); }
        });
      });
    }

    on('modal-retiro-close',  'click', () => $('modal-retiro').classList.add('hidden'));
    on('modal-contado-close', 'click', () => $('modal-contado').classList.add('hidden'));
    on('btn-contado-nueva-venta', 'click', () => $('modal-contado').classList.add('hidden'));
    on('modal-cartera-close', 'click', () => $('modal-cartera').classList.add('hidden'));
    on('modal-corte-close',   'click', () => $('modal-corte').classList.add('hidden'));

    on('btn-retiro-confirm', 'click', _confirmarRetiro);
    _initContadoEvents();
  }

  // ── Saldo ──────────────────────────────────────────────────
  async function _loadSaldo() {
    const user  = State.get('user');
    const esCaj = user?.rol === 'Cajero';
    try {
      const res = await API.cajaSaldo();
      if (!res.ok) return;
      _saldoData = res;
      // Cajero no ve el saldo total en pantalla
      if (!esCaj) {
        setHTML('saldo-main', fmt.currency(res.saldoCaja));
        let sub = `Campo: ${fmt.currency(res.saldoDomicilio)} · Total Físico: ${fmt.currency(res.saldoTotal)}`;
        if (res.saldoTransferencias && res.saldoTransferencias > 0) {
          sub += `<div style="margin-top:5px;font-size:0.8rem;color:#0284c7;font-weight:600">🏦 Ingresos Bancarios (No en caja): ${fmt.currency(res.saldoTransferencias)}</div>`;
        }
        setHTML('saldo-sub', sub);
      }
    } catch(_) {}
  }


  // ── Movimientos ───────────────────────────────────────────
  async function _loadMovimientos() {
    const registro = $('caja-filtro-tipo')?.value;
    const hoy = new Date().toISOString().split('T')[0];
    try {
      const res = await API.cajaMovimientos({ fecha: hoy, ...(registro ? { registro } : {}) });
      if (!res.ok) return;
      setHTML('caja-movimientos', renderTable([
        { key: 'Marca_temporal', label: 'Hora',   render: r => fmt.dateTime(r['Marca_temporal']) },
        { key: 'Registro',       label: 'Tipo',   render: r => `<span class="badge ${r['Registro']==='INGRESO'?'badge-success':'badge-danger'}">${r['Registro']}</span>` },
        { key: 'Monto',          label: 'Monto',  class: 'td-right td-amount', render: r => fmt.currency(r['Monto']) },
        { key: 'Canal',          label: 'Canal',  render: r => `<span class="badge badge-muted">${r['Canal']||'—'}</span>` },
        { key: 'Tipo',           label: 'Método', render: r => {
            const t = String(r['Tipo'] || '').toLowerCase();
            if (t.includes('transferencia') || t.includes('deposito')) {
              return `<span class="badge" style="background:#e0f2fe;color:#0369a1;border:1px solid #bae6fd;white-space:nowrap">🏦 Transf/Dep</span>`;
            }
            return `<span class="badge" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;white-space:nowrap">💵 Efectivo</span>`;
        }},
        { key: 'Comentarios',    label: 'Detalle' },
        { key: 'Ticket_URL',     label: 'Ticket', render: r => r['Ticket_URL']
            ? `<a href="${r['Ticket_URL']}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:.75rem">🖨 Ver Ticket</a>`
            : '—'
        },
      ], res.data || [], 'Sin movimientos hoy.'));

    } catch(_) {}
  }

  // ── Cobradores ────────────────────────────────────────────
  async function _loadCobradores() {
    try {
      const res = await API.cajaSaldoCobrador();
      if (!res.ok || !res.data?.length) {
        setHTML('caja-cobradores', '<div class="table-empty">Sin cobradores con saldo pendiente.</div>');
        return;
      }
      setHTML('caja-cobradores', renderTable([
        { key: 'nombre', label: 'Cobrador', render: r => `<strong>${r['nombre'] || r['cobradorId']}</strong>` },
        { key: 'saldo', label: 'Saldo en Campo', class: 'td-right td-amount', render: r => fmt.currency(r['saldo']) },
        { key: '_acc', label: '', render: r => `<button class="btn btn-primary btn-sm" onclick="Caja._vaciarCobrador('${r['cobradorId']}',${r['saldo']},'${(r['nombre']||r['cobradorId']).replace(/'/g,'')}')">Vaciar</button>` },
      ], res.data, ''));
    } catch(_) {}
  }

  // ── Retiro ────────────────────────────────────────────────
  let _retiroEnProceso = false;
  let _retiroRequestId = null;

  function _openRetiro() {
    _retiroEnProceso = false;
    _retiroRequestId = 'RET_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    if ($('retiro-monto')) $('retiro-monto').value = '';
    if ($('retiro-comentarios')) $('retiro-comentarios').value = '';
    const btn = $('btn-retiro-confirm');
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:6px"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>Confirmar Retiro`;
    }
    $('modal-retiro').classList.remove('hidden');
    $('modal-retiro').style.display = 'flex';
  }

  async function _confirmarRetiro() {
    if (_retiroEnProceso) return;
    let monto; try { monto = requireNum($('retiro-monto').value, 'Monto', 0.01); }
    catch(e) { toast(e.message, 'warning'); return; }
    const tipo = $('retiro-tipo').value;
    const comentarios = $('retiro-comentarios').value;

    const btn = $('btn-retiro-confirm');
    _retiroEnProceso = true;
    if (btn) { btn.disabled = true; btn.textContent = 'Procesando retiro…'; }
    showLoading(true);
    try {
      const res = await API.cajaRetiro({ monto, tipo, comentarios, requestId: _retiroRequestId });
      if (res.ok) {
        toast(res.message, 'success');
        _retiroRequestId = null;
        if ($('retiro-monto')) $('retiro-monto').value = '';
        if ($('retiro-comentarios')) $('retiro-comentarios').value = '';
        $('modal-retiro').classList.add('hidden');
        _loadSaldo();
        _loadMovimientos();
      } else {
        toast(res.message, 'error');
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:6px"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>Confirmar Retiro`;
        }
      }
    } catch(_) {
      toast('Error de conexión.', 'error');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:6px"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>Confirmar Retiro`;
      }
    } finally {
      _retiroEnProceso = false;
      showLoading(false);
    }
  }

  // ── Venta de Contado ──────────────────────────────────────
  let _contadoEventsBound = false;
  let _contadoDescuentoActivo = null;

  function _renderContadoProductosSelect(lista = null) {
    const items = lista !== null ? lista : _productos;
    const sel = $('contado-producto');
    const conteo = $('contado-filtro-conteo');
    if (!sel) return;

    const valorPrevio = sel.value;

    let html = `<option value="">-- Selecciona un producto (${items.length} disponible${items.length === 1 ? '' : 's'}) --</option>`;
    items.forEach(p => {
      const id = p['IDProd'] || '—';
      const tipo = p['Tipo'] || p['TIPO'] || '—';
      const marca = p['MARCA'] || '—';
      const modCom = p['MOD_COMERCIAL'] || p['MODELO'] || '—';
      const precio = fmt.currency(p['Precio_de_contado']);
      html += `<option value="${p['IDProd']}">${id} - ${tipo} - ${marca} - ${modCom} · ${precio}</option>`;
    });

    sel.innerHTML = html;

    if (conteo) {
      conteo.textContent = `Mostrando ${items.length} de ${_productos.length} productos`;
    }

    if (valorPrevio && items.some(p => p['IDProd'] === valorPrevio)) {
      sel.value = valorPrevio;
    } else if (items.length === 1) {
      sel.value = items[0]['IDProd'];
    } else {
      sel.value = '';
    }

    _actualizarPrecioContadoDisplay();
  }

  function _aplicarFiltrosContado() {
    const fId = ($('contado-filtro-id')?.value || '').trim().toLowerCase();
    const fTipo = ($('contado-filtro-tipo')?.value || '').trim().toLowerCase();
    const fMarca = ($('contado-filtro-marca')?.value || '').trim().toLowerCase();
    const fModelo = ($('contado-filtro-modelo')?.value || '').trim().toLowerCase();

    const filtrados = _productos.filter(p => {
      if (fId && !String(p['IDProd'] || '').toLowerCase().includes(fId)) return false;
      if (fTipo && String(p['Tipo'] || p['TIPO'] || '').trim().toLowerCase() !== fTipo) return false;
      if (fMarca && !String(p['MARCA'] || '').toLowerCase().includes(fMarca)) return false;
      const modCom = String(p['MOD_COMERCIAL'] || '').toLowerCase();
      const modelo = String(p['MODELO'] || '').toLowerCase();
      if (fModelo && !modCom.includes(fModelo) && !modelo.includes(fModelo)) return false;
      return true;
    });

    _renderContadoProductosSelect(filtrados);
  }

  function _actualizarPrecioContadoDisplay() {
    const IDProd = $('contado-producto')?.value;
    const prod = _productos.find(p => p['IDProd'] === IDProd);
    const info = $('contado-precio-info');
    const btnConfirm = $('btn-contado-confirm');
    const tipoGroup = $('contado-tipo-pago-group');

    if (!prod || !info) {
      if (info) info.classList.add('hidden');
      return;
    }

    const precioOriginal = parseFloat(prod['Precio_de_contado']) || 0;
    info.classList.remove('hidden');

    if (_contadoDescuentoActivo) {
      const desc = _contadoDescuentoActivo.descuentoReal || 0;
      const total = Math.max(0, precioOriginal - desc);
      const detalleTipo = _contadoDescuentoActivo.tipoDescuento === 'PORCENTAJE'
        ? `${_contadoDescuentoActivo.valor}%`
        : fmt.currency(_contadoDescuentoActivo.valor);

      const esPatrocinio = total === 0 && desc >= precioOriginal;

      info.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <span style="color:var(--cf-muted);font-size:0.8rem">Precio de lista:</span>
          <span style="text-decoration:line-through;color:var(--cf-muted)">${fmt.currency(precioOriginal)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;color:#059669;font-weight:600">
          <span style="font-size:0.8rem">Descuento aplicado (${detalleTipo}):</span>
          <span>-${fmt.currency(desc)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--cf-border);padding-top:6px;margin-top:4px">
          <span style="font-weight:700;font-size:0.95rem">Total a pagar:</span>
          <strong style="font-size:1.3rem;color:${esPatrocinio ? '#10b981' : 'var(--cf-accent)'}">
            ${esPatrocinio ? '🎁 $0.00 (Patrocinio)' : fmt.currency(total)}
          </strong>
        </div>
        <div style="font-size:.78rem;color:var(--cf-muted);margin-top:6px">
          ${prod['MARCA']} ${prod['MODELO']} ${prod['COLOR'] ? '· '+prod['COLOR'] : ''} ${prod['NS'] ? '· NS: '+prod['NS'] : ''}
        </div>
      `;

      if (esPatrocinio) {
        if (btnConfirm) btnConfirm.textContent = '🎁 Confirmar Entrega de Patrocinio ($0.00)';
        if (tipoGroup) tipoGroup.classList.add('hidden');
      } else {
        if (btnConfirm) btnConfirm.textContent = `🛒 Confirmar Venta (${fmt.currency(total)})`;
        if (tipoGroup) tipoGroup.classList.remove('hidden');
      }
    } else {
      info.innerHTML = `
        Precio de contado: <strong style="font-size:1.15rem;color:var(--cf-accent)">${fmt.currency(precioOriginal)}</strong><br>
        <span style="font-size:.78rem;color:var(--cf-muted)">${prod['MARCA']} ${prod['MODELO']} ${prod['COLOR'] ? '· '+prod['COLOR'] : ''} ${prod['NS'] ? '· NS: '+prod['NS'] : ''}</span>
      `;
      if (btnConfirm) btnConfirm.textContent = '🛒 Confirmar Venta';
      if (tipoGroup) tipoGroup.classList.remove('hidden');
    }
  }

  function _initContadoEvents() {
    if (_contadoEventsBound) return;
    _contadoEventsBound = true;

    // Filtros de búsqueda para venta de contado
    ['contado-filtro-id', 'contado-filtro-marca', 'contado-filtro-modelo'].forEach(id => {
      on(id, 'input', _aplicarFiltrosContado);
    });
    on('contado-filtro-tipo', 'change', _aplicarFiltrosContado);
    on('btn-contado-limpiar-filtros', 'click', () => {
      const fId = $('contado-filtro-id');
      const fTipo = $('contado-filtro-tipo');
      const fMarca = $('contado-filtro-marca');
      const fModelo = $('contado-filtro-modelo');
      if (fId) fId.value = '';
      if (fTipo) fTipo.value = '';
      if (fMarca) fMarca.value = '';
      if (fModelo) fModelo.value = '';
      _renderContadoProductosSelect(_productos);
    });

    // Cambio de selección de producto
    on('contado-producto', 'change', () => {
      // Si cambia el producto y había un código activo, revalidar contra el nuevo precio
      if (_contadoDescuentoActivo) {
        const IDProd = $('contado-producto')?.value;
        const prod = _productos.find(p => p['IDProd'] === IDProd);
        if (prod) {
          const numBase = parseFloat(prod['Precio_de_contado']) || 0;
          if (_contadoDescuentoActivo.tipoDescuento === 'PORCENTAJE') {
            _contadoDescuentoActivo.descuentoReal = Math.round(numBase * (_contadoDescuentoActivo.valor / 100));
          } else {
            _contadoDescuentoActivo.descuentoReal = Math.min(numBase, _contadoDescuentoActivo.valor);
          }
          _contadoDescuentoActivo.totalFinal = Math.max(0, numBase - _contadoDescuentoActivo.descuentoReal);
        }
      }
      _actualizarPrecioContadoDisplay();
    });

    // Toggle sección de código de descuento
    on('contado-desc-toggle-header', 'click', () => {
      const area = $('contado-desc-inputs-area');
      const icon = $('contado-desc-toggle-icon');
      if (area) {
        const isHidden = area.classList.toggle('hidden');
        if (icon) icon.textContent = isHidden ? '▼' : '▲';
        if (!isHidden) $('contado-codigo-input')?.focus();
      }
    });

    // Validar código
    on('btn-contado-validar-codigo', 'click', async () => {
      const codigo = $('contado-codigo-input')?.value.trim();
      if (!codigo || codigo.length < 6) {
        toast('Ingresa un código numérico de 6 dígitos.', 'warning');
        return;
      }
      const IDProd = $('contado-producto')?.value;
      const prod = _productos.find(p => p['IDProd'] === IDProd);
      if (!prod) {
        toast('Selecciona primero un producto para validar el descuento.', 'warning');
        return;
      }

      showLoading(true);
      try {
        const res = await API.authCodeValidate({
          codigo,
          tipoOperacion: 'CONTADO',
          montoBase: prod['Precio_de_contado'],
        });
        showLoading(false);

        const fb = $('contado-codigo-feedback');
        const btnQuitar = $('btn-contado-quitar-codigo');

        if (res.ok && res.data) {
          _contadoDescuentoActivo = res.data;
          toast(`✔ Descuento autorizado por ${res.data.creadoPor}`, 'success');

          if (fb) {
            fb.classList.remove('hidden');
            fb.innerHTML = `
              <div style="background:rgba(16,185,129,0.1);color:#047857;padding:6px 8px;border-radius:4px;border:1px solid rgba(16,185,129,0.3)">
                ✔ <strong>${res.data.tipoDescuento === 'PORCENTAJE' ? res.data.valor + '%' : fmt.currency(res.data.valor)} de descuento</strong> (${fmt.currency(res.data.descuentoReal)})<br>
                <small>Autorizó: ${res.data.creadoPor} · Motivo: <em>${res.data.motivo}</em></small>
              </div>
            `;
          }
          if (btnQuitar) btnQuitar.classList.remove('hidden');
          _actualizarPrecioContadoDisplay();
        } else {
          _contadoDescuentoActivo = null;
          if (fb) {
            fb.classList.remove('hidden');
            fb.innerHTML = `<span style="color:var(--cf-danger)">✖ ${res.message || 'Código inválido'}</span>`;
          }
          if (btnQuitar) btnQuitar.classList.add('hidden');
          _actualizarPrecioContadoDisplay();
        }
      } catch (_) {
        showLoading(false);
        toast('Error de red al validar código.', 'error');
      }
    });

    // Quitar código
    on('btn-contado-quitar-codigo', 'click', () => {
      _contadoDescuentoActivo = null;
      const inp = $('contado-codigo-input');
      const fb = $('contado-codigo-feedback');
      const btnQuitar = $('btn-contado-quitar-codigo');
      if (inp) inp.value = '';
      if (fb) { fb.classList.add('hidden'); fb.innerHTML = ''; }
      if (btnQuitar) btnQuitar.classList.add('hidden');
      _actualizarPrecioContadoDisplay();
      toast('Descuento removido.', 'info');
    });

    // Toggle tipo de pago (Efectivo vs Transferencia)
    document.querySelectorAll('#modal-contado [data-tipo]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#modal-contado [data-tipo]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const aviso = $('contado-tipo-aviso');
        if (aviso) {
          if (btn.dataset.tipo === 'Efectivo') {
            aviso.textContent = '💵 Efectivo: Dinero físico entregado en mostrador. Se suma al Saldo en Caja.';
            aviso.style.color = 'var(--cf-muted)';
          } else {
            aviso.textContent = '🏦 Transferencia / Depósito: Ingreso bancario. Se registra en el sistema pero NO entra a la caja física.';
            aviso.style.color = '#0284c7';
          }
        }
      });
    });

    // Confirmar Venta
    on('btn-contado-confirm', 'click', async () => {
      const IDProd = $('contado-producto')?.value;
      if (!IDProd) { toast('Selecciona un producto.', 'warning'); return; }
      const tipoActive = document.querySelector('#modal-contado [data-tipo].active');
      const tipo = tipoActive ? tipoActive.dataset.tipo : 'Efectivo';
      const codigoDescuento = _contadoDescuentoActivo ? _contadoDescuentoActivo.codigo : '';

      showLoading(true);
      try {
        const res = await API.cajaVentaContado({ IDProd, tipo, codigoDescuento });
        if (res.ok) {
          toast(`✔ Venta de contado registrada con éxito`, 'success', 4000);
          _productos = []; // Reset cache para que ya no aparezca como disponible
          _loadSaldo();
          _loadMovimientos();

          // Cambiar vista del modal a resultado y ticket
          $('contado-form-body').classList.add('hidden');
          $('contado-ticket-result').classList.remove('hidden');

          const esTransf = res.tipoPago === 'Transferencia_o_deposito';
          const esPatrocinio = res.monto === 0 && res.descuento > 0;
          let metodoDesc = '<span style="color:#047857;font-weight:600">💵 Efectivo (En Caja)</span>';
          if (esPatrocinio) {
            metodoDesc = '<span style="color:#10b981;font-weight:700">🎁 Cortesía / Patrocinio (100% Descuento)</span>';
          } else if (esTransf) {
            metodoDesc = '<span style="color:#0284c7;font-weight:600">🏦 Transferencia / Depósito (Bancario)</span>';
          }

          let detallePrecios = '';
          if (res.descuento > 0) {
            detallePrecios = `
              <div style="font-size:0.85rem;color:var(--cf-muted);text-decoration:line-through">Precio lista: ${fmt.currency(res.montoOriginal)}</div>
              <div style="font-size:0.85rem;color:#059669;font-weight:600">Descuento autorizado: -${fmt.currency(res.descuento)}</div>
            `;
          }

          setHTML('contado-res-detalle', `
            <div style="font-weight:700;font-size:1.05rem">${res.marca || ''} ${res.modelo || ''}</div>
            ${detallePrecios}
            <div style="font-size:1.3rem;font-weight:800;color:var(--cf-accent);margin:6px 0">${fmt.currency(res.monto)}</div>
            <div style="font-size:0.85rem">${metodoDesc}</div>
            ${res.codigoDescuento ? `<div style="font-size:0.78rem;color:var(--cf-muted);margin-top:4px">Cód. Autorización: <strong>${res.codigoDescuento}</strong> (${res.autorizadoPor || ''})<br>Motivo: <em>${res.motivoDescuento || ''}</em></div>` : ''}
            <div style="font-size:0.75rem;color:var(--cf-muted);margin-top:6px">Código: ${res.IDProd} ${res.ns ? '· Serie: ' + res.ns : ''}</div>
          `);

          const btnTermica = $('btn-contado-print-termica');
          const btnPdf = $('btn-contado-ver-pdf');

          btnTermica.disabled = true;
          btnTermica.textContent = 'Generando Ticket...';
          btnPdf.classList.add('hidden');
          btnPdf.onclick = null;

          try {
            const tktRes = await API.ticketGenerate({
              tipoOperacion:   'VENTA_CONTADO',
              IDProd:          res.IDProd,
              monto:           res.monto,
              montoOriginal:   res.montoOriginal,
              descuento:       res.descuento,
              codigoDescuento: res.codigoDescuento,
              motivoDescuento: res.motivoDescuento,
              autorizadoPor:   res.autorizadoPor,
              tipoPago:        res.tipoPago,
            });

            if (tktRes.ok) {
              btnTermica.disabled = false;
              btnTermica.textContent = '🖨 Imprimir Ticket (Térmica 80mm)';
              btnTermica.onclick = () => {
                const printWin = window.open('', '_blank', 'width=400,height=600');
                if (printWin) {
                  printWin.document.write(tktRes.rawHtml);
                  printWin.document.close();
                  printWin.focus();
                  setTimeout(() => { printWin.print(); printWin.close(); }, 500);
                } else {
                  toast('Permite ventanas emergentes para la impresión térmica.', 'warning');
                }
              };

              if (tktRes.printUrl) {
                btnPdf.classList.remove('hidden');
                btnPdf.onclick = () => window.open(tktRes.printUrl, '_blank');
              }

              // Actualizar movimientos para reflejar URL de ticket
              _loadMovimientos();
            } else {
              btnTermica.disabled = false;
              btnTermica.textContent = '⚠ Error al generar ticket';
            }
          } catch (_) {
            btnTermica.disabled = false;
            btnTermica.textContent = '⚠ Error de red al generar ticket';
          }

        } else {
          toast(res.message, 'error');
        }
      } catch(_) {
        toast('Error de conexión.', 'error');
      } finally {
        showLoading(false);
      }
    });
  }

  async function _openContado() {
    $('modal-contado').classList.remove('hidden');
    $('modal-contado').style.display = 'flex';

    // Resetear estado de descuento
    _contadoDescuentoActivo = null;
    const inpCodigo = $('contado-codigo-input');
    const fbCodigo = $('contado-codigo-feedback');
    const btnQuitar = $('btn-contado-quitar-codigo');
    const areaDesc = $('contado-desc-inputs-area');
    const iconDesc = $('contado-desc-toggle-icon');

    if (inpCodigo) inpCodigo.value = '';
    if (fbCodigo) { fbCodigo.classList.add('hidden'); fbCodigo.innerHTML = ''; }
    if (btnQuitar) btnQuitar.classList.add('hidden');
    if (areaDesc) areaDesc.classList.add('hidden');
    if (iconDesc) iconDesc.textContent = '▼';

    // Mostrar formulario y ocultar ticket previo
    const formBody = $('contado-form-body');
    const resultBody = $('contado-ticket-result');
    if (formBody) formBody.classList.remove('hidden');
    if (resultBody) resultBody.classList.add('hidden');

    const info = $('contado-precio-info');
    if (info) { info.classList.add('hidden'); info.innerHTML = ''; }

    const btnConfirm = $('btn-contado-confirm');
    const tipoGroup = $('contado-tipo-pago-group');
    if (btnConfirm) btnConfirm.textContent = '🛒 Confirmar Venta';
    if (tipoGroup) tipoGroup.classList.remove('hidden');

    // Resetear a Efectivo
    const btnEf = $('contado-efectivo');
    const btnTr = $('contado-transfer');
    if (btnEf && btnTr) {
      btnEf.classList.add('active');
      btnTr.classList.remove('active');
      const aviso = $('contado-tipo-aviso');
      if (aviso) {
        aviso.textContent = '💵 Efectivo: Dinero físico entregado en mostrador. Se suma al Saldo en Caja.';
        aviso.style.color = 'var(--cf-muted)';
      }
    }

    // Resetear filtros de búsqueda
    const fId = $('contado-filtro-id');
    const fTipo = $('contado-filtro-tipo');
    const fMarca = $('contado-filtro-marca');
    const fModelo = $('contado-filtro-modelo');
    if (fId) fId.value = '';
    if (fTipo) fTipo.value = '';
    if (fMarca) fMarca.value = '';
    if (fModelo) fModelo.value = '';

    // Cargar productos disponibles
    if (!_productos.length) {
      try {
        const res = await API.productList();
        if (res.ok) _productos = (res.data||[]).filter(p => p['Estatus']==='DISPONIBLE');
      } catch(_) {}
    }

    // Poblar combo de Tipos con los tipos únicos de productos disponibles
    if (fTipo) {
      const tiposUnicos = [...new Set(_productos.map(p => (p['Tipo'] || p['TIPO'] || '').trim()).filter(Boolean))].sort();
      fTipo.innerHTML = '<option value="">Todos los tipos</option>' +
        tiposUnicos.map(t => `<option value="${t.toLowerCase()}">${t}</option>`).join('');
    }

    _renderContadoProductosSelect(_productos);
  }

  // ── Vaciar Cartera ────────────────────────────────────────
  let _carteraEnProceso = false;

  function _openCartera() {
    _loadCobradores();
    _carteraEnProceso = false;
    const reqId = 'VAC_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    $('modal-cartera').classList.remove('hidden');
    $('modal-cartera').style.display = 'flex';
    setHTML('cartera-body', `
      <p class="text-muted text-sm" style="margin-bottom:14px">Selecciona un cobrador de la lista o ingresa su ID manualmente.</p>
      <div class="form-group"><label>ID Cobrador *</label><input type="text" id="cartera-cobrador-id" placeholder="ID del cobrador"></div>
      <div class="form-group"><label>Monto recibido ($) *</label><input type="number" id="cartera-monto" class="input-lg" min="0.01" step="0.01"></div>
      <div class="form-group"><label>Comentarios</label><input type="text" id="cartera-comentarios"></div>
      <button class="btn btn-primary btn-full" id="btn-cartera-confirm">🧳 Confirmar Vaciado</button>
    `);
    on('btn-cartera-confirm', 'click', async () => {
      if (_carteraEnProceso) return;
      const cobradorId = $('cartera-cobrador-id')?.value.trim();
      let monto; try { monto = requireNum($('cartera-monto').value, 'Monto', 0.01); }
      catch(e) { toast(e.message, 'warning'); return; }
      if (!cobradorId) { toast('ID del cobrador es obligatorio.', 'warning'); return; }
      const btn = $('btn-cartera-confirm');
      _carteraEnProceso = true;
      if (btn) { btn.disabled = true; btn.textContent = 'Procesando…'; }
      showLoading(true);
      try {
        const res = await API.cajaVaciarCartera({ cobradorId, monto, comentarios: $('cartera-comentarios').value, requestId: reqId });
        if (res.ok) { toast(res.message, 'success'); $('modal-cartera').classList.add('hidden'); _loadSaldo(); _loadMovimientos(); _loadCobradores(); }
        else { toast(res.message, 'error'); if (btn) { btn.disabled = false; btn.textContent = '🧳 Confirmar Vaciado'; } }
      } catch(_) { toast('Error de conexión.', 'error'); if (btn) { btn.disabled = false; btn.textContent = '🧳 Confirmar Vaciado'; } }
      finally { _carteraEnProceso = false; showLoading(false); }
    });
  }

  // ── Vaciar cobrador específico desde tabla ─────────────────
  function _vaciarCobrador(cobradorId, saldo, nombre) {
    _carteraEnProceso = false;
    const reqId = 'VAC_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    $('modal-cartera').classList.remove('hidden');
    $('modal-cartera').style.display = 'flex';
    const displayNombre = nombre || cobradorId;
    setHTML('cartera-body', `
      <div class="alert alert-info" style="margin-bottom:14px">
        Cobrador: <strong>${displayNombre}</strong><br>
        Saldo en campo: <strong>${fmt.currency(saldo)}</strong>
      </div>
      <div class="form-group"><label>Monto recibido ($) *</label><input type="number" id="cartera-monto" class="input-lg" value="${saldo}" min="0.01" step="0.01"></div>
      <div class="form-group"><label>Comentarios</label><input type="text" id="cartera-comentarios"></div>
      <input type="hidden" id="cartera-cobrador-id" value="${cobradorId}">
      <button class="btn btn-primary btn-full" id="btn-cartera-confirm">🧳 Confirmar Vaciado</button>
    `);
    on('btn-cartera-confirm', 'click', async () => {
      if (_carteraEnProceso) return;
      let monto; try { monto = requireNum($('cartera-monto').value, 'Monto', 0.01); }
      catch(e) { toast(e.message, 'warning'); return; }
      const btn = $('btn-cartera-confirm');
      _carteraEnProceso = true;
      if (btn) { btn.disabled = true; btn.textContent = 'Procesando…'; }
      showLoading(true);
      try {
        const res = await API.cajaVaciarCartera({ cobradorId, monto, comentarios: $('cartera-comentarios').value, requestId: reqId });
        if (res.ok) { toast(res.message, 'success'); $('modal-cartera').classList.add('hidden'); _loadSaldo(); _loadMovimientos(); _loadCobradores(); }
        else { toast(res.message, 'error'); if (btn) { btn.disabled = false; btn.textContent = '🧳 Confirmar Vaciado'; } }
      } catch(_) { toast('Error de conexión.', 'error'); if (btn) { btn.disabled = false; btn.textContent = '🧳 Confirmar Vaciado'; } }
      finally { _carteraEnProceso = false; showLoading(false); }
    });
  }

  // ── Corte de Caja ─────────────────────────────────────────
  function _openCorte() {
    $('modal-corte').classList.remove('hidden');
    $('modal-corte').style.display = 'flex';
    const hoy = new Date().toISOString().split('T')[0];
    setHTML('corte-body', `
      <div class="form-group">
        <label>Fecha del corte</label>
        <input type="date" id="corte-fecha" value="${hoy}">
      </div>
      <button class="btn btn-primary btn-full" id="btn-corte-preview">📊 Generar Corte</button>
      <div id="corte-result" class="hidden" style="margin-top:14px"></div>
    `);
    on('btn-corte-preview', 'click', async () => {
      const fecha = $('corte-fecha').value;
      showLoading(true);
      try {
        const res = await API.cajaCorte({ fecha });
        if (res.ok) {
          setHTML('corte-result', `
            <div style="background:var(--cf-bg);border-radius:var(--radius-sm);padding:14px;font-size:.87rem">
              <div style="font-weight:700;margin-bottom:8px">Corte del ${res.fecha}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <div><div class="text-muted text-sm">Ingresos</div><div style="color:var(--cf-accent);font-weight:700">${fmt.currency(res.ingresos)}</div></div>
                <div><div class="text-muted text-sm">Egresos</div><div style="color:var(--cf-danger);font-weight:700">${fmt.currency(res.egresos)}</div></div>
                <div><div class="text-muted text-sm">Neto</div><div style="font-weight:800;font-size:1.1rem">${fmt.currency(res.neto)}</div></div>
                <div><div class="text-muted text-sm">Movimientos</div><div>${res.totalMovimientos}</div></div>
              </div>
              <p style="font-size:.75rem;color:var(--cf-muted);margin-top:10px">${res.message}</p>
            </div>
          `);
          $('corte-result').classList.remove('hidden');
          toast('Corte generado y registrado en el sistema.', 'success');
        } else { toast(res.message, 'error'); }
      } catch(_) { toast('Error de conexión.', 'error'); }
      finally { showLoading(false); }
    });
  }

  return { render, init, _vaciarCobrador };
})();
