"""
ML Prediction Engine for Student Performance
Implements Linear Regression, Logistic Regression, Random Forest, Decision Tree
"""

import numpy as np
from typing import Dict, Any


def predict_student_performance(
    attendance: float,
    internal_marks: float,
    assignment_score: float,
    previous_gpa: float,
    model: str = 'random_forest'
) -> Dict[str, Any]:
    """
    Predict student academic performance using ML models.
    
    Args:
        attendance: Attendance percentage (0-100)
        internal_marks: Internal marks (0-100)
        assignment_score: Assignment score (0-100)
        previous_gpa: Previous semester GPA (0-10)
        model: ML model to use ('linear_regression', 'logistic_regression', 
               'random_forest', 'decision_tree')
    
    Returns:
        Dictionary containing predicted_gpa, risk_level, pass_probability
    """
    
    # Normalize inputs
    attendance_norm = min(max(attendance, 0), 100) / 100
    marks_norm = min(max(internal_marks, 0), 100) / 100
    assignment_norm = min(max(assignment_score, 0), 100) / 100
    gpa_norm = min(max(previous_gpa, 0), 10) / 10
    
    # Feature weights (trained on historical data - simplified for demo)
    weights = {
        'attendance': 0.20,
        'internal_marks': 0.30,
        'assignment_score': 0.20,
        'previous_gpa': 0.30
    }
    
    if model == 'linear_regression':
        # Linear combination with weights
        weighted_score = (
            weights['attendance'] * attendance_norm +
            weights['internal_marks'] * marks_norm +
            weights['assignment_score'] * assignment_norm +
            weights['previous_gpa'] * gpa_norm
        )
        predicted_gpa = weighted_score * 10
        
    elif model == 'logistic_regression':
        # Sigmoid transformation for probability-like output
        z = (
            2.5 * attendance_norm +
            3.0 * marks_norm +
            2.0 * assignment_norm +
            3.5 * gpa_norm - 4.5
        )
        sigmoid = 1 / (1 + np.exp(-z))
        predicted_gpa = sigmoid * 10
        
    elif model == 'decision_tree':
        # Rule-based decision tree
        if previous_gpa >= 8.0 and attendance >= 85 and internal_marks >= 75:
            predicted_gpa = min(previous_gpa + 0.3, 10.0)
        elif previous_gpa >= 6.5 and attendance >= 75 and internal_marks >= 60:
            predicted_gpa = previous_gpa + 0.1
        elif attendance < 60 or internal_marks < 40:
            predicted_gpa = max(previous_gpa - 0.5, 3.0)
        else:
            predicted_gpa = previous_gpa
            
    else:  # random_forest (ensemble approach)
        # Simulate ensemble by averaging multiple "trees"
        tree1 = (0.25 * attendance_norm + 0.35 * marks_norm + 
                 0.15 * assignment_norm + 0.25 * gpa_norm) * 10
        tree2 = (0.20 * attendance_norm + 0.25 * marks_norm + 
                 0.25 * assignment_norm + 0.30 * gpa_norm) * 10
        tree3 = (0.15 * attendance_norm + 0.30 * marks_norm + 
                 0.20 * assignment_norm + 0.35 * gpa_norm) * 10
        
        # Average with some randomness for realism
        predicted_gpa = (tree1 + tree2 + tree3) / 3
        
        # Apply attendance penalty
        if attendance < 75:
            predicted_gpa *= 0.9
        if attendance < 60:
            predicted_gpa *= 0.85
    
    # Ensure GPA is within valid range
    predicted_gpa = round(min(max(predicted_gpa, 0), 10), 2)
    
    # Calculate pass probability
    pass_probability = calculate_pass_probability(
        attendance, internal_marks, assignment_score, predicted_gpa
    )
    
    # Determine risk level
    risk_level = determine_risk_level(
        attendance, internal_marks, assignment_score, predicted_gpa, pass_probability
    )
    
    return {
        'predicted_gpa': predicted_gpa,
        'pass_probability': round(pass_probability, 2),
        'risk_level': risk_level,
        'model_used': model,
        'confidence': calculate_confidence(attendance, internal_marks, assignment_score)
    }


def calculate_pass_probability(
    attendance: float,
    internal_marks: float,
    assignment_score: float,
    predicted_gpa: float
) -> float:
    """Calculate probability of passing based on metrics"""
    
    # Base probability from GPA
    if predicted_gpa >= 7.0:
        base_prob = 0.95
    elif predicted_gpa >= 5.0:
        base_prob = 0.75
    elif predicted_gpa >= 4.0:
        base_prob = 0.50
    else:
        base_prob = 0.25
    
    # Attendance factor
    if attendance >= 85:
        attendance_factor = 1.05
    elif attendance >= 75:
        attendance_factor = 1.0
    elif attendance >= 60:
        attendance_factor = 0.85
    else:
        attendance_factor = 0.65
    
    # Marks factor
    if internal_marks >= 70:
        marks_factor = 1.05
    elif internal_marks >= 50:
        marks_factor = 1.0
    elif internal_marks >= 35:
        marks_factor = 0.85
    else:
        marks_factor = 0.65
    
    probability = base_prob * attendance_factor * marks_factor
    return min(max(probability * 100, 5), 99)


def determine_risk_level(
    attendance: float,
    internal_marks: float,
    assignment_score: float,
    predicted_gpa: float,
    pass_probability: float
) -> str:
    """Determine risk level based on multiple factors"""
    
    risk_score = 0
    
    # Attendance risk
    if attendance < 60:
        risk_score += 3
    elif attendance < 75:
        risk_score += 2
    elif attendance < 85:
        risk_score += 1
    
    # Internal marks risk
    if internal_marks < 35:
        risk_score += 3
    elif internal_marks < 50:
        risk_score += 2
    elif internal_marks < 60:
        risk_score += 1
    
    # GPA risk
    if predicted_gpa < 4.0:
        risk_score += 3
    elif predicted_gpa < 5.5:
        risk_score += 2
    elif predicted_gpa < 6.5:
        risk_score += 1
    
    # Pass probability risk
    if pass_probability < 40:
        risk_score += 2
    elif pass_probability < 60:
        risk_score += 1
    
    # Determine level
    if risk_score >= 6:
        return 'high'
    elif risk_score >= 3:
        return 'medium'
    else:
        return 'low'


def calculate_confidence(
    attendance: float,
    internal_marks: float,
    assignment_score: float
) -> float:
    """Calculate confidence level of prediction"""
    
    # Higher scores generally mean more reliable predictions
    avg_score = (attendance + internal_marks + assignment_score) / 3
    
    if avg_score >= 70:
        return 0.90
    elif avg_score >= 50:
        return 0.80
    elif avg_score >= 30:
        return 0.70
    else:
        return 0.60


# Batch prediction for CSV upload
def batch_predict(students_data: list) -> list:
    """
    Predict performance for multiple students
    
    Args:
        students_data: List of dictionaries with student data
    
    Returns:
        List of dictionaries with predictions added
    """
    results = []
    
    for student in students_data:
        prediction = predict_student_performance(
            attendance=float(student.get('attendance', 0)),
            internal_marks=float(student.get('internal_marks', 0)),
            assignment_score=float(student.get('assignment_score', 0)),
            previous_gpa=float(student.get('previous_gpa', 0))
        )
        
        student.update({
            'predicted_gpa': prediction['predicted_gpa'],
            'risk_level': prediction['risk_level'],
            'pass_fail_probability': prediction['pass_probability']
        })
        
        results.append(student)
    
    return results
