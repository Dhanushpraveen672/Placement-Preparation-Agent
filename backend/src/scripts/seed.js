import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Problem from '../models/Problem.js';
import InterviewQuestion from '../models/InterviewQuestion.js';
import User from '../models/User.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI is not defined in environment variables.');
  process.exit(1);
}

// 50 coding problems
const problems = [
  // ARRAYS
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    topic: 'Arrays',
    company_tags: ['Google', 'Meta', 'Amazon', 'Microsoft'],
    link: 'https://leetcode.com/problems/two-sum/',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.'
  },
  {
    id: 'best-time-to-buy-and-sell-stock',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    topic: 'Arrays',
    company_tags: ['Amazon', 'Microsoft', 'Apple'],
    link: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
    description: 'You are given an array prices where prices[i] is the price of a given stock on the ith day. Find the maximum profit you can achieve.'
  },
  {
    id: 'contains-duplicate',
    title: 'Contains Duplicate',
    difficulty: 'Easy',
    topic: 'Arrays',
    company_tags: ['Google', 'Apple', 'Adobe'],
    link: 'https://leetcode.com/problems/contains-duplicate/',
    description: 'Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.'
  },
  {
    id: 'product-of-array-except-self',
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    topic: 'Arrays',
    company_tags: ['Amazon', 'Meta', 'Netflix'],
    link: 'https://leetcode.com/problems/product-of-array-except-self/',
    description: 'Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i]. Solve in O(n) without division.'
  },
  {
    id: 'maximum-subarray',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    topic: 'Arrays',
    company_tags: ['Microsoft', 'Amazon', 'Google'],
    link: 'https://leetcode.com/problems/maximum-subarray/',
    description: 'Given an integer array nums, find the subarray with the largest sum and return its sum.'
  },
  {
    id: '3sum',
    title: '3Sum',
    difficulty: 'Medium',
    topic: 'Arrays',
    company_tags: ['Meta', 'Amazon', 'Google'],
    link: 'https://leetcode.com/problems/3sum/',
    description: 'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and their sum equals zero.'
  },
  {
    id: 'container-with-most-water',
    title: 'Container With Most Water',
    difficulty: 'Medium',
    topic: 'Arrays',
    company_tags: ['Google', 'Meta', 'Amazon', 'Microsoft'],
    link: 'https://leetcode.com/problems/container-with-most-water/',
    description: 'Find two lines that together with the x-axis form a container, such that the container contains the most water. Return the maximum amount of water a container can store.'
  },
  {
    id: 'merge-intervals',
    title: 'Merge Intervals',
    difficulty: 'Medium',
    topic: 'Arrays',
    company_tags: ['Google', 'Meta', 'Uber', 'Microsoft'],
    link: 'https://leetcode.com/problems/merge-intervals/',
    description: 'Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals.'
  },
  {
    id: 'find-minimum-in-rotated-sorted-array',
    title: 'Find Minimum in Rotated Sorted Array',
    difficulty: 'Medium',
    topic: 'Arrays',
    company_tags: ['Microsoft', 'Amazon', 'Goldman Sachs'],
    link: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/',
    description: 'Given a sorted rotated array of unique elements, return the minimum element of this array in O(log n) time.'
  },
  {
    id: 'search-in-rotated-sorted-array',
    title: 'Search in Rotated Sorted Array',
    difficulty: 'Medium',
    topic: 'Arrays',
    company_tags: ['Google', 'Meta', 'Microsoft', 'Bloomberg'],
    link: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
    description: 'Given an integer array sorted in ascending order that is rotated at an unknown pivot, search for a target value. If found, return its index; otherwise, return -1.'
  },

  // STRINGS
  {
    id: 'valid-anagram',
    title: 'Valid Anagram',
    difficulty: 'Easy',
    topic: 'Strings',
    company_tags: ['Google', 'Amazon', 'Spotify'],
    link: 'https://leetcode.com/problems/valid-anagram/',
    description: 'Given two strings s and t, return true if t is an anagram of s, and false otherwise.'
  },
  {
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    topic: 'Strings',
    company_tags: ['Meta', 'Microsoft', 'Apple'],
    link: 'https://leetcode.com/problems/valid-palindrome/',
    description: 'Given a string s, return true if it is a palindrome, after converting all uppercase characters into lowercase letters and removing all non-alphanumeric characters.'
  },
  {
    id: 'longest-substring-without-repeating-characters',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    topic: 'Strings',
    company_tags: ['Amazon', 'Google', 'Meta', 'Bloomberg'],
    link: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
    description: 'Given a string s, find the length of the longest substring without repeating characters.'
  },
  {
    id: 'longest-palindromic-substring',
    title: 'Longest Palindromic Substring',
    difficulty: 'Medium',
    topic: 'Strings',
    company_tags: ['Microsoft', 'Amazon', 'Meta'],
    link: 'https://leetcode.com/problems/longest-palindromic-substring/',
    description: 'Given a string s, return the longest palindromic substring in s.'
  },
  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    difficulty: 'Medium',
    topic: 'Strings',
    company_tags: ['Amazon', 'Meta', 'Google', 'Salesforce'],
    link: 'https://leetcode.com/problems/group-anagrams/',
    description: 'Given an array of strings strs, group the anagrams together. You can return the answer in any order.'
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    topic: 'Strings',
    company_tags: ['Google', 'Meta', 'Amazon', 'Microsoft'],
    link: 'https://leetcode.com/problems/valid-parentheses/',
    description: 'Given a string s containing just the characters parentheses, brackets, and braces, determine if the input string is valid.'
  },
  {
    id: 'minimum-window-substring',
    title: 'Minimum Window Substring',
    difficulty: 'Hard',
    topic: 'Strings',
    company_tags: ['Meta', 'Google', 'Airbnb', 'Lyft'],
    link: 'https://leetcode.com/problems/minimum-window-substring/',
    description: 'Given two strings s and t of lengths m and n respectively, return the minimum window substring of s such that every character in t (including duplicates) is included in the window.'
  },
  {
    id: 'encode-and-decode-strings',
    title: 'Encode and Decode Strings',
    difficulty: 'Medium',
    topic: 'Strings',
    company_tags: ['Google', 'Meta', 'Amazon'],
    link: 'https://leetcode.com/problems/encode-and-decode-strings/',
    description: 'Design an algorithm to encode a list of strings to a string. The encoded string is then sent over the network and should be decoded back to the original list of strings.'
  },
  {
    id: 'palindrome-partitioning',
    title: 'Palindrome Partitioning',
    difficulty: 'Medium',
    topic: 'Strings',
    company_tags: ['Meta', 'Google', 'Apple'],
    link: 'https://leetcode.com/problems/palindrome-partitioning/',
    description: 'Given a string s, partition s such that every substring of the partition is a palindrome. Return all possible palindrome partitioning of s.'
  },
  {
    id: 'wildcard-matching',
    title: 'Wildcard Matching',
    difficulty: 'Hard',
    topic: 'Strings',
    company_tags: ['Google', 'Meta', 'Twitter'],
    link: 'https://leetcode.com/problems/wildcard-matching/',
    description: 'Implement wildcard pattern matching with support for "?" (matches any single character) and "*" (matches any sequence of characters).'
  },

  // TREES
  {
    id: 'invert-binary-tree',
    title: 'Invert Binary Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    company_tags: ['Google', 'Amazon', 'Meta'],
    link: 'https://leetcode.com/problems/invert-binary-tree/',
    description: 'Given the root of a binary tree, invert the tree (mirror it), and return its root.'
  },
  {
    id: 'maximum-depth-of-binary-tree',
    title: 'Maximum Depth of Binary Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    company_tags: ['Microsoft', 'Google', 'Spotify'],
    link: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
    description: 'Given the root of a binary tree, return its maximum depth.'
  },
  {
    id: 'same-tree',
    title: 'Same Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    company_tags: ['Microsoft', 'Google', 'Apple'],
    link: 'https://leetcode.com/problems/same-tree/',
    description: 'Given the roots of two binary trees p and q, write a function to check if they are the same or not.'
  },
  {
    id: 'subtree-of-another-tree',
    title: 'Subtree of Another Tree',
    difficulty: 'Easy',
    topic: 'Trees',
    company_tags: ['Meta', 'Amazon', 'Bloomberg'],
    link: 'https://leetcode.com/problems/subtree-of-another-tree/',
    description: 'Given the roots of two binary trees root and subRoot, return true if there is a subtree of root with the same structure and node values as subRoot, and false otherwise.'
  },
  {
    id: 'lowest-common-ancestor-of-a-binary-search-tree',
    title: 'Lowest Common Ancestor of a BST',
    difficulty: 'Medium',
    topic: 'Trees',
    company_tags: ['Google', 'Meta', 'Amazon', 'Twitter'],
    link: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
    description: 'Given a binary search tree (BST), find the lowest common ancestor (LCA) node of two given nodes in the BST.'
  },
  {
    id: 'lowest-common-ancestor-of-a-binary-tree',
    title: 'Lowest Common Ancestor of a Binary Tree',
    difficulty: 'Medium',
    topic: 'Trees',
    company_tags: ['Meta', 'Amazon', 'Microsoft', 'LinkedIn'],
    link: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/',
    description: 'Given a binary tree, find the lowest common ancestor (LCA) of two given nodes in the tree.'
  },
  {
    id: 'binary-tree-level-order-traversal',
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'Medium',
    topic: 'Trees',
    company_tags: ['Amazon', 'Google', 'Meta', 'Bloomberg'],
    link: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
    description: 'Given the root of a binary tree, return the level order traversal of its nodes\' values. (i.e., from left to right, level by level).'
  },
  {
    id: 'serialize-and-deserialize-binary-tree',
    title: 'Serialize and Deserialize Binary Tree',
    difficulty: 'Hard',
    topic: 'Trees',
    company_tags: ['Amazon', 'Meta', 'Google', 'Microsoft', 'Uber'],
    link: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/',
    description: 'Design an algorithm to serialize and deserialize a binary tree. There is no restriction on how your serialization/deserialization algorithm should work.'
  },
  {
    id: 'binary-tree-maximum-path-sum',
    title: 'Binary Tree Maximum Path Sum',
    difficulty: 'Hard',
    topic: 'Trees',
    company_tags: ['Google', 'Meta', 'Amazon', 'TikTok'],
    link: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/',
    description: 'A path in a binary tree is a sequence of nodes where each pair of adjacent nodes in the sequence has an edge connecting them. Find the maximum path sum.'
  },
  {
    id: 'validate-binary-search-tree',
    title: 'Validate Binary Search Tree',
    difficulty: 'Medium',
    topic: 'Trees',
    company_tags: ['Amazon', 'Microsoft', 'Meta', 'Bloomberg'],
    link: 'https://leetcode.com/problems/validate-binary-search-tree/',
    description: 'Given the root of a binary tree, determine if it is a valid binary search tree (BST).'
  },

  // GRAPHS
  {
    id: 'number-of-islands',
    title: 'Number of Islands',
    difficulty: 'Medium',
    topic: 'Graphs',
    company_tags: ['Amazon', 'Google', 'Meta', 'Microsoft', 'Oracle'],
    link: 'https://leetcode.com/problems/number-of-islands/',
    description: 'Given an m x n 2D binary grid grid which represents a map of \'1\'s (land) and \'0\'s (water), return the number of islands.'
  },
  {
    id: 'clone-graph',
    title: 'Clone Graph',
    difficulty: 'Medium',
    topic: 'Graphs',
    company_tags: ['Meta', 'Amazon', 'Google'],
    link: 'https://leetcode.com/problems/clone-graph/',
    description: 'Given a reference of a node in a connected undirected graph, return a deep copy (clone) of the graph.'
  },
  {
    id: 'course-schedule',
    title: 'Course Schedule',
    difficulty: 'Medium',
    topic: 'Graphs',
    company_tags: ['Google', 'Amazon', 'Meta', 'Twitter'],
    link: 'https://leetcode.com/problems/course-schedule/',
    description: 'There are a total of numCourses courses you have to take, labeled from 0 to numCourses - 1. Some courses have prerequisites. Determine if you can finish all courses.'
  },
  {
    id: 'pacific-atlantic-water-flow',
    title: 'Pacific Atlantic Water Flow',
    difficulty: 'Medium',
    topic: 'Graphs',
    company_tags: ['Google', 'Amazon', 'Meta'],
    link: 'https://leetcode.com/problems/pacific-atlantic-water-flow/',
    description: 'Given an m x n grid of heights, return a list of grid coordinates from which rain water can flow to both the Pacific and Atlantic oceans.'
  },
  {
    id: 'redundant-connection',
    title: 'Redundant Connection',
    difficulty: 'Medium',
    topic: 'Graphs',
    company_tags: ['Google', 'Meta', 'Amazon'],
    link: 'https://leetcode.com/problems/redundant-connection/',
    description: 'Find an edge in a graph that can be removed so that the resulting graph is a tree of n nodes.'
  },
  {
    id: 'graph-valid-tree',
    title: 'Graph Valid Tree',
    difficulty: 'Medium',
    topic: 'Graphs',
    company_tags: ['Google', 'Meta', 'Amazon'],
    link: 'https://leetcode.com/problems/graph-valid-tree/',
    description: 'Given n nodes labeled from 0 to n - 1 and a list of undirected edges, write a function to check whether these edges make up a valid tree.'
  },
  {
    id: 'alien-dictionary',
    title: 'Alien Dictionary',
    difficulty: 'Hard',
    topic: 'Graphs',
    company_tags: ['Google', 'Meta', 'Pinterest', 'Airbnb'],
    link: 'https://leetcode.com/problems/alien-dictionary/',
    description: 'Given a sorted list of words from an alien language, derive the order of letters in this language.'
  },
  {
    id: 'word-ladder',
    title: 'Word Ladder',
    difficulty: 'Hard',
    topic: 'Graphs',
    company_tags: ['Amazon', 'Google', 'Meta', 'Snapchat'],
    link: 'https://leetcode.com/problems/word-ladder/',
    description: 'Given two words (beginWord and endWord) and a dictionary word list, find the length of shortest transformation sequence from beginWord to endWord.'
  },
  {
    id: 'network-delay-time',
    title: 'Network Delay Time',
    difficulty: 'Medium',
    topic: 'Graphs',
    company_tags: ['Google', 'Amazon', 'Microsoft'],
    link: 'https://leetcode.com/problems/network-delay-time/',
    description: 'You are given a network of n nodes, labeled from 1 to n. Find the minimum time it takes for all the n nodes to receive a signal from a source node k.'
  },
  {
    id: 'cheapest-flights-within-k-stops',
    title: 'Cheapest Flights Within K Stops',
    difficulty: 'Medium',
    topic: 'Graphs',
    company_tags: ['Google', 'Amazon', 'Expedia', 'Delta'],
    link: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/',
    description: 'There are n cities connected by some number of flights. Find the cheapest price from a src city to a dst city with at most k stops.'
  },

  // DYNAMIC PROGRAMMING
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    topic: 'Dynamic Programming',
    company_tags: ['Amazon', 'Google', 'Microsoft', 'Adobe'],
    link: 'https://leetcode.com/problems/climbing-stairs/',
    description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?'
  },
  {
    id: 'coin-change',
    title: 'Coin Change',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    company_tags: ['Amazon', 'Google', 'Meta', 'Goldman Sachs'],
    link: 'https://leetcode.com/problems/coin-change/',
    description: 'You are given an integer array coins representing coins of different denominations and an integer amount. Return the fewest number of coins needed to make up that amount.'
  },
  {
    id: 'longest-increasing-subsequence',
    title: 'Longest Increasing Subsequence',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    company_tags: ['Google', 'Amazon', 'Microsoft', 'Meta'],
    link: 'https://leetcode.com/problems/longest-increasing-subsequence/',
    description: 'Given an integer array nums, return the length of the longest strictly increasing subsequence.'
  },
  {
    id: 'longest-common-subsequence',
    title: 'Longest Common Subsequence',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    company_tags: ['Meta', 'Amazon', 'Google'],
    link: 'https://leetcode.com/problems/longest-common-subsequence/',
    description: 'Given two strings text1 and text2, return the length of their longest common subsequence. If there is no common subsequence, return 0.'
  },
  {
    id: 'word-break',
    title: 'Word Break',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    company_tags: ['Amazon', 'Meta', 'Google', 'Bloomberg'],
    link: 'https://leetcode.com/problems/word-break/',
    description: 'Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.'
  },
  {
    id: 'house-robber',
    title: 'House Robber',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    company_tags: ['Microsoft', 'Amazon', 'Meta'],
    link: 'https://leetcode.com/problems/house-robber/',
    description: 'You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed. Determine the maximum amount of money you can rob tonight without alerting the police.'
  },
  {
    id: 'house-robber-ii',
    title: 'House Robber II',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    company_tags: ['Google', 'Meta', 'Microsoft'],
    link: 'https://leetcode.com/problems/house-robber-ii/',
    description: 'Similar to House Robber, but the houses are arranged in a circle. The first house is the neighbor of the last one.'
  },
  {
    id: 'decode-ways',
    title: 'Decode Ways',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    company_tags: ['Google', 'Meta', 'Amazon', 'Uber'],
    link: 'https://leetcode.com/problems/decode-ways/',
    description: 'A message containing letters from A-Z can be encoded into numbers. Given a string s containing only digits, return the number of ways to decode it.'
  },
  {
    id: 'unique-paths',
    title: 'Unique Paths',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    company_tags: ['Meta', 'Amazon', 'Google', 'Microsoft'],
    link: 'https://leetcode.com/problems/unique-paths/',
    description: 'A robot is located at the top-left corner of a m x n grid. The robot can only move either down or right. Find the total number of unique paths to the bottom-right corner.'
  },
  {
    id: 'partition-equal-subset-sum',
    title: 'Partition Equal Subset Sum',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    company_tags: ['Amazon', 'Meta', 'Google'],
    link: 'https://leetcode.com/problems/partition-equal-subset-sum/',
    description: 'Given an integer array nums, return true if you can partition the array into two subsets such that the sum of elements in both subsets is equal.'
  }
];

