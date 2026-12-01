// src/pages/Home.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProductos } from '../services/dataService';
import PlatoCard from '../components/PlatoCard';
import ProductDetailModal from '../components/ProductDetailModal';

export default function Home() {
  const [destacados, setDestacados] = useState([]);
  const [modalPlato, setModalPlato] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getProductos()
      .then((prods) => {
        if (active) setDestacados((prods || []).slice(0, 3));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <div>
      {/* Portada */}
      <section className="hero-section text-center">
        <div className="container py-4">
          <h1 className="hero-title fw-bold mb-3">
            SABOR <span>REAL</span> &amp; BARRA
          </h1>
          <div className="d-flex justify-content-center gap-3 mt-4">
            <Link to="/menu" className="btn btn-neon">
              Hacer Pedido
            </Link>
            <Link to="/registro" className="btn btn-neon-outline">
              Reservar Mesa
            </Link>
          </div>
        </div>
      </section>

      {/* Platos destacados */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="h2 fw-bold text-light mb-0">DESTACADOS DE LA CARTA</h2>
            <Link to="/menu" className="btn btn-outline-secondary btn-sm">
              Ver Carta Completa
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning" role="status" />
            </div>
          ) : (
            <div className="row g-4">
              {destacados.map(plato => (
                <PlatoCard
                  key={plato.id}
                  plato={plato}
                  onVerDetalle={(p) => setModalPlato(p)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Barra y corte en vivo */}
      <section className="py-5 border-top border-secondary border-opacity-25">
        <div className="container text-center">
          <h2 className="h3 fw-bold text-light mb-4">BARRA &amp; CORTE EN VIVO</h2>
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="frame-gif">
                <img
                  src="/img/experiencia.gif"
                  alt="Chef preparando y cortando cortes frescos en vivo"
                  className="w-100"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {modalPlato && (
        <ProductDetailModal
          plato={modalPlato}
          onClose={() => setModalPlato(null)}
        />
      )}
    </div>
  );
}
