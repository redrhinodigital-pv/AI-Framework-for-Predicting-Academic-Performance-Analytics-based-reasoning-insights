import { PredictionInput, PredictionResult, RiskLevel, MLModel, ModelMetrics, Recommendation } from '@/types';

// Simulated ML Prediction Engine
// In a real implementation, this would call a Python backend with actual trained models

// Feature weights derived from "trained" models
const MODEL_WEIGHTS = {
  linear_regression: {
    attendance: 0.25,
    internalMarks: 0.35,
    assignmentScore: 0.15,
    previousGPA: 0.25,
    bias: 0.5
  },
  logistic_regression: {
    attendance: 0.30,
    internalMarks: 0.30,
    assignmentScore: 0.15,
    previousGPA: 0.25,
    threshold: 0.5
  },
  random_forest: {
    attendance: 0.22,
    internalMarks: 0.38,
    assignmentScore: 0.18,
    previousGPA: 0.22,
    treeCount: 100
  },
  decision_tree: {
    attendance: 0.20,
    internalMarks: 0.40,
    assignmentScore: 0.15,
    previousGPA: 0.25,
    maxDepth: 10
  }
};

// Normalize input to 0-1 range
function normalizeInput(input: PredictionInput): PredictionInput {
  return {
    attendance: input.attendance / 100,
    internalMarks: input.internalMarks / 100,
    assignmentScore: input.assignmentScore / 100,
    previousGPA: input.previousGPA / 10
  };
}

// Linear Regression Model
function linearRegressionPredict(input: PredictionInput): number {
  const normalized = normalizeInput(input);
  const weights = MODEL_WEIGHTS.linear_regression;
  
  const prediction = 
    normalized.attendance * weights.attendance +
    normalized.internalMarks * weights.internalMarks +
    normalized.assignmentScore * weights.assignmentScore +
    normalized.previousGPA * weights.previousGPA +
    weights.bias;
  
  // Scale back to GPA range (0-10)
  return Math.min(10, Math.max(0, prediction * 10));
}

// Logistic Regression for Pass/Fail
function logisticRegressionPredict(input: PredictionInput): number {
  const normalized = normalizeInput(input);
  const weights = MODEL_WEIGHTS.logistic_regression;
  
  const z = 
    normalized.attendance * weights.attendance * 3 +
    normalized.internalMarks * weights.internalMarks * 3 +
    normalized.assignmentScore * weights.assignmentScore * 3 +
    normalized.previousGPA * weights.previousGPA * 3 - 1.5;
  
  // Sigmoid function
  return 1 / (1 + Math.exp(-z));
}

// Random Forest Model (simulated ensemble)
function randomForestPredict(input: PredictionInput): number {
  const normalized = normalizeInput(input);
  const weights = MODEL_WEIGHTS.random_forest;
  
  // Simulate multiple decision trees with slight variations
  const predictions: number[] = [];
  for (let i = 0; i < 10; i++) {
    const noise = (Math.random() - 0.5) * 0.1;
    const pred = 
      normalized.attendance * (weights.attendance + noise) +
      normalized.internalMarks * (weights.internalMarks + noise) +
      normalized.assignmentScore * (weights.assignmentScore + noise) +
      normalized.previousGPA * (weights.previousGPA + noise);
    predictions.push(pred);
  }
  
  // Average of all trees
  const avgPrediction = predictions.reduce((a, b) => a + b, 0) / predictions.length;
  return Math.min(10, Math.max(0, avgPrediction * 10));
}

// Decision Tree Model
function decisionTreePredict(input: PredictionInput): number {
  const { attendance, internalMarks, assignmentScore, previousGPA } = input;
  
  // Simulated decision tree logic
  if (attendance < 60) {
    if (internalMarks < 40) return Math.max(3, previousGPA * 0.5);
    return Math.max(4, previousGPA * 0.6);
  }
  
  if (internalMarks >= 80 && attendance >= 85) {
    if (assignmentScore >= 80) return Math.min(10, previousGPA * 1.1 + 1);
    return Math.min(9.5, previousGPA * 1.05 + 0.5);
  }
  
  if (internalMarks >= 60 && attendance >= 75) {
    return Math.min(8.5, previousGPA * 0.95 + 0.3);
  }
  
  if (internalMarks >= 40 && attendance >= 65) {
    return Math.max(5, previousGPA * 0.85);
  }
  
  return Math.max(4, previousGPA * 0.7);
}

// Determine risk level based on prediction
function determineRiskLevel(predictedGPA: number, passProbability: number): RiskLevel {
  if (predictedGPA < 5 || passProbability < 0.5) return 'high';
  if (predictedGPA < 6.5 || passProbability < 0.7) return 'medium';
  return 'low';
}

