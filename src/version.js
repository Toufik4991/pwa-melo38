// Numéro de version, à garder identique à version.json (mis à jour à chaque envoi).
// Au démarrage et à chaque retour sur l'appli, on compare avec version.json en
// ligne : si une version plus récente existe, l'appli se recharge toute seule.
export const VERSION = "20261218-1657";

let enCours = false;

export async function verifierMiseAJour() {
  if (enCours || !navigator.onLine) return;
  enCours = true;
  try {
    const r = await fetch(`version.json?t=${Date.now()}`, { cache: "no-store" });
    const { version } = await r.json();
    if (version && version !== VERSION) {
      // garde-fou : un seul rechargement automatique par version
      const cle = "melo38-recharge";
      let deja = null;
      try { deja = sessionStorage.getItem(cle); } catch (e) {}
      if (deja === version) return;
      try { sessionStorage.setItem(cle, version); } catch (e) {}
      try {
        const reg = await navigator.serviceWorker?.getRegistration();
        await reg?.update();
      } catch (e) {}
      window.location.reload();
    }
  } catch (e) {
    // hors ligne ou fichier absent : on garde la version en place
  } finally {
    enCours = false;
  }
}
