# Healthcare Notetaker - Frontend

AI-powered healthcare session recording and transcription system - Frontend application.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:

Create `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:3002
```

For production, update the URL to your backend server.

3. Start development server:
```bash
npm run dev
```

The frontend will run at: http://localhost:3000

### Production Build

```bash
npm run build
npm start
```

## 📁 Project Structure

```
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Main app page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── Dashboard.tsx      # Main dashboard
│   ├── Sidebar.tsx        # Navigation sidebar
│   ├── PatientForm.tsx    # Patient info form
│   ├── RecordingInterface.tsx  # Recording UI
│   ├── TranscriptEditor.tsx    # Transcript editing
│   ├── AnalysisResults.tsx     # AI analysis display
│   ├── EMRUpload.tsx      # EMR integration
│   ├── AdminPanel.tsx     # Admin settings
│   └── SessionDetail.tsx  # Session details
├── lib/                   # Utilities
│   └── storage.ts         # API client
└── public/               # Static assets
    └── assets/           # Images & logos
```

## 🎨 Features

- ✅ Dashboard with session history
- ✅ Live audio recording with real-time transcription
- ✅ AI-powered analysis and compliance checking
- ✅ Session management and search
- ✅ Admin configuration panel
- ✅ EMR/EHR integration (mock)
- ✅ Responsive design with material UI

## 🔗 Backend Connection

This frontend requires the Healthcare Notetaker Backend to be running.

Backend repository: `notetaker-backend`
Default backend URL: http://localhost:3002

Update `NEXT_PUBLIC_API_URL` in `.env.local` to match your backend deployment.

## 🛠️ Tech Stack

- **Framework:** Next.js 14
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **HTTP Client:** Axios

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:3002` |

## 🎨 Brand Colors

Primary Color: `#009CDE`

## 📄 License

MIT License

