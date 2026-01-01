const OpenAI = require('openai');
const User = require('../models/User');
const Task = require('../models/Task');
const AISuggestion = require('../models/AISuggestion');

// Initialize OpenAI only if API key is properly configured
let openai = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'sk-your-openai-api-key-here') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

class AIService {
  async suggestTaskBreakdown(taskData) {
    const startTime = Date.now();
    
    try {
      // Fallback response if OpenAI is not configured
      if (!openai) {
        const processingTime = Date.now() - startTime;
        return {
          subtasks: [
            {
              title: "Research and Planning",
              description: "Gather requirements and create implementation plan",
              estimatedHours: Math.ceil((taskData.estimatedHours || 8) * 0.2),
              priority: "high",
              order: 1,
              dependencies: []
            },
            {
              title: "Core Implementation",
              description: "Implement the main functionality",
              estimatedHours: Math.ceil((taskData.estimatedHours || 8) * 0.6),
              priority: "high",
              order: 2,
              dependencies: ["Research and Planning"]
            },
            {
              title: "Testing and Review",
              description: "Test functionality and conduct code review",
              estimatedHours: Math.ceil((taskData.estimatedHours || 8) * 0.2),
              priority: "medium",
              order: 3,
              dependencies: ["Core Implementation"]
            }
          ],
          totalEstimatedHours: taskData.estimatedHours || 8,
          reasoning: "Task broken down into standard development phases: planning, implementation, and testing.",
          processingTime
        };
      }
      const prompt = `
You are an AI project management assistant. Break down the following task into smaller, manageable subtasks.

TASK DETAILS:
- Title: ${taskData.title}
- Description: ${taskData.description}
- Complexity: ${taskData.complexity || 'moderate'}
- Estimated Hours: ${taskData.estimatedHours || 8}

Please provide:
1. 3-7 logical subtasks that break down this main task
2. Estimated hours for each subtask
3. Suggested order/priority for completion
4. Any dependencies between subtasks

Respond in JSON format:
{
  "subtasks": [
    {
      "title": "Subtask name",
      "description": "Brief description",
      "estimatedHours": 2,
      "priority": "high|medium|low",
      "order": 1,
      "dependencies": []
    }
  ],
  "totalEstimatedHours": 8,
  "reasoning": "Brief explanation of the breakdown approach"
}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert project manager AI that breaks down complex tasks into manageable subtasks."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 800
      });

      const aiResponse = JSON.parse(response.choices[0].message.content);
      const processingTime = Date.now() - startTime;

      return {
        subtasks: aiResponse.subtasks,
        totalEstimatedHours: aiResponse.totalEstimatedHours,
        reasoning: aiResponse.reasoning,
        processingTime
      };

    } catch (error) {
      console.error('AI Task Breakdown Error:', error);
      throw new Error('Failed to generate task breakdown');
    }
  }

  async suggestTaskOptimization(tasks, teamMembers) {
    const startTime = Date.now();
    
    try {
      // Fallback response if OpenAI is not configured
      if (!openai) {
        const processingTime = Date.now() - startTime;
        
        // Simple optimization logic
        const overloadedMembers = teamMembers.filter(member => 
          (member.workload?.current || 0) > (member.workload?.capacity || 40) * 0.8
        );
        
        const underloadedMembers = teamMembers.filter(member => 
          (member.workload?.current || 0) < (member.workload?.capacity || 40) * 0.5
        );

        return {
          workloadOptimization: overloadedMembers.length > 0 && underloadedMembers.length > 0 ? [
            {
              taskId: tasks[0]?._id || "sample_task",
              currentAssignee: overloadedMembers[0]?._id || "overloaded_user",
              suggestedAssignee: underloadedMembers[0]?._id || "available_user",
              reasoning: "Redistribute tasks from overloaded to available team members"
            }
          ] : [],
          priorityAdjustments: tasks.filter(task => 
            new Date(task.deadline) < new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
          ).map(task => ({
            taskId: task._id,
            currentPriority: task.priority,
            suggestedPriority: "high",
            reasoning: "Task has upcoming deadline within 3 days"
          })),
          bottlenecks: [
            {
              issue: "Workload imbalance detected",
              solution: "Redistribute tasks based on team member availability",
              impact: "Improved team productivity and reduced burnout"
            }
          ],
          overallRecommendation: "Focus on balancing workload across team members and prioritizing urgent tasks.",
          processingTime
        };
      }
      const taskContext = tasks.map(task => ({
        id: task._id,
        title: task.title,
        priority: task.priority,
        status: task.status,
        estimatedHours: task.estimatedHours,
        deadline: task.deadline,
        assignedTo: task.assignedTo?.length || 0
      }));

      const teamContext = teamMembers.map(member => ({
        id: member._id,
        name: member.name,
        currentWorkload: member.workload?.current || 0,
        capacity: member.workload?.capacity || 40,
        skills: member.skills || []
      }));

      const prompt = `
You are an AI project management optimizer. Analyze the current task distribution and suggest optimizations.

CURRENT TASKS:
${JSON.stringify(taskContext, null, 2)}

TEAM MEMBERS:
${JSON.stringify(teamContext, null, 2)}

Provide optimization suggestions for:
1. Task redistribution to balance workload
2. Priority adjustments based on deadlines
3. Potential bottlenecks and solutions
4. Resource allocation improvements

Respond in JSON format:
{
  "workloadOptimization": [
    {
      "taskId": "task_id",
      "currentAssignee": "current_user_id",
      "suggestedAssignee": "suggested_user_id",
      "reasoning": "Why this change is beneficial"
    }
  ],
  "priorityAdjustments": [
    {
      "taskId": "task_id",
      "currentPriority": "medium",
      "suggestedPriority": "high",
      "reasoning": "Why priority should change"
    }
  ],
  "bottlenecks": [
    {
      "issue": "Description of bottleneck",
      "solution": "Suggested solution",
      "impact": "Expected improvement"
    }
  ],
  "overallRecommendation": "Summary of key optimization opportunities"
}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert project management AI that optimizes team productivity and task distribution."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1000
      });

