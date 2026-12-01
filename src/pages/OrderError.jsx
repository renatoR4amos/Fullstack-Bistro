// src/pages/OrderError.jsx
import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { getOrdenByCodigo } from '../services/dataService';

export default function OrderError() {
  const [searchParams] = useSearchParams();
  const codigo = searchParams.get('codigo') || '20240705';
  const [orden, setOrden] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    getOrdenByCodigo(codigo)
      .then(data => { if (active) setOrden(data); })
      .catch(() => {
        if (active) {
          setOrden({
            codigo,
            cliente: { nombre: 'Cliente', apellidos: '', correo: '' },
            direccion: { calle: '', departamento: '', region: '', comuna: '', indicaciones: '' },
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
        <div className="spinner-border text-danger" role="status" />
      </div>
    );
  }

  return (
    <div className="py-5">
      <div className="container" style={{ maxWidth: '820px' }}>
        <div className="card bg-card border-danger border-opacity-50 p-4 p-md-5 shadow-lg">
          <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom border-secondary border-opacity-25">
            <span className="badge bg-danger rounded-circle p-2 fs-6">X</span>
            <div>
              <h1 className="h3 brand-font text-danger mb-0">
                NO SE PUDO REALIZAR EL PAGO. NRO #{orden.codigo}
              </h1>
              <small className="text-muted">
                La entidad bancaria o pasarela de pago rechazó la transacción. Por favor, revisa tus fondos o intenta con otro medio de pago.
              </small>
            </div>
          </div>

          <div className="text-center my-3">
            <button className="btn btn-success btn-lg px-5 py-3 fw-bold text-uppercase shadow" onClick={() => navigate('/checkout')}>
              Volver a Realizar el Pago
            </button>
          </div>

          <div className="my-3">
            <h2 className="h6 text-muted text-uppercase fw-bold mb-3">Detalle de compra</h2>
            <div className="bg-surface rounded p-3 mb-3 border border-secondary border-opacity-25">
              <div className="row g-2 small text-light">
                <div className="col-sm-4"><span className="text-muted d-block">Nombre:</span><strong>{orden.cliente?.nombre}</strong></div>
                <div className="col-sm-4"><span className="text-muted d-block">Apellidos:</span><strong>{orden.cliente?.apellidos}</strong></div>
                <div className="col-sm-4"><span className="text-muted d-block">Correo:</span><strong className="text-truncate d-block">{orden.cliente?.correo}</strong></div>
              </div>
            </div>

            <div className="table-responsive mb-3">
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
                      <td><img src={it.imagen || '/img/hero-ceviche.jpg'} alt="" style={{ width: '38px', height: '28px', objectFit: 'cover', borderRadius: '3px' }} /></td>
                      <td><strong className="text-light">{it.nombre}</strong></td>
                      <td className="text-end text-muted small">${it.precio?.toLocaleString('es-CL')}</td>
                      <td className="text-center fw-bold">{it.cantidad}</td>
                      <td className="text-end text-warning fw-bold">${it.subtotal?.toLocaleString('es-CL')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="text-center py-3 bg-surface rounded border border-secondary border-opacity-25">
              <h3 className="h4 brand-font text-light mb-0">
                TOTAL PENDIENTE: <span className="text-danger">${orden.total?.toLocaleString('es-CL')}</span>
              </h3>
            </div>
          </div>

          <div className="text-center mt-3">
            <Link to="/menu" className="btn btn-outline-secondary btn-sm px-4">
              Cancelar y Volver al Menú
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
