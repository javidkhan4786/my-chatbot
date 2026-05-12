import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.16.0/firebase-app.js';
import { getFirestore, collection, addDoc, getDocs } from 'https://www.gstatic.com/firebasejs/10.16.0/firebase-firestore.js';
import { FIREBASE_CONFIG as DEFAULT_FIREBASE_CONFIG } from './firebase-config.js';

let qaData = [];
let firebaseDb = null;
let firebaseInitialized = false;
const FIREBASE_CONFIG_KEY = 'chatbotFirebaseConfig';

function mergeQAData(items) {
    const existing = new Map(qaData.map(item => [item.question.toLowerCase(), item]));
    for (const item of items) {
        const key = item.question.toLowerCase();
        if (!existing.has(key)) {
            existing.set(key, item);
        }
    }
    qaData = Array.from(existing.values());
}

// Load Q&A data when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadFirebaseConfig();
    loadQAData();
});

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
 * Save a new question and answer to Firebase and update qaData
 */
async function saveQA() {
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

    const firebaseConfig = getFirebaseConfig();
    const newQA = { question, answer, createdAt: new Date().toISOString() };
    let savedOnline = false;

    if (firebaseConfig.autoSave) {
        if (isFirebaseConfigValid(firebaseConfig)) {
            const initialized = initializeFirebase(firebaseConfig);
            if (initialized) {
                savedOnline = await saveQAToFirebase(newQA);
            } else {
                addBotMessage('⚠️ Firebase initialization failed. Q&A will be saved locally only.');
            }
        } else {
            addBotMessage('⚠️ Firebase config is incomplete. Q&A will be saved locally only.');
        }
    }

    qaData.push(newQA);
    saveQAToStorage(newQA);
    if (savedOnline) {
        addBotMessage(`✅ Added new Q&A and saved it to Firebase! Question: "${question}"`);
    } else {
        addBotMessage(`✅ Added new Q&A locally. Enable Firebase to save online. Question: "${question}"`);
    }
    toggleAddQA();

    console.log('Current Q&A data:', qaData);
}

function getFirebaseConfig() {
    const apiKeyInput = document.getElementById('firebaseApiKey');
    const authDomainInput = document.getElementById('firebaseAuthDomain');
    const projectIdInput = document.getElementById('firebaseProjectId');
    const storageBucketInput = document.getElementById('firebaseStorageBucket');
    const messagingSenderIdInput = document.getElementById('firebaseMessagingSenderId');
    const appIdInput = document.getElementById('firebaseAppId');
    const autoSaveInput = document.getElementById('firebaseAutoSave');

    return {
        apiKey: apiKeyInput.value.trim() || DEFAULT_FIREBASE_CONFIG.apiKey,
        authDomain: authDomainInput.value.trim() || DEFAULT_FIREBASE_CONFIG.authDomain,
        projectId: projectIdInput.value.trim() || DEFAULT_FIREBASE_CONFIG.projectId,
        storageBucket: storageBucketInput.value.trim() || DEFAULT_FIREBASE_CONFIG.storageBucket,
        messagingSenderId: messagingSenderIdInput.value.trim() || DEFAULT_FIREBASE_CONFIG.messagingSenderId,
        appId: appIdInput.value.trim() || DEFAULT_FIREBASE_CONFIG.appId,
        autoSave: autoSaveInput.checked || DEFAULT_FIREBASE_CONFIG.autoSave
    };
}

function isFirebaseConfigValid(config) {
    return config.apiKey && config.authDomain && config.projectId && config.storageBucket && config.messagingSenderId && config.appId;
}

function initializeFirebase(config) {
    if (firebaseInitialized) {
        return true;
    }
    try {
        const app = initializeApp({
            apiKey: config.apiKey,
            authDomain: config.authDomain,
            projectId: config.projectId,
            storageBucket: config.storageBucket,
            messagingSenderId: config.messagingSenderId,
            appId: config.appId
        });
        firebaseDb = getFirestore(app);
        firebaseInitialized = true;
        saveFirebaseConfig(config);
        return true;
    } catch (error) {
        console.error('Firebase initialization error:', error);
        return false;
    }
}

async function saveQAToFirebase(qa) {
    if (!firebaseInitialized || !firebaseDb) {
        addBotMessage('⚠️ Firebase is not initialized.');
        return false;
    }

    try {
        await addDoc(collection(firebaseDb, 'qa'), qa);
        addBotMessage('✅ Saved new Q&A to Firebase!');
        return true;
    } catch (error) {
        console.error('Error saving Q&A to Firebase:', error);
        addBotMessage('⚠️ Firebase save failed. Check your config and Firestore rules.');
        return false;
    }
}

function saveFirebaseConfig(config) {
    localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
}

function loadFirebaseConfig() {
    try {
        const saved = localStorage.getItem(FIREBASE_CONFIG_KEY);
        const config = saved ? JSON.parse(saved) : DEFAULT_FIREBASE_CONFIG;

        document.getElementById('firebaseApiKey').value = config.apiKey || '';
        document.getElementById('firebaseAuthDomain').value = config.authDomain || '';
        document.getElementById('firebaseProjectId').value = config.projectId || '';
        document.getElementById('firebaseStorageBucket').value = config.storageBucket || '';
        document.getElementById('firebaseMessagingSenderId').value = config.messagingSenderId || '';
        document.getElementById('firebaseAppId').value = config.appId || '';
        document.getElementById('firebaseAutoSave').checked = config.autoSave !== false;
    } catch (error) {
        console.warn('Could not load saved Firebase config:', error);
    }
}

async function loadQAData() {
    const firebaseConfig = getFirebaseConfig();
    if (firebaseConfig.autoSave && isFirebaseConfigValid(firebaseConfig)) {
        const initialized = initializeFirebase(firebaseConfig);
        if (initialized) {
            await loadQADataFromFirebase();
            loadQADataFromStorage();
            return;
        }
    }

    try {
        const response = await fetch('qa-data.json');
        qaData = await response.json();
        console.log('Loaded Q&A data:', qaData);
        loadQADataFromStorage();
    } catch (error) {
        console.error('Error loading Q&A data:', error);
        addBotMessage('⚠️ Could not load Q&A data. Please check qa-data.json file.');
        loadQADataFromStorage();
    }
}

async function loadQADataFromFirebase() {
    try {
        const snapshot = await getDocs(collection(firebaseDb, 'qa'));
        qaData = snapshot.docs.map(doc => doc.data());
        console.log('Loaded Q&A data from Firebase:', qaData);
    } catch (error) {
        console.error('Error loading Firebase Q&A data:', error);
        addBotMessage('⚠️ Could not load Q&A data from Firebase. Check your config and Firestore rules.');
    }
}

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

function loadQADataFromStorage() {
    try {
        const savedQAs = JSON.parse(localStorage.getItem('savedQAs')) || [];
        if (savedQAs.length > 0) {
            mergeQAData(savedQAs);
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
