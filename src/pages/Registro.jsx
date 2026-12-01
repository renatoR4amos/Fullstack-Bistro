// src/pages/Registro.jsx
// Módulo público de Reservas de Mesas (sin cuentas ni contraseñas para el comensal)

import React, { useState, useEffect } from 'react';
import {
  getProductos,
  crearReserva,
  getReservaByCodigo,
  cancelarReservaPorCodigo
} from '../services/dataService';

export default function Registro() {
  const [tabActiva, setTabActiva] = useState('reserva'); // 'reserva' | 'misReservas'

  const [productos, setProductos] = useState([]);
  const [reservaForm, setReservaForm] = useState({
    nombre: '',
    correo: '',
    telefono: '',
    personas: 2,
    fecha: '',
    hora: '20:00'
  });
  const [preorden, setPreorden] = useState({});
  const [codigoGenerado, setCodigoGenerado] = useState(null);
  const [reservaError, setReservaError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [busqCodigo, setBusqCodigo] = useState('');
  const [reservaEncontrada, setReservaEncontrada] = useState(null);
  const [busqMensaje, setBusqMensaje] = useState('');

  useEffect(() => {
    getProductos().then(data => setProductos(data || [])).catch(() => {});
  }, []);

  const handleReservaSubmit = async (e) => {
    e.preventDefault();
    setReservaError('');
    setSubmitting(true);
    try {
      const itemsPreorden = Object.entries(preorden)
        .filter(([_, cant]) => cant > 0)
        .map(([id, cant]) => {
          const prod = productos.find(p => p.id === Number(id));
          return {
            id: Number(id),
            nombre: prod?.nombre || '',
            precio: prod?.enOferta && prod?.precioOferta ? prod.precioOferta : (prod?.precio || 0),
            cantidad: cant
          };
        });

      const totalPreorden = itemsPreorden.reduce((s, it) => s + (it.precio * it.cantidad), 0);

      const nueva = await crearReserva({
        nombre: reservaForm.nombre,
        correo: reservaForm.correo,
        telefono: reservaForm.telefono,
        personas: Number(reservaForm.personas),
        fecha: reservaForm.fecha,
        hora: reservaForm.hora,
        preorden: itemsPreorden,
        totalPreorden
      });

      setCodigoGenerado(nueva.codigo);
    } catch (err) {
      setReservaError(err.message || 'No se pudo registrar la reserva.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBuscarReserva = async (e) => {
    e.preventDefault();
    setBusqMensaje('');
    setReservaEncontrada(null);
    try {
      const encontrada = await getReservaByCodigo(busqCodigo.trim().toUpperCase());
      setReservaEncontrada(encontrada);
    } catch {
      setBusqMensaje('No se encontró ninguna reserva asociada al código ingresado.');
    }
  };

  const handleCancelarReserva = async (codigo) => {
    if (window.confirm('¿Confirmas la cancelación definitiva de esta reserva?')) {
      try {
        await cancelarReservaPorCodigo(codigo);
        setReservaEncontrada(null);
        setBusqMensaje('La reserva ha sido cancelada exitosamente.');
      } catch (err) {
        setBusqMensaje(err.message || 'Error al cancelar la reserva.');
      }
    }
  };

  return (
    <div className="py-5">
      <div className="container" style={{ maxWidth: '840px' }}>
        <header className="text-center mb-4">
          <span className="badge bg-warning text-dark text-uppercase fw-bold px-2 py-1 mb-2">
            Sin Cuenta ni Contraseña
          </span>
          <h1 className="h2 brand-font text-light mb-1">RESERVAS DE MESAS — BISTRO</h1>
          <p className="text-muted small">
            Agenda tu mesa en segundos dejando solo tus datos de contacto y opcionalmente tu pre-orden.
          </p>
        </header>

        <ul className="nav nav-pills justify-content-center mb-4 gap-2 flex-wrap">
          <li className="nav-item">
            <button
              className={`btn btn-sm ${tabActiva === 'reserva' ? 'btn-warning text-dark fw-bold' : 'btn-outline-secondary text-light'}`}
              onClick={() => setTabActiva('reserva')}
            >
              1. Agendar Mesa
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`btn btn-sm ${tabActiva === 'misReservas' ? 'btn-warning text-dark fw-bold' : 'btn-outline-secondary text-light'}`}
              onClick={() => setTabActiva('misReservas')}
            >
              2. Consultar / Cancelar Reserva
            </button>
          </li>
        </ul>

        {tabActiva === 'reserva' && (
          <div className="card bg-card border-secondary border-opacity-25 p-4 shadow-sm">
            <h2 className="h4 brand-font text-warning mb-2 text-center">AGENDAR MESA EN BISTRO</h2>
            <p className="text-muted small text-center mb-4">
              Recibirás un código único inmediato para consultar o cancelar cuando quieras.
            </p>

            {reservaError && <div className="alert alert-danger py-2 small mb-3">{reservaError}</div>}

            {codigoGenerado ? (
              <div className="text-center py-4 bg-surface rounded border border-success p-4">
                <span className="badge bg-success fs-6 mb-2">Reserva Confirmada</span>
                <h3 className="h5 text-light mb-1">Código de Reserva:</h3>
                <div className="display-6 font-monospace text-warning fw-bold my-2">{codigoGenerado}</div>
                <p className="text-muted small mb-4">
                  Presenta este código al llegar al restaurante o úsalo en "Consultar / Cancelar Reserva".
                </p>
                <button className="btn btn-outline-warning btn-sm" onClick={() => setCodigoGenerado(null)}>
                  Hacer Otra Reserva
                </button>
              </div>
            ) : (
              <form onSubmit={handleReservaSubmit}>
                <div className="row g-3 mb-4">
                  <div className="col-md-4">
                    <label className="form-label text-light small fw-semibold">Nombre Responsable *</label>
                    <input type="text" className="form-control bg-surface text-light border-secondary" value={reservaForm.nombre} onChange={(e) => setReservaForm({ ...reservaForm, nombre: e.target.value })} placeholder="Ej. Camila Morales" required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label text-light small fw-semibold">Correo Gmail *</label>
                    <input type="email" className="form-control bg-surface text-light border-secondary" value={reservaForm.correo} onChange={(e) => setReservaForm({ ...reservaForm, correo: e.target.value })} placeholder="contacto@gmail.com" required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label text-light small fw-semibold">Teléfono *</label>
                    <input type="tel" className="form-control bg-surface text-light border-secondary" value={reservaForm.telefono} onChange={(e) => setReservaForm({ ...reservaForm, telefono: e.target.value })} placeholder="+56 9 ..." required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label text-light small fw-semibold">Cantidad de Personas *</label>
                    <select className="form-select bg-surface text-light border-secondary" value={reservaForm.personas} onChange={(e) => setReservaForm({ ...reservaForm, personas: Number(e.target.value) })}>
                      {[1, 2, 3, 4, 5, 6, 8, 10, 12].map(n => (
                        <option key={n} value={n}>{n} {n === 1 ? 'persona' : 'personas'}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label text-light small fw-semibold">Fecha de Visita *</label>
                    <input type="date" className="form-control bg-surface text-light border-secondary" value={reservaForm.fecha} onChange={(e) => setReservaForm({ ...reservaForm, fecha: e.target.value })} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label text-light small fw-semibold">Horario *</label>
                    <select className="form-select bg-surface text-light border-secondary" value={reservaForm.hora} onChange={(e) => setReservaForm({ ...reservaForm, hora: e.target.value })}>
                      <option value="13:00">13:00 hrs (Almuerzo)</option>
                      <option value="14:30">14:30 hrs (Almuerzo)</option>
                      <option value="20:00">20:00 hrs (Cena)</option>
                      <option value="21:30">21:30 hrs (Cena)</option>
                      <option value="22:30">22:30 hrs (Cena)</option>
                    </select>
                  </div>
                </div>

                <h3 className="h6 text-warning text-uppercase fw-bold mb-2">Pre-orden de la carta (Opcional)</h3>
                <div className="table-responsive bg-surface rounded border border-secondary border-opacity-25 p-2 mb-4" style={{ maxHeight: '240px' }}>
                  <table className="table table-dark table-sm align-middle mb-0">
                    <tbody>
                      {productos.slice(0, 6).map(p => (
                        <tr key={p.id}>
                          <td><strong>{p.nombre}</strong></td>
                          <td className="text-warning small">${(p.enOferta && p.precioOferta ? p.precioOferta : p.precio).toLocaleString('es-CL')}</td>
                          <td style={{ width: '120px' }} className="text-end">
                            <div className="btn-group btn-group-sm">
                              <button type="button" className="btn btn-outline-secondary py-0" onClick={() => setPreorden({ ...preorden, [p.id]: Math.max(0, (preorden[p.id] || 0) - 1) })}>-</button>
                              <span className="btn btn-outline-secondary py-0 disabled text-light px-2">{preorden[p.id] || 0}</span>
                              <button type="button" className="btn btn-outline-secondary py-0" onClick={() => setPreorden({ ...preorden, [p.id]: (preorden[p.id] || 0) + 1 })}>+</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button type="submit" className="btn btn-neon w-100 py-3 fw-bold" disabled={submitting}>
                  {submitting ? 'Guardando reserva...' : 'Confirmar Reserva de Mesa'}
                </button>
              </form>
            )}
          </div>
        )}

        {tabActiva === 'misReservas' && (
          <div className="card bg-card border-secondary border-opacity-25 p-4 shadow-sm mx-auto" style={{ maxWidth: '580px' }}>
            <h2 className="h4 brand-font text-warning mb-2 text-center">CONSULTAR RESERVA EXISTENTE</h2>
            <p className="text-muted small text-center mb-4">Ingresa tu código único de reserva (ej. RES-DEMO1)</p>

            <form onSubmit={handleBuscarReserva} className="mb-4">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control bg-surface text-light border-secondary font-monospace text-uppercase"
                  placeholder="RES-DEMO1"
                  value={busqCodigo}
                  onChange={(e) => setBusqCodigo(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-neon">Buscar</button>
              </div>
            </form>

            {busqMensaje && <div className="alert alert-info py-2 small text-center mb-3">{busqMensaje}</div>}

            {reservaEncontrada && (
              <div className="bg-surface rounded p-4 border border-warning border-opacity-50">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="badge bg-warning text-dark font-monospace fw-bold">{reservaEncontrada.codigo}</span>
                  <span className="badge bg-success">Activa</span>
                </div>
                <p className="mb-1 text-light"><strong>Titular:</strong> {reservaEncontrada.nombre}</p>
                <p className="mb-1 text-muted small"><strong>Fecha:</strong> {reservaEncontrada.fecha} a las {reservaEncontrada.hora} hrs ({reservaEncontrada.personas} personas)</p>
                <p className="mb-3 text-muted small"><strong>Contacto:</strong> {reservaEncontrada.correo} | Tel: {reservaEncontrada.telefono}</p>

                {reservaEncontrada.preorden && reservaEncontrada.preorden.length > 0 && (
                  <div className="p-2 bg-dark rounded border border-secondary border-opacity-25 mb-3 small">
                    <strong className="text-warning d-block mb-1">Pre-orden solicitada:</strong>
                    {reservaEncontrada.preorden.map((it, idx) => (
                      <span key={idx} className="d-block text-muted">{it.cantidad}x {it.nombre}</span>
                    ))}
                  </div>
                )}

                <button className="btn btn-outline-danger btn-sm w-100" onClick={() => handleCancelarReserva(reservaEncontrada.codigo)}>
                  Cancelar Esta Reserva
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
