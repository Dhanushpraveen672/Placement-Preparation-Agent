# Placement Prep AI Agent Stub

This folder contains a boilerplate setup for your placement prep agent. It is designed to work out-of-the-box in simulation mode, and connects to the official Google Gemini API once an API key is provided.

## Setup

1. Make sure you have Node.js installed.
2. Install dependencies:
   ```bash
   npm install
   ```

## Configuration

1. Create a `.env` file from the template (already done):
   ```bash
   GEMINI_API_KEY=your_gemini_api_key
   ```
2. You can get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/).

## Running the Agent

Start the agent runner:
```bash
npm start
```
- If `GEMINI_API_KEY` is not provided, the script runs in **simulation mode** showing mock question/answer interaction for placement topics.
- If `GEMINI_API_KEY` is provided, it connects to **Gemini 2.5 Flash** to perform live queries.
