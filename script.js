let qaData = [];

// Load Q&A data when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadQAData();
});

async function loadQAData() {
    try {
        const response = await fetch('qa-data.json');
        qaData = await response.json();
        console.log('Loaded Q&A data:', qaData);
        
        // Load any saved Q&As from localStorage
        loadQADataFromStorage();
    } catch (error) {
        console.error('Error loading Q&A data:', error);
        addBotMessage('⚠️ Could not load Q&A data. Please check qa-data.json file.');
    }
}

function sendMessage() {
    const userInput = document.getElementById('userInput');
    const message = userInput.value.trim();

    if (!message) return;

    // Add user message to chat
    addUserMessage(message);
    userInput.value = '';
    userInput.focus();

    // Get bot response
    setTimeout(() => {
        const response = getBotResponse(message);
        addBotMessage(response);
    }, 500);
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function getBotResponse(userQuestion) {
    if (qaData.length === 0) {
        return "Sorry, I don't have any Q&A data loaded yet. Please make sure qa-data.json is properly configured.";
    }

    // Normalize the input
    const normalizedQuestion = userQuestion.toLowerCase().trim();

    // First, try to find exact matches or very similar questions
    let bestMatch = null;
    let bestScore = 0;

    for (const qa of qaData) {
        const qaQuestion = qa.question.toLowerCase();
        const score = calculateSimilarity(normalizedQuestion, qaQuestion);

        if (score > bestScore) {
            bestScore = score;
            bestMatch = qa;
        }
    }

    // If we found a match with decent score (0.5 or higher), return the answer
    if (bestMatch && bestScore >= 0.5) {
        return bestMatch.answer;
    }

    // If no good match found, return a helpful message
    return "I'm not sure about that. Try asking me something else or rephrase your question. Available topics: " +
        qaData.slice(0, 3).map(qa => `"${qa.question}"`).join(', ') + "...";
}

// Simple similarity algorithm - checks for keyword matching
function calculateSimilarity(str1, str2) {
    // Exact match
    if (str1 === str2) {
        return 1;
    }

    // Split into words
    const words1 = str1.split(/\s+/);
    const words2 = str2.split(/\s+/);

    // Count matching words
    const matches = words1.filter(word => words2.includes(word)).length;
    const totalWords = Math.max(words1.length, words2.length);

    return matches / totalWords;
}

function addUserMessage(message) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = `<p>${escapeHtml(message)}</p>`;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addBotMessage(message) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    messageDiv.innerHTML = `<p>${escapeHtml(message)}</p>`;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function clearChat() {
    if (confirm('Are you sure you want to clear the chat?')) {
        document.getElementById('chatMessages').innerHTML = `
            <div class="message bot-message">
                <p>Hello! I'm your Q&A chatbot. Ask me anything from my knowledge base!</p>
            </div>
        `;
    }
}

// ==================== Q&A Management Functions ====================

/**
 * Toggle the Add Q&A form visibility
 */
function toggleAddQA() {
    const form = document.getElementById('addQAForm');
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
    
    // Clear form inputs
    if (form.style.display === 'block') {
        document.getElementById('newQuestion').value = '';
        document.getElementById('newAnswer').value = '';
        document.getElementById('newQuestion').focus();
    }
}

/**
 * Save a new question and answer to qaData and localStorage
 */
function saveQA() {
    const question = document.getElementById('newQuestion').value.trim();
    const answer = document.getElementById('newAnswer').value.trim();

    // Validation
    if (!question) {
        alert('Please enter a question');
        return;
    }
    if (!answer) {
        alert('Please enter an answer');
        return;
    }

    // Check for duplicates
    const isDuplicate = qaData.some(qa => qa.question.toLowerCase() === question.toLowerCase());
    if (isDuplicate) {
        alert('This question already exists!');
        return;
    }

    // Add to qaData
    const newQA = { question, answer };
    qaData.push(newQA);

    // Save to localStorage
    saveQAToStorage(newQA);

    // Update UI
    addBotMessage(`✅ Added new Q&A! Question: "${question}"`);
    toggleAddQA();

    console.log('Current Q&A data:', qaData);
}

/**
 * Save a single Q&A pair to localStorage
 */
function saveQAToStorage(qa) {
    try {
        const savedQAs = JSON.parse(localStorage.getItem('savedQAs')) || [];
        savedQAs.push(qa);
        localStorage.setItem('savedQAs', JSON.stringify(savedQAs));
        console.log('Saved to localStorage:', qa);
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

/**
 * Load Q&A data from localStorage and merge with qaData
 */
function loadQADataFromStorage() {
    try {
        const savedQAs = JSON.parse(localStorage.getItem('savedQAs')) || [];
        if (savedQAs.length > 0) {
            qaData = [...qaData, ...savedQAs];
            console.log('Loaded saved Q&As from localStorage:', savedQAs);
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
    }
}

/**
 * Download the current Q&A data as a JSON file (qa-data.json)
 */
function downloadQA() {
    try {
        const dataStr = JSON.stringify(qaData, null, 4);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'qa-data.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        addBotMessage('📥 Downloaded qa-data.json with ' + qaData.length + ' Q&A pairs. Update your repository to use the new data.');
    } catch (error) {
        console.error('Error downloading Q&A data:', error);
        alert('Error downloading file. Check console for details.');
    }
}

/**
 * Clear all saved Q&As from localStorage
 */
function clearSavedQAs() {
    if (confirm('Clear all saved Q&As? (This only clears what you added in this session)')) {
        localStorage.removeItem('savedQAs');
        addBotMessage('🗑️ Cleared all saved Q&As from this session.');
    }
}

// Helper function to escape HTML special characters
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
