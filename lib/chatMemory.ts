type Message = {
    role: string;
    content: string;
  };
  
  let chatHistory: Message[] = [];
  
  export function addMessage(
    role: string,
    content: string
  ) {
    chatHistory.push({
      role,
      content,
    });
  
    // LIMIT MEMORY
    if (chatHistory.length > 20) {
      chatHistory.shift();
    }
  }
  
  export function getHistory() {
    return chatHistory;
  }
  
  export function clearHistory() {
    chatHistory = [];
  }