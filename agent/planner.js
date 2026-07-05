import { getAnthropicClient, isSimulated } from './claudeClient.js';
import { toolDefinitions, get_problems_by_topic, get_interview_questions, get_user_history } from './tools.js';
import { SYSTEM_PROMPT, createUserContextPrompt } from './prompts.js';

// Core entrypoint to generate preparation plan
export async function generatePrepPlan({
  userId,
  targetRole,
  skillLevel,
  weakTopics,
  solvedProblems,
  interviewPerformance
}) {
  console.log(`Generating preparation plan for user ${userId}...`);

  // Default context inputs if missing
  const context = {
    userId,
    targetRole: targetRole || 'Software Engineer',
    skillLevel: skillLevel || 'Beginner',
    weakTopics: weakTopics || [],
    solvedProblems: solvedProblems || [],
    interviewPerformance: interviewPerformance || 'Not yet tested'
  };

  if (isSimulated()) {
    console.log('Running planner in SIMULATED offline mode using local database queries...');
    return await generateSimulatedPlan(context);
  }

  return await runLiveAgentPlanner(context);
}

// Live planner using Anthropic SDK and function calling loops
async function runLiveAgentPlanner(context) {
  const anthropic = getAnthropicClient();
  const userPrompt = createUserContextPrompt(context);

  const messages = [
    {
      role: 'user',
      content: userPrompt
    }
  ];

  try {
    let loopCount = 0;
    const maxLoops = 5; // Prevent infinite tool loops

    while (loopCount < maxLoops) {
      loopCount++;
      console.log(`Agent Loop ${loopCount}: Querying Claude...`);
      
      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        system: SYSTEM_PROMPT,
        messages: messages,
        tools: toolDefinitions
      });

      // If Claude wants to execute tools
      if (response.stop_reason === 'tool_use') {
        // Append Claude's message containing tool request to history
        messages.push({
          role: 'assistant',
          content: response.content
        });

        const toolOutputs = [];

        // Run each tool requested
        for (const contentBlock of response.content) {
          if (contentBlock.type === 'tool_use') {
            const toolName = contentBlock.name;
            const toolInput = contentBlock.input;
            const toolId = contentBlock.id;

            console.log(`Claude requested tool execution: ${toolName} with input:`, toolInput);
            let result = null;

            if (toolName === 'get_problems_by_topic') {
              result = await get_problems_by_topic(toolInput.topic, toolInput.difficulty);
            } else if (toolName === 'get_interview_questions') {
              result = await get_interview_questions(toolInput.category, toolInput.role);
            } else if (toolName === 'get_user_history') {
              result = await get_user_history(toolInput.userId);
            } else {
              result = { error: `Tool ${toolName} is not implemented.` };
            }

            toolOutputs.push({
              type: 'tool_result',
              tool_use_id: toolId,
              content: JSON.stringify(result)
            });
          }
        }

        // Append tool results to message history
        messages.push({
          role: 'user',
          content: toolOutputs
        });

      } else {
        // Claude completed processing and returned final answer
        const textBlock = response.content.find(block => block.type === 'text');
        const text = textBlock ? textBlock.text : '';
        
        console.log('Claude returned final answer text.');
        return parseClaudeJSON(text);
      }
    }

    throw new Error('Reached maximum tool execution loop limit.');
  } catch (error) {
    console.error('Anthropic API execution error:', error);
    console.log('Falling back to local simulated plan generation...');
    return await generateSimulatedPlan(context);
  }
}

// Clean and parse JSON returned by Claude
function parseClaudeJSON(text) {
  try {
    // Look for JSON block in markdown formatting if present
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(text);
  } catch (err) {
    console.error('Failed to parse JSON from Claude response:', err);
    return {
      summary: "Error parsing plan output. Local fallback activated.",
      dailyPlan: ["Review standard algorithms", "Practice coding arrays"],
      weeklyPlan: ["Week 1: Foundations", "Week 2: Mock Review"],
      codingProblems: [],
      interviewQuestions: [],
      reasoning: ["Model returned invalid json syntax structure."]
    };
  }
}

// Simulates the agent by executing queries directly on the database to make recommendations
async function generateSimulatedPlan(context) {
  const { userId, targetRole, skillLevel, weakTopics, solvedProblems } = context;

  // 1. Fetch coding problems matching weak topics
  let problemsList = [];
  const targetDiff = skillLevel === 'Advanced' ? 'Hard' : skillLevel === 'Intermediate' ? 'Medium' : 'Easy';
  
  if (weakTopics.length > 0) {
    for (const topic of weakTopics) {
      const found = await get_problems_by_topic(topic, targetDiff);
      problemsList = [...problemsList, ...found];
    }
  }
  
  // Fallback to general problems if no weak topic problems found
  if (problemsList.length === 0) {
    problemsList = await get_problems_by_topic('All', targetDiff);
  }

  // Filter out already solved problems
  const unsolvedProblems = problemsList.filter(p => !solvedProblems.includes(p.id));
  const finalProblems = unsolvedProblems.slice(0, 3).map(p => ({
    id: p.id,
    title: p.title,
    difficulty: p.difficulty,
    topic: p.topic,
    reason: `Recommended to strengthen your skill level in ${p.topic} which matches target interview requirements.`
  }));

  // 2. Fetch mock interview questions
  const interviewQuestionsList = await get_interview_questions('All', targetRole);
  const finalQuestions = interviewQuestionsList.slice(0, 3).map(q => ({
    id: q.id,
    question: q.question,
    category: q.category,
    reason: `Standard ${q.category} screening drill for candidate target role of ${targetRole}.`
  }));

  // 3. Compile timeline plans
  const dailyPlan = [
    `Day 1: Study conceptual structures of ${weakTopics[0] || 'Arrays & Strings'}.`,
    `Day 2: Solve coding problem: '${finalProblems[0]?.title || 'Two Sum'}'.`,
    `Day 3: Practice mock response for question: '${finalQuestions[0]?.question.slice(0, 30)}...'.`,
    `Day 4: Implement O(N) optimizations for target DSA problems.`,
    `Day 5: Run a simulated resume review scan.`,
    `Day 6: Study secondary focus: ${weakTopics[1] || 'Trees & Graphs'}.`,
    `Day 7: Consolidate placement readiness index dashboard stats.`
  ];

  const weeklyPlan = [
    `Week 1: Master DSA algorithms in ${weakTopics[0] || 'Arrays & Lists'}.`,
    `Week 2: Review core concepts of ${weakTopics[1] || 'System Design basics'}.`,
    `Week 3: Draft STAR answers and run mock screens.`,
    `Week 4: Re-run audits and optimize application portfolios.`
  ];

  const reasoning = [
    `Candidate is preparing for '${targetRole}' targeting tech companies.`,
    `Adjusted syllabus difficulty to '${targetDiff}' based on skill level: '${skillLevel}'.`,
    `Filtered out ${solvedProblems.length} already solved coding problems to optimize schedule.`,
    `Prioritized topics [${weakTopics.join(', ')}] to bridge critical gaps.`
  ];

  const summary = `Candidate is preparing to secure a ${targetRole} role. With an starting skill level evaluated as ${skillLevel}, preparation should center on core database operations, optimizing space constraints, and formulating mock STAR behaviors. We prioritized solving challenges on ${weakTopics[0] || 'Arrays'} and reviewed standard ${targetRole} system design targets.`;

  return {
    summary,
    dailyPlan,
    weeklyPlan,
    codingProblems: finalProblems,
    interviewQuestions: finalQuestions,
    reasoning
  };
}
