// src/components/Footer.jsx
import React from 'react';

export default function Footer() {
  return (
    <footer className="site-footer mt-auto py-4 border-top border-secondary border-opacity-25">
      <div className="container">
        <div className="row g-4 justify-content-center text-light">
          <div className="col-md-5">
            <h5 className="fw-bold text-uppercase small text-warning mb-2">Horario y Atención</h5>
            <ul className="list-unstyled small text-muted mb-0">
              <li className="mb-1"><strong>Lunes a Jueves:</strong> 12:30 - 23:00 hrs</li>
              <li className="mb-1"><strong>Viernes y Sábado:</strong> 12:30 - 01:00 hrs</li>
              <li className="mb-1"><strong>Domingos:</strong> 12:30 - 21:00 hrs</li>
              <li className="mt-2 text-warning fw-semibold">Delivery y Retiro en Local</li>
            </ul>
          </div>

          <div className="col-md-5">
            <h5 className="fw-bold text-uppercase small text-warning mb-2">Ubicación &amp; Contacto</h5>
            <p className="small text-muted mb-1">Av. Nueva Providencia 1881, Santiago, Chile</p>
            <p className="small text-muted mb-1">Teléfono: +56 2 2987 6543</p>
            <p className="small text-muted mb-0">Email: contacto@bistrorestaurante.cl</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
