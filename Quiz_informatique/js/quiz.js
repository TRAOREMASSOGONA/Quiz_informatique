// js/questions.js

const CHEMIN_QUESTIONS = "données/questions.json";
const NOMBRE_QUESTIONS_PAR_PARTIE = 10;

/**
 * Charge et valide la banque de questions depuis le fichier JSON.
 * Lève une erreur explicite si le chargement échoue ou si le format est invalide.
 */
export async function chargerBanqueQuestions(chemin = CHEMIN_QUESTIONS) {
  let reponse;

  try {
    reponse = await fetch(chemin, { cache: "no-store" });
  } catch (reseauErreur) {
    throw new Error(
      `Impossible de charger "${chemin}". Vérifiez que l'application est lancée via un serveur HTTP local (ex. : Live Server ou python -m http.server) et non en file://.`
    );
  }

  if (!reponse.ok) {
    throw new Error(
      `Échec du chargement de "${chemin}" (code HTTP ${reponse.status} : ${reponse.statusText}).`
    );
  }

  let donnees;
  try {
    donnees = await reponse.json();
  } catch (jsonErreur) {
    throw new Error(
      `Le fichier "${chemin}" ne contient pas un JSON valide (${jsonErreur.message}).`
    );
  }

  const listeQuestions = Array.isArray(donnees) ? donnees : donnees?.questions;

  if (!Array.isArray(listeQuestions) || listeQuestions.length === 0) {
    throw new Error(
      `La banque de questions dans "${chemin}" est vide ou mal structurée.`
    );
  }

  return listeQuestions;
}

/**
 * Retourne uniquement les questions correspondant au thème choisi.
 */
export function filtrerQuestionsParTheme(questions, themeChoisi) {
  if (!Array.isArray(questions) || !themeChoisi) {
    return [];
  }

  const themeNormalise = String(themeChoisi).trim().toLowerCase();
  return questions.filter(
    (q) => String(q.theme || "").trim().toLowerCase() === themeNormalise
  );
}

/**
 * Mélange un tableau sans modifier l'original (algorithme de Fisher-Yates).
 */
export function melangerTableau(tableau) {
  const copie = [...tableau];

  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }

  return copie;
}

/**
 * Tire `nombre` questions sans doublon pour un thème donné.
 */
export function tirerQuestionsSansDoublon(
  questions,
  themeChoisi,
  nombre = NOMBRE_QUESTIONS_PAR_PARTIE
) {
  const questionsDuTheme = filtrerQuestionsParTheme(questions, themeChoisi);

  if (questionsDuTheme.length === 0) {
    throw new Error(`Aucune question trouvée pour le thème "${themeChoisi}".`);
  }

  if (questionsDuTheme.length < nombre) {
    throw new Error(
      `Le thème "${themeChoisi}" ne contient que ${questionsDuTheme.length} question(s) (${nombre} requises).`
    );
  }

  const melangees = melangerTableau(questionsDuTheme);
  const selection = melangees.slice(0, nombre);

  // Vérification défensive d'absence de doublons par identifiant
  const idsVus = new Set();
  for (const q of selection) {
    if (idsVus.has(q.id)) {
      throw new Error(`Doublon détecté lors du tirage sur l'identifiant "${q.id}".`);
    }
    idsVus.add(q.id);
  }

  return selection;
}

/**
 * Fonction tout-en-un pratique pour démarrer une tentative sur un thème.
 */
export async function preparerTirageQuiz(
  themeChoisi,
  nombre = NOMBRE_QUESTIONS_PAR_PARTIE,
  chemin = CHEMIN_QUESTIONS
) {
  const banque = await chargerBanqueQuestions(chemin);
  return tirerQuestionsSansDoublon(banque, themeChoisi, nombre);
}