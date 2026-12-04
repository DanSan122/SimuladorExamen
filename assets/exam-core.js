/* Shared bank validation and exam utilities; usable in browsers and Node. */
(function (root) {
    'use strict';
    function validateQuestions(questions) {
        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error('El banco debe contener preguntas.');
        }
        questions.forEach((q, index) => {
            if (!q || typeof q.question !== 'string' || !q.question.trim() ||
                !Array.isArray(q.options) || q.options.length < 2 ||
                q.options.some(option => typeof option !== 'string' || !option.trim()) ||
                (q.explanation !== undefined && typeof q.explanation !== 'string')) {
                throw new Error(`Pregunta ${index + 1}: formato inválido.`);
            }
            const validIndex = value => Number.isInteger(value) && value >= 0 && value < q.options.length;
            const multiple = Array.isArray(q.answer);
            const validAnswer = multiple
                ? q.answer.length > 0 && q.answer.every(validIndex) && new Set(q.answer).size === q.answer.length
                : validIndex(q.answer);
            if (!validAnswer || (q.noneOption !== undefined && (!multiple || !validIndex(q.noneOption) ||
                (q.answer.includes(q.noneOption) && q.answer.length > 1)))) {
                throw new Error(`Pregunta ${index + 1}: respuesta inválida.`);
            }
        });
        return questions;
    }
    function selectQuestions(questions, count, random = Math.random) {
        // Repeated statements must not bias selection or appear twice in one exam.
        const seen = new Set();
        const copy = questions.filter(q => {
            const key = q.question.trim();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy.slice(0, count);
    }
    function remainingSeconds(deadline, now = Date.now()) {
        return Math.max(0, Math.ceil((deadline - now) / 1000));
    }
    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[char]);
    }
    function isCorrectAnswer(expected, selected) {
        if (!Array.isArray(expected)) return expected === selected;
        return Array.isArray(selected) && expected.length === selected.length &&
            expected.every(option => selected.includes(option));
    }
    const core = { validateQuestions, selectQuestions, remainingSeconds, escapeHtml, isCorrectAnswer };
    if (typeof module !== 'undefined' && module.exports) module.exports = core;
    else root.ExamCore = core;
})(globalThis);
