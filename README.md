# CleanVoice – Voice-First Civic Complaint Assistant

CleanVoice is a voice-first civic complaint reporting prototype designed to make reporting public issues in India easier and more accessible.

Instead of filling out complicated forms, users can speak about civic problems such as garbage accumulation, water leakage, drainage issues, broken streetlights, and potholes.

## Features

- Voice-based civic complaint reporting.
- Speech-to-text using browser-native speech recognition.
- Complaint category identification.
- Location extraction and clarification.
- Voice-based complaint confirmation.
- Unique complaint reference number generation.
- Local complaint storage using browser LocalStorage.
- English (India) and Malayalam language options.
- Manual text input fallback.

## Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Web Speech API
- Browser Speech Synthesis
- LocalStorage
- Lucide React

## Getting Started

### Prerequisites

- Node.js and npm
- Google Chrome or Microsoft Edge recommended
- Internet connection for browser speech recognition where required

### Installation

Clone the repository:

```bash
git clone https://github.com/Dheepthaor/cleanvoice.git
```

Navigate to the project directory:

```bash
cd cleanvoice
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### Production Build

```bash
npm run build
```

## How It Works

1. The user starts the voice assistant.
2. The user describes a civic problem.
3. CleanVoice identifies the complaint category and location.
4. If the location is missing, the assistant asks the user to provide it.
5. The assistant reads the complaint details back for confirmation.
6. After confirmation, the complaint is saved locally and assigned a reference number.
7. The assistant announces successful registration.

## Prototype Limitations

CleanVoice is currently a hackathon prototype. Complaint registration is simulated locally using browser LocalStorage. It does not submit complaints to actual government departments.

Speech recognition and speech synthesis depend on browser capabilities, available language services, microphone permissions, and network availability.

## Repository

https://github.com/Dheepthaor/cleanvoice