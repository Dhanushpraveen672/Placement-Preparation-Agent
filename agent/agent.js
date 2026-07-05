import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

console.log('=== Placement Prep AI Agent Boilerplate ===');

if (!GEMINI_API_KEY) {
  console.warn('WARNING: GEMINI_API_KEY is not defined in agent environment variables.');
  console.log('Running in OFFLINE / SIMULATION mode.\n');
  
  simulateAgentInteraction();
} else {
  console.log('GEMINI_API_KEY detected! Initializing Gemini API connection...\n');
  runLiveAgent();
}

// Simulated agent conversation for testing without API keys
function simulateAgentInteraction() {
  const mockQueries = [
    "Explain what Time Complexity is in simple terms.",
    "Give me a resume tip for a frontend developer role.",
    "Explain the difference between SQL and NoSQL."
  ];

  console.log('--- Mock Interaction ---');
  mockQueries.forEach((query, index) => {
    console.log(`\nUser: "${query}"`);
    let response = "";
    if (index === 0) {
      response = "Agent: Time complexity measures how the execution time of an algorithm grows relative to the size of the input data (N). For instance, O(1) is constant time, O(N) is linear, and O(N^2) is quadratic. Aim for O(N log N) or O(N) in interviews.";
    } else if (index === 1) {
      response = "Agent: Highlight your experience with modern UI/UX design, React, and CSS. Make sure to specify how your UI changes improved load speed or user engagement (e.g. 'boosted retention by 15%').";
    } else {
      response = "Agent: SQL databases are relational, table-based, and follow ACID properties (best for transactions). NoSQL databases are non-relational, document/key-value based, and are highly scalable horizontally (best for unstructured data).";
    }
    console.log(response);
  });

  console.log('\n------------------------');
  console.log('To run this agent live:');
  console.log('1. Go to Google AI Studio and generate a free API key.');
  console.log('2. Add it to agent/.env as GEMINI_API_KEY=your_key_here');
  console.log('3. Run `npm start` again.');
}

// Live agent runner using the official google-genai library
async function runLiveAgent() {
  try {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const prompt = 'Give me a single high-impact coding interview tip for graphs.';
    
    console.log(`Sending Prompt: "${prompt}"...`);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    console.log('\nGemini Response:');
    console.log(response.text);
  } catch (error) {
    console.error('Error executing Gemini API call:', error.message);
  }
}
