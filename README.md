Question App — Backend

Backend API for a question and survey management application.

The project provides functionality for managing question groups,
creating questions of different types, and retrieving data for the client side.

====================================
Technologies
====================================

- Node.js
- Express
- PostgreSQL
- pg-promise
- JWT (authentication)

====================================
Installation
====================================

1. Clone the repository
   git clone https://github.com/avduas/question-app-backend.git

2. Navigate to the project folder
   cd question-app-backend

3. Install dependencies
   npm install

====================================
Environment Variables
====================================

Create a .env file in the project root:

PORT=3001
DATABASE_URL=postgresql://user:password@localhost:5432/question_app
JWT_SECRET=your_jwt_secret

====================================
Database
====================================

PostgreSQL is used as the database.

Main tables:

pool.owners
- id
- email
- password_hash

pool.question_groups
- id
- owner_id
- name

pool.questions
- id
- owner_id
- group_id
- question_text
- type_question

pool.answers
- id
- owner_id
- group_id
- question_id
- answer_text

For questions of type "text", the answers table may be empty.

====================================
Running the project
====================================

npm start

The backend server will be available at:
http://localhost:3001

====================================
Main API endpoints
====================================

POST  /auth/login
POST  /questiongroup
GET   /questiongroup/:group_id
POST  /:group_id/postnewquestion
GET   /getquestion?question_id=ID

====================================
Features
====================================

- Support for multiple question types: text, radio, checkbox
- Input validation
- Owner-based access control
- Proper handling of text questions using LEFT JOIN

License: MIT
