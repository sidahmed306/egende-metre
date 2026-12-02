import { useEffect, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL;
const NOM = "Sidi Ahmed"; // 👈 ton nom

const RANGS = [
  { min: 0, titre: "Stagiaire du terminal", icone: "🐣" },
  { min: 5, titre: "Apprenti SSH", icone: "🔑" },
  { min: 15, titre: "Maître du déploiement", icone: "⚔️" },
  { min: 30, titre: "Légende vivante", icone: "🔥" },
  { min: 50, titre: "Dieu de la Nuit de l'Info", icone: "👑" },
];

const TROPHEES = ["🥇", "🥈", "🥉"];

function rangActuel(total) {
  return [...RANGS].reverse().find((r) => total >= r.min);
}
function prochainRang(total) {
  return RANGS.find((r) => r.min > total);
}

export default function App() {
  const [exploits, setExploits] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [bulles, setBulles] = useState([]);
  const [levelUp, setLevelUp] = useState(null);

  useEffect(() => {
    fetch(`${API}/api/exploits/`)
      .then((r) => r.json())
      .then((data) => setExploits(data))
      .catch(() => setErreur("Connexion au serveur perdue... GAME OVER 💀"))
      .finally(() => setChargement(false));
  }, []);

  const total = exploits.reduce((somme, e) => somme + e.respects, 0);
  const rang = rangActuel(total);
  const prochain = prochainRang(total);
  const progression = prochain
    ? ((total - rang.min) / (prochain.min - rang.min)) * 100
    : 100;

  const donnerRespect = async (id, event) => {
    const x = event.clientX;
    const y = event.clientY;
    try {
      const r = await fetch(`${API}/api/exploits/${id}/respect/`, { method: "POST" });
      const data = await r.json();
      setExploits((liste) =>
        liste.map((e) => (e.id === id ? { ...e, respects: data.respects } : e))
      );

      // Animation "+1"
      const bulle = { id: Date.now(), x, y };
      setBulles((b) => [...b, bulle]);
      setTimeout(() => setBulles((b) => b.filter((v) => v.id !== bulle.id)), 900);

      // LEVEL UP si on change de rang
      const nouveauRang = rangActuel(total + 1);
      if (nouveauRang.min !== rang.min) {
        setLevelUp(nouveauRang);
        setTimeout(() => setLevelUp(null), 2500);
      }
    } catch {
      setErreur("Le respect n'a pas pu être envoyé 😢");
    }
  };

  return (
    <div className="page">
      {/* PROFIL DU JOUEUR */}
      <header className="hero">
        <p className="joueur pixel">▶ PLAYER 1 READY</p>
        <h1 className="pixel">{NOM}</h1>
        <div className="badge">
          <span>{rang.icone}</span> {rang.titre}
        </div>
      </header>

      {/* BARRE D'XP */}
      <section className="xp">
        <div className="xp-haut pixel">
          <span>XP <strong>{total}</strong></span>
          <span>{prochain ? `${prochain.icone} ${prochain.min} XP` : "MAX LEVEL"}</span>
        </div>
        <div className="barre">
          <div className="remplissage" style={{ width: `${progression}%` }} />
        </div>
        <small>
          {prochain
            ? `Encore ${prochain.min - total} respects pour devenir « ${prochain.titre} »`
            : "Niveau maximum atteint. Respect éternel. 👑"}
        </small>
      </section>

      {/* STATS */}
      <section className="stats">
        <div className="stat">
          <div className="valeur pixel">{total}</div>
          <div className="nom">Respects reçus</div>
        </div>
        <div className="stat">
          <div className="valeur pixel">{exploits.length}</div>
          <div className="nom">Succès débloqués</div>
        </div>
        <div className="stat">
          <div className="valeur pixel">{RANGS.indexOf(rang) + 1}/{RANGS.length}</div>
          <div className="nom">Rang</div>
        </div>
      </section>

      {/* SUCCÈS */}
      <h2 className="titre-section pixel">🏆 SUCCÈS DÉBLOQUÉS</h2>

      {chargement && <p className="info pixel">LOADING...</p>}
      {erreur && <p className="info erreur">{erreur}</p>}
      {!chargement && !erreur && exploits.length === 0 && (
        <p className="info">Aucun succès pour l'instant. Ajoute-en dans l'admin Django 😉</p>
      )}

      <section className="succes">
        {exploits.map((e, index) => (
          <article key={e.id} className="carte">
            <div className="trophee">{TROPHEES[index] || "🏅"}</div>
            <div className="texte">
              <p className="debloque pixel">SUCCÈS DÉBLOQUÉ</p>
              <h3>{e.titre}</h3>
              <p>{e.description}</p>
            </div>
            <button className="respect" onClick={(ev) => donnerRespect(e.id, ev)}>
              +1 RESPECT
              <span>{e.respects}</span>
            </button>
          </article>
        ))}
      </section>

      <footer className="pixel">
        NUIT DE L'INFO 2026<br />
        INSERT COIN TO CONTINUE 🪙
      </footer>

      {/* Les "+1" qui s'envolent */}
      {bulles.map((b) => (
        <span key={b.id} className="bulle pixel" style={{ left: b.x, top: b.y }}>+1</span>
      ))}

      {/* Écran LEVEL UP */}
      {levelUp && (
        <div className="level-up">
          <div>
            <div className="gros pixel">LEVEL UP!</div>
            <div className="rang">{levelUp.icone} {levelUp.titre}</div>
          </div>
        </div>
      )}
    </div>
  );
}