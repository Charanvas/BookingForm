# Property Booking Management System

A comprehensive property booking management system with role-based access control for Admins, Users/Buyers, and Channel Partners.

## Features

### User Roles

1. **Admin**
   - Manage all properties
   - Approve/reject user registrations
   - View all bookings
   - Manage users and channel partners

2. **User/Buyer**
   - Register and create account
   - Create property bookings
   - View their own bookings
   - Track booking status

3. **Channel Partner**
   - Register with RERA ID
   - Create bookings for clients
   - View bookings under their reference
   - Track commission and referrals

### Key Functionalities

- **Property Booking Form** with comprehensive fields:
  - Applicant information (with co-applicant support)
  - Property selection with detailed specifications
  - Pricing breakdown and payment details
  - Finance options and source tracking
  - Legal compliance and digital signatures

- **User Management**
  - Admin approval workflow
  - Role-based access control
  - Profile management

- **Property Management**
  - Add/Edit/Delete properties
  - Track property status (Available, Booked, Sold, Blocked)
  - Pricing management

- **Booking Management**
  - Create detailed bookings
  - Track booking status
  - View booking history
  - Cancel bookings

## Tech Stack

### Backend
- Node.js + Express
- PostgreSQL with Sequelize ORM
- JWT Authentication
- Bcrypt for password hashing
- Nodemailer for email notifications

### Frontend
- React 18 with Vite
- TailwindCSS for styling
- Framer Motion for animations
- React Hook Form for form handling
- React Router for navigation
- Axios for API calls

## Installation

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v13 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend