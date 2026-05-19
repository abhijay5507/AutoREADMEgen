import React, { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY, {
  baseUrl: "https://generativelanguage.googleapis.com/v1"
});
console.log("API Key loaded:", import.meta.env.VITE_GEMINI_API_KEY ? "Yes" : "No");

export default function App() {
  // 1. App State
  const [magicPrompt, setMagicPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Generated README Sections State
  const [projectTitle, setProjectTitle] = useState('Your Project Title');
  const [description, setDescription] = useState('Your AI-generated description will appear here...');
  const [installation, setInstallation] = useState('npm install');
  const [features, setFeatures] = useState('- Feature 1\n- Feature 2');

  // 2. The AI Generation Engine
  const handleGenerateAI = async () => {
    if (!magicPrompt.trim()) return alert("Please type a description of your project first!");
    setLoading(true);
    
    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash" 
      });
      const promptInstruction = `
        You are an expert GitHub README writer. Read this raw project description: "${magicPrompt}"
        
        Generate a professional README setup. You MUST return ONLY a raw JSON object. Do not wrap it in markdown formatting or code blocks. Use exactly these four keys:
        - "title": A short, catchy, professional project title.
        - "description": A 2-3 sentence professional summary of what it does.
        - "features": A clean markdown bulleted list of 3-5 main features (use - for bullets).
        - "installation": The terminal commands needed to run it (e.g., npm install \\n npm run dev).
      `;

      const result = await model.generateContent(promptInstruction);
      const responseText = result.response.text();
      const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const aiData = JSON.parse(cleanJson);

      setProjectTitle(aiData.title || "Untitled Project");
      setDescription(aiData.description || "No description provided.");
      setFeatures(aiData.features || "- Feature 1");
      setInstallation(aiData.installation || "npm install");
    } catch (error) {
      console.error("AI Generation Error:", error);
      alert("Oops! Something went wrong. Check your terminal or make sure your API key is correct.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Download Markdown Function
  const handleDownload = () => {
    const markdownContent = `
# ${projectTitle}

## Description
${description}

## Features
${features}

## Installation
\`\`\`bash
${installation}
\`\`\`
    `.trim();

    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'README.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col font-sans">
      
      {/* HEADER */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          ✨ AI-Powered README Generator
        </h1>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 overflow-hidden">
        
        {/* LEFT PANEL */}
        <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-xl flex flex-col space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-white mb-1">Describe Your App</h2>
            <p className="text-sm text-gray-400">Type a simple sentence about what your project does.</p>
          </div>

          <div className="flex-1 flex flex-col space-y-2">
            <textarea
              value={magicPrompt}
              onChange={(e) => setMagicPrompt(e.target.value)}
              placeholder="e.g., I built a survival horror 3D game using Unity..."
              className="w-full flex-1 min-h-[150px] p-4 bg-gray-950 border border-gray-800 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
            />
          </div>

          <button
            onClick={handleGenerateAI}
            disabled={loading}
            className={`w-full py-3 px-4 font-semibold rounded-lg text-white transition-all duration-200 shadow-md ${
              loading 
                ? 'bg-purple-800/50 text-gray-400 cursor-not-allowed animate-pulse' 
                : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 active:scale-[0.98]'
            }`}
          >
            {loading ? '🔮 Gemini AI is thinking...' : '✨ Generate Smart README'}
          </button>
        </div>

        {/* RIGHT PANEL */}
        <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-xl flex flex-col space-y-4 overflow-y-auto">
          <div className="flex justify-between items-center border-b border-gray-800 pb-3">
            <h2 className="text-sm font-mono uppercase tracking-wider text-green-400 font-semibold">
              📄 Live README.md Preview
            </h2>
          </div>

          <div className="space-y-6 font-sans text-gray-300 flex-1">
            <div>
              <h1 className="text-3xl font-extrabold text-white mt-1 border-b border-gray-800 pb-2">{projectTitle}</h1>
            </div>
            <div>
              <p className="mt-1 text-gray-300 pl-1 leading-relaxed">{description}</p>
            </div>
            <div>
              <pre className="mt-1 pl-1 font-sans text-gray-300 whitespace-pre-wrap leading-relaxed">{features}</pre>
            </div>
            <div>
              <div className="mt-2 bg-gray-950 border border-gray-800/80 rounded-md p-3 font-mono text-sm text-blue-400 overflow-x-auto">
                <span className="text-gray-600 select-none mr-2">$</span>{installation}
              </div>
            </div>
          </div>

          {/* DOWNLOAD BUTTON (Properly placed at the bottom of the right panel) */}
          <div className="pt-6 mt-4 border-t border-gray-800">
            <button
              onClick={handleDownload}
              className="w-full py-2 px-4 bg-gray-800 hover:bg-gray-700 text-green-400 border border-green-500/30 hover:border-green-400 rounded-lg font-mono text-sm transition-colors flex items-center justify-center space-x-2"
            >
              <span>💾 Download README.md</span>
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}