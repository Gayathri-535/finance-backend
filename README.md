# Finance Backend API

## Description
Backend system for managing financial records with role-based access.

## Features
- User Management (Admin, Analyst, Viewer)
- Financial Records CRUD
- Dashboard Summary APIs
- Role-Based Access Control
- Input Validation

## Tech Stack
- Node.js
- Express
- SQLite

## How to Run
1. npm install
2. node server.js

## API Endpoints

### Users
POST /users  
GET /users  

### Records
POST /records (Admin only)  
GET /records  

### Summary
GET /summary/income  
GET /summary/expense  
GET /summary/balance  