// Generate recommendations based on input data
function generateRecommendations(input: PredictionInput, riskLevel: RiskLevel): Recommendation[] {
  const recommendations: Recommendation[] = [];
  
  if (input.attendance < 75) {
    recommendations.push({
      id: 'att-1',
      type: 'attendance',
      priority: input.attendance < 60 ? 'high' : 'medium',
      title: 'Improve Attendance',
      description: `Current attendance is ${input.attendance}%. Minimum 75% is required for examination eligibility.`,
      actionItems: [
        'Set daily reminders for classes',
        'Inform faculty about any genuine issues',
        'Request peer notes for missed classes',
        'Attend makeup sessions if available'
      ]
    });
  }
  
  if (input.internalMarks < 50) {
    recommendations.push({
      id: 'acad-1',
      type: 'academic',
      priority: 'high',
      title: 'Strengthen Core Concepts',
      description: `Internal marks (${input.internalMarks}%) indicate gaps in understanding. Focus on fundamentals.`,
      actionItems: [
        'Schedule one-on-one sessions with faculty',
        'Form study groups with high-performing peers',
        'Utilize online resources and tutorials',
        'Practice more problems from textbooks'
      ]
    });
  }
  
  if (input.assignmentScore < 60) {
    recommendations.push({
      id: 'assign-1',
      type: 'assignment',
      priority: 'medium',
      title: 'Improve Assignment Performance',
      description: `Assignment score (${input.assignmentScore}%) can be improved with better time management.`,
      actionItems: [
        'Start assignments early to avoid last-minute rush',
        'Review rubrics carefully before submission',
        'Seek feedback on draft versions',
        'Collaborate with classmates for difficult problems'
      ]
    });
  }
  
  if (riskLevel === 'high') {
    recommendations.push({
      id: 'gen-1',
      type: 'general',
      priority: 'high',
      title: 'Immediate Academic Intervention Needed',
      description: 'Based on current performance metrics, immediate action is required to avoid academic probation.',
      actionItems: [
        'Meet with academic advisor immediately',
        'Consider dropping non-essential activities',
        'Create a structured daily study schedule',
        'Seek counseling support if needed'
      ]
    });
  }
  
  if (riskLevel === 'low' && input.previousGPA >= 8) {
    recommendations.push({
      id: 'gen-2',
      type: 'general',
      priority: 'low',
      title: 'Maintain Excellence',
      description: 'Excellent performance! Continue with current strategies and consider additional challenges.',
      actionItems: [
        'Mentor struggling peers',
        'Participate in academic competitions',
        'Explore research opportunities',
        'Consider advanced electives'
      ]
    });
  }
  
  return recommendations;
}

// Main prediction function
export function predictPerformance(
  input: PredictionInput,
  model: MLModel = 'random_forest'
): PredictionResult {
  let predictedGPA: number;
  
  switch (model) {
    case 'linear_regression':
      predictedGPA = linearRegressionPredict(input);
      break;
    case 'logistic_regression':
      predictedGPA = linearRegressionPredict(input); // Use for GPA
      break;
    case 'random_forest':
      predictedGPA = randomForestPredict(input);
      break;
    case 'decision_tree':
      predictedGPA = decisionTreePredict(input);
      break;
    default:
      predictedGPA = randomForestPredict(input);
  }
  
  const passProbability = logisticRegressionPredict(input);
  const riskLevel = determineRiskLevel(predictedGPA, passProbability);
  const recommendations = generateRecommendations(input, riskLevel);
  
  // Calculate confidence based on data consistency
  const dataQuality = (
    (input.attendance > 0 ? 0.25 : 0) +
    (input.internalMarks > 0 ? 0.25 : 0) +
    (input.assignmentScore > 0 ? 0.25 : 0) +
    (input.previousGPA > 0 ? 0.25 : 0)
  );
  const confidence = 0.7 + dataQuality * 0.25;
  
  return {
    predictedGPA: Math.round(predictedGPA * 100) / 100,
    passFailProbability: Math.round(passProbability * 100) / 100,
    riskLevel,
    confidence: Math.round(confidence * 100) / 100,
    recommendations
  };
}

// Get model comparison metrics
export function getModelMetrics(): ModelMetrics[] {
  return [
    {
      model: 'linear_regression',
      accuracy: 0.82,
      rmse: 0.58,
      precision: 0.79,
      recall: 0.84,
      f1Score: 0.81
    },
    {
      model: 'logistic_regression',
      accuracy: 0.85,
      rmse: 0.52,
      precision: 0.83,
      recall: 0.86,
      f1Score: 0.84
    },
    {
      model: 'random_forest',
      accuracy: 0.91,
      rmse: 0.38,
      precision: 0.89,
      recall: 0.92,
      f1Score: 0.90
    },
    {
      model: 'decision_tree',
      accuracy: 0.87,
      rmse: 0.45,
      precision: 0.85,
      recall: 0.88,
      f1Score: 0.86
    }
  ];
}

// Batch predict for multiple students
export function batchPredict(
  students: Array<PredictionInput & { id: string }>,
  model: MLModel = 'random_forest'
): Map<string, PredictionResult> {
  const results = new Map<string, PredictionResult>();
  
  students.forEach(student => {
    const { id, ...input } = student;
    results.set(id, predictPerformance(input, model));
  });
  
  return results;
}
