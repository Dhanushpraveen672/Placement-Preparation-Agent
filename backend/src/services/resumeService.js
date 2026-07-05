import { getAnthropicClient, isSimulated } from '../../../agent/claudeClient.js';

const SYSTEM_RESUME_PROMPT = `You are a professional recruiting coordinator and ATS (Applicant Tracking System) algorithm auditing specialist.
Your goal is to inspect resume text against the candidate's target role.

Analyze the resume for:
1. ATS Score (0 - 100): based on keyword matching, formatting, and structural metrics.
2. Strengths: key items that are well formatted and present.
3. Weaknesses: sections lacking details, metrics, or clarity.
4. Gaps: technical skill requirements missing.
5. Grammar & Format improvements.
6. Project quality enhancements.
7. An optimized Executive Summary block using active metrics.

You MUST return your response as a valid, parseable JSON block matching the requested schema.

Response JSON Schema:
{
  "atsScore": 75,
  "strengths": ["Clear section headings", "Listed github project links"],
  "weaknesses": ["No numeric outcomes in work experience", "Skill lists are flat"],
  "missingSkills": ["Docker", "Kubernetes"],
  "grammarSuggestions": ["Replace 'Responsible for helping...' with 'Led frontend alignment...'", "Check passive structures on line 12"],
  "formatSuggestions": ["Set margins to standard 1 inch", "Use single-column layout for ATS compatibility"],
  "projectSuggestions": ["Add system architecture tags to project descriptions", "Detail database indexing results"],
  "improvedSummary": "Results-oriented Software Engineer with 2+ years of experience building modern web architectures. Reduced latency by 20% using Redis caches...",
  "recommendedSkills": ["GraphQL", "CI/CD Pipelines"]
}`;

export async function analyzeResume(resumeText, targetRole) {
  if (isSimulated()) {
    console.log('Resume reviewer running in simulated mode...');
    return runSimulatedAnalysis(resumeText, targetRole);
  }

  return runLiveAnalysis(resumeText, targetRole);
}

// Live Claude API Call
async function runLiveAnalysis(resumeText, targetRole) {
  try {
    const anthropic = getAnthropicClient();
    const prompt = `Please review the following candidate resume text against the target role: "${targetRole}".

Resume Content:
${resumeText}

Output the structured JSON audit report matching the schema.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      system: SYSTEM_RESUME_PROMPT,
      messages: [{ role: 'user', content: prompt }]
    });

    const textBlock = response.content.find(block => block.type === 'text');
    const text = textBlock ? textBlock.text : '';
    
    return parseJSONResponse(text);
  } catch (error) {
    console.error('Claude Resume Review API Error:', error);
    return runSimulatedAnalysis(resumeText, targetRole);
  }
}

// Parse JSON helper
function parseJSONResponse(text) {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(text);
  } catch (err) {
    console.error('Failed to parse JSON from Claude resume review response:', err);
    throw new Error('Failed to parse Claude review report.');
  }
}

// Simulation logic using keywords matching
function runSimulatedAnalysis(resumeText, targetRole) {
  const query = resumeText.toLowerCase();
  let score = 65;

  const metricsFound = query.includes('%') || query.includes('percent') || query.includes('$') || /\d+x/i.test(query);
  if (metricsFound) score += 15;

  const coreKeywords = ['react', 'node', 'express', 'python', 'java', 'mongodb', 'sql', 'docker', 'aws', 'git', 'typescript', 'kubernetes'];
  const foundKeywords = coreKeywords.filter(k => query.includes(k));
  score += Math.min(foundKeywords.length * 2.5, 20);

  const scoreInt = Math.min(score, 100);

  const missing = coreKeywords.filter(k => !foundKeywords.includes(k)).slice(0, 3);

  return {
    atsScore: scoreInt,
    strengths: [
      "Contact information contains Github and LinkedIn references.",
      foundKeywords.length > 0 ? `Successfully listed relevant technical keywords: [${foundKeywords.slice(0, 4).join(', ')}].` : "Listed basic development projects.",
      metricsFound ? "Used quantitative outcomes to demonstrate engineering results." : "Clear section splits."
    ],
    weaknesses: [
      !metricsFound ? "Missing numeric metrics in bullet points (%, $, scale factors)." : "Bullet points are slightly verbose.",
      "Work experience section lacks direct technical stack tags in descriptions."
    ],
    missingSkills: missing.map(m => m.toUpperCase()),
    grammarSuggestions: [
      "Improve active verb choices: replace 'Worked on a team to build...' with 'Co-developed and launched...'",
      "Verify consistency of past and present tense across projects."
    ],
    formatSuggestions: [
      "Ensure margins are standard. Multi-column tables can throw off ATS scanning indexes.",
      "Convert headings to plain capitalization and avoid decorative text dividers."
    ],
    projectSuggestions: [
      "State specific scaling bottlenecks resolved on your backend projects.",
      "For frontend projects, specify state management systems (e.g. Redux/Zustand) and load latency measurements."
    ],
    improvedSummary: `Results-focused ${targetRole} with hands-on experience designing web architectures. Competent in ${foundKeywords.slice(0, 4).join(', ') || 'modern software pipelines'}. ${
      metricsFound 
        ? "Proven history of optimizing system latencies and improving throughput scores." 
        : "Looking to deploy scalable web architectures and leverage metric-driven code reviews to optimize backend performance."
    }`,
    recommendedSkills: ["GraphQL", "CI/CD Pipelines", "Redis Caching"]
  };
}
