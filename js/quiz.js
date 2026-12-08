import { preparerTirageQuiz } from "./questions.js";

const themeScreen = document.getElementById("theme-screen");
const quizScreen = document.getElementById("quiz-screen");
const themeForm = document.getElementById("theme-form");
const errorMessage = document.getElementById("app-error");
const startButton = document.getElementById("start-quiz");
const previousButton = document.getElementById("previous-button");
const nextButton = document.getElementById("next-button");
const finishButton = document.getElementById("finish-button");
const answerFieldset = document.getElementById("question-options");

let themeActuel = "";
let questionsActuelles = [];
let reponses = [];
let indexQuestion = 0;

const nomsThemes = {
  algorithmique: "Algorithmique",
  reseaux: "Réseaux informatiques",
};

function afficherErreur(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function effacerErreur() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function compterReponses() {
  return reponses.filter((reponse) => reponse !== null).length;
}

function afficherQuestion() {
  const question = questionsActuelles[indexQuestion];
  if (!question) return;

  document.getElementById("current-theme-label").textContent = nomsThemes[themeActuel];
  document.getElementById("question-position").textContent =
    "Question " + (indexQuestion + 1);
  document.getElementById("question-number").textContent =
    "QUESTION " + String(indexQuestion + 1).padStart(2, "0");
  document.getElementById("question-text").textContent = question.enonce;

  question.propositions.forEach((proposition, index) => {
    document.getElementById("answer-text-" + index).textContent = proposition;
    document.getElementById("answer-" + index).checked =
      reponses[indexQuestion] === index;
  });

  const progression = document.getElementById("quiz-progress");
  progression.setAttribute("aria-valuemax", String(questionsActuelles.length));
  progression.setAttribute("aria-valuenow", String(indexQuestion + 1));
  document.getElementById("progress-fill").style.width =
    ((indexQuestion + 1) / questionsActuelles.length) * 100 + "%";

  const nombreReponses = compterReponses();
  document.getElementById("answered-count").textContent =
    nombreReponses + " réponse" + (nombreReponses === 1 ? "" : "s") +
    " saisie" + (nombreReponses === 1 ? "" : "s");

  previousButton.disabled = indexQuestion === 0;
  nextButton.disabled = indexQuestion === questionsActuelles.length - 1;
}

themeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  effacerErreur();

  const donneesFormulaire = new FormData(themeForm);
  themeActuel = donneesFormulaire.get("theme");

  if (!themeActuel) {
    afficherErreur("Sélectionnez un thème avant de commencer.");
    return;
  }

  startButton.disabled = true;
  try {
    questionsActuelles = await preparerTirageQuiz(themeActuel);
    reponses = Array(questionsActuelles.length).fill(null);
    indexQuestion = 0;
    themeScreen.hidden = true;
    quizScreen.hidden = false;
    document.getElementById("results-screen").hidden = true;
    afficherQuestion();
  } catch (erreur) {
    afficherErreur(erreur.message);
  } finally {
    startButton.disabled = false;
  }
});

answerFieldset.addEventListener("change", (event) => {
  if (event.target.name !== "answer" || !questionsActuelles.length) return;

  const choix = Number(event.target.value);
  if (!Number.isInteger(choix) || choix < 0 || choix > 3) return;

  reponses[indexQuestion] = choix;
  afficherQuestion();
  document.dispatchEvent(
    new CustomEvent("quiz:answer-change", {
      detail: { theme: themeActuel, index: indexQuestion, answer: choix },
    })
  );
});

previousButton.addEventListener("click", () => {
  if (indexQuestion === 0) return;
  indexQuestion -= 1;
  afficherQuestion();
});

nextButton.addEventListener("click", () => {
  if (indexQuestion >= questionsActuelles.length - 1) return;
  indexQuestion += 1;
  afficherQuestion();
});

finishButton.addEventListener("click", () => {
  if (!questionsActuelles.length) return;

  document.dispatchEvent(
    new CustomEvent("quiz:finish-request", {
      detail: {
        theme: themeActuel,
        questions: [...questionsActuelles],
        answers: [...reponses],
      },
    })
  );
});

document.getElementById("back-to-themes").addEventListener("click", (event) => {
  event.preventDefault();
  document.dispatchEvent(new CustomEvent("quiz:back-to-themes"));
});

document.addEventListener("quiz:restart-theme", async (event) => {
  const { theme, questions } = event.detail || {};
  if (!Array.isArray(questions) || !questions.length) return;

  themeActuel = theme;
  questionsActuelles = questions;
  reponses = Array(questions.length).fill(null);
  indexQuestion = 0;
  themeScreen.hidden = true;
  quizScreen.hidden = false;
  document.getElementById("results-screen").hidden = true;
  afficherQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.addEventListener("quiz:back-to-themes", () => {
  themeScreen.hidden = false;
  quizScreen.hidden = true;
  document.getElementById("results-screen").hidden = true;
  document.getElementById("loading-screen").hidden = true;
  questionsActuelles = [];
  reponses = [];
  indexQuestion = 0;
  themeForm.reset();
  effacerErreur();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
