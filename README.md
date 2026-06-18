# BigQuery Release Radar 📡

A sleek, modern, and highly interactive Python Flask web application that tracks and displays Google Cloud BigQuery release notes. It parses the official Atom release feed and allows you to easily format, customize, and share updates to X (formerly Twitter) in a single click.

## Features 🚀

- **Live Atom Feed Fetching**: Fetches and parses the official BigQuery Release Notes RSS/Atom feed directly.
- **Micro-Structured Updates**: Automatically groups and formats release notes into interactive blocks (Features, Changes, General updates).
- **Interactive Drafting**: Select any specific release item block or the entire update day, click **Draft Tweet**, customize it in a visual dialog, and post directly to X/Twitter.
- **Premium Glassmorphic Design**: Modern dark theme with beautiful Google Cloud-inspired ambient glow animations, sleek selectors, and custom scrollbars.
- **Instant Filters & Search**: Search release notes by keyword or filter by type (Features, Changes, General).
- **Full Loading & Error States**: Seamless loading skeleton animations and robust error handling.

## Prerequisites 🛠️

- Python 3.10 or higher
- Git

## Installation & Setup 💻

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd <repository-folder>
   ```

2. **Create a virtual environment**:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On macOS/Linux
   # or
   .\venv\Scripts\activate  # On Windows
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the application**:
   ```bash
   python app.py
   ```

5. **Open in browser**:
   Navigate to `http://127.0.0.1:8080` in your web browser.

## Technologies Used 🛠️

- **Backend**: Python, Flask
- **Frontend**: HTML5, Vanilla CSS3 (custom variables, keyframe animations, glassmorphism), Vanilla JavaScript (ES6+, asynchronous Fetch API, Atom XML Parser)
- **Icons**: FontAwesome 6
- **Typography**: Outfit & Plus Jakarta Sans via Google Fonts

---
Built with ❤️ using Antigravity.
