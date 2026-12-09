import { useState } from 'react';
import Markdown from 'react-markdown';

const BADGE_MAP = {
  'c#': 'https://img.shields.io/badge/C%23-%23239120.svg?style=flat&logo=c-sharp&logoColor=white',
  'unity': 'https://img.shields.io/badge/Unity-%23000000.svg?style=flat&logo=unity&logoColor=white',
  'c++': 'https://img.shields.io/badge/C%2B%2B-%2300599C.svg?style=flat&logo=c%2B%2B&logoColor=white',
  'sfml': 'https://img.shields.io/badge/SFML-%238CC445.svg?style=flat&logo=sfml&logoColor=white',
  'javascript': 'https://img.shields.io/badge/JavaScript-%23323330.svg?style=flat&logo=javascript&logoColor=%23F7DF1E',
  'typescript': 'https://img.shields.io/badge/TypeScript-%23007ACC.svg?style=flat&logo=typescript&logoColor=white',
  'react': 'https://img.shields.io/badge/React-%2320232a.svg?style=flat&logo=react&logoColor=%2361DAFB',
  'next.js': 'https://img.shields.io/badge/Next.js-black?style=flat&logo=next.js&logoColor=white',
  'vue': 'https://img.shields.io/badge/Vue.js-%2335495e.svg?style=flat&logo=vuedotjs&logoColor=%234FC08D',
  'node.js': 'https://img.shields.io/badge/Node.js-6DA55F?style=flat&logo=node.js&logoColor=white',
  'python': 'https://img.shields.io/badge/Python-%233776AB.svg?style=flat&logo=python&logoColor=white',
  'fastapi': 'https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white',
  'django': 'https://img.shields.io/badge/Django-%23092E20.svg?style=flat&logo=django&logoColor=white',
  'flask': 'https://img.shields.io/badge/Flask-%23000.svg?style=flat&logo=flask&logoColor=white',
  'arduino': 'https://img.shields.io/badge/-Arduino-00979D?style=flat&logo=Arduino&logoColor=white',
  'html': 'https://img.shields.io/badge/HTML5-%23E34F26.svg?style=flat&logo=html5&logoColor=white',
  'css': 'https://img.shields.io/badge/CSS3-%231572B6.svg?style=flat&logo=css3&logoColor=white',
  'tailwind css': 'https://img.shields.io/badge/Tailwind%20CSS-%2338B2AC.svg?style=flat&logo=tailwind-css&logoColor=white',
  'vite': 'https://img.shields.io/badge/Vite-%23646CFF.svg?style=flat&logo=vite&logoColor=white',
  'docker': 'https://img.shields.io/badge/Docker-%230db7ed.svg?style=flat&logo=docker&logoColor=white',
  'go': 'https://img.shields.io/badge/Go-%2300ADD8.svg?style=flat&logo=go&logoColor=white',
  'rust': 'https://img.shields.io/badge/Rust-%23000000.svg?style=flat&logo=rust&logoColor=white',
  'java': 'https://img.shields.io/badge/Java-%23ED8B00.svg?style=flat&logo=openjdk&logoColor=white',
};

const LICENSE_MAP = {
  'MIT': '[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)\n\nThis project is licensed under the MIT License.',
  'Apache 2.0': '[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/LICENSE-2.0)\n\nThis project is licensed under the Apache 2.0 License.',
  'GPL v3': '[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)\n\nThis project is licensed under the GNU GPL v3 License.',
  'Unlicense': '[![License: Unlicense](https://img.shields.io/badge/license-Unlicense-blue.svg)](http://unlicense.org/)\n\nThis project is licensed under the Unlicense.',
};

const IGNORED_PATH_KEYWORDS = [
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'node_modules',
  '.git/',
  'dist/',
  'build/',
  '.meta',
  '.vs/',
  'obj/',
  '__pycache__',
];

const PRIORITY_FILENAMES = [
  'package.json',
  'requirements.txt',
  'pyproject.toml',
  'cargo.toml',
  'go.mod',
  'dockerfile',
  'docker-compose.yml',
  '.env.example',
  'vite.config.js',
  'vite.config.ts',
  'next.config.js',
  'next.config.mjs',
  'tsconfig.json',
  'index.html',
  'readme.md',
  'app.jsx',
  'app.tsx',
  'main.jsx',
  'main.tsx',
  'index.js',
  'main.py',
  'app.py',
];

