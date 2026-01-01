# AI-Driven Project Management Tool

A full-stack AI-powered project management application that intelligently suggests task assignments, deadlines, and priorities based on team history, performance, and current workload.

## Tech Stack

- **Frontend**: React.js + Material-UI (MUI)
- **Backend**: Node.js + Express.js
- **Database**: MongoDB (Mongoose)
- **AI Integration**: OpenAI API
- **Authentication**: JWT-based
- **State Management**: React Context
- **Architecture**: REST APIs

## Features

- ✅ Task Management (CRUD)
- ✅ Team Dashboard with Performance Metrics
- ✅ AI Recommendation Engine
- ✅ AI Suggestions Panel
- ✅ Notifications System
- ✅ Authentication & Authorization

## Quick Start

### Prerequisites

- Node.js (v18+)
- MongoDB (or use Docker)
- OpenAI API Key
- Docker & Docker Compose (optional, for containerized deployment)

### Option 1: Automated Setup (Recommended)

**Windows:**
```cmd
setup.bat
```

**Linux/Mac:**
```bash
chmod +x setup.sh
./setup.sh
```

### Option 2: Manual Setup

#### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env file with your configuration
npm run dev
```

#### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

### Option 3: Docker Deployment

**Windows:**
```cmd
deploy.bat
```

**Linux/Mac:**
```bash
chmod +x deploy.sh
./deploy.sh
```

Or manually:
```bash
docker-compose up -d
```

## Environment Variables

Create `.env` files in both frontend and backend directories:

**Backend (.env)**:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-project-management
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
OPENAI_API_KEY=sk-your-openai-api-key-here
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

**Frontend (.env)**:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=AI Project Management
REACT_APP_VERSION=1.0.0
```

### Getting OpenAI API Key

1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key and add it to your backend `.env` file

**Important:** Keep your API key secure and never commit it to version control.

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### AI Suggestions
- `POST /api/ai/suggest-assignment` - Get AI task assignment suggestion
- `POST /api/ai/suggest-deadline` - Get AI deadline suggestion
- `POST /api/ai/suggest-priority` - Get AI priority suggestion

### Users
- `GET /api/users` - Get all users
- `GET /api/users/dashboard` - Get user dashboard data

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read

## Architecture

The application follows a clean, modular architecture:

```
├── backend/
│   ├── controllers/     # Request handlers
│   ├── models/         # MongoDB schemas
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── middleware/     # Auth & validation
│   └── utils/          # Helper functions
├── frontend/
│   ├── components/     # Reusable UI components
│   ├── pages/         # Page components
│   ├── context/       # React Context
│   ├── services/      # API calls
│   └── utils/         # Helper functions
```

## Deployment

### Production Build

```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

### Docker Deployment

```bash
docker-compose up -d
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Rate limiting
- Environment variable protection

## AI Integration

The system uses OpenAI's GPT model to provide intelligent suggestions for:
- Task assignment based on team member skills and workload
- Optimal deadline estimation based on task complexity
- Priority recommendations based on project context

All AI suggestions are explainable and can be accepted, modified, or rejected by users.

## Default Login Credentials

After setup, you can create an admin account by registering with role "Administrator" or use the API to create users programmatically.

## Project Structure

```
├── backend/                 # Node.js + Express backend
│   ├── controllers/        # Request handlers
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── middleware/        # Auth & validation
│   └── utils/             # Helper functions
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React Context
│   │   ├── services/      # API calls
│   │   └── utils/         # Helper functions
│   └── public/
├── docker-compose.yml      # Docker configuration
├── setup.bat/.sh          # Automated setup scripts
└── deploy.bat/.sh         # Deployment scripts
```

## Key Features Implementation

### 🤖 AI Recommendation Engine
- **Task Assignment**: Analyzes team member skills, workload, and performance to suggest optimal assignees
- **Deadline Estimation**: Uses task complexity and historical data to recommend realistic deadlines  
- **Priority Suggestions**: Considers project context and urgency to suggest appropriate priority levels
- **Explainable AI**: All suggestions come with reasoning that users can understand

### 📊 Team Dashboard
- **Real-time Metrics**: Live updates of team performance and task distribution
- **Workload Visualization**: Charts showing current capacity vs. workload for each team member
- **Performance Tracking**: Completion rates, on-time delivery, and productivity metrics
- **Interactive Charts**: Built with Recharts for responsive data visualization

### 🔔 Smart Notifications
- **Real-time Updates**: Instant notifications for task assignments, updates, and AI suggestions
- **Contextual Alerts**: Different notification types with appropriate priority levels
- **Notification History**: Track all notifications with read/unread status
- **In-app Toasts**: User-friendly toast notifications for immediate feedback

### 🛡️ Security & Authentication
- **JWT-based Auth**: Secure token-based authentication with refresh capabilities
- **Role-based Access**: Admin and team member roles with appropriate permissions
- **Input Validation**: Comprehensive validation using express-validator and yup
- **Rate Limiting**: Protection against API abuse and brute force attacks

### 📱 Responsive Design
- **Mobile-first**: Fully responsive design that works on all device sizes
- **Material-UI**: Modern, accessible UI components following Material Design principles
- **Dark/Light Theme**: Consistent theming throughout the application
- **Progressive Enhancement**: Works well even with JavaScript disabled

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running on port 27017
   - Check connection string in backend/.env
   - For Docker: ensure containers are on same network

2. **OpenAI API Errors**
   - Verify API key is correct and has sufficient credits
   - Check API key permissions and rate limits
   - Ensure OPENAI_API_KEY is set in backend/.env

3. **CORS Issues**
   - Verify CORS_ORIGIN in backend/.env matches frontend URL
   - Check that both frontend and backend are running on correct ports

4. **Docker Issues**
   - Ensure Docker Desktop is running
   - Check if ports 3000, 5000, and 27017 are available
   - Try `docker-compose down` and `docker-compose up --build`

### Development Tips

- Use `npm run dev` in backend for auto-restart on changes
- Frontend hot-reload is enabled by default with Vite
- Check browser console and network tab for debugging
- Use MongoDB Compass for database inspection
- Monitor API responses in browser dev tools

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the GitHub repository
- Check the troubleshooting section above
- Review the API documentation at `/api/health` endpoint

---

**Built with ❤️ using React, Node.js, MongoDB, and OpenAI**