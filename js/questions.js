const CHEMIN_QUESTIONS = new URL("../data/questions.json", import.meta.url);
const NOMBRE_QUESTIONS_PAR_PARTIE = 10;
const NOMBRE_MINIMUM_PAR_THEME = 15;

function normaliserTheme(theme = "") {
  const normalise = String(theme)
    .trim()
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return normalise === "reseaux informatiques" ? "reseaux" : normalise;
}

function validerBanque(questions) {
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error("La banque de questions est vide ou mal structurée.");
  }

  const identifiants = new Set();
  const compteurs = new Map();

  questions.forEach((question, index) => {
    if (
      !question ||
      typeof question.id !== "string" ||
      !question.id.trim() ||
      typeof question.theme !== "string" ||
      typeof question.enonce !== "string" ||
      !question.enonce.trim() ||
      !Array.isArray(question.propositions) ||
      question.propositions.length !== 4 ||
      question.propositions.some((choix) => typeof choix !== "string" || !choix.trim()) ||
      !Number.isInteger(question.bonneReponse) ||
      question.bonneReponse < 0 ||
      question.bonneReponse > 3 ||
      typeof question.explication !== "string" ||
      !question.explication.trim()
    ) {
      throw new Error("La question " + (index + 1) + " est incomplète ou mal formée.");
    }

    if (identifiants.has(question.id)) {
      throw new Error("L’identifiant « " + question.id + " » est utilisé plusieurs fois.");
    }
    identifiants.add(question.id);

    const theme = normaliserTheme(question.theme);
    compteurs.set(theme, (compteurs.get(theme) || 0) + 1);
  });

  for (const theme of ["algorithmique", "reseaux"]) {
    const nombre = compteurs.get(theme) || 0;
    if (nombre < NOMBRE_MINIMUM_PAR_THEME) {
      throw new Error(
        "Le thème « " + theme + " » a " + nombre + " question(s) ; il en faut au moins " + NOMBRE_MINIMUM_PAR_THEME + "."
      );
    }
  }

  return questions;
}

export async function chargerBanqueQuestions(chemin = CHEMIN_QUESTIONS) {
  let reponse;

  try {
    reponse = await fetch(chemin, { cache: "no-store" });
  } catch {
    throw new Error(
      "Impossible de charger les questions. Lancez le projet avec un serveur local, par exemple Live Server."
    );
  }

  if (!reponse.ok) {
    throw new Error("Échec du chargement des questions (HTTP " + reponse.status + ").");
  }

  let donnees;
  try {
    donnees = await reponse.json();
  } catch {
    throw new Error("Le fichier des questions ne contient pas un JSON valide.");
  }

  return validerBanque(Array.isArray(donnees) ? donnees : donnees?.questions);
}

export function filtrerQuestionsParTheme(questions, themeChoisi) {
  const themeRecherche = normaliserTheme(themeChoisi);
  if (!Array.isArray(questions) || !themeRecherche) return [];

  return questions.filter(
    (question) => normaliserTheme(question.theme) === themeRecherche
  );
}

export function melangerTableau(tableau) {
  const melange = [...tableau];

  for (let index = melange.length - 1; index > 0; index -= 1) {
    const autreIndex = Math.floor(Math.random() * (index + 1));
    [melange[index], melange[autreIndex]] = [melange[autreIndex], melange[index]];
  }

  return melange;
}

export function tirerQuestionsSansDoublon(
  questions,
  themeChoisi,
  nombre = NOMBRE_QUESTIONS_PAR_PARTIE
) {
  if (!Number.isInteger(nombre) || nombre < 1) {
    throw new TypeError("Le nombre de questions doit être un entier positif.");
  }

  const questionsDuTheme = filtrerQuestionsParTheme(questions, themeChoisi);
  if (questionsDuTheme.length < nombre) {
    throw new Error(
      "Le thème choisi ne contient que " + questionsDuTheme.length + " question(s), " + nombre + " sont nécessaires."
    );
  }

  return melangerTableau(questionsDuTheme).slice(0, nombre);
}

export async function preparerTirageQuiz(
  themeChoisi,
  nombre = NOMBRE_QUESTIONS_PAR_PARTIE,
  chemin = CHEMIN_QUESTIONS
) {
  const banque = await chargerBanqueQuestions(chemin);
  return tirerQuestionsSansDoublon(banque, themeChoisi, nombre);
}
