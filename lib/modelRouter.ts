const MODEL_BY_HINT: { hints: string[]; model: string }[] = [
  { hints: ["code", "program", "javascript", "typescript", "python"], model: "codellama" },
  { hints: ["math", "calculus", "algebra", "statistics"], model: "llama3.2" },
  { hints: ["physics", "chemistry", "biology", "science"], model: "llama3.2" },
  { hints: ["business", "management", "prince2", "pmp", "six-sigma", "six sigma"], model: "llama3.2" },
];

export function selectModel(fileName: string): string {
  const normalized = fileName.toLowerCase();
  const match = MODEL_BY_HINT.find(({ hints }) =>
    hints.some((hint) => normalized.includes(hint))
  );

  return match?.model || process.env.OLLAMA_MODEL || "llama3.2";
}
