// Form submission and prediction
document.getElementById('predictionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Collect form data
    const formData = {
        age: parseFloat(document.getElementById('age').value),
        pregnancies: parseFloat(document.getElementById('pregnancies').value),
        glucose: parseFloat(document.getElementById('glucose').value),
        blood_pressure: parseFloat(document.getElementById('blood_pressure').value),
        skin_thickness: parseFloat(document.getElementById('skin_thickness').value),
        insulin: parseFloat(document.getElementById('insulin').value),
        bmi: parseFloat(document.getElementById('bmi').value),
        dpf: parseFloat(document.getElementById('dpf').value)
    };

    // Validate inputs
    if (!validateInputs(formData)) {
        showError('Please fill in all fields with valid values.');
        return;
    }

    // Send to backend
    try {
        const response = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const result = await response.json();
        displayResult(result);
    } catch (error) {
        showError(`Prediction failed: ${error.message}. Make sure the backend server is running on http://localhost:5000`);
    }
});

// Validate form inputs
function validateInputs(data) {
    for (let key in data) {
        if (isNaN(data[key]) || data[key] === null || data[key] === '') {
            return false;
        }
    }
    return true;
}

// Display prediction result
function displayResult(result) {
    const resultSection = document.getElementById('resultSection');
    const resultCard = document.getElementById('resultCard');
    const riskIndicator = document.getElementById('riskIndicator');
    const resultTitle = document.getElementById('resultTitle');
    const resultMessage = document.getElementById('resultMessage');
    const probability = document.getElementById('probability');
    const riskLevel = document.getElementById('riskLevel');

    // Clear previous error
    document.getElementById('errorMessage').classList.remove('show');

    // Format probability as percentage
    const probPercentage = (result.probability * 100).toFixed(1);

    // Set risk level styling
    let riskClass = 'low';
    let riskText = 'Low Risk';
    let emoji = '✓';
    let titleText = 'Low Diabetes Risk';
    let messageText = `Based on the provided health indicators, the predicted probability of diabetes is ${probPercentage}%. This indicates a low risk level. Continue with regular health monitoring and healthy lifestyle practices.`;

    if (result.probability > 0.7) {
        riskClass = 'high';
        riskText = 'High Risk';
        emoji = '⚠';
        titleText = 'High Diabetes Risk';
        messageText = `Based on the provided health indicators, the predicted probability of diabetes is ${probPercentage}%. This indicates a HIGH risk level. We strongly recommend consulting with a healthcare professional for further evaluation and personalized medical advice.`;
    } else if (result.probability > 0.4) {
        riskClass = 'medium';
        riskText = 'Medium Risk';
        emoji = '⚡';
        titleText = 'Medium Diabetes Risk';
        messageText = `Based on the provided health indicators, the predicted probability of diabetes is ${probPercentage}%. This indicates a MEDIUM risk level. Consider scheduling a consultation with your healthcare provider to discuss preventive measures and monitoring.`;
    }

    // Update result card
    riskIndicator.className = `risk-indicator ${riskClass}`;
    riskIndicator.textContent = emoji;
    resultTitle.textContent = titleText;
    resultMessage.textContent = messageText;
    probability.textContent = `${probPercentage}%`;
    riskLevel.textContent = riskText;

    // Show result section
    resultSection.classList.remove('hidden');

    // Scroll to result
    setTimeout(() => {
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// Show error message
function showError(message) {
    const errorDiv = document.getElementById('errorMessage') || createErrorElement();
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
    setTimeout(() => {
        errorDiv.classList.remove('show');
    }, 5000);
}

// Create error element if it doesn't exist
function createErrorElement() {
    const errorDiv = document.createElement('div');
    errorDiv.id = 'errorMessage';
    errorDiv.className = 'error-message';
    document.querySelector('.form-actions').insertAdjacentElement('beforebegin', errorDiv);
    return errorDiv;
}

// Initialize error element
document.addEventListener('DOMContentLoaded', () => {
    createErrorElement();
});
