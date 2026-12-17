import { defineStore } from "pinia";

import {
  fetchCategories,
  getErrorMessage,
  startSession,
  submitAnswer,
  submitScore,
} from "../api/quizApi";

const STORAGE_KEY = "rapidquiz_state_v1";

function loadPersisted() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const persisted = loadPersisted();

export const useQuizStore = defineStore("quiz", {
  state: () => ({
    // Categories
    categories: [],
    categoriesLoading: false,
    categoriesError: "",

    // Active session / quiz
    sessionId: persisted.sessionId || null,
    activeCategory: persisted.activeCategory || null,
    totalQuestions: persisted.totalQuestions || 20,
    timeLimitSeconds: persisted.timeLimitSeconds || 5,
    currentIndex: 0,
    currentQuestion: null,
    totalScore: persisted.totalScore || 0,
    summary: persisted.summary || null,
    scoreSubmission: persisted.scoreSubmission || null,

    phase: "idle", // idle | loading | playing | submitting | feedback | completed | error
    lastAnswer: null,
    pendingNextQuestion: null,
    pendingNextIndex: null,
    error: "",
    answerSubmitting: false,

    scoreSaving: false,
    scoreError: "",
  }),

  getters: {
    activeCategorySlug: (state) => state.activeCategory?.slug || null,
    activeCategoryName: (state) => state.activeCategory?.name || "",
    progressPercent: (state) =>
      state.totalQuestions > 0
        ? Math.min(100, (state.currentIndex / state.totalQuestions) * 100)
        : 0,
    isLastQuestion: (state) => state.currentIndex >= state.totalQuestions,
  },

  actions: {
    persist() {
      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            sessionId: this.sessionId,
            activeCategory: this.activeCategory,
            totalQuestions: this.totalQuestions,
            timeLimitSeconds: this.timeLimitSeconds,
            totalScore: this.totalScore,
            summary: this.summary,
            scoreSubmission: this.scoreSubmission,
          }),
        );
      } catch {
        // Storage may be unavailable (private mode); app still works in memory.
      }
    },

    async loadCategories(force = false) {
      if (this.categories.length && !force) return;
      this.categoriesLoading = true;
      this.categoriesError = "";
      try {
        this.categories = await fetchCategories();
      } catch (error) {
        this.categoriesError = getErrorMessage(
          error,
          "Kategoriler yüklenemedi.",
        );
      } finally {
        this.categoriesLoading = false;
      }
    },

    async startQuiz(slug) {
      this.phase = "loading";
      this.error = "";
      this.sessionId = null;
      this.totalScore = 0;
      this.summary = null;
      this.scoreSubmission = null;
      this.lastAnswer = null;
      this.pendingNextQuestion = null;
      this.pendingNextIndex = null;
      this.error = "";
      this.scoreError = "";
      this.currentIndex = 0;
      this.currentQuestion = null;

      try {
        const data = await startSession(slug);
        this.sessionId = data.session_id;
        this.activeCategory = { slug, name: data.category };
        this.totalQuestions = data.total_questions;
        this.timeLimitSeconds = data.time_limit_seconds;
        this.currentIndex = data.current_index;
        this.currentQuestion = data.question;
        this.totalScore = 0;
        this.phase = "playing";
        this.persist();
        return true;
      } catch (error) {
        this.error = getErrorMessage(error, "Quiz başlatılamadı.");
        this.phase = "error";
        return false;
      }
    },

    async answer(selectedOption) {
      if (this.phase !== "playing" || !this.currentQuestion) return null;
      this.phase = "submitting";
      this.answerSubmitting = true;

      try {
        const data = await submitAnswer(this.sessionId, {
          question_id: this.currentQuestion.id,
          selected_option: selectedOption,
        });

        this.lastAnswer = { ...data, selected_option: selectedOption };
        this.totalScore = data.total_score;

        if (data.is_completed) {
          this.summary = data.summary;
          this.currentIndex = this.totalQuestions;
          this.scoreSubmission = null;
          this.phase = "completed";
          this.persist();
        } else {
          this.pendingNextQuestion = data.next_question;
          this.pendingNextIndex = data.current_index;
          this.phase = "feedback";
        }
        return data;
      } catch (error) {
        this.error = getErrorMessage(error, "Cevap gönderilemedi.");
        this.phase = "error";
        return null;
      } finally {
        this.answerSubmitting = false;
      }
    },

    applyNextQuestion() {
      if (!this.pendingNextQuestion) return;
      this.currentQuestion = this.pendingNextQuestion;
      this.currentIndex = this.pendingNextIndex;
      this.pendingNextQuestion = null;
      this.pendingNextIndex = null;
      this.lastAnswer = null;
      this.phase = "playing";
    },

    async saveScore(playerName) {
      if (this.scoreSaving) return null;
      this.scoreSaving = true;
      this.scoreError = "";
      try {
        const data = await submitScore(this.sessionId, playerName);
        this.scoreSubmission = data;
        this.persist();
        return data;
      } catch (error) {
        this.scoreError = getErrorMessage(error, "Skor kaydedilemedi.");
        return null;
      } finally {
        this.scoreSaving = false;
      }
    },
  },
});
