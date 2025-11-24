// SmartHomeDashboard.jsx
import React, { useState, useEffect } from "react";
import { IMAGES } from "./assets/IMAGES.js";

// Icono de bombilla (light bulb). Uso inline para no añadir dependencias.
function LightIcon({ on }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={on ? "#FFD54F" : "none"}
      stroke={on ? "#B8860B" : "#6B7280"}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ marginRight: 8, verticalAlign: "middle" }}
    >
      <path d="M9 18h6v1a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1v-1z" />
      <path d="M12 2a6 6 0 0 0-4 10c0 1.5.5 2.5 1 3h6c.5-.5 1-1.5 1-3a6 6 0 0 0-4-10z" />
      {on ? <circle cx="12" cy="8" r="0.5" fill="#B8860B" /> : null}
    </svg>
  );
}

const sampleData = {
  lights: [
    { id: "l1", name: "Luz Cocina", place: "Cocina", on: false, img: IMAGES.cocina },
    { id: "l2", name: "Luz Pasillo", place: "Pasillo", on: false, img: IMAGES.pasillo },
    { id: "l3", name: "Luz Dormitorio Principal", place: "Dormitorio Principal", on: false, img: IMAGES.dormitorio1 },
    { id: "l4", name: "Luz Dormitorio 2", place: "Dormitorio Secundario", on: false, img: IMAGES.dormitorio2 },
    { id: "l5", name: "Luz Baño", place: "Baño", on: false, img: IMAGES.bano },
    { id: "l6", name: "Luz Sala", place: "Sala", on: false, img: IMAGES.sala },
    { id: "l7", name: "Luz Jardín", place: "Jardín", on: false, img: IMAGES.patio },
    { id: "l8", name: "Luz Garaje", place: "Garaje", on: false, img: IMAGES.cochera },
  ],

  windows: [
    { id: "w1", name: "Ventana Principal", place: "Entrada", open: false, img: IMAGES.ventana1 },
    { id: "w2", name: "Ventana Trasera", place: "Jardín", open: false, img: IMAGES.ventana2 },
  ],

  doors: [
    { id: "d1", name: "Puerta Frontal", place: "Entrada", open: false, img: IMAGES.puerta1 },
    { id: "d2", name: "Puerta Trasera", place: "Jardín", open: false, img: IMAGES.puerta2 },
  ],

  blind: {
    position: 0,
  },
};

function useLocalData(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);

  return [state, setState];
}

export default function SmartHomeDashboard() {

  // Limpia localStorage solo UNA vez
  useEffect(() => {
    if (!localStorage.getItem("smarthome:cleaned")) {
      localStorage.removeItem("smarthome:data");
      localStorage.setItem("smarthome:cleaned", "true");
    }
  }, []);

  const [data, setData] = useLocalData("smarthome:data", sampleData);

  // Orden explícito para colocación determinística de cada tarjeta
  const windowOrder = ["w1", "w2"];
  const doorOrder = ["d1", "d2"];
  const lightOrder = ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8"];

  const getById = (arr, id) => arr.find((x) => x.id === id);

  // ✔ CORREGIDO: ahora cuenta correctamente puertas cerradas
  const lightsOn = data.lights.filter((l) => l.on).length;
  const windowsOpen = data.windows.filter((w) => w.open).length;
  const doorsClosed = data.doors.filter((d) => !d.open).length;
  const blindPercent = data.blind.position;

  function toggleLight(id) {
    setData((prev) => ({
      ...prev,
      lights: prev.lights.map((l) =>
        l.id === id ? { ...l, on: !l.on } : l
      ),
    }));
  }

  function toggleWindow(id) {
    setData((prev) => ({
      ...prev,
      windows: prev.windows.map((w) =>
        w.id === id ? { ...w, open: !w.open } : w
      ),
    }));
  }

  function toggleDoor(id) {
    setData((prev) => ({
      ...prev,
      doors: prev.doors.map((d) =>
        d.id === id ? { ...d, open: !d.open } : d
      ),
    }));
  }

  function setBlind(pos) {
    setData((prev) => ({ ...prev, blind: { ...prev.blind, position: pos } }));
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Sistema de Control Domótico</h1>
        <span className="update-time">
          Última actualización: {new Date().toLocaleString()}
        </span>
      </header>

      <section className="summary-section">
        <h2>Resumen del Sistema</h2>
        <div className="summary-grid">
          <div className="summary-card yellow">
            <strong>{lightsOn}/{data.lights.length}</strong>
            <span>Luces Encendidas</span>
          </div>
          <div className="summary-card blue">
            <strong>{windowsOpen}/{data.windows.length}</strong>
            <span>Ventanas Abiertas</span>
          </div>
          <div className="summary-card green">
            <strong>{doorsClosed}/{data.doors.length}</strong>
            <span>Puertas Cerradas</span>
          </div>
          <div className="summary-card purple">
            <strong>{blindPercent}%</strong>
            <span>Persiana</span>
          </div>
        </div>
      </section>

      <div className="section-block">

        <div className="two-column-row">

          {/* VENTANAS */}
          <section>
            <h3>Ventanas ({data.windows.length} Unidades)</h3>
            <div className="device-grid">
              {windowOrder.map((id) => {
                const w = getById(data.windows, id);
                if (!w) return null;
                return (
                  <div key={w.id} className="device-card">
                    <img src={w.img} alt={w.name} className="device-image" />
                    <div className="device-caption">{w.name}</div>
                    <button
                      className={`device-button ${w.open ? "active" : ""} device-toggle`}
                      onClick={() => toggleWindow(w.id)}
                    >
                      {w.open ? "Abierta" : "Cerrada"}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* PUERTAS */}
          <section>
            <h3>Puertas ({data.doors.length} Unidades)</h3>
            <div className="device-grid">
              {doorOrder.map((id) => {
                const d = getById(data.doors, id);
                if (!d) return null;
                return (
                  <div key={d.id} className="device-card">
                    <img src={d.img} alt={d.name} className="device-image" />
                    <div className="device-caption">{d.name}</div>
                    <button
                      className={`device-button ${!d.open ? "active" : ""} device-toggle`}
                      onClick={() => toggleDoor(d.id)}
                    >
                      {d.open ? "Abierta" : "Cerrada"}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

        </div>

        {/* PERSIANA */}
        <section className="blind-section">
          <h3>Control de Persiana</h3>
          <p>
            Posición actual: <strong>{blindPercent}%</strong>
          </p>
          <div className="blind-control">
            <button onClick={() => setBlind(0)}>Cerrar</button>
            <input
              type="range"
              min="0"
              max="100"
              value={blindPercent}
              onChange={(e) => setBlind(Number(e.target.value))}
            />
            <button onClick={() => setBlind(100)}>Abrir</button>
          </div>
        </section>

        {/* LUCES */}
        <section>
          <h3>Iluminación ({data.lights.length} Focos)</h3>
          <div className="device-grid">
            {lightOrder.map((id) => {
              const l = getById(data.lights, id);
              if (!l) return null;
              return (
                <div key={l.id} className="device-card">
                  <img src={l.img} alt={l.name} className="device-image" />
                  <div className="device-caption">{l.name}</div>
                  <button
                    className={`device-button ${l.on ? "active" : ""} device-toggle`}
                    onClick={() => toggleLight(l.id)}
                  >
                    <LightIcon on={l.on} />
                    <span>{l.on ? "Encendida" : "Apagada"}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

      </div>

      <footer className="footer">Demo local (localStorage)</footer>
    </div>
  );
}
          