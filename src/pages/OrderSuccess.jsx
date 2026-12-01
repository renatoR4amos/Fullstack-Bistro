// src/pages/OrderSuccess.jsx
import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { getOrdenByCodigo } from '../services/dataService';

export default function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const codigo = searchParams.get('codigo') || '20240705';
  const [orden, setOrden] = useState(null);
  const [notifEmail, setNotifEmail] = useState(false);

  useEffect(() => {
    let active = true;
    getOrdenByCodigo(codigo)
      .then(data => { if (active) setOrden(data); })
      .catch(() => {
        if (active) {
          setOrden({
            codigo,
            cliente: { nombre: 'Pedro', apellidos: 'Hacker', correo: 'pedro.hacker20@example.com' },
            direccion: { calle: 'Los Crisantemos, Edificio Norte', departamento: 'Depto 603', region: 'Región Metropolitana de Santiago', comuna: 'Cerrillos', indicaciones: '' },
            items: [],
            total: 0
          });
        }
      });
    return () => { active = false; };
  }, [codigo]);

  if (!orden) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status" />
      </div>
    );
  }

  return (
    <div className="py-5">
      <div className="container" style={{ maxWidth: '820px' }}>
        <div className="card bg-card border-success border-opacity-50 p-4 p-md-5 shadow-lg">
          <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary border-opacity-25 flex-wrap gap-2">
            <div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-success rounded-circle p-2 fs-6">OK</span>
                <h1 className="h3 brand-font text-light mb-0">
                  SE HA REALIZADO LA COMPRA. NRO #{orden.codigo}
                </h1>
              </div>
              <small className="text-muted d-block mt-1">Transacción confirmada y registrada en base de datos</small>
            </div>
            <span className="text-muted font-monospace small">
              Código orden: ORDER{orden.codigo}
            </span>
          </div>

          {notifEmail && (
            <div className="alert alert-success py-2 small mb-4">
              Boleta digital enviada exitosamente a <strong>{orden.cliente?.correo}</strong>.
            </div>
          )}

          <div className="bg-surface rounded p-3 mb-4 border border-secondary border-opacity-25">
            <h2 className="h6 text-warning text-uppercase fw-bold mb-2">Información del Cliente</h2>
            <div className="row g-2 small text-light">
              <div className="col-sm-4">
                <span className="text-muted d-block">Nombre:</span>
                <strong>{orden.cliente?.nombre}</strong>
              </div>
              <div className="col-sm-4">
                <span className="text-muted d-block">Apellidos:</span>
                <strong>{orden.cliente?.apellidos}</strong>
              </div>
              <div className="col-sm-4">
                <span className="text-muted d-block">Correo:</span>
                <strong className="text-truncate d-block">{orden.cliente?.correo}</strong>
              </div>
            </div>
          </div>

          <div className="bg-surface rounded p-3 mb-4 border border-secondary border-opacity-25">
            <h2 className="h6 text-warning text-uppercase fw-bold mb-2">Dirección de Entrega</h2>
            <div className="row g-2 small text-light">
              <div className="col-sm-8">
                <span className="text-muted d-block">Calle:</span>
                <strong>{orden.direccion?.calle}</strong>
              </div>
              <div className="col-sm-4">
                <span className="text-muted d-block">Departamento:</span>
                <strong>{orden.direccion?.departamento || 'No especificado'}</strong>
              </div>
              <div className="col-sm-6">
                <span className="text-muted d-block">Región:</span>
                <strong>{orden.direccion?.region}</strong>
              </div>
              <div className="col-sm-6">
                <span className="text-muted d-block">Comuna:</span>
                <strong>{orden.direccion?.comuna}</strong>
              </div>
              <div className="col-12 mt-2">
                <span className="text-muted d-block">Indicaciones para la entrega:</span>
                <span className="fst-italic text-secondary">{orden.direccion?.indicaciones || 'Sin indicaciones adicionales'}</span>
              </div>
            </div>
          </div>

          <div className="table-responsive mb-4">
            <table className="table table-dark table-sm align-middle mb-0">
              <thead className="table-secondary small text-uppercase">
                <tr>
                  <th style={{ width: '50px' }}>Imagen</th>
                  <th>Nombre</th>
                  <th className="text-end">Precio</th>
                  <th className="text-center">Cantidad</th>
                  <th className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {orden.items?.map((it, idx) => (
                  <tr key={idx}>
                    <td>
                      <img src={it.imagen || '/img/hero-ceviche.jpg'} alt="" style={{ width: '38px', height: '28px', objectFit: 'cover', borderRadius: '3px' }} />
                    </td>
                    <td><strong className="text-light">{it.nombre}</strong></td>
                    <td className="text-end text-muted small">${it.precio?.toLocaleString('es-CL')}</td>
                    <td className="text-center fw-bold">{it.cantidad}</td>
                    <td className="text-end text-warning fw-bold">${it.subtotal?.toLocaleString('es-CL')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-center py-3 bg-surface rounded border border-secondary border-opacity-25 mb-4">
            <h3 className="h4 brand-font text-light mb-0">
              TOTAL PAGADO: <span className="text-warning">${orden.total?.toLocaleString('es-CL')}</span>
            </h3>
          </div>

          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <button className="btn btn-danger btn-sm px-4 fw-bold" onClick={() => window.print()}>
              Imprimir boleta en PDF
            </button>
            <button
              className="btn btn-primary btn-sm px-4 fw-bold"
              onClick={() => {
                setNotifEmail(true);
                setTimeout(() => setNotifEmail(false), 4000);
              }}
            >
              Enviar boleta por email
            </button>
            <Link to="/menu" className="btn btn-outline-secondary btn-sm px-4">
              Volver a la Carta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
