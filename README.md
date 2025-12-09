# Web Scraper Electron App

A powerful desktop application built with Electron, React, and Python, designed for web scraping, AI-powered content processing, and job market analysis.

## Features

- **Web Scraping**: specialized scrapers for job platforms (Finn, Jobbnorge, LinkedIn, NAV).
- **AI Integration**: Local LLM inference using `llama.cpp` for analyzing scraped content.
- **Video Processing**: Tools for downloading, summarizing, and transcribing videos.
- **Modern UI**: Built with React, Tailwind CSS, and TypeScript.

## Project Structure

```
web-scraper-electron/
├── backend/                 # Python backend for scraping and processing
│   ├── inference/           # AI model inference engine
│   ├── job_scraper/         # Scrapers for various job sites (Finn, LinkedIn, etc.)
│   ├── models/              # Local AI models and configuration
│   ├── video_processor/     # Video processing utilities
│   ├── download_manager.py  # Manages downloads
│   ├── main.py              # Backend entry point
│   └── model_manager.py     # Manages AI models
├── public/                  # Public assets
├── src/                     # Electron/React frontend source
│   ├── assets/              # Static assets
│   ├── core/                # Core logic (contexts, hooks, utils)
│   ├── features/            # Feature-based components
│   │   ├── agents/          # Agent view components
│   │   ├── chat/            # Chat interface components
│   │   ├── documents/       # Document processing view
│   │   ├── jobs/            # Job scraper view
│   │   ├── settings/        # Application settings
│   │   ├── videos/          # Video processing view
│   ├── ipcHandlers/         # Electron IPC handlers
│   ├── main/                # Main process scripts
│   ├── services/            # Frontend services (API, etc.)
│   ├── shared/              # Shared UI components
│   ├── styles/              # CSS and styling
│   ├── App.tsx              # Main React component
│   └── renderer.tsx         # Renderer entry point
├── package.json             # Node.js dependencies and scripts
├── forge.config.js          # Electron Forge configuration
├── webpack.*.config.js      # Webpack configurations
└── tsconfig.json            # TypeScript configuration
```

## Getting Started

### Prerequisites

- Node.js
- Python 3.x
- `pip`

### Installation

1.  Install Node.js dependencies:
    ```bash
    npm install
    ```

2.  Install Python dependencies:
    ```bash
    pip install -r backend/requirements.txt
    ```

### Running the Application

To start the application in development mode:

```bash
npm start
```

### Building

To package the application:

```bash
npm run package
```
