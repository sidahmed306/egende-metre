import { useEffect, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL;

function niveau(total) {
  if (total >= 50) return "👑 Dieu du déploiement";
  if (total >= 20) return "🔥 Légende confirmée";
  if (total >= 5) return "⭐ Légende en devenir";
  return "🐣 Stagiaire prometteur";
}

export default function App() {
  const [exploits, setExploits] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [anime, setAnime] = useState(null);

  // Au chargement de la page : récupérer les exploits depuis Django
  useEffect(() => {
    fetch(`${API}/api/exploits/`)
      .then((r) => r.json())
      .then((data) => setExploits(data))
      .catch(() => setErreur("Impossible de joindre le serveur de la légende 😱"))
      .finally(() => setChargement(false));
  }, []);

  // Clic sur le bouton Respect
  const donnerRespect = async (id) => {
    const r = await fetch(`${API}/api/exploits/${id}/respect/`, { method: "POST" });
    const data = await r.json();
    setExploits((liste) =>
      liste.map((e) => (e.id === id ? { ...e, respects: data.respects } : e))
    );
    setAnime(id);
    setTimeout(() => setAnime(null), 600);
  };

  const total = exploits.reduce((somme, e) => somme + e.respects, 0);
  const progression = Math.min((total / 50) * 100, 100);

  return (
    <div className="page">
      <header>
        <h1>⚡ LÉGENDE-MÈTRE ⚡</h1>
        <p className="sous-titre">Preuves officielles que le responsable déploiement est une légende</p>
      </header>

      <section className="score">
        <div className="total">{total}</div>
        <div className="label">respects reçus</div>
        <div className="niveau">{niveau(total)}</div>
        <div className="barre">
          <div className="remplissage" style={{ width: `${progression}%` }} />
        </div>
        <small>Prochain palier : 👑 Dieu du déploiement (50 respects)</small>
      </section>

      {chargement && <p className="info">Chargement de la légende...</p>}
      {erreur && <p className="info erreur">{erreur}</p>}

      <section className="liste">
        {exploits.map((e, index) => (
          <article key={e.id} className={`carte ${anime === e.id ? "pop" : ""}`}>
            <div className="rang">#{index + 1}</div>
            <div className="contenu">
              <h2>{e.titre}</h2>
              <p>{e.description}</p>
            </div>
            <button onClick={() => donnerRespect(e.id)}>
              🙇 Respect <span>{e.respects}</span>
            </button>
          </article>
        ))}
      </section>

      <footer>Nuit de l'Info 2026 · Déployé avec amour à 3h du matin 🌙</footer>
    </div>
  );
}