// 30 interview questions (10 Behavioral, 10 Technical, 10 System Design)
const interviewQuestions = [
  // BEHAVIORAL
  {
    id: 'tell-me-about-yourself',
    question: 'Tell me about yourself and walk me through your resume.',
    category: 'Behavioral',
    role: 'All Software Engineering Roles',
    difficulty: 'Easy'
  },
  {
    id: 'dynamic-conflict-resolution',
    question: 'Describe a situation where you had a conflict with a team member. How did you resolve it?',
    category: 'Behavioral',
    role: 'All Software Engineering Roles',
    difficulty: 'Medium'
  },
  {
    id: 'failure-to-success',
    question: 'Tell me about a time you failed or made a mistake on a project. What did you learn?',
    category: 'Behavioral',
    role: 'All Software Engineering Roles',
    difficulty: 'Medium'
  },
  {
    id: 'tight-deadline-prioritization',
    question: 'Give an example of a time you worked under a tight deadline. How did you prioritize tasks?',
    category: 'Behavioral',
    role: 'All Software Engineering Roles',
    difficulty: 'Medium'
  },
  {
    id: 'working-with-difficult-team-member',
    question: 'How do you handle working with someone whose work style is very different from yours?',
    category: 'Behavioral',
    role: 'All Software Engineering Roles',
    difficulty: 'Medium'
  },
  {
    id: 'leading-a-project',
    question: 'Tell me about a time you took the lead on a technical project or initiative.',
    category: 'Behavioral',
    role: 'Mid to Senior Software Engineer',
    difficulty: 'Medium'
  },
  {
    id: 'disagree-with-manager',
    question: 'Describe a time you disagreed with a manager\'s decision. How did you handle it?',
    category: 'Behavioral',
    role: 'All Software Engineering Roles',
    difficulty: 'Medium'
  },
  {
    id: 'handling-constructive-feedback',
    question: 'Tell me about a time you received constructive feedback. How did you implement it?',
    category: 'Behavioral',
    role: 'All Software Engineering Roles',
    difficulty: 'Easy'
  },
  {
    id: 'adapting-to-change',
    question: 'Describe a time when a project requirements changed suddenly. How did you adapt?',
    category: 'Behavioral',
    role: 'All Software Engineering Roles',
    difficulty: 'Easy'
  },
  {
    id: 'self-learning-new-technology',
    question: 'Walk me through a time you had to learn a completely new technology or tool on the job quickly.',
    category: 'Behavioral',
    role: 'All Software Engineering Roles',
    difficulty: 'Easy'
  },

  // TECHNICAL
  {
    id: 'explain-garbage-collection',
    question: 'How does Garbage Collection work in languages like Java or JavaScript? What are the trade-offs?',
    category: 'Technical',
    role: 'Backend/Fullstack Developer',
    difficulty: 'Easy'
  },
  {
    id: 'process-vs-thread',
    question: 'What is the difference between a process and a thread? How do they communicate?',
    category: 'Technical',
    role: 'Systems/Backend Engineer',
    difficulty: 'Easy'
  },
  {
    id: 'rest-vs-graphql',
    question: 'Compare REST APIs and GraphQL. In what scenarios would you choose one over the other?',
    category: 'Technical',
    role: 'Frontend/Fullstack Developer',
    difficulty: 'Medium'
  },
  {
    id: 'optimistic-vs-pessimistic-locking',
    question: 'Explain the difference between optimistic and pessimistic locking in databases.',
    category: 'Technical',
    role: 'Database/Backend Engineer',
    difficulty: 'Medium'
  },
  {
    id: 'indexing-in-databases',
    question: 'How does indexing work in SQL databases (e.g. B-Trees)? When should you NOT create an index?',
    category: 'Technical',
    role: 'Backend Engineer',
    difficulty: 'Medium'
  },
  {
    id: 'memory-leak-identification',
    question: 'How would you identify, profile, and fix a memory leak in a running web application?',
    category: 'Technical',
    role: 'Frontend/Fullstack Developer',
    difficulty: 'Medium'
  },
  {
    id: 'microservices-vs-monolithic',
    question: 'What are the architectural trade-offs of microservices compared to a monolithic structure?',
    category: 'Technical',
    role: 'Backend/System Engineer',
    difficulty: 'Medium'
  },
  {
    id: 'cross-site-scripting-xss',
    question: 'What is Cross-Site Scripting (XSS)? How do you prevent it in modern web frameworks?',
    category: 'Technical',
    role: 'Web Application Engineer',
    difficulty: 'Medium'
  },
  {
    id: 'secure-password-storage',
    question: 'How should you store user passwords securely in a database? What hashing algorithms should be used?',
    category: 'Technical',
    role: 'Security/Backend Engineer',
    difficulty: 'Easy'
  },
  {
    id: 'concurrency-issues-race-conditions',
    question: 'Explain what a race condition is and how locks, mutexes, or semaphores resolve it.',
    category: 'Technical',
    role: 'Systems Engineer',
    difficulty: 'Medium'
  },

  // SYSTEM DESIGN
  {
    id: 'design-url-shortener',
    question: 'Design a URL shortener service like TinyURL. Focus on API design, database schema, and high scale.',
    category: 'System Design',
    role: 'All Software Engineering Roles',
    difficulty: 'Medium'
  },
  {
    id: 'design-rate-limiter',
    question: 'Design an API rate limiter. Discuss algorithms like Token Bucket, Leaky Bucket, and Sliding Window.',
    category: 'System Design',
    role: 'Backend/Infrastructure Engineer',
    difficulty: 'Medium'
  },
  {
    id: 'design-twitter-feed',
    question: 'Design a social media feed system like Twitter, focusing on news feed generation (push vs. pull models).',
    category: 'System Design',
    role: 'Backend/Fullstack Engineer',
    difficulty: 'Hard'
  },
  {
    id: 'design-chat-system',
    question: 'Design a real-time messaging system like WhatsApp. Address connection protocols (WebSocket vs. HTTP Long Polling).',
    category: 'System Design',
    role: 'Systems/Fullstack Engineer',
    difficulty: 'Hard'
  },
  {
    id: 'design-cdn',
    question: 'Design a Content Delivery Network (CDN) cache invalidation strategy and edge-routing architecture.',
    category: 'System Design',
    role: 'Infrastructure Engineer',
    difficulty: 'Medium'
  },
  {
    id: 'design-notification-service',
    question: 'Design a notification system that handles emails, SMS, and mobile push notifications at global scale.',
    category: 'System Design',
    role: 'Backend Engineer',
    difficulty: 'Medium'
  },
  {
    id: 'design-ecommerce-shopping-cart',
    question: 'Design an e-commerce shopping cart system. Discuss distributed transactional consistency during checkout.',
    category: 'System Design',
    role: 'Fullstack/Backend Engineer',
    difficulty: 'Medium'
  },
  {
    id: 'design-youtube-video-streaming',
    question: 'Design a video streaming platform like YouTube. Focus on video uploading, transcoding pipelines, and adaptive streaming.',
    category: 'System Design',
    role: 'Backend/Media Engineer',
    difficulty: 'Hard'
  },
  {
    id: 'design-distributed-cache',
    question: 'Design a distributed cache system (like Redis cluster). Focus on eviction policies, consistent hashing, and replication.',
    category: 'System Design',
    role: 'Infrastructure Engineer',
    difficulty: 'Hard'
  },
  {
    id: 'design-web-crawler',
    question: 'Design a distributed web crawler that crawls billions of pages. Address duplicate detection, rate limiting, and DNS lookups.',
    category: 'System Design',
    role: 'Search/Data Engineer',
    difficulty: 'Medium'
  }
];

