export const normalizeAnswer = (value) =>
  (value || "").trim().toLowerCase().replace(/\s+/g, " ");

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "must", "shall", "can", "to", "of", "in",
  "for", "on", "with", "at", "by", "from", "as", "into", "through",
  "during", "before", "after", "above", "below", "between", "under",
  "again", "further", "then", "once", "here", "there", "when", "where",
  "why", "how", "all", "each", "few", "more", "most", "other", "some",
  "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too",
  "very", "and", "but", "or", "if", "because", "until", "while", "that",
  "this", "these", "those", "it", "its", "also", "which", "what", "who",
  "whom", "their", "them", "they", "we", "you", "your", "our", "us",
]);

const extractKeywords = (sentence) =>
  normalizeAnswer(sentence)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));

const getRequiredMatches = (keywordCount) => {
  if (keywordCount <= 1) return 1;
  if (keywordCount === 2) return 2;
  return 2;
};

const countKeywordMatches = (userAnswer, keywords) =>
  keywords.filter((keyword) => {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`).test(userAnswer);
  }).length;

const matchesSentence = (userAnswer, sentence) => {
  const keywords = extractKeywords(sentence);
  if (keywords.length === 0) return false;
  return countKeywordMatches(userAnswer, keywords) >= getRequiredMatches(keywords.length);
};

export const isDescriptiveCorrect = (userAnswer, correctAnswer) => {
  const normalized = normalizeAnswer(userAnswer);
  if (!normalized) return false;

  const sentences = (correctAnswer || "")
    .split(/[|,]/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  if (sentences.length === 0) return false;

  return sentences.some((sentence) => matchesSentence(normalized, sentence));
};

export const isAnswerCorrect = (userAnswer, correctAnswer, questionType) => {
  if (questionType === "Descriptive") {
    return isDescriptiveCorrect(userAnswer, correctAnswer);
  }
  return userAnswer === correctAnswer;
};

export const getMcqOptionsFromForm = (values) =>
  [values.option1, values.option2, values.option3, values.option4]
    .map((opt) => (opt || "").trim())
    .filter(Boolean);
