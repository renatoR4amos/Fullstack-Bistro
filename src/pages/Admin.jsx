// src/pages/Admin.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import ProductDetailModal from '../components/ProductDetailModal';
import {
  getProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  getCategorias,
  crearCategoria,
  eliminarCategoria,
  getOrdenes,
  actualizarEstadoOrden,
  getReservas,
  eliminarReserva
} from '../services/dataService';

export default function Admin() {
  const { currentUser, login, logout, isAdmin, loadingAuth } = useAuth();

  const [claveInput, setClaveInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [seccion, setSeccion] = useState('dashboard');
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formProducto, setFormProducto] = useState({
    nombre: '',
    precio: '',
    categoria: 'Barcos & Mixtas',
    desc: '',
    stock: 20,
    imagen: '/img/hero-ceviche.jpg'
  });
  const [editandoId, setEditandoId] = useState(null);
  const [nuevaCatNombre, setNuevaCatNombre] = useState('');
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);
  const [productoDetalle, setProductoDetalle] = useState(null);

  const cargarDatos = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const [prods, cats, ords, ress] = await Promise.all([
        getProductos(),
        getCategorias(),
        getOrdenes(),
        getReservas()
      ]);
      setProductos(prods || []);
      setCategorias(cats || []);
      setOrdenes(ords || []);
      setReservas(ress || []);
    } catch (err) {
      setErrorMsg(err.message || 'Error al cargar los datos.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const handleLoginAdmin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    const res = await login(claveInput.trim());
    setLoginLoading(false);
    if (!res.success) {
      setLoginError(res.message);
    } else {
      setClaveInput('');
    }
  };

  const notificar = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3500);
  };

  if (loadingAuth) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container py-5 text-center">
        <div className="card bg-card border-secondary border-opacity-50 p-5 mx-auto shadow-lg" style={{ maxWidth: '440px' }}>
          <h1 className="h3 brand-font text-light mb-2">ACCESO ADMINISTRACIÓN</h1>
          <p className="text-muted small mb-4">
            Ingresa tu contraseña para administrar la carta, pedidos y reservas.
          </p>

          <form onSubmit={handleLoginAdmin}>
            {loginError && <div className="alert alert-danger py-2 small mb-3">{loginError}</div>}
            <div className="mb-3 text-start">
              <label className="form-label text-light small fw-semibold">Contraseña *</label>
              <input
                type="password"
                className="form-control bg-surface text-light border-secondary"
                placeholder="Ingresa clave de acceso..."
                value={claveInput}
                onChange={(e) => setClaveInput(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-neon w-100 py-2 fw-bold" disabled={loginLoading}>
              {loginLoading ? 'Verificando...' : 'Ingresar al Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleGuardarProducto = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const payload = {
        ...formProducto,
        enOferta: false,
        precioOferta: null,
        stockCritico: 5
      };
      if (editandoId) {
        await actualizarProducto(editandoId, payload);
        setEditandoId(null);
        notificar('Plato actualizado.');
      } else {
        await crearProducto(payload);
        notificar('Nuevo plato agregado a la carta.');
      }
      setFormProducto({
        nombre: '',
        precio: '',
        categoria: categorias[0]?.nombre || 'Barcos & Mixtas',
        desc: '',
        stock: 20,
        imagen: '/img/hero-ceviche.jpg'
      });
      await cargarDatos();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleEditarProducto = (p) => {
    setEditandoId(p.id);
    setFormProducto({
      nombre: p.nombre,
      precio: p.precio,
      categoria: p.categoria,
      desc: p.desc || '',
      stock: p.stock,
      imagen: p.imagen || '/img/hero-ceviche.jpg'
    });
    setSeccion('productos');
  };

  const handleEliminarProducto = async (id) => {
    if (window.confirm('¿Eliminar definitivamente este plato de la carta?')) {
      try {
        await eliminarProducto(id);
        notificar('Plato eliminado.');
        await cargarDatos();
      } catch (err) {
        setErrorMsg(err.message);
      }
    }
  };

  const handleCrearCategoria = async (e) => {
    e.preventDefault();
    if (!nuevaCatNombre.trim()) return;
    try {
      await crearCategoria(nuevaCatNombre.trim());
      setNuevaCatNombre('');
      notificar('Categoría creada.');
      await cargarDatos();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleEliminarCategoria = async (cat) => {
    if (window.confirm(`¿Eliminar la categoría "${cat.nombre}"?`)) {
      try {
        await eliminarCategoria(cat.id);
        notificar('Categoría eliminada.');
        await cargarDatos();
      } catch (err) {
        setErrorMsg(err.message);
      }
    }
  };

  return (
    <div className="py-5">
      <div className="container-fluid px-lg-5">
        <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary border-opacity-25 flex-wrap gap-2">
          <div>
            <h1 className="h2 brand-font text-light mb-0">GESTIÓN RESTAURANTE BISTRO</h1>
            <small className="text-muted">
              Administrador: <strong className="text-light">{currentUser?.nombre}</strong>
            </small>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary btn-sm" onClick={cargarDatos}>Actualizar</button>
            <button className="btn btn-outline-danger btn-sm" onClick={logout}>Cerrar Sesión</button>
          </div>
        </div>

        {statusMsg && <div className="alert alert-success py-2 small">{statusMsg}</div>}
        {errorMsg && <div className="alert alert-danger py-2 small">{errorMsg}</div>}

        <div className="row g-3 mb-4">
          <div className="col-sm-4">
            <div className="card bg-card border-secondary border-opacity-25 p-3 shadow-sm h-100">
              <span className="text-muted small text-uppercase fw-semibold">Platos en Carta</span>
              <div className="fs-3 fw-bold text-success mt-1">{productos.length}</div>
              <small className="text-muted">{categorias.length} categorías activas</small>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="card bg-card border-secondary border-opacity-25 p-3 shadow-sm h-100">
              <span className="text-muted small text-uppercase fw-semibold">Órdenes Registradas</span>
              <div className="fs-3 fw-bold text-primary mt-1">{ordenes.length}</div>
              <small className="text-muted">Pedidos recibidos desde la carta</small>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="card bg-card border-secondary border-opacity-25 p-3 shadow-sm h-100">
              <span className="text-muted small text-uppercase fw-semibold">Reservas de Mesas</span>
              <div className="fs-3 fw-bold text-warning mt-1">{reservas.length}</div>
              <small className="text-muted">Comensales con contacto Gmail</small>
            </div>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mb-4 p-2 bg-surface rounded border border-secondary border-opacity-25">
          <button className={`btn btn-sm ${seccion === 'dashboard' ? 'btn-warning text-dark fw-bold' : 'btn-outline-secondary text-light'}`} onClick={() => setSeccion('dashboard')}>Resumen</button>
          <button className={`btn btn-sm ${seccion === 'productos' ? 'btn-warning text-dark fw-bold' : 'btn-outline-secondary text-light'}`} onClick={() => setSeccion('productos')}>Carta &amp; Productos ({productos.length})</button>
          <button className={`btn btn-sm ${seccion === 'categorias' ? 'btn-warning text-dark fw-bold' : 'btn-outline-secondary text-light'}`} onClick={() => setSeccion('categorias')}>Categorías ({categorias.length})</button>
          <button className={`btn btn-sm ${seccion === 'ordenes' ? 'btn-warning text-dark fw-bold' : 'btn-outline-secondary text-light'}`} onClick={() => setSeccion('ordenes')}>Órdenes &amp; Boletas ({ordenes.length})</button>
          <button className={`btn btn-sm ${seccion === 'reservas' ? 'btn-warning text-dark fw-bold' : 'btn-outline-secondary text-light'}`} onClick={() => setSeccion('reservas')}>Reservas &amp; Contactos ({reservas.length})</button>
        </div>

        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-warning" role="status" /></div>
        ) : (
          <>
            {seccion === 'dashboard' && (
              <div className="row g-4">
                <div className="col-12">
                  <div className="card bg-card border-secondary border-opacity-25 p-4 shadow-sm mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h3 className="h5 brand-font text-warning mb-0">CLIENTES POR RESERVAS (CONTACTO GMAIL)</h3>
                        <small className="text-muted">Datos dejados por comensales para contacto directo</small>
                      </div>
                      <span className="badge bg-warning text-dark font-monospace">{reservas.length} registrados</span>
                    </div>
                    <div className="table-responsive">
                      <table className="table table-dark table-hover table-sm align-middle mb-0">
                        <thead className="table-secondary small text-uppercase">
                          <tr>
                            <th>Nombre</th>
                            <th>Correo Gmail</th>
                            <th>Teléfono</th>
                            <th>Reserva</th>
                            <th className="text-center">Contacto</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reservas.length === 0 ? (
                            <tr><td colSpan="5" className="text-center text-muted py-3">Sin reservas registradas aún.</td></tr>
                          ) : (
                            reservas.map(r => (
                              <tr key={r.id}>
                                <td><strong className="text-light">{r.nombre}</strong></td>
                                <td><span className="text-info font-monospace small">{r.correo}</span></td>
                                <td className="small text-muted">{r.telefono || 'N/A'}</td>
                                <td className="small"><span className="badge bg-secondary me-1 font-monospace">{r.codigo}</span>{r.fecha} ({r.personas} pers.)</td>
                                <td className="text-center">
                                  <a href={`mailto:${r.correo}?subject=Restaurante%20Bistro%20-%20Reserva%20${r.codigo}`} className="btn btn-outline-warning btn-sm py-0 px-2 fw-semibold" target="_blank" rel="noreferrer">Escribir a Gmail</a>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="card bg-card border-secondary border-opacity-25 p-4 shadow-sm">
                    <h3 className="h5 brand-font text-warning mb-3">ÚLTIMAS ÓRDENES RECIBIDAS</h3>
                    <div className="table-responsive">
                      <table className="table table-dark table-hover table-sm align-middle mb-0">
                        <thead className="table-secondary small text-uppercase">
                          <tr>
                            <th>N° Boleta</th>
                            <th>Cliente</th>
                            <th>Fecha</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th className="text-center">Detalle</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ordenes.length === 0 ? (
                            <tr><td colSpan="6" className="text-center text-muted py-3">Sin órdenes registradas aún.</td></tr>
                          ) : (
                            ordenes.slice(0, 5).map(o => (
                              <tr key={o.id}>
                                <td><span className="badge bg-secondary font-monospace">#{o.codigo}</span></td>
                                <td><strong>{o.cliente?.nombre} {o.cliente?.apellidos}</strong></td>
                                <td className="text-muted small">{o.fecha}</td>
                                <td className="text-warning fw-bold">${o.total?.toLocaleString('es-CL')}</td>
                                <td><span className={`badge ${o.estado === 'Aprobado' ? 'bg-success' : 'bg-danger'}`}>{o.estado}</span></td>
                                <td className="text-center"><button className="btn btn-outline-info btn-sm py-0 px-2" onClick={() => setOrdenSeleccionada(o)}>Ver Boleta</button></td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {seccion === 'productos' && (
              <div className="row g-4">
                <div className="col-lg-4">
                  <div className="card bg-card border-secondary border-opacity-25 p-4 shadow-sm">
                    <h3 className="h5 brand-font text-warning mb-3">{editandoId ? `EDITAR PLATO #${editandoId}` : 'AGREGAR NUEVO PLATO'}</h3>
                    <form onSubmit={handleGuardarProducto}>
                      <div className="mb-2">
                        <label className="form-label text-light small fw-semibold">Nombre del Plato *</label>
                        <input type="text" className="form-control form-control-sm bg-surface text-light border-secondary" value={formProducto.nombre} onChange={(e) => setFormProducto({ ...formProducto, nombre: e.target.value })} required />
                      </div>
                      <div className="mb-2">
                        <label className="form-label text-light small fw-semibold">Precio *</label>
                        <input type="number" className="form-control form-control-sm bg-surface text-light border-secondary" value={formProducto.precio} onChange={(e) => setFormProducto({ ...formProducto, precio: e.target.value })} required />
                      </div>
                      <div className="mb-2">
                        <label className="form-label text-light small fw-semibold">Categoría *</label>
                        <select className="form-select form-select-sm bg-surface text-light border-secondary" value={formProducto.categoria} onChange={(e) => setFormProducto({ ...formProducto, categoria: e.target.value })}>
                          {categorias.map(c => <option key={c.id} value={c.nombre}>{c.nombre}</option>)}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label text-light small fw-semibold">Ruta de Imagen</label>
                        <input type="text" className="form-control form-control-sm bg-surface text-light border-secondary" value={formProducto.imagen} onChange={(e) => setFormProducto({ ...formProducto, imagen: e.target.value })} />
                      </div>
                      <div className="mb-3">
                        <label className="form-label text-light small fw-semibold">Descripción</label>
                        <textarea rows="2" className="form-control form-control-sm bg-surface text-light border-secondary" value={formProducto.desc} onChange={(e) => setFormProducto({ ...formProducto, desc: e.target.value })}></textarea>
                      </div>
                      <div className="d-flex gap-2">
                        {editandoId && <button type="button" className="btn btn-outline-secondary btn-sm flex-grow-1" onClick={() => setEditandoId(null)}>Cancelar</button>}
                        <button type="submit" className="btn btn-neon btn-sm flex-grow-1 fw-bold">{editandoId ? 'Actualizar' : 'Guardar en Carta'}</button>
                      </div>
                    </form>
                  </div>
                </div>

                <div className="col-lg-8">
                  <div className="card bg-card border-secondary border-opacity-25 p-4 shadow-sm">
                    <h3 className="h5 brand-font text-light mb-3">CARTA DE PRODUCTOS ({productos.length})</h3>
                    <div className="table-responsive">
                      <table className="table table-dark table-hover table-sm align-middle mb-0">
                        <thead className="table-secondary small text-uppercase">
                          <tr>
                            <th style={{ width: '50px' }}>Img</th>
                            <th>Nombre y Descripción</th>
                            <th>Categoría</th>
                            <th>Precio</th>
                            <th className="text-center">Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {productos.map(p => (
                            <tr key={p.id}>
                              <td><img src={p.imagen} alt="" style={{ width: '40px', height: '30px', objectFit: 'cover', borderRadius: '3px' }} /></td>
                              <td>
                                <strong>{p.nombre}</strong>
                                <p className="text-muted small mb-0 text-truncate" style={{ maxWidth: '280px' }}>{p.desc}</p>
                              </td>
                              <td className="small text-warning">{p.categoria}</td>
                              <td className="text-nowrap small"><strong>${p.precio.toLocaleString('es-CL')}</strong></td>
                              <td className="text-center">
                                <div className="btn-group btn-group-sm">
                                  <button className="btn btn-outline-info py-0 px-2" onClick={() => setProductoDetalle(p)}>Ver</button>
                                  <button className="btn btn-outline-warning py-0 px-2" onClick={() => handleEditarProducto(p)}>Edit</button>
                                  <button className="btn btn-outline-danger py-0 px-2" onClick={() => handleEliminarProducto(p.id)}>&times;</button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {seccion === 'categorias' && (
              <div className="row g-4">
                <div className="col-md-5">
                  <div className="card bg-card border-secondary border-opacity-25 p-4 shadow-sm">
                    <h3 className="h5 brand-font text-warning mb-3">NUEVA CATEGORÍA</h3>
                    <form onSubmit={handleCrearCategoria}>
                      <div className="mb-3">
                        <label className="form-label text-light small fw-semibold">Nombre *</label>
                        <input type="text" className="form-control bg-surface text-light border-secondary" placeholder="Ej. Postres & Cafetería" value={nuevaCatNombre} onChange={(e) => setNuevaCatNombre(e.target.value)} required />
                      </div>
                      <button type="submit" className="btn btn-neon w-100 fw-bold">Crear Categoría</button>
                    </form>
                  </div>
                </div>
                <div className="col-md-7">
                  <div className="card bg-card border-secondary border-opacity-25 p-4 shadow-sm">
                    <h3 className="h5 brand-font text-light mb-3">CATEGORÍAS REGISTRADAS</h3>
                    <ul className="list-group list-group-flush bg-transparent">
                      {categorias.map(cat => (
                        <li key={cat.id} className="list-group-item bg-transparent text-light d-flex justify-content-between align-items-center py-3 border-secondary border-opacity-25">
                          <div><strong className="fs-6">{cat.nombre}</strong><small className="text-muted d-block">{cat.cantidadProductos} platos asociados</small></div>
                          <button className="btn btn-outline-danger btn-sm" onClick={() => handleEliminarCategoria(cat)} disabled={cat.cantidadProductos > 0}>Eliminar</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {seccion === 'ordenes' && (
              <div className="card bg-card border-secondary border-opacity-25 p-4 shadow-sm">
                <h3 className="h5 brand-font text-warning mb-3">HISTORIAL DE ÓRDENES Y BOLETAS</h3>
                {ordenes.length === 0 ? (
                  <p className="text-muted small mb-0">Aún no se han recibido órdenes.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-dark table-hover align-middle mb-0">
                      <thead className="table-secondary small text-uppercase">
                        <tr><th>N° Boleta</th><th>Fecha</th><th>Cliente</th><th>Dirección</th><th>Ítems</th><th className="text-end">Total</th><th>Estado</th><th className="text-center">Detalle</th></tr>
                      </thead>
                      <tbody>
                        {ordenes.map(o => (
                          <tr key={o.id}>
                            <td><span className="badge bg-secondary font-monospace">#{o.codigo}</span></td>
                            <td className="small text-muted">{o.fecha}</td>
                            <td><strong>{o.cliente?.nombre} {o.cliente?.apellidos}</strong><br /><small className="text-muted">{o.cliente?.correo}</small></td>
                            <td className="small text-muted">{o.direccion?.calle}, {o.direccion?.comuna}</td>
                            <td className="small">{o.items?.map((it, i) => <span key={i} className="d-block">{it.cantidad}x {it.nombre}</span>)}</td>
                            <td className="text-end text-warning fw-bold fs-6">${o.total?.toLocaleString('es-CL')}</td>
                            <td>
                              <select className="form-select form-select-sm bg-surface text-light border-secondary" value={o.estado} onChange={async (e) => { await actualizarEstadoOrden(o.id, e.target.value); notificar(`Estado boleta #${o.codigo} actualizado.`); cargarDatos(); }}>
                                <option value="Aprobado">Aprobado</option>
                                <option value="En Preparacion">En Preparación</option>
                                <option value="Entregado">Entregado</option>
                                <option value="Rechazado">Rechazado</option>
                              </select>
                            </td>
                            <td className="text-center"><button className="btn btn-outline-warning btn-sm" onClick={() => setOrdenSeleccionada(o)}>Ver Boleta</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {seccion === 'reservas' && (
              <div className="card bg-card border-secondary border-opacity-25 p-4 shadow-sm">
                <h3 className="h5 brand-font text-warning mb-3">RESERVAS DE MESAS &amp; CONTACTOS GMAIL</h3>
                {reservas.length === 0 ? (
                  <p className="text-muted small mb-0">No hay reservas activas.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-dark table-hover align-middle mb-0">
                      <thead className="table-secondary small text-uppercase">
                        <tr><th>Código</th><th>Titular</th><th>Contacto Gmail</th><th>Fecha y Hora</th><th>Personas</th><th>Pre-orden</th><th className="text-center">Acción</th></tr>
                      </thead>
                      <tbody>
                        {reservas.map(r => (
                          <tr key={r.id}>
                            <td><span className="badge bg-warning text-dark font-monospace">{r.codigo}</span></td>
                            <td><strong>{r.nombre}</strong></td>
                            <td className="small text-muted">
                              <a href={`mailto:${r.correo}?subject=BISTRO%20-%20Reserva%20${r.codigo}`} className="text-info text-decoration-none fw-semibold d-block" target="_blank" rel="noreferrer">{r.correo}</a>
                              <small>Tel: {r.telefono || 'N/A'}</small>
                            </td>
                            <td className="small"><strong>{r.fecha}</strong> a las {r.hora} hrs</td>
                            <td className="text-center fw-bold">{r.personas}</td>
                            <td className="small">
                              {r.preorden && r.preorden.length > 0 ? r.preorden.map((p, i) => <span key={i} className="d-block text-warning">{p.cantidad}x {p.nombre}</span>) : <span className="text-muted">Sin pre-orden</span>}
                            </td>
                            <td className="text-center">
                              <button className="btn btn-outline-danger btn-sm py-0 px-2" onClick={async () => { if (window.confirm('¿Eliminar esta reserva?')) { await eliminarReserva(r.id); notificar('Reserva eliminada.'); cargarDatos(); } }}>&times;</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {productoDetalle && <ProductDetailModal plato={productoDetalle} onClose={() => setProductoDetalle(null)} />}

        {ordenSeleccionada && (
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 1060 }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content bg-card text-light border-secondary">
                <div className="modal-header border-secondary border-opacity-25">
                  <h4 className="modal-title brand-font text-warning">BOLETA ELECTRÓNICA NRO #{ordenSeleccionada.codigo}</h4>
                  <button type="button" className="btn-close btn-close-white" onClick={() => setOrdenSeleccionada(null)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="row g-3 small mb-3">
                    <div className="col-6"><strong>Cliente:</strong> {ordenSeleccionada.cliente?.nombre} {ordenSeleccionada.cliente?.apellidos}<br /><strong>Correo:</strong> {ordenSeleccionada.cliente?.correo}</div>
                    <div className="col-6 text-end"><strong>Fecha:</strong> {ordenSeleccionada.fecha}<br /><strong>Estado:</strong> <span className="badge bg-success">{ordenSeleccionada.estado}</span></div>
                    <div className="col-12 border-top border-secondary border-opacity-25 pt-2"><strong>Dirección:</strong> {ordenSeleccionada.direccion?.calle}, {ordenSeleccionada.direccion?.departamento || ''}, {ordenSeleccionada.direccion?.comuna}, {ordenSeleccionada.direccion?.region}</div>
                  </div>
                  <table className="table table-dark table-sm mb-3">
                    <thead className="table-secondary small"><tr><th>Producto</th><th className="text-end">Precio</th><th className="text-center">Cant.</th><th className="text-end">Subtotal</th></tr></thead>
                    <tbody>
                      {ordenSeleccionada.items?.map((it, idx) => (
                        <tr key={idx}><td>{it.nombre}</td><td className="text-end">${it.precio?.toLocaleString('es-CL')}</td><td className="text-center">{it.cantidad}</td><td className="text-end text-warning">${it.subtotal?.toLocaleString('es-CL')}</td></tr>
                      ))}
                    </tbody>
                    <tfoot><tr><td colSpan="3" className="text-end fw-bold text-uppercase pt-2">Total Pagado:</td><td className="text-end fw-bold text-warning fs-5 pt-2">${ordenSeleccionada.total?.toLocaleString('es-CL')}</td></tr></tfoot>
                  </table>
                </div>
                <div className="modal-footer border-secondary border-opacity-25">
                  <button className="btn btn-outline-secondary btn-sm" onClick={() => setOrdenSeleccionada(null)}>Cerrar</button>
                  <button className="btn btn-danger btn-sm" onClick={() => window.print()}>Imprimir Boleta</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
