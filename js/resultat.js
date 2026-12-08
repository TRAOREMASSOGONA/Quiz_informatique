import { preparerTirageQuiz } from "./questions.js";

const SECTION_QUIZ_ID = "quiz-section";
const SECTION_RESULTATS_ID = "results-section";
const CONTENEUR_RESULTATS_ID = "results-container";

function estReponseValide(reponse) {
  return Number.isInteger(reponse) && reponse >= 0 && reponse <= 3;
}

function compterQuestionsSansReponse(questions, answers) {
  let sansReponse = 0;

  for (let i = 0; i < questions.length; i += 1) {
    if (!estReponseValide(answers[i])) {
      sansReponse += 1;
    }
  }

  return sansReponse;
}

export function calculerScore(questions, answers) {
  let score = 0;
  const total = questions.length;

  for (let i = 0; i < total; i += 1) {
    const reponseEtudiant = answers[i];
    const bonneReponse = questions[i].bonneReponse;

    if (estReponseValide(reponseEtudiant) && reponseEtudiant === bonneReponse) {
      score += 1;
    }
  }

  return {
    score,
    total,
    scoreSur10: total === 10 ? score : Number(((score / total) * 10).toFixed(1)),
  };
}

function obtenirOuCreerSectionResultats() {
  let section = document.getElementById(SECTION_RESULTATS_ID);
  if (section) return section;

  section = document.createElement("section");
  section.id = SECTION_RESULTATS_ID;
  section.style.display = "none";

  const conteneur = document.createElement("div");
  conteneur.id = CONTENEUR_RESULTATS_ID;
  section.appendChild(conteneur);

  const sectionQuiz = document.getElementById(SECTION_QUIZ_ID);
  if (sectionQuiz && sectionQuiz.parentNode) {
    sectionQuiz.parentNode.insertBefore(section, sectionQuiz.nextSibling);
  } else {
    document.body.appendChild(section);
  }

  return section;
}

function afficherSectionResultats() {
  const sectionQuiz = document.getElementById(SECTION_QUIZ_ID);
  if (sectionQuiz) {
    sectionQuiz.style.display = "none";
  }

  const sectionResultats = obtenirOuCreerSectionResultats();
  sectionResultats.style.display = "block";
  return document.getElementById(CONTENEUR_RESULTATS_ID);
}

function revenirAuQuiz() {
  const sectionResultats = document.getElementById(SECTION_RESULTATS_ID);
  if (sectionResultats) {
    sectionResultats.style.display = "none";
  }

  const sectionQuiz = document.getElementById(SECTION_QUIZ_ID);
  if (sectionQuiz) {
    sectionQuiz.style.display = "block";
  }
}

function demanderConfirmationRemise(nbSansReponse, onConfirmer, onRevenir) {
  const conteneur = afficherSectionResultats();
  conteneur.innerHTML = "";

  const titre = document.createElement("h2");
  titre.textContent = "Questions sans réponse détectées";

  const message = document.createElement("p");
  message.textContent =
    nbSansReponse === 1
      ? "Il reste 1 question sans réponse. Voulez-vous revenir au QCM ou confirmer la remise de votre copie ?"
      : `Il reste ${nbSansReponse} questions sans réponse. Voulez-vous revenir au QCM ou confirmer la remise de votre copie ?`;

  const boutonRetour = document.createElement("button");
  boutonRetour.type = "button";
  boutonRetour.textContent = "Revenir au QCM";
  boutonRetour.addEventListener("click", () => {
    sectionMasquerConfirmation(conteneur);
    onRevenir();
  });

  const boutonConfirmer = document.createElement("button");
  boutonConfirmer.type = "button";
  boutonConfirmer.textContent = "Confirmer la remise";
  boutonConfirmer.addEventListener("click", onConfirmer);

  conteneur.append(titre, message, boutonRetour, boutonConfirmer);
}

function sectionMasquerConfirmation(conteneur) {
  conteneur.innerHTML = "";
  revenirAuQuiz();
}

function formaterReponse(question, indexReponse) {
  if (!estReponseValide(indexReponse)) {
    return "Aucune réponse saisie";
  }
  return question.propositions[indexReponse] ?? "Réponse invalide";
}

