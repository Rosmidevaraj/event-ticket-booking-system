# Event Ticket Booking System

## Project Overview
The Event Ticket Booking System is a full-stack web application that allows users to register, log in, browse events, search for events, book tickets, and cancel bookings.

Administrators can create, update, and delete events and manage available seats.

## Technologies Used

### Frontend
- React.js
- Vite
- HTML
- CSS
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

### Testing
- Jest
- Supertest

## Features

### User
- User registration and login
- Secure password hashing
- JWT-based authentication
- View available events
- Search events
- Book tickets
- View personal bookings
- Cancel bookings

### Admin
- Create events
- Update event details
- Delete events
- Add available seats

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── _tests_/
│   ├── app.js
│   └── server.js
├── frontend/
│   └── src/
├── prompts/
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Rosmidevaraj/event-ticket-booking-system.git
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
MONGO_URI=mongodb://127.0.0.1:27017/event_ticket_booking
PORT=3000
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm start
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### 4. Run backend tests

```bash
cd backend
npm test
```

## Test Results

Backend test execution:

- Test Suites: 1 passed
- Tests: 9 passed
- Tests failed: 0

## My AI Usage

ChatGPT (OpenAI) was used to understand requirements, learn concepts, implement features, debug errors, and prepare documentation.

AI usage documentation is available in the `prompts` folder.

## Author

Sharmila Rosmi