# Task Assignment Tool

A simple yet powerful team task management application with Kanban board functionality.

## Features

- 🔐 User authentication and team management
- 📋 Task creation, editing, and assignment
- 🎯 Kanban board with drag-and-drop
- 👥 Team collaboration and member management
- 📊 Task dashboard and analytics
- 🔍 Search and filtering capabilities
- ⚡ Real-time updates

## Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- React Query for state management
- React Router for navigation
- React Beautiful DND for drag-and-drop

**Backend:**
- Node.js + Express
- MongoDB with Mongoose
- JWT authentication
- Socket.io for real-time updates
- bcrypt for password hashing

## Quick Start

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables (see .env.example files)
4. Start development: `npm run dev`

## Development

- `npm run dev` - Start both client and server in development mode
- `npm run build` - Build both client and server for production
- `npm start` - Start the production server

## Folder Structure

```
task-assignment-tool/
├── client/          # React frontend
├── server/          # Express backend
├── package.json     # Root workspace configuration
└── README.md
```

## Environment Setup

### Server (.env)
```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/task-assignment-tool
JWT_SECRET=your-secret-key
```

### Client (.env)
```
VITE_API_URL=http://localhost:5000
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License
