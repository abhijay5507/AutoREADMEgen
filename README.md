# AutoREADMEgen

![react](https://img.shields.io/badge/React-%2320232a.svg?style=flat&logo=react&logoColor=%2361DAFB) ![vite](https://img.shields.io/badge/Vite-%23646CFF.svg?style=flat&logo=vite&logoColor=white) ![tailwind css](https://img.shields.io/badge/Tailwind%20CSS-%2338B2AC.svg?style=flat&logo=tailwind-css&logoColor=white) ![javascript](https://img.shields.io/badge/JavaScript-%23323330.svg?style=flat&logo=javascript&logoColor=%23F7DF1E)

## 📝 Description
AutoREADMEgen is a React and Vite web application powered by Google Gemini 2.5 Flash that generates clean, structured `README.md` documentation from either a public GitHub repository URL or a manual project description. It automatically inspects repository manifests and source files to detect the tech stack, license, project tree, and direct setup commands.

## 📂 Project Structure
```text
AutoREADMEgen/
├── README.md
└── ai-readme-generator/
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    ├── src/
    │   ├── App.css
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── tailwind.config.js
    ├── vercel.json
    └── vite.config.js
```

## 🚀 Features
- **GitHub Repository Analyzer**: Fetches repository metadata, directory tree, and prioritized config/source files to generate accurate, codebase-grounded documentation.
- **Manual Prompt Mode**: Generates full `README.md` files from a freeform project description and architecture summary.
- **Auto Tech Stack & License Detection**: Detects languages, frameworks, and repository licenses automatically, omitting the License section completely when no license is present.
- **Direct Setup Generation**: Produces ready-to-run, copy-pasteable installation and environment setup commands tailored to the repository layout.
- **Live Preview & Raw Editor**: Switch between a GitHub-styled Markdown preview and a raw Markdown editor, with word/line counts, one-click copy, and `README.md` download.

## ⚙️ Installation & Setup
```bash
git clone https://github.com/abhijay5507/AutoREADMEgen.git
cd AutoREADMEgen/ai-readme-generator
npm install
echo "VITE_GEMINI_API_KEY=your_gemini_api_key_here" > .env
npm run dev
```
