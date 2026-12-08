import { preparerTirageQuiz } from "./questions.js";

import {
    enregistrerTentative,
    recupererHistorique
} from "./storage.js";

const DUREE_CHARGEMENT_MS = 1900;

const ecranQuiz = document.getElementById("quiz-screen");
const ecranChargement = document.getElementById("loading-screen");
const ecranResultats = document.getElementById("results-screen");
const dialogueFin = document.getElementById("finish-dialog");
const boutonConfirmer = document.getElementById("confirm-finish");
const boutonRetourQuiz = document.getElementById("return-to-quiz");
const boutonRecommencer = document.getElementById("restart-quiz");
const boutonThemes = document.getElementById("return-to-themes");

let tentativeEnCours = null;
let transitionEnCours = false;
let tentativeEnregistree = false;

function estReponseValide(reponse) {
  return Number.isInteger(reponse) && reponse >= 0 && reponse < 4;
}

function compterSansReponse(answers) {
  return answers.filter((answer) => !estReponseValide(answer)).length;
}

function calculerScore(questions, answers) {
  return questions.reduce(
    (score, question, index) =>
      score + (answers[index] === question.bonneReponse ? 1 : 0),
    0
  );
}

function nommerTheme(theme) {
  const normalise = String(theme).trim().toLocaleLowerCase("fr");
  if (normalise.includes("reseau")) return "Réseaux informatiques";
  if (normalise.includes("algorithm")) return "Algorithmique";
  return theme || "Quiz informatique";
}

function afficherReponse(question, index) {
  return estReponseValide(index)
    ? question.propositions[index]
    : "Aucune réponse saisie";
}

function preparerBilan({ theme, questions, answers }) {
  const score = calculerScore(questions, answers);
  const sansReponse = compterSansReponse(answers);
  const pourcentage = questions.length ? (score / questions.length) * 100 : 0;

  document.getElementById("result-theme").textContent = nommerTheme(theme).toLocaleUpperCase("fr");
  document.getElementById("final-score").textContent = String(score);
  document.getElementById("score-ring").style.setProperty("--score-angle", `${pourcentage}%`);
  document.getElementById("results-summary").textContent =
    `Vous avez répondu à ${questions.length - sansReponse} question(s) sur ${questions.length}. Voici votre corrigé détaillé.`;
  document.getElementById("correction-count").textContent = `${questions.length} questions corrigées`;

  const titre = document.getElementById("result-heading");
  const message = document.getElementById("result-message");
  if (score >= 8) {
    titre.textContent = "Très bon travail";
    message.textContent = "Vos bases sont solides. Continuez sur cette lancée.";
  } else if (score >= 5) {
    titre.textContent = "Vous progressez";
    message.textContent = "Le corrigé vous aidera à consolider les notions à revoir.";
  } else {
    titre.textContent = "Une bonne base pour progresser";
    message.textContent = "Prenez le temps de lire les explications, puis retentez le quiz.";
  }

  const liste = document.getElementById("correction-list");
  const modele = document.getElementById("correction-item-template");
  liste.replaceChildren();

  questions.forEach((question, index) => {
    const element = modele.content.firstElementChild.cloneNode(true);
    const status = element.querySelector(".answer-status");
    const correcte = answers[index] === question.bonneReponse;
    const repondue = estReponseValide(answers[index]);

    element.querySelector(".correction-item__number").textContent =
      `QUESTION ${String(index + 1).padStart(2, "0")}`;
    status.className = "answer-status " + (correcte
      ? "answer-status--correct"
      : repondue ? "answer-status--incorrect" : "answer-status--pending");
    status.textContent = correcte ? "+1 point · Correcte" : repondue ? "À revoir" : "Sans réponse";
    element.querySelector(".correction-item__question").textContent = question.enonce;
    element.querySelector("[data-user-answer]").textContent = afficherReponse(question, answers[index]);
    element.querySelector("[data-correct-answer]").textContent = afficherReponse(question, question.bonneReponse);
    element.querySelector("[data-explanation]").textContent = question.explication;
    liste.appendChild(element);
  });
}

