import { generatePrepPlan } from './planner.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Simple command-line test runner for the agent
async function testAgentRunner() {
  console.log('=== Starting Local AI Agent Test Runner ===');
  
  const sampleContext = {
    userId: 'john-doe-profile',
    targetRole: 'Software Engineer Intern',
    skillLevel: 'Intermediate',
    weakTopics: ['Dynamic Programming', 'Graphs'],
    solvedProblems: ['two-sum', 'valid-anagram'],
    interviewPerformance: 'Average score of 72% in initial screening'
  };

  const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/placement_prep';
  
  try {
    // Open a temporary database connection to resolve tool calls during CLI test
    console.log('Connecting to database:', dbUri);
    await mongoose.connect(dbUri);
    console.log('Successfully connected to MongoDB.');

    // Execute Planner
    const plan = await generatePrepPlan(sampleContext);
    
    console.log('\n================ Generated Prep Plan ================');
    console.log(JSON.stringify(plan, null, 2));
    console.log('=====================================================\n');

  } catch (error) {
    console.error('Test runner execution failed:', error);
  } finally {
    console.log('Closing database connection...');
    await mongoose.connection.close();
    console.log('Test runner completed.');
    process.exit(0);
  }
}

// Check if run directly
if (process.argv[1]?.endsWith('index.js')) {
  testAgentRunner();
}
