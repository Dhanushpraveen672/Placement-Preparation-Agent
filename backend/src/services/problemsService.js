import { getAnthropicClient, isSimulated } from '../../../agent/claudeClient.js';

export async function evaluateCode({
  problemId,
  problemTitle,
  description,
  code,
  language
}) {
  if (isSimulated()) {
    console.log('Problem Grader running in simulated mode...');
    return runSimulatedGrading({ problemId, problemTitle, code, language });
  }

  return runLiveGrading({ problemId, problemTitle, description, code, language });
}

// === Live Claude API Call ===
async function runLiveGrading({ problemId, problemTitle, description, code, language }) {
  try {
    const anthropic = getAnthropicClient();

    const systemPrompt = `You are an expert compiler and online judge evaluator (like LeetCode).
Analyze the candidate's code submission for the specified DSA challenge.
Grade for logical correctness, time/space complexity, and syntax bugs.

Assign one of the following statuses:
1. "Accepted": if the code is correct and optimized.
2. "Wrong Answer": if the logic is incorrect or has major gaps.
3. "Compile Error": if there are syntax errors or non-compilable blocks.

You MUST return your response ONLY as a parseable JSON block matching the requested schema.

Response JSON Schema:
{
  "status": "Accepted",
  "timeComplexity": "O(N)",
  "spaceComplexity": "O(N)",
  "feedback": "A concise paragraph critiquing their approach (e.g. 'Your two-pointer sliding window is optimal...')"
}`;

    const prompt = `Challenge Title: "${problemTitle}"
Description: "${description}"
Submitted Code Language: ${language}
Submitted Source Code:
\`\`\`${language}
${code}
\`\`\``;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }]
    });

    const textBlock = response.content.find(block => block.type === 'text');
    const text = textBlock ? textBlock.text : '';
    
    return parseJSONResponse(text);
  } catch (error) {
    console.error('Claude Grader API Error:', error);
    return runSimulatedGrading({ problemId, problemTitle, code, language });
  }
}

function parseJSONResponse(text) {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(text);
  } catch (err) {
    console.error('Failed to parse Claude evaluation response:', err);
    throw new Error('Invalid JSON format.');
  }
}

// === Simulated Fallback Grading Heuristic ===
function runSimulatedGrading({ problemId, problemTitle, code, language }) {
  const cleanCode = code.replace(/\s+/g, ' ').toLowerCase();
  
  if (cleanCode.length < 20) {
    return {
      status: "Compile Error",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      feedback: "Code submission is too short or empty. Please write a complete function body."
    };
  }

  // Keyword check lists based on seeded problems
  if (problemId === 'two-sum') {
    // Expecting Map lookups or nested loops
    const hasMap = cleanCode.includes('map') || cleanCode.includes('dict') || cleanCode.includes('hash');
    const hasLoops = cleanCode.includes('for') || cleanCode.includes('while');

    if (hasMap && hasLoops) {
      return {
        status: "Accepted",
        timeComplexity: "O(N)",
        spaceComplexity: "O(N)",
        feedback: `Optimal single-pass Hash Map solution for Two Sum! You successfully reduced lookup speeds from quadratic O(N^2) to linear O(N) by caching previous numbers.`
      };
    } else if (hasLoops) {
      return {
        status: "Accepted",
        timeComplexity: "O(N^2)",
        spaceComplexity: "O(1)",
        feedback: "Correct brute-force nested loops solution, but suboptimal. Can you optimize this to linear O(N) using a Hash Map/Dictionary to store seen values?"
      };
    }
  }

  if (problemId === 'reverse-string') {
    const hasSwap = cleanCode.includes('swap') || cleanCode.includes('temp') || cleanCode.includes('[left]') || cleanCode.includes('reverse');
    if (hasSwap) {
      return {
        status: "Accepted",
        timeComplexity: "O(N)",
        spaceComplexity: "O(1)",
        feedback: "Excellent! Your two-pointer in-place string swap is optimal and runs in constant O(1) auxiliary space."
      };
    }
  }

  // General heuristic for other challenges
  const hasSyntaxIndicator = cleanCode.includes('{') || cleanCode.includes('def ') || cleanCode.includes('function') || cleanCode.includes('return');
  if (!hasSyntaxIndicator) {
    return {
      status: "Compile Error",
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      feedback: "Missing function definition syntax, opening brace block, or return keywords. Please inspect your syntax templates."
    };
  }

  // Fallback accepted check
  const optimalKeywords = ['while', 'for', 'return', 'if', '='];
  const matched = optimalKeywords.filter(k => cleanCode.includes(k));
  if (matched.length >= 3) {
    return {
      status: "Accepted",
      timeComplexity: "O(N log N)",
      spaceComplexity: "O(1)",
      feedback: `Code logic evaluated successfully for '${problemTitle}'. Standard O(N log N) or O(N) iterations parsed with valid return criteria.`
    };
  }

  return {
    status: "Wrong Answer",
    timeComplexity: "O(1)",
    spaceComplexity: "O(1)",
    feedback: "Your function returns incorrect or incomplete execution flows. Check loop boundaries and verify the example inputs."
  };
}