const CRITICAL_EXTENSIONS = [
  '.json', '.jsx', '.js', '.tsx', '.ts', '.cpp', '.h',
  '.cs', '.py', '.txt', '.sln', '.csproj', '.ino', '.toml', '.go', '.rs', '.yml',
];

const parseGitHubUrl = (url) => {
  try {
    const cleaned = url.trim().replace(/\/+$/, '').replace(/\.git$/, '');
    const match = cleaned.match(/github\.com\/([^/\s]+)\/([^/\s?#]+)/i);
    if (match && match[1] && match[2]) {
      return { owner: match[1], repo: match[2] };
    }
  } catch {
    return null;
  }
  return null;
};

const detectLicenseFromRepo = (repoLicense) => {
  const spdx = repoLicense?.spdx_id;
  if (spdx === 'MIT') return 'MIT';
  if (spdx === 'Apache-2.0') return 'Apache 2.0';
  if (spdx === 'GPL-3.0') return 'GPL v3';
  if (spdx === 'Unlicense') return 'Unlicense';
  return 'None';
};

const detectTechStackFromTree = (treeNodes, primaryLanguage) => {
  const detected = new Set();

  if (primaryLanguage) {
    const langLower = primaryLanguage.toLowerCase();
    if (langLower === 'javascript') detected.add('JavaScript');
    if (langLower === 'typescript') detected.add('TypeScript');
    if (langLower === 'python') detected.add('Python');
    if (langLower === 'c#') detected.add('C#');
    if (langLower === 'c++') detected.add('C++');
    if (langLower === 'go') detected.add('Go');
    if (langLower === 'rust') detected.add('Rust');
    if (langLower === 'java') detected.add('Java');
  }

  treeNodes.forEach((node) => {
    const path = node.path.toLowerCase();
    const fileName = path.split('/').pop();

    if (path.endsWith('.cs')) { detected.add('C#'); detected.add('Unity'); }
    if (path.endsWith('.cpp') || path.endsWith('.h')) detected.add('C++');
    if (path.includes('sfml')) detected.add('SFML');
    if (path.endsWith('.jsx')) { detected.add('React'); detected.add('JavaScript'); }
    if (path.endsWith('.tsx')) { detected.add('React'); detected.add('TypeScript'); }
    if (path.endsWith('.ts') && !path.endsWith('.d.ts')) detected.add('TypeScript');
    if (path.endsWith('.vue')) detected.add('Vue');
    if (path.endsWith('.py')) detected.add('Python');
    if (path.endsWith('.ino')) detected.add('Arduino');
    if (path.endsWith('.html')) detected.add('HTML');
    if (path.endsWith('.css')) detected.add('CSS');
    if (path.endsWith('.go')) detected.add('Go');
    if (path.endsWith('.rs')) detected.add('Rust');
    if (fileName.startsWith('vite.config.')) detected.add('Vite');
    if (fileName.startsWith('tailwind.config.')) detected.add('Tailwind CSS');
    if (fileName.startsWith('next.config.')) detected.add('Next.js');
    if (fileName === 'dockerfile' || fileName === 'docker-compose.yml') detected.add('Docker');
  });

  return Array.from(detected);
};

const assembleFinalMarkdown = (parts, stackText, selectedLicense) => {
  if (!parts) return '';

  const badgeElements = stackText
    .split(',')
    .map((tech) => tech.trim().toLowerCase())
    .filter((tech) => BADGE_MAP[tech])
    .map((tech) => `![${tech}](${BADGE_MAP[tech]})`)
    .join(' ');

  const sections = [
    `# ${parts.title || 'Untitled Project'}`,
  ];

  if (badgeElements) {
    sections.push(badgeElements);
  }

  sections.push(`## 📝 Description\n${parts.description || 'No description provided.'}`);

  if (parts.tree && parts.tree.trim()) {
    sections.push(`## 📂 Project Structure\n\`\`\`text\n${parts.tree.trim()}\n\`\`\``);
  }

  if (parts.features && parts.features.trim()) {
    sections.push(`## 🚀 Features\n${parts.features.trim()}`);
  }

  if (parts.installation && parts.installation.trim()) {
    const cleanInstall = parts.installation
      .replace(/^```(?:bash|sh|shell)?\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    sections.push(`## ⚙️ Installation & Setup\n\`\`\`bash\n${cleanInstall}\n\`\`\``);
  }

  if (parts.usage && parts.usage.trim()) {
    sections.push(`## 💡 Usage\n${parts.usage.trim()}`);
  }

  if (selectedLicense && selectedLicense !== 'None' && LICENSE_MAP[selectedLicense]) {
    sections.push(`## 📄 License\n${LICENSE_MAP[selectedLicense]}`);
  }

  return sections.join('\n\n');
};

export default function App() {
  const [mode, setMode] = useState('github');
  const [magicPrompt, setMagicPrompt] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [repoSummary, setRepoSummary] = useState('');
  const [techStack, setTechStack] = useState('');
  const [license, setLicense] = useState('None');

  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const [isEditMode, setIsEditMode] = useState(false);
  const [generatedParts, setGeneratedParts] = useState(null);
  const [rawMarkdown, setRawMarkdown] = useState('');

  const handleTechStackChange = (value) => {
    setTechStack(value);
    if (generatedParts) {
      setRawMarkdown(assembleFinalMarkdown(generatedParts, value, license));
    }
  };

  const handleLicenseChange = (value) => {
    setLicense(value);
    if (generatedParts) {
      setRawMarkdown(assembleFinalMarkdown(generatedParts, techStack, value));
    }
  };

  const fetchGitHubContext = async (owner, repo) => {
    setLoadingStage('Fetching repository metadata...');
    const repoInfoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
    if (!repoInfoRes.ok) {
      throw new Error('Could not find GitHub repository. Make sure the URL is correct and the repo is public.');
    }
    const repoInfo = await repoInfoRes.json();
    const defaultBranch = repoInfo.default_branch || 'main';
    const detectedLicense = detectLicenseFromRepo(repoInfo.license);

    setLoadingStage('Scanning repository directory tree...');
    const treeRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`
    );
    if (!treeRes.ok) {
      throw new Error('Could not read repository file tree.');
    }
    const treeData = await treeRes.json();
    const filteredNodes = (treeData.tree || []).filter(
      (node) => !IGNORED_PATH_KEYWORDS.some((kw) => node.path.toLowerCase().includes(kw))
    );

    const detectedStackList = detectTechStackFromTree(filteredNodes, repoInfo.language);
    const resolvedStack = detectedStackList.join(', ');

    const blobNodes = filteredNodes.filter((node) => node.type === 'blob');

    const getPriorityScore = (path) => {
      const lower = path.toLowerCase();
      const fileName = lower.split('/').pop();
      const idx = PRIORITY_FILENAMES.indexOf(fileName);
      if (idx !== -1) return idx;
      if (CRITICAL_EXTENSIONS.some((ext) => lower.endsWith(ext))) return 100 + lower.split('/').length;
      return 999;
    };

    const filePathsToFetch = blobNodes
      .filter((node) => {
        const lower = node.path.toLowerCase();
        const fileName = lower.split('/').pop();
        return (
          PRIORITY_FILENAMES.includes(fileName) ||
          CRITICAL_EXTENSIONS.some((ext) => lower.endsWith(ext))
        );
      })
      .sort((a, b) => getPriorityScore(a.path) - getPriorityScore(b.path))
      .slice(0, 10)
      .map((node) => node.path);

    let context = [
      `Repository: ${owner}/${repo}`,
      `Clone URL: https://github.com/${owner}/${repo}.git`,
      `Default Branch: ${defaultBranch}`,
      `GitHub Description: ${repoInfo.description || 'None'}`,
      `Primary Language: ${repoInfo.language || 'Unknown'}`,
      `Topics: ${(repoInfo.topics || []).join(', ') || 'None'}`,
      `Detected Tech Stack: ${resolvedStack || 'Unknown'}`,
      '',
      'Repository Structure Summary:',
      ...filteredNodes.slice(0, 150).map((n) => `- ${n.path} (${n.type})`),
      '',
    ].join('\n');

    setLoadingStage(`Reading ${filePathsToFetch.length} key source & config files...`);

    await Promise.all(
      filePathsToFetch.map(async (path) => {
        try {
          const rawRes = await fetch(
            `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${path}`
          );
          if (rawRes.ok) {
            const content = await rawRes.text();
            context += `\n--- File: ${path} ---\n${content.slice(0, 1500)}\n`;
          }
        } catch {
          return;
        }
      })
    );

    return { context, resolvedStack, detectedLicense };
  };

  const handleGenerateAI = async () => {
    setErrorMsg('');
    setCopied(false);

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      setErrorMsg('Missing VITE_GEMINI_API_KEY in environment configuration.');
      return;
    }

    let finalPromptContent;
    let activeStack = techStack;
    let activeLicense = license;

    if (mode === 'manual') {
      if (!magicPrompt.trim()) {
        setErrorMsg('Please enter a description of your project before generating.');
        return;
      }
      finalPromptContent = `Project Description from User:\n"${magicPrompt.trim()}"\nUser-specified Tech Stack: ${techStack || 'Not specified'}`;
      setLoading(true);
    } else {
      if (!githubUrl.trim()) {
        setErrorMsg('Please enter a public GitHub repository URL.');
        return;
      }
      const parsed = parseGitHubUrl(githubUrl);
      if (!parsed) {
        setErrorMsg('Invalid GitHub URL. Use format: https://github.com/username/repository');
        return;
      }

      setLoading(true);
      try {
        const { context, resolvedStack, detectedLicense } = await fetchGitHubContext(
          parsed.owner,
          parsed.repo
        );
        if (resolvedStack) {
          activeStack = resolvedStack;
          setTechStack(resolvedStack);
        }
        activeLicense = detectedLicense;
        setLicense(detectedLicense);

        finalPromptContent = [
          repoSummary.trim() ? `User Note: "${repoSummary.trim()}"` : '',
          'Direct Codebase Analysis:',
          context,
        ]
          .filter(Boolean)
          .join('\n\n');
      } catch (error) {
        setErrorMsg(error.message || 'Failed to fetch GitHub repository.');
        setLoading(false);
        setLoadingStage('');
        return;
      }
    }

    setLoadingStage('Synthesizing documentation with Gemini...');

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

      const prompt = `You are a senior software engineer writing a crisp, accurate, production-grade GitHub README.md.

Analyze the following project context carefully:
${finalPromptContent}

Return ONLY a valid JSON object with these exact 6 keys:
1. "title": Concise, professional project name.
2. "description": 2-3 clear sentences explaining what the project does, how it works, and its primary stack. Ground every claim in the provided files or description.
3. "tree": Clean ASCII directory tree using ├──, └──, and │ based on the repository structure. Exclude node_modules, .git, dist, build, and lockfiles. Return "" if no file structure was provided.
4. "features": Markdown bullet list of 4-6 concrete technical capabilities derived from the codebase (format: "- **Feature**: brief detail").
5. "installation": The EXACT, direct, final terminal commands to clone and run this project from scratch.
   - Start with the exact "git clone <url>" and "cd <folder>" (if package.json or main manifest is inside a subfolder, cd directly into that subfolder!).
   - Follow with the exact install command (e.g., "npm install", "pip install -r requirements.txt").
   - If the code uses environment variables (e.g. .env.example or VITE_* / process.env.*), include the exact command to create .env with placeholder key names.
   - End with the exact start/run command (e.g., "npm run dev").
   - Output ONLY clean bash commands (no prose explanations, no markdown fences, no redundant alternatives).
6. "usage": Optional concise markdown notes on configuration, API keys, or usage tips if helpful; otherwise return "".`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.35,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini API returned status ${response.status}`);
      }

      const data = await response.json();
      const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleanJson = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const aiData = JSON.parse(cleanJson);

      const parts = {
        title: aiData.title || 'Untitled Project',
        description: aiData.description || 'No description provided.',
        tree: aiData.tree || '',
        features: aiData.features || '- Core functionality',
        installation: aiData.installation || 'npm install && npm run dev',
        usage: aiData.usage || '',
      };

      setGeneratedParts(parts);
      setRawMarkdown(assembleFinalMarkdown(parts, activeStack, activeLicense));
      setIsEditMode(false);
    } catch (error) {
      setErrorMsg(`Generation failed: ${error.message}`);
    } finally {
      setLoading(false);
      setLoadingStage('');
    }
  };

  const handleCopyToClipboard = () => {
    if (!rawMarkdown) return;
    navigator.clipboard.writeText(rawMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!rawMarkdown) return;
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

  const wordCount = rawMarkdown.trim() ? rawMarkdown.trim().split(/\s+/).length : 0;
  const lineCount = rawMarkdown ? rawMarkdown.split('\n').length : 0;

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.12),transparent_55%)]" />

      <header className="relative z-10 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md px-6 py-3.5 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              AutoREADMEgen
            </h1>
            <p className="text-xs text-slate-400">
              AI-powered repository & project documentation studio
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {rawMarkdown && (
            <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md">
              {wordCount} words · {lineCount} lines
            </span>
          )}
          <span className="text-xs font-medium text-blue-300 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-md">
            Gemini 2.5 Flash
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 max-w-[1600px] w-full mx-auto">
        <section className="lg:col-span-5 bg-slate-900/70 backdrop-blur border border-slate-800/90 p-5 rounded-2xl shadow-2xl flex flex-col gap-5">
          <div className="grid grid-cols-2 bg-slate-950/90 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => { setMode('github'); setErrorMsg(''); }}
              className={`py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                mode === 'github'
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700/60'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
              </svg>
              GitHub Repo
            </button>

            <button
              type="button"
              onClick={() => { setMode('manual'); setErrorMsg(''); }}
              className={`py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                mode === 'manual'
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700/60'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Manual Prompt
            </button>
          </div>

          <div className="flex-1 flex flex-col gap-4">
            {mode === 'github' ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Public GitHub Repository URL
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/70 focus:border-blue-500 text-sm transition"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Context Note <span className="text-slate-500 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={repoSummary}
                    onChange={(e) => setRepoSummary(e.target.value)}
                    placeholder="Highlight specific features, target audience, or setup notes you want emphasized..."
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/70 focus:border-blue-500 text-sm resize-none transition"
                  />
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Project Description & Architecture
                </label>
                <textarea
                  value={magicPrompt}
                  onChange={(e) => setMagicPrompt(e.target.value)}
                  placeholder="Describe your application, its key features, tech stack, and how it should be installed and run..."
                  className="w-full flex-1 min-h-[180px] p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/70 focus:border-blue-500 text-sm resize-none transition"
                />
              </div>
            )}

            <div className="bg-slate-950/80 border border-slate-800/90 rounded-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Specifications
                </h2>
                <span className="text-[11px] text-slate-500">
                  Auto-detected on GitHub scan
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400">Tech Stack Badges</label>
                <input
                  type="text"
                  value={techStack}
                  onChange={(e) => handleTechStackChange(e.target.value)}
                  placeholder="e.g., React, Tailwind CSS, Vite, Python"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs transition"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400">License</label>
                <select
                  value={license}
                  onChange={(e) => handleLicenseChange(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs cursor-pointer transition"
                >
                  <option value="None">None (Omit License Section)</option>
                  <option value="MIT">MIT License</option>
                  <option value="Apache 2.0">Apache 2.0 License</option>
                  <option value="GPL v3">GNU GPL v3 License</option>
                  <option value="Unlicense">The Unlicense</option>
                </select>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-xs rounded-xl px-3.5 py-2.5 flex items-start justify-between gap-2">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg('')}
                className="text-red-400 hover:text-red-200 font-bold cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          <div className="space-y-2">
            {loading && loadingStage && (
              <p className="text-xs font-mono text-blue-400 text-center animate-pulse">
                {loadingStage}
              </p>
            )}
            <button
              type="button"
              onClick={handleGenerateAI}
              disabled={loading}
              className={`w-full py-3 px-4 font-semibold rounded-xl text-sm text-white transition-all duration-200 flex items-center justify-center gap-2 shadow-lg ${
                loading
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-600/20 active:scale-[0.99] cursor-pointer'
              }`}
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  <span>Generating README...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>Generate README.md</span>
                </>
              )}
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 bg-slate-900/70 backdrop-blur border border-slate-800/90 rounded-2xl shadow-2xl flex flex-col overflow-hidden min-h-[540px] lg:max-h-[calc(100vh-110px)]">
          <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-800/90 px-5 py-3.5 bg-slate-950/40">
            <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => setIsEditMode(false)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition cursor-pointer ${
                  !isEditMode ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => setIsEditMode(true)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition cursor-pointer ${
                  isEditMode ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Raw Markdown
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyToClipboard}
                disabled={!rawMarkdown}
                className="px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium border border-slate-700/80 rounded-lg transition text-slate-200 cursor-pointer"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>

              <button
                type="button"
                onClick={handleDownload}
                disabled={!rawMarkdown}
                className="px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-40 disabled:cursor-not-allowed text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-medium transition cursor-pointer"
              >
                Download README.md
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {!rawMarkdown ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16 px-6">
                <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center mb-4 text-slate-400">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-slate-200 mb-1">
                  No README generated yet
                </h3>
                <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                  Paste a public GitHub repository URL or describe your project on the left to generate a clean, ready-to-use README.md.
                </p>
              </div>
            ) : isEditMode ? (
              <textarea
                value={rawMarkdown}
                onChange={(e) => setRawMarkdown(e.target.value)}
                className="w-full h-full min-h-[420px] p-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none leading-relaxed"
              />
            ) : (
              <div className="markdown-preview">
                <Markdown>{rawMarkdown}</Markdown>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}