my-ai-app/
├── node_modules/
├── src/
│   ├── main.js                   # Electron main process
│   ├── preload.js                # Secure Electron API bridge
│   ├── renderer.jsx              # React entry point
│   ├── index.html
│   ├── App.jsx                   # Main layout + state management
│   ├── hooks/
│   │   └── useOllamaModels.js
│   ├── services/
│   │   ├── ollamaService.js
│   │   └── chatService.js
│   ├── utils/
│   │   └── helpers.js
│   ├── styles/
│   │   └── App.css
│   └── components/
│       ├── chats/
│       │   ├── AgentChatWindow.jsx
│       │   ├── ChatHeader.jsx
│       │   ├── ChatInput.jsx
│       │   ├── Message.jsx
│       │   ├── MessageList.jsx
│       │   ├── CodeBlock.jsx
│       │   ├── ImagePreview.jsx
│       │   └── ModelSelector.jsx
│       │
│       ├── common/
│       │   ├── ChatHistoryWindow.jsx
│       │   └── PromptInput.jsx
│       │
│       ├── screens/
│       │   ├── AgentsAtWork.jsx
│       │   ├── DocumentProcessingWindow.jsx
│       │   ├── DocumentWindow.jsx
│       │   ├── MLWindow.jsx
│       │   ├── ResearchWindow.jsx
│       │   ├── VideosWindow.jsx
│       │   └── WelcomeScreen.jsx
│       │
│       ├── settings/
│       │   └── SettingsWindow.jsx
│       │
│       └── sidebar/
│           ├── Sidebar.jsx
│           └── SidebarSettings.jsx
├── backend/
│   ├── main.py
│   ├── ollama_agent.py
│   └── requirements.txt
├── assets/
│   └── app-icon.ico
├── package.json
├── webpack.main.config.js
├── webpack.renderer.config.js
├── postcss.config.js
└── tailwind.config.js


## The Code for the App ##
