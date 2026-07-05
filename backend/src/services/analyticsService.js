import { getAnthropicClient, isSimulated } from '../../../agent/claudeClient.js';

export async function generateRoadmapPlan({ targetRole, skillLevel, weakTopics }) {
  if (isSimulated()) {
    console.log('Analytics Service running in simulated mode (Roadmap)...');
    return runSimulatedRoadmap({ targetRole, skillLevel, weakTopics });
  }

  return runLiveRoadmap({ targetRole, skillLevel, weakTopics });
}

export async function generateSkillAnalysis({ weakTopics, targetCompanies }) {
  if (isSimulated()) {
    console.log('Analytics Service running in simulated mode (Skill Gaps)...');
    return runSimulatedSkillGap({ weakTopics, targetCompanies });
  }

  return runLiveSkillGap({ weakTopics, targetCompanies });
}

// === Live Claude API Calls ===

async function runLiveRoadmap({ targetRole, skillLevel, weakTopics }) {
  try {
    const anthropic = getAnthropicClient();
    
    const prompt = `You are an elite career development advisor. Please generate a personalized career placement roadmap.
Parameters:
- Target Job: ${targetRole}
- current Skill Standing: ${skillLevel}
- weak Subjects: ${JSON.stringify(weakTopics)}

You MUST output your response ONLY as a parseable JSON block matching the requested schema.

Response JSON Schema:
{
  "focus": "A description of the main preparation emphasis (e.g. backend scale, tree structures).",
  "timeline": [
    {
      "phase": "Week 1-2: Foundations",
      "objective": "Build core recursion structures and study O(N) optimizations.",
      "tasks": ["Implement 5 DFS problems", "Review space efficiency tradeoffs"]
    }
  ],
  "monthlyGoals": [
    "Month 1: Clear coding screening loops",
    "Month 2: Master system design and cache limits"
  ]
}`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }]
    });

    const textBlock = response.content.find(block => block.type === 'text');
    return parseJSONResponse(textBlock ? textBlock.text : '');
  } catch (error) {
    console.error('Claude Roadmap API Error:', error);
    return runSimulatedRoadmap({ targetRole, skillLevel, weakTopics });
  }
}

async function runLiveSkillGap({ weakTopics, targetCompanies }) {
  try {
    const anthropic = getAnthropicClient();
    
    const prompt = `You are a principal technical recruiter auditing candidate skill profiles.
Analyze the candidate gaps:
- self-reported weak topics: ${JSON.stringify(weakTopics)}
- target dream companies: ${JSON.stringify(targetCompanies)}

Evaluate missing skill priorities and compile a checklist. Output ONLY as a parseable JSON block matching the schema.

Response JSON Schema:
{
  "overallGapsCount": 3,
  "skillsChecklist": [
    {
      "name": "System Design",
      "status": "Missing",
      "priority": "High",
      "action": "Study database indexing strategies and message brokers."
    }
  ]
}`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }]
    });

    const textBlock = response.content.find(block => block.type === 'text');
    return parseJSONResponse(textBlock ? textBlock.text : '');
  } catch (error) {
    console.error('Claude Skill Gaps API Error:', error);
    return runSimulatedSkillGap({ weakTopics, targetCompanies });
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
    console.error('Failed to parse Claude analytics response:', err);
    throw new Error('Invalid JSON format.');
  }
}

// === Simulated Fallbacks ===

function runSimulatedRoadmap({ targetRole, skillLevel, weakTopics }) {
  const targetDiff = skillLevel === 'Advanced' ? 'Hard' : skillLevel === 'Intermediate' ? 'Medium' : 'Easy';
  
  return {
    focus: `Accelerate ${targetRole} prep with a focus on bridging your weak topics: [${weakTopics.join(', ') || 'General Algorithms'}]. The roadmap aligns with ${targetDiff}-level questions and target placement screening timelines.`,
    timeline: [
      {
        phase: "Week 1: Data Structure Foundations",
        objective: `Focus on mastering structures in ${weakTopics[0] || 'Arrays & Hashing'}.`,
        tasks: [
          `Solve 5 ${targetDiff} questions on ${weakTopics[0] || 'Arrays'}.`,
          "Read Strategy guides on space-time efficiency."
        ]
      },
      {
        phase: "Week 2: Algorithmic Efficiency",
        objective: `Master optimization techniques in ${weakTopics[1] || 'Dynamic Programming'}.`,
        tasks: [
          `Solve 3 dynamic problems on ${weakTopics[1] || 'DP'}.`,
          "Simulate a live 20-minute mock coding round."
        ]
      },
      {
        phase: "Week 3-4: Design Patterns & Behavioral Screenings",
        objective: "Integrate mock HR responses and study basic system components.",
        tasks: [
          "Complete 2 behavioral interview sessions using the STAR structure.",
          "Optimize resume format and verify ATS keywords match target roles."
        ]
      }
    ],
    monthlyGoals: [
      "Month 1: Solve 20+ coding questions and achieve a >75% mock technical screening average.",
      "Month 2: Master architectural design patterns (Rate limiters, Shorteners, Caches).",
      "Month 3: Run comprehensive full-length placement simulations."
    ]
  };
}

function runSimulatedSkillGap({ weakTopics, targetCompanies }) {
  const defaultSkills = [
    {
      name: "Data Structures & Algorithms",
      status: weakTopics.length > 0 ? "Under Review" : "Strong",
      priority: "Critical",
      action: `Practice solving questions in identified weak areas: [${weakTopics.join(', ')}].`
    },
    {
      name: "System Design & Scaling",
      status: "Missing",
      priority: "High",
      action: "Review distributed caching (Redis) and load balancing mechanisms."
    },
    {
      name: "STAR Behavioral Formatting",
      status: "In Progress",
      priority: "Medium",
      action: "Draft 3 project scenario scripts detailing technical conflicts resolved."
    },
    {
      name: "ATS Keyword Optimization",
      status: "Under Review",
      priority: "High",
      action: `Align resume highlights to match qualifications at dream companies: [${targetCompanies.join(', ') || 'Tech Giants'}].`
    }
  ];

  return {
    overallGapsCount: defaultSkills.filter(s => s.status !== 'Strong').length,
    skillsChecklist: defaultSkills
  };
}
