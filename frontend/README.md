🧑‍🤝‍🧑 Social Feed – Frontend (React)

This is the frontend of a mini social post application built as part of the 3W Full Stack Internship Assignment.
The UI is inspired by the TaskPlanet Social Page and implements a clean, modern, mobile-first social feed experience.

✨ Features

🔐 Authentication UI

Login & Signup screens

Session persistence using localStorage

Protected routes (login → feed)

📝 Create Post

Create text, image, or text + image posts

Client-side validation

Image preview before posting

Loading state during submission

📰 Public Feed

Displays posts from all users

Shows username, text, image, likes count, comments

Posts persist after page reload (backend-powered)

❤️ Like & Comment

Like any post

Add comments with instant UI updates

Optimistic UI for better UX

📱 Responsive UI

Mobile-first layout

Material UI components

Clean card-based feed

🛠️ Tech Stack

React.js (Vite + TypeScript)

Material UI (MUI) for styling

Axios for API communication

Context API for global state management

❌ TailwindCSS is not used (as per assignment rules)

📁 Project Structure
src/
├── components/        # Reusable UI components
├── context/           # AuthContext & PostContext
├── pages/             # Login, Signup, Feed pages
├── services/          # API layer (Axios + endpoints)
├── theme/             # MUI theme configuration
└── main.tsx

🔗 Backend Integration

The frontend connects to a Node.js + Express backend.

API Base URL

Set in environment variables:

VITE_API_URL=http://localhost:5000/api

Key Endpoints Used

GET /posts – Fetch public feed

POST /posts – Create a post

POST /posts/:id/like – Like a post

POST /posts/:id/comment – Add a comment

🚀 Getting Started (Frontend)
1️⃣ Install dependencies
npm install

2️⃣ Start development server
npm run dev


Frontend will run at:

http://localhost:8080

🧪 Notes on Authentication

Frontend authentication is UI-level (mocked) for demo purposes.

Backend handles real persistence and validation.

This approach keeps the focus on the social feed functionality, as required by the assignment.

✅ Assignment Compliance

✔ React.js frontend

✔ Clean, TaskPlanet-inspired UI

✔ Public social feed

✔ Create / Like / Comment features

✔ MongoDB-backed persistence via backend

✔ No TailwindCSS used

📌 Author

Taranjeet Singh
Full Stack Internship Assignment – Round 1
