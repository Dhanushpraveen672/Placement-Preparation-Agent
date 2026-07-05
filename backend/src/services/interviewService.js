import { getAnthropicClient, isSimulated } from '../../../agent/claudeClient.js';

// Generate dynamic interview question using Claude
export async function generateNextQuestion({
  type,
  targetRole,
  skillLevel,
  weakTopics,
  history
}) {
  if (isSimulated()) {
    console.log('Interview service running in simulated mode (Question Gen)...');
    return runSimulatedQuestionGen({ type, targetRole, skillLevel, weakTopics, history });
  }

  return runLiveQuestionGen({ type, targetRole, skillLevel, weakTopics, history });
}

// Evaluate user's answer using Claude
export async function evaluateAnswer({
  type,
  questionText,
  userAnswer
}) {
  if (isSimulated()) {
    console.log('Interview service running in simulated mode (Evaluation)...');
    return runSimulatedEvaluation({ type, questionText, userAnswer });
  }

  return runLiveEvaluation({ type, questionText, userAnswer });
}

// === Live Claude API Calls ===

async function runLiveQuestionGen({ type, targetRole, skillLevel, weakTopics, history }) {
  try {
    const anthropic = getAnthropicClient();
    
    const historyText = history && history.length > 0 
      ? history.map(h => `Q: ${h.questionText}\nA: ${h.userAnswer}`).join('\n\n')
      : 'None (First Question)';

    const prompt = `You are a Senior Technical Recruiter. Please generate the next question for a mock interview.
Parameters:
- Interview Type: ${type}
- Candidate Target Role: ${targetRole}
- Target Skill Level: ${skillLevel}
- Candidate Weak Topics: ${JSON.stringify(weakTopics)}
- Current Conversation History:
${historyText}

CRITICAL RULES:
1. Generate EXACTLY ONE question. Do not add introductory remarks (like "Sure! Here is your next question:") or explanations.
2. If this is a Technical or System Design interview, focus on a coding concept or architectural problem related to their weak topics.
3. If this is a Behavioral or HR interview, ask a standard scenario or culture question tailored for ${targetRole}.
4. Return ONLY the raw question string.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 250,
      messages: [{ role: 'user', content: prompt }]
    });

    const textBlock = response.content.find(block => block.type === 'text');
    return textBlock ? textBlock.text.trim() : 'Could you describe your experience with scalable web operations?';
  } catch (error) {
    console.error('Claude Question Gen API Error:', error);
    return runSimulatedQuestionGen({ type, targetRole, skillLevel, weakTopics, history });
  }
}

async function runLiveEvaluation({ type, questionText, userAnswer }) {
  try {
    const anthropic = getAnthropicClient();

    const systemPrompt = `You are an expert HR Manager and Technical Recruiter.
Analyze the candidate's answer to the interview question. Assign scores from 0 to 100 for:
1. Technical Accuracy (score 0-100)
2. Communication (score 0-100)
3. Confidence (score 0-100)
4. Problem Solving (score 0-100)
5. Overall (score 0-100)

Return your response ONLY as a parseable JSON block matching the requested schema.

Response JSON Schema:
{
  "technicalAccuracy": 80,
  "communication": 75,
  "confidence": 85,
  "problemSolving": 70,
  "overall": 78,
  "feedback": "A paragraph explaining what was done well (e.g. structured the answer) and what could be optimized (e.g. mention scaling metrics)."
}`;

    const prompt = `Question Asked: "${questionText}"
Candidate's Response: "${userAnswer}"
Interview Type: ${type}

Please evaluate the response and return the JSON evaluation report.`;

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
    console.error('Claude Evaluation API Error:', error);
    return runSimulatedEvaluation({ type, questionText, userAnswer });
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

// === Simulated Fallback Logic ===

function runSimulatedQuestionGen({ type, targetRole, skillLevel, weakTopics, history }) {
  const currentIdx = history ? history.length : 0;

  const technicalPool = [
    "What is the difference between an Abstract Class and an Interface in OOP, and when would you use each?",
    "Explain how a Hash Map handles collision resolution internally in memory.",
    "Describe the time and space complexity of Quick Sort vs Merge Sort. When is Quick Sort preferred?",
    "How does database indexing work under the hood? Explain B-Trees vs Hash Indexes."
  ];

  const systemDesignPool = [
    "Design a URL Shortening service like TinyURL. How would you handle high redirection traffic and hash collisions?",
    "How would you design a distributed cache system for a high-traffic news website? Explain eviction strategies.",
    "Design a rate limiter for a public API gateway. What algorithms would you consider?",
    "Design a real-time messaging system like WhatsApp. How do you handle offline delivery?"
  ];

  const behavioralPool = [
    "Tell me about a time you worked in a team and faced a major technical disagreement. How was it resolved?",
    "Describe a project you worked on that failed. What did you learn and how did you adapt?",
    "Tell me about a time you had to learn a new tool or technology in a short timeframe to deliver a task.",
    "How do you handle prioritization when given multiple high-priority deliverables by different team leaders?"
  ];

  const hrPool = [
    "Why do you want to join our company, and what strengths do you bring to this specific software role?",
    "What is your greatest technical weakness, and what active steps are you taking to overcome it?",
    "Where do you see your career progressing over the next 3 to 5 years?",
    "Why should we select you over other candidates for this engineering placement?"
  ];

  let pool = hrPool;
  if (type === 'Technical') pool = technicalPool;
  if (type === 'System Design') pool = systemDesignPool;
  if (type === 'Behavioral') pool = behavioralPool;

  // Select question based on index, loop if index exceeds pool size
  const selectedQuestion = pool[currentIdx % pool.length];
  
  // Custom prefix if weak topic is present
  if (type === 'Technical' && weakTopics && weakTopics.length > 0 && currentIdx === 0) {
    return `Candidate profile indicates topic focus: [${weakTopics[0]}]. Can you explain how you would optimize search operations or design a recursion stack for challenges in ${weakTopics[0]}?`;
  }

  return selectedQuestion;
}

function runSimulatedEvaluation({ type, questionText, userAnswer }) {
  const answerLength = userAnswer ? userAnswer.trim().length : 0;
  
  // Basic heuristics for scoring
  let scoreBase = 60;
  
  if (answerLength > 150) scoreBase += 20; // detailed response
  else if (answerLength > 80) scoreBase += 10;
  else scoreBase -= 15; // too short

  const starKeywords = ['situation', 'task', 'action', 'result', 'because', 'optimized', 'scaled', 'index', 'resolved'];
  const matchedKeywords = starKeywords.filter(k => userAnswer.toLowerCase().includes(k));
  scoreBase += matchedKeywords.length * 3.5;

  const score = Math.min(Math.max(Math.round(scoreBase), 10), 100);

  const averageBreakdown = {
    technicalAccuracy: Math.round(score * (type === 'Behavioral' || type === 'HR' ? 0.8 : 1.0)),
    communication: Math.round(score * 1.0),
    confidence: Math.round(score * 0.95),
    problemSolving: Math.round(score * (type === 'HR' ? 0.7 : 1.0)),
    overall: score
  };

  // Bound scores max 100
  Object.keys(averageBreakdown).forEach(k => {
    if (averageBreakdown[k] > 100) averageBreakdown[k] = 100;
  });

  let feedback = '';
  if (score >= 80) {
    feedback = `Excellent structuring! Your response to "${questionText.slice(0, 30)}..." was comprehensive and well-argued. You effectively highlighted concrete actions and logical steps. To reach a perfect rating, incorporate direct performance metrics (e.g. percentage throughputs).`;
  } else if (score >= 60) {
    feedback = `Good baseline answer. You explained the core concept clearly. However, you could improve by using the STAR method (Situation, Task, Action, Result) to paint a clearer picture, or by diving deeper into the underlying system constraints and trade-offs.`;
  } else {
    feedback = `The response is too brief. In a real screening, you need to provide context, specify your technical contributions, and reason about complexities. Expand your answers to at least 3-4 sentences to explain your thought process thoroughly.`;
  }

  return {
    ...averageBreakdown,
    feedback
  };
}
