# User Authentication and Authorization API

## Prodigy InfoTech – Backend Development Internship

**Task:** 03 – Authentication and Authorization

**Developer:** Jeevarathinam P

## Project Overview

A RESTful API that implements secure user registration, login, JWT authentication, password hashing and role-based access control using Node.js, Express.js, MySQL and Prisma ORM.

## Features

- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Role-Based Access Control (RBAC)
- USER, ADMIN and OWNER roles
- Protected API endpoints
- MySQL database integration
- Input validation and error handling
- Duplicate email prevention
- Environment variable protection

## Technologies Used

- Node.js
- Express.js
- MySQL
- Prisma ORM
- JSON Web Token (JWT)
- bcrypt
- dotenv
- Postman
- Git and GitHub

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | / | Public |
| POST | /register | Public |
| POST | /login | Public |
| GET | /profile | Authenticated users |
| GET | /users | ADMIN, OWNER |
| GET | /admin | ADMIN, OWNER |
| GET | /owner | OWNER |

## Role-Based Access Control

| Permission | USER | ADMIN | OWNER |
|---|---|---|---|
| Access Profile | Yes | Yes | Yes |
| View Users | No | Yes | Yes |
| Admin Dashboard | No | Yes | Yes |
| Owner Dashboard | No | No | Yes |

## Installation and Setup

1. Clone the repository.
2. Install dependencies using `npm install`.
3. Create a MySQL database named `user_authentication`.
4. Copy `.env.example` to `.env`.
5. Configure database credentials and JWT secret.
6. Apply database migrations using `npx prisma migrate deploy` with an appropriately privileged database account.
7. Generate Prisma Client using `npx prisma generate`.
8. Configure the restricted runtime database account.
9. Start the server using `node server.js`.

Server URL: http://localhost:3000

## API Testing

The API can be tested using Postman.

Test scenarios include:

- Successful user registration
- Successful user login
- Protected profile access
- Unauthorized access
- Forbidden access
- Admin authorization
- Owner authorization
- Duplicate email registration
- Invalid email validation
- Incorrect password handling
- Invalid JWT token handling

## Security Features

- Passwords are hashed using bcrypt.
- JWT tokens expire after one hour with the example configuration.
- Sensitive credentials are stored in environment variables.
- Protected routes require authentication.
- Role-based middleware restricts unauthorized access.
- Password hashes are excluded from API responses.

## Project Structure

    UserAuthenticationAPI/
    ├── prisma/
    │   ├── migrations/
    │   └── schema.prisma
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── prisma.config.ts
    ├── server.js
    └── README.md

## Conclusion

This project demonstrates backend authentication, authorization, database integration and REST API development. It was developed as part of the Prodigy InfoTech Backend Development Internship.

## Author

Jeevarathinam P

Backend Development Intern – Prodigy InfoTech