
# Smart Study Planner

## Project Description
Smart Study Planner is a MERN Stack web application that helps students organize their study sessions, manage study schedules, and track daily progress.

## Features
- Student registration and login
- Secure password encryption using bcrypt
- JWT authentication
- Add, view, edit and delete study sessions
- Subject and topic management
- Study date, duration and reminder time
- Daily study progress tracking
- Due Now and Overdue session tracking
- Protected user-specific study data
- React Router navigation

## Technologies Used
- MongoDB Atlas
- Express.js
- React.js
- Node.js
- Mongoose
- JWT
- bcrypt
- CSS

## Project Structure
```text
smart-study-planner/
│
├── client/
│   └── src/
│
└── server/
    ├── models/
    ├── routes/
    ├── middleware/
    └── server.js
```

## Installation and Setup

### Backend
```bash
cd server
npm install
node server.js
```

### Frontend
```bash
cd client
npm install
npm start
```

## Environment Variables

Create a `.env` file inside the server folder.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5001
```

Never upload the `.env` file to GitHub.

## API Endpoints

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/profile

### Study Sessions
- POST /api/study-tasks
- GET /api/study-tasks
- GET /api/study-tasks/:id
- PUT /api/study-tasks/:id
- DELETE /api/study-tasks/:id

All study session APIs require JWT authentication.

## AI-Assisted Development

### Prompt 1: Backend Development
"Help me create a Node.js and Express backend for a Smart Study Planner application using MongoDB and Mongoose. Include user registration, login, JWT authentication and study session CRUD APIs."

### Prompt 2: Frontend Development
"Help me develop a React frontend for a Smart Study Planner with registration, login, dashboard, add study session, edit session and delete session components."

### Prompt 3: Debugging and Validation
"Review my MERN Stack Smart Study Planner code, identify errors, improve form validation and ensure that each logged-in user can access only their own study sessions."

### How AI Output Was Verified
- Reviewed the generated code and understood its functionality.
- Tested registration and login using Postman.
- Tested study session CRUD operations.
- Checked frontend functionality in the browser.
- Verified protected routes and user-specific data access.
## Testing
The application was tested using the browser and Postman for authentication and study session operations.