function rendreResultatsEtCorrige({ theme, questions, answers }) {
  const conteneur = afficherSectionResultats();
  const bilan = calculerScore(questions, answers);

  conteneur.innerHTML = "";

  const resume = document.createElement("div");
  const titre = document.createElement("h2");
  titre.textContent = `Résultats — ${theme || "Quiz"}`;

  const scoreTexte = document.createElement("p");
  scoreTexte.textContent = `Score final : ${bilan.scoreSur10} / 10 (${bilan.score} bonne(s) réponse(s) sur ${bilan.total})`;

  resume.append(titre, scoreTexte);
  conteneur.appendChild(resume);

  const listeCorrige = document.createElement("div");

  questions.forEach((question, index) => {
    const reponseEtudiant = answers[index];
    const estCorrecte =
      estReponseValide(reponseEtudiant) && reponseEtudiant === question.bonneReponse;

    const carte = document.createElement("article");

    const entete = document.createElement("h3");
    entete.textContent = `Question ${index + 1} (${estCorrecte ? "+1 pt — Correct" : "0 pt — Incorrect"})`;

    const enonce = document.createElement("p");
    enonce.textContent = `Énoncé : ${question.enonce}`;

    const votreReponse = document.createElement("p");
    votreReponse.textContent = `Votre réponse : ${formaterReponse(question, reponseEtudiant)}`;

    const bonneReponse = document.createElement("p");
    bonneReponse.textContent = `Bonne réponse : ${formaterReponse(question, question.bonneReponse)}`;

    const explication = document.createElement("p");
    explication.textContent = `Explication : ${question.explication}`;

    carte.append(entete, enonce, votreReponse, bonneReponse, explication);
    listeCorrige.appendChild(carte);
  });

  conteneur.appendChild(listeCorrige);

  const actions = document.createElement("div");

  const boutonRecommencerMemeTheme = document.createElement("button");
  boutonRecommencerMemeTheme.type = "button";
  boutonRecommencerMemeTheme.textContent = "Recommencer (nouveau tirage)";
  boutonRecommencerMemeTheme.addEventListener("click", async () => {
    try {
      const nouvellesQuestions = await preparerTirageQuiz(theme, questions.length);
      const sectionResultats = document.getElementById(SECTION_RESULTATS_ID);
      if (sectionResultats) sectionResultats.style.display = "none";

      const sectionQuiz = document.getElementById(SECTION_QUIZ_ID);
      if (sectionQuiz) sectionQuiz.style.display = "block";

      document.dispatchEvent(
        new CustomEvent("quiz:restart-theme", {
          detail: { theme, questions: nouvellesQuestions },
        })
      );
    } catch (erreur) {
      const erreurEl = document.createElement("p");
      erreurEl.textContent = erreur.message;
      conteneur.appendChild(erreurEl);
    }
  });

  const boutonChoixThemes = document.createElement("button");
  boutonChoixThemes.type = "button";
  boutonChoixThemes.textContent = "Retour au choix des thèmes";
  boutonChoixThemes.addEventListener("click", () => {
    const sectionResultats = document.getElementById(SECTION_RESULTATS_ID);
    if (sectionResultats) sectionResultats.style.display = "none";

    const boutonRetourThemes = document.getElementById("back-to-themes");
    if (boutonRetourThemes) {
      boutonRetourThemes.click();
    } else {
      document.dispatchEvent(new CustomEvent("quiz:back-to-themes"));
    }
  });

  actions.append(boutonRecommencerMemeTheme, boutonChoixThemes);
  conteneur.appendChild(actions);
}

function gererDemandeFinQuiz(event) {
  const detail = event.detail || {};
  const questions = Array.isArray(detail.questions) ? detail.questions : [];
  const answers = Array.isArray(detail.answers) ? detail.answers : [];
  const theme = detail.theme || "";

  if (questions.length === 0) {
    return;
  }

  const nbSansReponse = compterQuestionsSansReponse(questions, answers);

  if (nbSansReponse > 0) {
    demanderConfirmationRemise(
      nbSansReponse,
      () => rendreResultatsEtCorrige({ theme, questions, answers }),
      revenirAuQuiz
    );
    return;
  }

  rendreResultatsEtCorrige({ theme, questions, answers });
}

document.addEventListener("quiz:finish-request", gererDemandeFinQuiz);