# Amber CMYK JPG - BigQuery Release Notes Hub & Social Sharer

A premium, modern, single-page web application that fetches Google Cloud BigQuery release notes, organizes them into a sleek interactive timeline, and provides a polished social composer to share individual updates on Twitter/X.

## Features

- **Granular Updates Feed**: Fetches the official Google Cloud BigQuery release notes XML feed, parsing and splitting daily entries into individual, tweetable release cards.
- **Modern Glassmorphic Design**: A premium dark-mode aesthetic with ambient background glows, visual timeline trails, category-specific neon badge highlights, and smooth transition animations.
- **Dynamic Search & Filters**: Instantly query updates by keywords (e.g. Gemini, partition) or filter notes by category (Features, Announcements, Issues, Deprecations).
- **Interactive Tweet Composer**: Click "Tweet Update" on any card to open a custom, modal composer mimicking the X post layout. Features a real-time character limit counter and SVG circular progress indicator before sending the post via Twitter Web Intents.
- **Fast and Lightweight**: Built entirely on Python Flask, vanilla HTML5, CSS3, and JavaScript.

## Tech Stack

- **Backend**: Python 3, Flask, Requests, BeautifulSoup4 (for robust HTML structure parsing)
- **Frontend**: HTML5, Vanilla CSS3 (custom CSS variables & gradients), Vanilla JavaScript (ES6)
- **Icons & Typography**: FontAwesome, Google Fonts (Outfit & Plus Jakarta Sans)

## Project Structure

```text
amber-cmyk-jpg-event-talks-app/
│
├── app.py                 # Flask server with feed parsing logic
├── requirements.txt       # Python dependencies
├── .gitignore             # Git exclusion rules
├── README.md              # Project documentation
│
├── templates/
│   └── index.html         # Web application HTML layout
│
└── static/
    ├── css/
    │   └── style.css      # Premium styling, variables, glassmorphic layout
    └── js/
        └── main.js        # Timeline loading, filtering, search, and Tweet composer modal
```

## Getting Started

### Prerequisites
- Python 3.8 or higher installed on your system.

### Installation

1. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Run the development server:
   ```bash
   python app.py
   ```

3. Open your browser and navigate to:
   ```text
   http://127.0.0.1:5000
   ```

## Git Setup

To push this repository to GitHub, run the following commands in your terminal:

```bash
# Set up a new remote repository
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/amber-cmyk-jpg-event-talks-app.git

# Rename default branch to main
git branch -M main

# Push the code
git push -u origin main
```
