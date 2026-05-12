# 💬 Q&A Chatbot

A simple, lightweight chatbot built with HTML, CSS, and JavaScript that runs on GitHub Pages. Create your own chatbot by adding custom questions and answers in JSON format.

## Features

✨ **Easy to Use** - Just add your Q&A pairs to a JSON file  
🎨 **Fully Customizable** - Modify colors, styling, and layout  
⚡ **Fast & Lightweight** - No backend required, runs entirely in the browser  
🌐 **GitHub Pages Ready** - Free hosting with GitHub Pages  
📱 **Mobile Responsive** - Works on desktop, tablet, and mobile devices  
🔒 **Private** - No data collection or tracking  
➕ **Add Q&As Dynamically** - Add new questions and answers directly in the chatbot UI  
📥 **Download Your Data** - Export all Q&As (original + added) as a JSON file  
💾 **Session Storage** - New Q&As are saved in browser localStorage for the current session  

## Quick Start

### 1. Add Your Questions & Answers

Edit `qa-data.json` and add your own Q&A pairs:

```json
[
    {
        "question": "What is your name?",
        "answer": "I'm your helpful Q&A chatbot!"
    },
    {
        "question": "How can I help you?",
        "answer": "Ask me any question from my knowledge base."
    }
]
```

### 2. Add Q&As Dynamically (Optional)

You can now add new questions and answers directly in the chatbot:

1. Click the **➕ Add Q&A** button in the header
2. Enter your question and answer
3. Click **Save Q&A**
4. The chatbot will immediately recognize your new question
5. If you want, enter GitHub settings and token to auto-save the new Q&A to `qa-data.json`
6. Click **📥 Download** to export all Q&As (original + added) as a `qa-data.json` file
7. Update your repository with the downloaded file to keep your Q&As permanently

**Note:** New Q&As are saved in your browser's localStorage for the current session. To keep them permanently, download and update the `qa-data.json` file in your repository.

> To auto-save directly to GitHub, provide:
> - GitHub owner/user
> - Repository name
> - Branch (usually `main`)
> - Personal access token with `repo` permissions

### 3. Customize the Appearance (Optional)

- Edit `style.css` to change colors, fonts, and layouts
- Edit `index.html` to modify the structure
- Edit `script.js` to improve the matching algorithm

### 4. Deploy on GitHub Pages

1. Push your changes to GitHub
2. Go to your repository **Settings** → **Pages**
3. Set **Source** to `main` branch (root folder)
4. Save and wait for deployment
5. Your chatbot will be live at: `https://yourusername.github.io/my-chatbot/`

## File Structure

```
my-chatbot/
├── index.html        # Main HTML file
├── style.css         # Styling and layout
├── script.js         # Chatbot logic
├── qa-data.json      # Your questions and answers
└── README.md         # This file
```

## How It Works

1. **Keyword Matching** - The chatbot analyzes your question and finds similar questions in `qa-data.json`
2. **Similarity Scoring** - It uses a word-matching algorithm to find the best match
3. **Answer Retrieval** - If a good match is found, it returns the corresponding answer
4. **Fallback Message** - If no match is found, it suggests other topics

## Customization Guide

### Change Colors

In `style.css`, modify the gradient colors:

```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Add More Q&A Pairs

In `qa-data.json`:

```json
{
    "question": "Your question here?",
    "answer": "Your answer here."
}
```

### Improve Matching

Edit the `calculateSimilarity()` function in `script.js` to improve how the chatbot matches questions.

## Q&A Management Functions

The chatbot includes several functions to manage questions and answers:

### Available Functions

- **`toggleAddQA()`** - Show/hide the Add Q&A form
- **`saveQA()`** - Save a new question and answer to qaData and localStorage, and optionally push it to GitHub when auto-save is enabled
- **`downloadQA()`** - Download all Q&As (original + added) as a JSON file
- **`saveQAToStorage(qa)`** - Save a single Q&A pair to browser localStorage
- **`loadQADataFromStorage()`** - Load saved Q&As from localStorage on page load
- **`clearSavedQAs()`** - Clear all saved Q&As from localStorage

### Usage Example

These functions are automatically called when you use the UI buttons:
- Click **➕ Add Q&A** → calls `toggleAddQA()`
- Click **Save Q&A** in form → calls `saveQA()`
- Click **📥 Download** → calls `downloadQA()`

You can also call them directly from the browser console:
```javascript
// Add a new Q&A programmatically
saveQA();

// Download current data
downloadQA();

// Clear saved Q&As
clearSavedQAs();
```

## Tips for Better Results

- Add variations of common questions (e.g., "What is it?", "Tell me about it", "How does it work?")
- Keep answers concise and informative
- Use clear, simple language
- Include topic-specific keywords

## Privacy

- 🔒 All data stays in your browser
- No cookies or tracking used
- No server-side storage
- Completely private and anonymous

## Browser Support

- ✅ Chrome
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Mobile browsers

## License

This project is open source and free to use for any purpose.

## Example Use Cases

- 📚 FAQ pages
- 🏢 Customer support
- 🎓 Educational Q&A
- 📖 Knowledge bases
- 💼 Business information hub

## Need Help?

1. Check the browser console (F12) for errors
2. Validate your `qa-data.json` file (use [jsonlint.com](https://www.jsonlint.com/))
3. Make sure all files are in the same directory
4. Clear your browser cache and reload

Enjoy your chatbot! 🚀