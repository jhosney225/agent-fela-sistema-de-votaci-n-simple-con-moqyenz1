
```javascript
const Anthropic = require("@anthropic-ai/sdk");
const readline = require("readline");

const client = new Anthropic();

// Initialize voting system
const votes = {
  option_a: 0,
  option_b: 0,
  option_c: 0,
};

const conversationHistory = [];

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function chat(userMessage) {
  conversationHistory.push({
    role: "user",
    content: userMessage,
  });

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    system: `You are a helpful voting system assistant. You help users understand voting options and cast their votes. 
    
Current voting results:
- Option A: ${votes.option_a} votes
- Option B: ${votes.option_b} votes  
- Option C: ${votes.option_c} votes

When a user wants to vote for an option, respond with a confirmation including the option name they chose. Always be helpful and guide them through the voting process.`,
    messages: conversationHistory,
  });

  const contentBlock = response.content[0];
  let assistantMessage = "";

  if (contentBlock.type === "text") {
    assistantMessage = contentBlock.text;
  }

  conversationHistory.push({
    role: "assistant",
    content: assistantMessage,
  });

  return assistantMessage;
}

function recordVote(option) {
  const lowerOption = option.toLowerCase().trim();

  if (lowerOption === "a" || lowerOption === "option a") {
    votes.option_a++;
    return "Option A";
  } else if (lowerOption === "b" || lowerOption === "option b") {
    votes.option_b++;
    return "Option B";
  } else if (lowerOption === "c" || lowerOption === "option c") {
    votes.option_c++;
    return "Option C";
  }
  return null;
}

function displayResults() {
  const total = votes.option_a + votes.option_b + votes.option_c;
  console.log("\n========== VOTING RESULTS ==========");
  console.log(`Total votes cast: ${total}`);

  if (total === 0) {
    console.log("No votes have been cast yet.");
  } else {
    console.log(
      `Option A: ${votes.option_a} votes (${((votes.option_a / total) * 100).toFixed(1)}%)`
    );
    console.log(
      `Option B: ${votes.option_b} votes (${((votes.option_b / total) * 100).toFixed(1)}%)`
    );
    console.log(
      `Option C: ${votes.option_c} votes (${((votes.option_c / total) * 100).toFixed(1)}%)`
    );

    const maxVotes = Math.max(
      votes.option_a,
      votes.option_b,
      votes.option_c
    );
    const leaders = [];
    if (votes.option_a === maxVotes) leaders.push("Option A");
    if (votes.option_b === maxVotes) leaders.push("Option B");
    if (votes.option_c === maxVotes) leaders.push("Option C");

    console.log(`\nLeading: ${leaders.join(", ")}`);
  }
  console.log("====================================\n");
}

async function main() {
  console.log("======= VOTING SYSTEM WITH AI ASSISTANT =======");
  console.log(
    "Welcome! This is an interactive voting system powered by Claude AI."
  );
  console.log(
    "You can vote for Option A, Option B, or Option C, and discuss the voting process."
  );
  console.log("Commands:");
  console.log("  'vote A' or 'vote for option A' - Cast a vote for Option A");
  console.log("  'vote B' or 'vote for option B' - Cast a vote for Option B");
  console.log("  'vote C' or 'vote for option C' - Cast a vote for Option C");
  console.log("  'results' - Display current voting results");
  console.log("  'quit' - Exit the voting system");
  console.log(
    "  Or just chat naturally about the voting options with the AI!\n"
  );

  // Initial greeting from Claude
  const greeting = await chat(
    "Hello! I want to participate in a voting system. Can you explain what I'm voting on?"
  );
  console.log(`Claude: ${greeting}\n`);

  // Main conversation loop
  while (true) {
    const userInput = await askQuestion("You: ");

    if (!userInput.trim()) {
      continue;
    }

    const command = userInput.toLowerCase().trim();

    // Handle special commands
    if (command === "quit" || command === "exit") {
      console.log("Thank you for voting! Final results:");
      displayResults();
      rl.close();
      break;
    }

    if (command === "results") {
      displayResults();
      continue;
    }

    // Check if user wants to vote
    if (
      command.includes("vote") &&
      (command.includes("a") ||
        command.includes("b") ||
        command.includes("c"))
    ) {
      let votedOption = null;

      if (command.includes(" a") || command.includes("for a")) {
        votedOption = recordVote("A");
      } else if (command.includes(" b") || command.includes("for b")) {
        votedOption = recordVote("B");
      } else if (command.includes(" c