function afficherResultats() {

  // Préparer et afficher le bilan
  preparerBilan(tentativeEnCours);

  // Enregistrer la tentative si elle ne l'a pas déjà été
  if (!tentativeEnregistree) {

    const score = calculerScore(
      tentativeEnCours.questions,
      tentativeEnCours.answers
    );

    const resultatEnregistre = enregistrerTentative(
      nommerTheme(tentativeEnCours.theme),
      score,
      tentativeEnCours.questions.length
    );

    if (resultatEnregistre) {
      tentativeEnregistree = true;
    }
  }

  

  ecranChargement.hidden = true;
  ecranChargement.classList.remove("is-active");
  ecranResultats.hidden = false;
  afficherHistorique();
  transitionEnCours = false;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function lancerTransition() {
  if (!tentativeEnCours || transitionEnCours) return;
  transitionEnCours = true;
  dialogueFin.close();
  ecranQuiz.hidden = true;
  ecranResultats.hidden = true;
  ecranChargement.hidden = false;
  ecranChargement.classList.remove("is-active");
  requestAnimationFrame(() => ecranChargement.classList.add("is-active"));
  window.scrollTo({ top: 0, behavior: "smooth" });
  window.setTimeout(afficherResultats, DUREE_CHARGEMENT_MS);
}

document.addEventListener("quiz:finish-request", (event) => {
  const { theme, questions, answers } = event.detail || {};
  if (!Array.isArray(questions) || !questions.length || !Array.isArray(answers)) return;

  tentativeEnCours = { theme, questions, answers };
  tentativeEnregistree = false;
  const sansReponse = compterSansReponse(answers);
  if (sansReponse > 0) {
    document.getElementById("unanswered-count").textContent =
      `${sansReponse} question${sansReponse > 1 ? "s" : ""} sans réponse`;
    dialogueFin.showModal();
    return;
  }

  lancerTransition();
});

boutonConfirmer.addEventListener("click", lancerTransition);
boutonRetourQuiz.addEventListener("click", () => dialogueFin.close());

boutonRecommencer.addEventListener("click", async () => {
  if (!tentativeEnCours) return;
  boutonRecommencer.disabled = true;
  try {
    const questions = await preparerTirageQuiz(
      tentativeEnCours.theme,
      tentativeEnCours.questions.length
    );
    document.dispatchEvent(new CustomEvent("quiz:restart-theme", {
      detail: { theme: tentativeEnCours.theme, questions },
    }));
  } catch (erreur) {
    document.getElementById("result-message").textContent = erreur.message;
  } finally {
    boutonRecommencer.disabled = false;
  }
});

function afficherHistorique() {
  const tentatives = recupererHistorique()
    .filter((tentative) =>
      tentative &&
      typeof tentative.theme === "string" &&
      Number.isFinite(tentative.score) &&
      Number.isFinite(tentative.total) &&
      typeof tentative.date === "string" &&
      !Number.isNaN(Date.parse(tentative.date))
    )
    .reverse();
  const liste = document.getElementById("history-list");

  liste.replaceChildren();
  if (tentatives.length === 0) {
    const message = document.createElement("p");
    message.className = "history-empty";
    message.textContent = "Aucune tentative enregistrée pour le moment.";
    liste.appendChild(message);
    return;
  }

  tentatives.forEach((tentative) => {
    const element = document.createElement("article");
    element.className = "history-item";
    element.setAttribute("role", "listitem");

    const details = document.createElement("div");
    const theme = document.createElement("p");
    theme.className = "history-item__theme";
    theme.textContent = tentative.theme;

    const date = new Date(tentative.date);
    const dateAffichee = document.createElement("time");
    dateAffichee.className = "history-item__date";
    dateAffichee.dateTime = date.toISOString();
    dateAffichee.textContent = date.toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
    details.append(theme, dateAffichee);

    const score = document.createElement("p");
    score.className = "history-item__score";
    score.setAttribute("aria-label", `Score : ${tentative.score} sur ${tentative.total}`);
    const scoreValeur = document.createElement("strong");
    scoreValeur.textContent = String(tentative.score);
    const scoreTotal = document.createElement("span");
    scoreTotal.textContent = `/ ${tentative.total} points`;
    score.append(scoreValeur, scoreTotal);

    element.append(details, score);
    liste.appendChild(element);
  });
}

afficherHistorique();
document.addEventListener("quiz:back-to-themes", afficherHistorique);

boutonThemes.addEventListener("click", () => {
  document.dispatchEvent(new CustomEvent("quiz:back-to-themes"));
});
