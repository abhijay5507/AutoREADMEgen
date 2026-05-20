import React, { useState } from 'react';
import Markdown from 'react-markdown';

// --- Static Badge & License Lookup Maps ---
const BADGE_MAP = {
  'c#': 'https://img.shields.io/badge/C%23-%23239120.svg?style=flat&logo=c-sharp&logoColor=white',
  'unity': 'https://img.shields.io/badge/Unity-%23000000.svg?style=flat&logo=unity&logoColor=white',
  'c++': 'https://img.shields.io/badge/C%2B%2B-%2300599C.svg?style=flat&logo=c%2B%2B&logoColor=white',
  'sfml': 'https://img.shields.io/badge/SFML-%238CC445.svg?style=flat&logo=sfml&logoColor=white',
  'javascript': 'https://img.shields.io/badge/JavaScript-%23323330.svg?style=flat&logo=javascript&logoColor=%23F7DF1E',
  'react': 'https://img.shields.io/badge/React-%2320232a.svg?style=flat&logo=react&logoColor=%2361DAFB',
  'python': 'https://img.shields.io/badge/Python-%233776AB.svg?style=flat&logo=python&logoColor=white',
  'arduino': 'https://img.shields.io/badge/-Arduino-00979D?style=flat&logo=Arduino&logoColor=white',
  'html': 'https://img.shields.io/badge/HTML5-%23E34F26.svg?style=flat&logo=html5&logoColor=white',
  'css': 'https://img.shields.io/badge/CSS3-%231572B6.svg?style=flat&logo=css3&logoColor=white'
};

const LICENSE_MAP = {
  'MIT': '[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)\n\nThis project is licensed under the MIT License.',
  'Apache 2.0': '[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/LICENSE-2.0)\n\nThis project is licensed under the Apache 2.0 License.',
  'GPL v3': '[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)\n\nThis project is licensed under the GNU GPL v3 License.',
  'Unlicense': '[![License: Unlicense](https://img.shields.io/badge/license-Unlicense-blue.svg)](http://unlicense.org/)\n\nThis project is licensed under the Unlicense.'
};

