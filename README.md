# Solar Ghost ☀️👻

A modern web application for solar energy analysis and visualization with interactive mapping capabilities and AI-powered insights.

**Live Demo:** [https://solar-ghost.vercel.app](https://solar-ghost.vercel.app)

---

## Features

- 🗺️ **Interactive Mapping** - Draw and analyze regions using Leaflet mapping library
- 📊 **Solar Analysis** - AI-powered analysis of solar potential using Google Generative AI
- 📄 **PDF Export** - Generate professional reports with your analysis
- 🎨 **Modern UI** - Built with React and Tailwind CSS with smooth animations
- 🚀 **Fast & Responsive** - Vite-powered development with hot module replacement
- 📱 **Full-Stack** - Express backend with TypeScript throughout

---

## Tech Stack

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Next-generation build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Leaflet** - Interactive maps
- **Motion** - Smooth animations
- **Lucide React** - Icon library

### Backend
- **Express** - Node.js web framework
- **Google Generative AI** - AI-powered analysis

### Tools & Utilities
- **jsPDF** & **jsPDF-AutoTable** - PDF generation
- **Leaflet Draw** - Drawing tools for maps
- **dotenv** - Environment variable management

---

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/soumya-xy/solar_ghost.git
   cd solar_ghost
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Add your Google Generative AI API key:
   ```
   VITE_GOOGLE_API_KEY=your_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`

---

## Available Scripts

- `npm run dev` - Start development server (port 3000)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run clean` - Remove build artifacts
- `npm run lint` - Type-check with TypeScript

---

## Project Structure

```
solar_ghost/
├── src/
│   ├── components/        # React components
│   ├── pages/            # Page components
│   ├── App.tsx           # Main app component
│   └── main.tsx          # Entry point
├── public/               # Static assets
├── dist/                 # Build output
├── package.json          # Project dependencies
└── vite.config.ts        # Vite configuration
```

---

## Usage

1. **Navigate to the application** at `http://localhost:3000`
2. **Draw regions** on the map using the Leaflet drawing tools
3. **Analyze** selected areas using AI-powered solar analysis
4. **Export reports** as PDF for sharing and documentation

---

## Configuration

### Vite Configuration
The project uses Vite with React plugin for fast HMR and optimized builds.

### Tailwind CSS
Tailwind CSS is configured via `@tailwindcss/vite` plugin for zero-config CSS utilities.

### TypeScript
Strict type-checking is enabled. Run `npm run lint` to check for type errors.

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## License

This project is open source and available under the MIT License.

---

## Support

For questions or issues, please open an [issue](https://github.com/soumya-xy/solar_ghost/issues) on GitHub.

---

**Built with ☀️ for solar energy analysis**
