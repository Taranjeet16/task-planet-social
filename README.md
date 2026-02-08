🧑‍🤝‍🧑 Mini Social Post Application

3W – Full Stack Internship Assignment (Round 1)

This project is a mini social feed application inspired by the TaskPlanet Social Page, where users can create posts, view a public feed, like posts, and add comments.

The project demonstrates a complete full-stack flow with a React frontend, Node.js backend, and MongoDB database.

✨ Features
🔐 Authentication

Login & Signup UI

Session persistence using localStorage

Protected flow: signup → login → feed

Note: Frontend authentication is UI-level (mocked) for demo purposes.

📝 Create Post

Create posts with:

Text only

Image only

Text + image

Client-side validation

Image preview before posting

Posts are persisted in MongoDB

📰 Public Feed

Displays posts from all users

Shows:

Username

Post text

Image (if available)

Likes count

Comments

Feed remains intact after page reload

❤️ Like & 💬 Comment

Like any post

Add comments to posts

Optimistic UI updates for smooth experience

📱 Responsive UI

Mobile-first design

Clean card-based layout

Inspired by TaskPlanet’s social feed

🛠️ Tech Stack
Frontend

React.js (Vite + TypeScript)

Material UI (MUI)

Axios

Context API

Backend

Node.js

Express.js

MongoDB

Mongoose

Database

MongoDB Atlas

❌ TailwindCSS is not used (as per assignment instructions)

📁 Project Structure
root/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── main.tsx
│   └── README.md
│
├── backend/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   └── server.js
│
└── README.md

🔗 API Endpoints
Posts
Method	Endpoint	Description
GET	/api/posts	Get all public posts
POST	/api/posts	Create a new post
POST	/api/posts/:id/like	Like a post
POST	/api/posts/:id/comment	Add a comment
🚀 Getting Started
🔧 Backend Setup
cd backend
npm install
npm run dev


Backend runs on:

http://localhost:5000

🔧 Frontend Setup
cd frontend
npm install
npm run dev


Frontend runs on:

http://localhost:8080

🌍 Environment Variables
Backend (backend/.env)
PORT=5000
MONGO_URI=your_mongodb_connection_string

Frontend (frontend/.env)
VITE_API_URL=http://localhost:5000/api

🧪 Data Persistence

Posts, likes, and comments are stored in MongoDB

Reloading the page fetches fresh data from backend

No mock data is used for feed rendering

📝 Notes on Authentication

Frontend authentication is mocked for UI flow

Backend endpoints are ready for real JWT authentication

This approach keeps the focus on:

Social feed

Data persistence

API integration
as required by the assignment

✅ Assignment Requirements Checklist

✔ React.js frontend

✔ Node.js + Express backend

✔ MongoDB database

✔ Two collections only (users & posts)

✔ Public social feed

✔ Create / Like / Comment functionality

✔ Clean UI inspired by TaskPlanet

✔ No TailwindCSS used

✔ Deployed-ready structure

📦 Deployment (Optional)

Frontend: Vercel / Netlify

Backend: Render

Database: MongoDB Atlas

👤 Author

Taranjeet Singh
3W – Full Stack Internship Assignment (Round 1)