export default function App() {
  const [mode, setMode] = useState('manual'); // 'manual' or 'github'

  // --- Workspace Parameter Input States ---
  const [magicPrompt, setMagicPrompt] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [repoSummary, setRepoSummary] = useState('');
  const [techStack, setTechStack] = useState('C#, Unity'); // Dynamic text input field
  const [license, setLicense] = useState('MIT'); // Dropdown selector state

  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [copied, setCopied] = useState(false);

  // --- Split Editor State ---
  const [isEditMode, setIsEditMode] = useState(false); // Toggles between Markdown Render & Raw Code Editor
  const [rawMarkdown, setRawMarkdown] = useState('Your AI-generated markdown documentation canvas will compile here...');

  // --- Helper: Fixed and Robust GitHub URL Parser ---
  const parseGitHubUrl = (url) => {
    try {
      let cleanUrl = url.trim();
      cleanUrl = cleanUrl.replace(/\/$/, "").replace(/\.git$/, "");
      const parts = cleanUrl.replace("https://github.com/", "").split("/");
      if (parts.length >= 2) return { owner: parts[0], repo: parts[1] };
    } catch (e) {
      console.error("Failed to parse GitHub URL:", e);
    }
    return null;
  };

  // --- Helper: Assemble Complete Markdown Document on Demand ---
  const assembleFinalMarkdown = (title, description, tree, features, installation) => {
    // 1. Compile Auto-detected Badges
    const badgeElements = techStack
      .split(',')
      .map(tech => tech.trim().toLowerCase())
      .filter(tech => BADGE_MAP[tech])
      .map(tech => `![${tech}](${BADGE_MAP[tech]})`)
      .join(' ');

    // 2. Compile Chosen License Content
    const licenseText = LICENSE_MAP[license] || '';

    // 3. Setup Layout Structural Tree Block
    const treeSection = tree ? `\n## 📂 Project Structure\n\`\`\`text\n${tree}\n\`\`\`\n` : '';

    return `
# ${title}

${badgeElements}

## 📝 Description
${description}
${treeSection}
## 🚀 Features
${features}

## ⚙️ Installation & Setup
\`\`\`bash
${installation}
\`\`\`

## 📄 License
${licenseText}
    `.trim();
  };

  // --- Helper: Fetch Codebase Context from GitHub + Auto Scan Stack ---
  const fetchGitHubContext = async (owner, repo) => {
    setLoadingStage('Analyzing repository configuration...');
    const repoInfoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
    if (!repoInfoRes.ok) throw new Error("Could not find GitHub repository. Make sure it is public.");
    const repoInfo = await repoInfoRes.json();
    const defaultBranch = repoInfo.default_branch || 'main';

    setLoadingStage('Scanning directory architecture...');
    const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`);
    if (!treeRes.ok) throw new Error("Could not read directory architecture tree.");
    const treeData = await treeRes.json();

    // --- AUTOMATIC TECH STACK DETECTOR ---
    const detectedTechs = new Set();
    treeData.tree.forEach(node => {
      const path = node.path.toLowerCase();
      if (path.endsWith('.cs')) { detectedTechs.add('C#'); detectedTechs.add('Unity'); }
      if (path.endsWith('.cpp') || path.endsWith('.h')) detectedTechs.add('C++');
      if (path.includes('sfml')) detectedTechs.add('SFML');
      if (path.endsWith('.jsx') || path.endsWith('.tsx')) { detectedTechs.add('React'); detectedTechs.add('JavaScript'); }
      if (path.endsWith('.py')) detectedTechs.add('Python');
      if (path.endsWith('.ino')) detectedTechs.add('Arduino');
      if (path.endsWith('.html')) detectedTechs.add('HTML');
      if (path.endsWith('.css')) detectedTechs.add('CSS');
    });

    if (detectedTechs.size > 0) {
      setTechStack(Array.from(detectedTechs).join(', '));
    }

    const criticalExtensions = ['.json', '.jsx', '.js', '.tsx', '.ts', '.cpp', '.h', '.cs', '.py', '.txt', '.sln', '.csproj', '.ino'];
    const ignoredKeywords = ['package-lock', 'yarn.lock', 'node_modules', '.git', 'dist', 'build', 'meta', '.vs', 'obj'];
    
    let concatenatedCodebaseContext = `Repository Structure Summary List:\n`;
    treeData.tree.forEach(node => {
      if (!ignoredKeywords.some(keyword => node.path.toLowerCase().includes(keyword))) {
        concatenatedCodebaseContext += `- ${node.path} (${node.type})\n`;
      }
    });

    const filePathsToFetch = treeData.tree
      .filter(node => node.type === 'blob')
      .filter(node => criticalExtensions.some(ext => node.path.toLowerCase().endsWith(ext)))
      .filter(node => !ignoredKeywords.some(keyword => node.path.toLowerCase().includes(keyword)))
      .slice(0, 6)
      .map(node => node.path);

    setLoadingStage(`Reading source file modules (${filePathsToFetch.length} files)...`);
    for (const path of filePathsToFetch) {
      try {
        const rawRes = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${path}`);
        if (rawRes.ok) {
          const content = await rawRes.text();
          concatenatedCodebaseContext += `\n--- File: ${path} ---\n${content.slice(0, 1200)}\n`;
        }
      } catch (err) {
        console.warn(`Skipped raw reading for: ${path}`, err);
      }
    }

    return concatenatedCodebaseContext;
  };

  // --- Core API Generation Engine ---
  const handleGenerateAI = async () => {
    let finalPromptContent = "";

    if (mode === 'manual') {
      if (!magicPrompt.trim()) return alert("Please type a description of your project first!");
      finalPromptContent = `Read this raw project description: "${magicPrompt}"`;
    } else {
      if (!githubUrl.trim()) return alert("Please input a valid GitHub repository URL!");
      const parsed = parseGitHubUrl(githubUrl);
      if (!parsed) return alert("Invalid GitHub URL format.");
      
      setLoading(true);
      try {
        const codebaseContext = await fetchGitHubContext(parsed.owner, parsed.repo);
        finalPromptContent = `
          The user provided this short summary note: "${repoSummary}"
          Here is the direct analysis of their codebase infrastructure, directory layout list, and key source file samples:
          
          ${codebaseContext}
        `;
      } catch (error) {
        console.error(error);
        alert(`GitHub Fetching Failure: ${error.message}`);
        setLoading(false);
        setLoadingStage('');
        return;
      }
    }

    setLoadingStage('Gemini is compiling documentation profiles...');
    setLoading(true);
    setCopied(false);
    
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are an expert GitHub README writer. 
                  Analyze this provided code architectural context data:
                  ${finalPromptContent}
        
                  Generate a complete, professional repository configuration setup. You MUST return ONLY a raw JSON object. Do not wrap it inside markdown layout blocks or structural code blocks. Use exactly these five keys:
                  - "title": A short, catchy, professional repository project title.
                  - "description": A highly informative 2-3 sentence summary explaining exactly what the codebase achieves.
                  - "tree": An elegant text-based ASCII directory tree chart illustrating the file organization based on the path summary list provided. Exclude dependency clutter like node_modules or build files. Use professional branches characters (├──, └──, │). Leave empty if no file structure data is present.
                  - "features": A clean markdown formatted bullet list detailing 3-5 main functional technical capabilities (use - for bullets).
                  - "installation": The terminal command strings needed to clone, establish environments, and execute it.`
                }
              ]
            }
          ]
        })
      });

      if (!response.ok) throw new Error(`Google API responded with status ${response.status}`);

      const data = await response.json();
      const responseText = data.candidates[0].content.parts[0].text;
      const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const aiData = JSON.parse(cleanJson);

      // Assemble JSON parameters together into client-side string layout state
      const finalCompiledText = assembleFinalMarkdown(
        aiData.title || "Untitled Project",
        aiData.description || "No description provided.",
        aiData.tree || "",
        aiData.features || "- Feature 1",
        aiData.installation || "npm install"
      );

      setRawMarkdown(finalCompiledText);
      setIsEditMode(false); // Reset back to clean preview view canvas

    } catch (error) {
      console.error("AI Generation Error:", error);
      alert("Something went wrong during generation. Check your developer tools console.");
    } finally {
      setLoading(false);
      setLoadingStage('');
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(rawMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([rawMarkdown], { type: 'text/markdown' });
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

      {/* MAIN CONTENT SPLIT LAYOUT */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 overflow-hidden">
        
        {/* LEFT CONFIGURATION PARAMETERS PANEL */}
        <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-xl flex flex-col space-y-5 overflow-y-auto">
          
          <div className="flex bg-gray-950 p-1 rounded-lg border border-gray-800">
            <button
              onClick={() => setMode('manual')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                mode === 'manual' ? 'bg-gray-800 text-white shadow' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              ✍️ Manual Prompt
            </button>
            <button
              onClick={() => setMode('github')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                mode === 'github' ? 'bg-gray-800 text-white shadow' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              🐙 GitHub Repo Analyzer
            </button>
          </div>

          {/* PROJECT METADATA ADAPTATIONS BLOCK */}
          <div className="bg-gray-950 border border-gray-800/80 rounded-lg p-4 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-purple-400 font-semibold">⚙️ Target Specifications</h3>
            
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs text-gray-400 font-medium">1. Core Tech Stack (Comma Separated)</label>
              <input 
                type="text"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="e.g., C#, Unity, React, C++"
                className="w-full p-2.5 bg-gray-900 border border-gray-800 rounded-md text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs"
              />
              <span className="text-[10px] text-gray-500 italic">GitHub Scanning will populate or update this block automatically.</span>
            </div>

            <div className="flex flex-col space-y-1.5">
              <label className="text-xs text-gray-400 font-medium">2. Repository Open Source License</label>
              <select
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                className="w-full p-2.5 bg-gray-900 border border-gray-800 rounded-md text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs text-left cursor-pointer"
              >
                <option value="MIT">MIT License</option>
                <option value="Apache 2.0">Apache 2.0 License</option>
                <option value="GPL v3">GNU GPL v3 License</option>
                <option value="Unlicense">The Unlicense</option>
              </select>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-start">
            {mode === 'manual' ? (
              <div className="flex-1 flex flex-col space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">Context Conceptual Summary</label>
                <textarea
                  value={magicPrompt}
                  onChange={(e) => setMagicPrompt(e.target.value)}
                  placeholder="Describe your application stack, features, and core layout elements..."
                  className="w-full flex-1 min-h-[180px] p-4 bg-gray-950 border border-gray-800 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-gray-400">Public Repo URL</label>
                  <input
                    type="text"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    className="w-full p-3 bg-gray-950 border border-gray-800 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-gray-400">One-Line Summary Note (Optional)</label>
                  <input
                    type="text"
                    value={repoSummary}
                    onChange={(e) => setRepoSummary(e.target.value)}
                    placeholder="e.g., A 2D game using SFML multimedia library"
                    className="w-full p-3 bg-gray-950 border border-gray-800 rounded-lg text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2">
            {loading && loadingStage && (
              <p className="text-xs font-mono text-purple-400 animate-pulse text-center">{loadingStage}</p>
            )}
            <button
              onClick={handleGenerateAI}
              disabled={loading}
              className={`w-full py-3 px-4 font-semibold rounded-lg text-white transition-all duration-200 shadow-md ${
                loading 
                  ? 'bg-purple-800/50 text-gray-400 cursor-not-allowed animate-pulse' 
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 active:scale-[0.98]'
              }`}
            >
              {loading ? '🔮 Processing Parameters...' : '✨ Run AI Documentation Engine'}
            </button>
          </div>
        </div>

        {/* RIGHT PANEL: DUAL-PANE INTERACTIVE SPLIT CANVAS */}
        <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-xl flex flex-col space-y-4 overflow-hidden">
          
          <div className="flex justify-between items-center border-b border-gray-800 pb-3">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-mono uppercase tracking-wider text-green-400 font-semibold">
                {isEditMode ? '✍️ Raw Markdown Editor' : '📄 Render Document Canvas'}
              </span>
              
              {/* INTERACTIVE TOGGLE BUTTON */}
              <button
                onClick={() => setIsEditMode(!isEditMode)}
                className="px-2.5 py-1 bg-gray-950 border border-gray-800 hover:border-gray-700 rounded text-xs font-mono text-purple-400 hover:text-purple-300 transition-colors"
              >
                {isEditMode ? '👁️ Switch to Preview' : '🛠️ Switch to Edit Mode'}
              </button>
            </div>
            
            <button
              onClick={handleCopyToClipboard}
              className="px-3 py-1 bg-gray-800 hover:bg-gray-700 text-xs font-mono border border-gray-700 rounded transition-colors text-gray-300"
            >
              {copied ? '✅ Copied!' : '📋 Copy Text'}
            </button>
          </div>

          {/* DYNAMIC CANVAS ROUTER CONDITIONAL PANEL */}
          <div className="flex-1 overflow-y-auto px-1">
            {isEditMode ? (
              <textarea
                value={rawMarkdown}
                onChange={(e) => setRawMarkdown(e.target.value)}
                className="w-full h-full p-4 bg-gray-950 border border-gray-800 rounded-lg text-gray-300 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none leading-relaxed"
              />
            ) : (
              <div className="prose prose-invert max-w-none space-y-4 custom-markdown-preview">
                <Markdown>{rawMarkdown}</Markdown>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-gray-800">
            <button
              onClick={handleDownload}
              className="w-full py-2.5 px-4 bg-gray-800 hover:bg-gray-700 text-green-400 border border-green-500/30 hover:border-green-400 rounded-lg font-mono text-sm transition-colors flex items-center justify-center space-x-2"
            >
              <span>💾 Download README.md File</span>
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}