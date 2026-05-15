export function selectModel(fileName: string) {
    const lower = fileName.toLowerCase();
  
    // CODING
    if (
      lower.includes("code") ||
      lower.includes("programming") ||
      lower.includes("javascript") ||
      lower.includes("python") ||
      lower.includes("react")
    ) {
      return "qwen2.5-coder:3b";
    }
  
    // RESEARCH
    if (
      lower.includes("research") ||
      lower.includes("paper") ||
      lower.includes("thesis")
    ) {
      return "deepseek-r1:7b";
    }
  
    // EDUCATION
    if (
      lower.includes("course") ||
      lower.includes("study") ||
      lower.includes("school") ||
      lower.includes("training")
    ) {
      return "phi4-mini";
    }
  
    return "llama3.2:1b";
  }