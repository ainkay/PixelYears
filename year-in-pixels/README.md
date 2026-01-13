# Year in Pixels 📅

A modern, React-based mood and habit tracking application that allows users to visualize their year in pixels.

## ✨ Key Features

### 🔐 Secure Authentication
* **Login & Signup:** Simple authentication interface.
* **User Isolation:** Data is stored specifically for the logged-in user.

### 🎨 Custom Key System
* **Unlimited Keys:** Create keys for moods, habits, or categories.
* **Color Palette:** Choose from 15 beautiful preset pastel colors.
* **Full Editing:** Rename keys (e.g., "Productive", "Happy") or change their colors at any time.

### 📅 Visual Dashboard
* **Dashboard:** View all your trackers in one place.
* **Multi-Tracker Support:** Create separate trackers for Mood, Water, Exercise, Reading, etc.
* **Year Grid:** Full 365-day visualization with month/day breakdown.
* **Day Indicators:** Clear numbering (1-31) beside every pixel for easy reading.

### 🖱️ Interactive Entry System
* **One-Click Entry:** Click any day to open the entry modal.
* **Visual Feedback:** Changes update instantly.
* **History:** Switch between years (2023-2026) to view past data.

## 🛠️ Tech Stack

* **Frontend:** React.js
* **Styling:** Tailwind CSS
* **Icons:** Lucide React
* **Storage:** LocalStorage (Persists in browser)

## 🚀 Getting Started

1.  **Install Dependencies:**
    ```bash
    npm install
    npm install lucide-react
    npm install -D tailwindcss postcss autoprefixer
    ```

2.  **Run the App:**
    ```bash
    npm start
    ```

## 📝 Usage

1.  **Create an Account:** Enter an email and password to start.
2.  **Create a Tracker:** Click "New Tracker" and give it a name (e.g., "Mood 2024").
3.  **Define Keys:** Open the tracker and create keys (e.g., Green for "Good Day", Red for "Bad Day").
4.  **Track:** Click a day and assign a key!