      const aiResponse = JSON.parse(response.choices[0].message.content);
      const processingTime = Date.now() - startTime;

      return {
        ...aiResponse,
        processingTime
      };

    } catch (error) {
      console.error('AI Task Optimization Error:', error);
      throw new Error('Failed to generate task optimization suggestions');
    }
  }

  async suggestTaskCreation(projectContext, teamContext) {
    const startTime = Date.now();
    
    try {
      // Fallback response if OpenAI is not configured
      if (!openai) {
        const processingTime = Date.now() - startTime;
        
        const suggestedTasks = [
          {
            title: "Code Review and Quality Assurance",
            description: "Review existing code for quality, security, and best practices compliance",
            priority: "medium",
            estimatedHours: 4,
            complexity: "moderate",
            reasoning: "Regular code reviews are essential for maintaining code quality",
            suggestedSkills: ["code-review", "quality-assurance"]
          },
          {
            title: "Documentation Update",
            description: "Update project documentation to reflect recent changes and improvements",
            priority: "low",
            estimatedHours: 3,
            complexity: "simple",
            reasoning: "Keeping documentation current improves team productivity",
            suggestedSkills: ["documentation", "technical-writing"]
          },
          {
            title: "Performance Optimization",
            description: "Analyze and optimize application performance bottlenecks",
            priority: "medium",
            estimatedHours: 6,
            complexity: "complex",
            reasoning: "Performance optimization ensures better user experience",
            suggestedSkills: ["performance-tuning", "optimization"]
          }
        ];

        return {
          suggestedTasks,
          overallRecommendation: "Focus on maintaining code quality and performance while keeping documentation up to date.",
          processingTime
        };
      }
      const prompt = `
You are an AI project management assistant. Based on the project context and team situation, suggest new tasks that might be needed.

PROJECT CONTEXT:
- Current Tasks: ${projectContext.currentTasks || 0}
- Project Phase: ${projectContext.phase || 'development'}
- Deadline: ${projectContext.deadline || 'Not specified'}
- Priority: ${projectContext.priority || 'medium'}

TEAM CONTEXT:
- Team Size: ${teamContext.teamSize || 0}
- Available Capacity: ${teamContext.availableCapacity || 0} hours
- Key Skills: ${teamContext.skills?.join(', ') || 'Not specified'}

Suggest 3-5 potential tasks that might be missing or beneficial for this project.

Respond in JSON format:
{
  "suggestedTasks": [
    {
      "title": "Task title",
      "description": "Detailed description",
      "priority": "high|medium|low",
      "estimatedHours": 4,
      "complexity": "simple|moderate|complex",
      "reasoning": "Why this task is important",
      "suggestedSkills": ["skill1", "skill2"]
    }
  ],
  "overallRecommendation": "Summary of why these tasks are suggested"
}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert project manager AI that identifies missing tasks and project gaps."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.4,
        max_tokens: 800
      });

      const aiResponse = JSON.parse(response.choices[0].message.content);
      const processingTime = Date.now() - startTime;

      return {
        ...aiResponse,
        processingTime
      };

    } catch (error) {
      console.error('AI Task Creation Suggestion Error:', error);
      throw new Error('Failed to generate task creation suggestions');
    }
  }

  async analyzeTaskRisks(task, projectContext) {
    const startTime = Date.now();
    
    try {
      // Fallback response if OpenAI is not configured
      if (!openai) {
        const processingTime = Date.now() - startTime;
        
        const risks = [];
        const daysUntilDeadline = task.deadline ? 
          (new Date(task.deadline) - new Date()) / (1000 * 60 * 60 * 24) : 30;
        
        // Timeline risk
        if (daysUntilDeadline < 3) {
          risks.push({
            type: "timeline",
            description: "Very tight deadline with high risk of delays",
            probability: "high",
            impact: "high",
            mitigation: "Consider extending deadline or reducing scope"
          });
        } else if (daysUntilDeadline < 7) {
          risks.push({
            type: "timeline",
            description: "Limited time buffer for unexpected issues",
            probability: "medium",
            impact: "medium",
            mitigation: "Add daily check-ins and prepare contingency plans"
          });
        }
        
        // Resource risk
        if (!task.assignedTo || task.assignedTo.length === 0) {
          risks.push({
            type: "resource",
            description: "No team members assigned to this task",
            probability: "high",
            impact: "high",
            mitigation: "Assign appropriate team members immediately"
          });
        }
        
        // Complexity risk
        if ((task.estimatedHours || 0) > 20) {
          risks.push({
            type: "technical",
            description: "High complexity task may face technical challenges",
            probability: "medium",
            impact: "medium",
            mitigation: "Break down into smaller subtasks and conduct regular reviews"
          });
        }

        return {
          risks,
          overallRiskLevel: risks.some(r => r.probability === "high" && r.impact === "high") ? "high" : 
                           risks.some(r => r.probability === "medium" || r.impact === "medium") ? "medium" : "low",
          recommendations: [
            "Monitor progress daily for high-risk tasks",
            "Ensure clear communication channels are established",
            "Have backup resources identified"
          ],
          earlyWarningSignals: [
            "Missed daily progress updates",
            "Technical blockers lasting more than 1 day",
            "Team member availability changes"
          ],
          processingTime
        };
      }
      const prompt = `
You are an AI risk analysis expert for project management. Analyze the following task for potential risks and mitigation strategies.

TASK DETAILS:
- Title: ${task.title}
- Description: ${task.description}
- Priority: ${task.priority}
- Deadline: ${new Date(task.deadline).toLocaleDateString()}
- Estimated Hours: ${task.estimatedHours}
- Complexity: ${task.complexity}
- Assigned Team Size: ${task.assignedTo?.length || 0}

PROJECT CONTEXT:
- Project Deadline: ${projectContext.deadline ? new Date(projectContext.deadline).toLocaleDateString() : 'Not specified'}
- Project Priority: ${projectContext.priority || 'medium'}

Identify potential risks and provide mitigation strategies.

Respond in JSON format:
{
  "risks": [
    {
      "type": "timeline|resource|technical|dependency",
      "description": "Risk description",
      "probability": "high|medium|low",
      "impact": "high|medium|low",
      "mitigation": "Suggested mitigation strategy"
    }
  ],
  "overallRiskLevel": "high|medium|low",
  "recommendations": [
    "Specific recommendation 1",
    "Specific recommendation 2"
  ],
  "earlyWarningSignals": [
    "Signal to watch for 1",
    "Signal to watch for 2"
  ]
}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert project risk analyst AI that identifies potential issues and provides mitigation strategies."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 800
      });

      const aiResponse = JSON.parse(response.choices[0].message.content);
      const processingTime = Date.now() - startTime;

      return {
        ...aiResponse,
        processingTime
      };

    } catch (error) {
      console.error('AI Risk Analysis Error:', error);
      throw new Error('Failed to generate risk analysis');
    }
  }
  async suggestTaskAssignment(taskData, availableUsers) {
    const startTime = Date.now();
    
    try {
      // Fallback response if OpenAI is not configured
      if (!openai) {
        const processingTime = Date.now() - startTime;
        
        // Simple assignment logic based on workload
        const sortedUsers = availableUsers.sort((a, b) => {
          const aWorkload = (a.workload?.current || 0) / (a.workload?.capacity || 40);
          const bWorkload = (b.workload?.current || 0) / (b.workload?.capacity || 40);
          return aWorkload - bWorkload;
        });
        
        const recommendedUser = sortedUsers[0];
        const workloadRatio = (recommendedUser.workload?.current || 0) / (recommendedUser.workload?.capacity || 40);
        
        // Save AI suggestion to database
        const suggestion = new AISuggestion({
          task: taskData._id,
          suggestionType: 'assignment',
          suggestion: {
            userId: recommendedUser._id,
            userName: recommendedUser.name
          },
          confidence: workloadRatio < 0.5 ? 85 : workloadRatio < 0.8 ? 70 : 60,
          reasoning: `${recommendedUser.name} has the lowest current workload (${Math.round(workloadRatio * 100)}% capacity) and is available for new tasks.`,
          inputData: { taskData, availableUsers: availableUsers.length },
          modelUsed: 'fallback-logic',
          processingTime
        });

        await suggestion.save();

        return {
          recommendedUser,
          confidence: suggestion.confidence,
          reasoning: suggestion.reasoning,
          suggestionId: suggestion._id
        };
      }
      // Prepare context for AI
      const taskContext = {
        title: taskData.title,
        description: taskData.description,
        complexity: taskData.complexity || 'moderate',
        estimatedHours: taskData.estimatedHours || 8,
        deadline: taskData.deadline,
        tags: taskData.tags || []
      };

      const userContext = availableUsers.map(user => ({
        id: user._id,
        name: user.name,
        skills: user.skills || [],
        currentWorkload: user.workload?.current || 0,
        capacity: user.workload?.capacity || 40,
        performance: {
          completedTasks: user.performance?.completedTasks || 0,
          averageCompletionTime: user.performance?.averageCompletionTime || 0,
          onTimeDelivery: user.performance?.onTimeDelivery || 100
        }
      }));

      const prompt = `
You are an AI assistant for project management. Analyze the following task and team members to suggest the best assignee.

TASK DETAILS:
- Title: ${taskContext.title}
- Description: ${taskContext.description}
- Complexity: ${taskContext.complexity}
- Estimated Hours: ${taskContext.estimatedHours}
- Deadline: ${new Date(taskContext.deadline).toLocaleDateString()}
- Tags: ${taskContext.tags.join(', ')}

AVAILABLE TEAM MEMBERS:
${userContext.map(user => `
- ${user.name} (ID: ${user.id})
  Skills: ${user.skills.join(', ') || 'None specified'}
  Current Workload: ${user.currentWorkload}/${user.capacity} hours
  Performance: ${user.performance.completedTasks} tasks completed, ${user.performance.onTimeDelivery}% on-time delivery
`).join('')}

Please suggest the best team member for this task and provide:
1. The user ID of the recommended assignee
2. A confidence score (0-100)
3. A brief explanation of why this person is the best fit

Respond in JSON format:
{
  "recommendedUserId": "user_id_here",
  "confidence": 85,
  "reasoning": "Brief explanation here"
}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert project manager AI that makes intelligent task assignment decisions based on team member skills, workload, and performance data."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 500
      });

      const aiResponse = JSON.parse(response.choices[0].message.content);
      const processingTime = Date.now() - startTime;

      // Save AI suggestion to database
      const suggestion = new AISuggestion({
        task: taskData._id,
        suggestionType: 'assignment',
        suggestion: {
          userId: aiResponse.recommendedUserId,
          userName: availableUsers.find(u => u._id.toString() === aiResponse.recommendedUserId)?.name
        },
        confidence: aiResponse.confidence,
        reasoning: aiResponse.reasoning,
        inputData: { taskContext, userContext },
        modelUsed: 'gpt-3.5-turbo',
        processingTime
      });

      await suggestion.save();

      return {
        recommendedUser: availableUsers.find(u => u._id.toString() === aiResponse.recommendedUserId),
        confidence: aiResponse.confidence,
        reasoning: aiResponse.reasoning,
        suggestionId: suggestion._id
      };

    } catch (error) {
      console.error('AI Assignment Suggestion Error:', error);
      throw new Error('Failed to generate assignment suggestion');
    }
  }

  async suggestDeadline(taskData, projectContext = {}) {
    const startTime = Date.now();
    
    try {
      // Fallback response if OpenAI is not configured
      if (!openai) {
        const processingTime = Date.now() - startTime;
        
        // Simple deadline calculation
        const estimatedHours = taskData.estimatedHours || 8;
        const bufferDays = estimatedHours > 20 ? 3 : estimatedHours > 10 ? 2 : 1;
        const workingDays = Math.ceil(estimatedHours / 8) + bufferDays;
        
        const recommendedDeadline = new Date();
        recommendedDeadline.setDate(recommendedDeadline.getDate() + workingDays);
        
        // Check project deadline constraint
        if (projectContext.deadline && new Date(projectContext.deadline) < recommendedDeadline) {
          recommendedDeadline.setTime(new Date(projectContext.deadline).getTime() - 24 * 60 * 60 * 1000);
        }
        
        // Save AI suggestion to database
        const suggestion = new AISuggestion({
          task: taskData._id,
          suggestionType: 'deadline',
          suggestion: {
            deadline: recommendedDeadline
          },
          confidence: 75,
          reasoning: `Based on ${estimatedHours} estimated hours, allowing ${bufferDays} buffer days for quality assurance and unexpected issues.`,
          inputData: { taskData, projectContext },
          modelUsed: 'fallback-logic',
          processingTime
        });

        await suggestion.save();

        return {
          recommendedDeadline,
          confidence: suggestion.confidence,
          reasoning: suggestion.reasoning,
          suggestionId: suggestion._id
        };
      }
      const prompt = `
You are an AI assistant for project management. Analyze the following task to suggest an optimal deadline.

TASK DETAILS:
- Title: ${taskData.title}
- Description: ${taskData.description}
- Complexity: ${taskData.complexity || 'moderate'}
- Estimated Hours: ${taskData.estimatedHours || 8}
- Current Date: ${new Date().toLocaleDateString()}

PROJECT CONTEXT:
- Project Deadline: ${projectContext.deadline ? new Date(projectContext.deadline).toLocaleDateString() : 'Not specified'}
- Project Priority: ${projectContext.priority || 'medium'}

Consider the following factors:
1. Task complexity and estimated hours
2. Buffer time for unexpected issues
3. Project deadline constraints
4. Typical development cycles

Suggest an optimal deadline and provide:
1. The recommended deadline date
2. A confidence score (0-100)
3. A brief explanation

Respond in JSON format:
{
  "recommendedDeadline": "YYYY-MM-DD",
  "confidence": 85,
  "reasoning": "Brief explanation here"
}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert project manager AI that makes intelligent deadline suggestions based on task complexity and project constraints."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 300
      });

      const aiResponse = JSON.parse(response.choices[0].message.content);
      const processingTime = Date.now() - startTime;

      // Save AI suggestion to database
      const suggestion = new AISuggestion({
        task: taskData._id,
        suggestionType: 'deadline',
        suggestion: {
          deadline: new Date(aiResponse.recommendedDeadline)
        },
        confidence: aiResponse.confidence,
        reasoning: aiResponse.reasoning,
        inputData: { taskData, projectContext },
        modelUsed: 'gpt-3.5-turbo',
        processingTime
      });

      await suggestion.save();

      return {
        recommendedDeadline: new Date(aiResponse.recommendedDeadline),
        confidence: aiResponse.confidence,
        reasoning: aiResponse.reasoning,
        suggestionId: suggestion._id
      };

    } catch (error) {
      console.error('AI Deadline Suggestion Error:', error);
      throw new Error('Failed to generate deadline suggestion');
    }
  }

  async suggestPriority(taskData, projectContext = {}) {
    const startTime = Date.now();
    
    try {
      // Fallback response if OpenAI is not configured
      if (!openai) {
        const processingTime = Date.now() - startTime;
        
        let recommendedPriority = 'medium';
        let reasoning = 'Standard priority based on task characteristics.';
        
        // Priority logic
        const daysUntilDeadline = taskData.deadline ? 
          (new Date(taskData.deadline) - new Date()) / (1000 * 60 * 60 * 24) : 30;
        
        if (daysUntilDeadline < 3 || projectContext.priority === 'high') {
          recommendedPriority = 'high';
          reasoning = 'High priority due to tight deadline or critical project importance.';
        } else if (daysUntilDeadline > 14 && (taskData.estimatedHours || 0) < 4) {
          recommendedPriority = 'low';
          reasoning = 'Low priority due to distant deadline and low complexity.';
        }
        
        // Save AI suggestion to database
        const suggestion = new AISuggestion({
          task: taskData._id,
          suggestionType: 'priority',
          suggestion: {
            priority: recommendedPriority
          },
          confidence: 80,
          reasoning,
          inputData: { taskData, projectContext },
          modelUsed: 'fallback-logic',
          processingTime
        });

        await suggestion.save();

        return {
          recommendedPriority,
          confidence: suggestion.confidence,
          reasoning: suggestion.reasoning,
          suggestionId: suggestion._id
        };
      }
      const prompt = `
You are an AI assistant for project management. Analyze the following task to suggest an optimal priority level.

TASK DETAILS:
- Title: ${taskData.title}
- Description: ${taskData.description}
- Complexity: ${taskData.complexity || 'moderate'}
- Estimated Hours: ${taskData.estimatedHours || 8}
- Deadline: ${new Date(taskData.deadline).toLocaleDateString()}

PROJECT CONTEXT:
- Project Priority: ${projectContext.priority || 'medium'}
- Project Deadline: ${projectContext.deadline ? new Date(projectContext.deadline).toLocaleDateString() : 'Not specified'}

Consider the following factors:
1. Task urgency based on deadline
2. Task complexity and dependencies
3. Project priority and business impact
4. Resource availability

Suggest an optimal priority level and provide:
1. The recommended priority (low, medium, high)
2. A confidence score (0-100)
3. A brief explanation

Respond in JSON format:
{
  "recommendedPriority": "medium",
  "confidence": 85,
  "reasoning": "Brief explanation here"
}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert project manager AI that makes intelligent priority suggestions based on task urgency, complexity, and business impact."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 300
      });

      const aiResponse = JSON.parse(response.choices[0].message.content);
      const processingTime = Date.now() - startTime;

      // Save AI suggestion to database
      const suggestion = new AISuggestion({
        task: taskData._id,
        suggestionType: 'priority',
        suggestion: {
          priority: aiResponse.recommendedPriority
        },
        confidence: aiResponse.confidence,
        reasoning: aiResponse.reasoning,
        inputData: { taskData, projectContext },
        modelUsed: 'gpt-3.5-turbo',
        processingTime
      });

      await suggestion.save();

      return {
        recommendedPriority: aiResponse.recommendedPriority,
        confidence: aiResponse.confidence,
        reasoning: aiResponse.reasoning,
        suggestionId: suggestion._id
      };

    } catch (error) {
      console.error('AI Priority Suggestion Error:', error);
      throw new Error('Failed to generate priority suggestion');
    }
  }

  async getAISuggestionStats() {
    try {
      const stats = await AISuggestion.aggregate([
        {
          $group: {
            _id: '$suggestionType',
            total: { $sum: 1 },
            accepted: {
              $sum: {
                $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0]
              }
            },
            avgConfidence: { $avg: '$confidence' },
            avgProcessingTime: { $avg: '$processingTime' }
          }
        }
      ]);

      return stats;
    } catch (error) {
      console.error('AI Stats Error:', error);
      throw new Error('Failed to get AI suggestion statistics');
    }
  }
}

module.exports = new AIService();