// Seed process
async function seedDatabase() {
  console.log('Connecting to MongoDB...');
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Successfully connected to database.');

    // 1. Clean collections
    console.log('Clearing existing database collections...');
    await Problem.deleteMany({});
    await InterviewQuestion.deleteMany({});
    await User.deleteMany({});
    console.log('Collections cleared.');

    // 2. Seed Problems
    console.log(`Seeding ${problems.length} coding problems...`);
    const seededProblems = await Problem.insertMany(problems);
    console.log(`Successfully seeded ${seededProblems.length} coding problems.`);

    // 3. Seed Interview Questions
    console.log(`Seeding ${interviewQuestions.length} interview questions...`);
    const seededQuestions = await InterviewQuestion.insertMany(interviewQuestions);
    console.log(`Successfully seeded ${seededQuestions.length} interview questions.`);

    // 4. Seed Users (passwords are plaintext here and get hashed by User.js pre-save hooks on User.create)
    console.log('Seeding student profile (student@example.com / password123)...');
    await User.create({
      name: 'John Doe',
      email: 'student@example.com',
      password: 'password123',
      role: 'Student',
      target_role: 'Software Engineer Intern',
      target_companies: ['Google', 'Meta', 'Amazon'],
      skill_level: 'Intermediate',
      weak_topics: ['Dynamic Programming', 'Graphs'],
      solved_problems: ['two-sum', 'valid-anagram', 'climbing-stairs']
    });

    console.log('Seeding admin profile (admin@example.com / adminpassword)...');
    await User.create({
      name: 'Jane Smith',
      email: 'admin@example.com',
      password: 'adminpassword',
      role: 'Admin',
      target_role: 'Engineering Manager',
      target_companies: ['Google', 'Meta'],
      skill_level: 'Advanced',
      weak_topics: [],
      solved_problems: []
    });

    console.log('\nDatabase seeding process completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    console.log('Closing MongoDB connection...');
    await mongoose.connection.close();
    console.log('Database connection closed.');
    process.exit(0);
  }
}

seedDatabase();
