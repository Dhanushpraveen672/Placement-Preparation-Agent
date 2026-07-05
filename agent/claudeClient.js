import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.ANTHROPIC_API_KEY;

let anthropicClient = null;

if (API_KEY) {
  try {
    anthropicClient = new Anthropic({
      apiKey: API_KEY
    });
    console.log('Anthropic Claude Client initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize Anthropic client:', error.message);
  }
} else {
  console.warn('WARNING: ANTHROPIC_API_KEY is not defined in environment variables. Claude API calls will run in SIMULATED mode.');
}

export const getAnthropicClient = () => anthropicClient;
export const isSimulated = () => !anthropicClient;
