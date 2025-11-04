# SolutionPath - Infrastructure & Roadmap Planning Platform

## 🎯 Project Overview
SolutionPath is an intelligent plant and unit management platform with AI-powered solution recommendations and 5-year roadmap planning capabilities.

---

## ✅ Current Status

### Completed Features
- ✅ **Backend API** - Fully functional Express.js + TypeScript + PostgreSQL
- ✅ **Authentication System** - JWT-based with role-based access control
- ✅ **Database Schema** - Prisma ORM with comprehensive models
- ✅ **Recommendation Engine** - Intelligent solution suggestions
- ✅ **Frontend Foundation** - Next.js 16 + TypeScript + Tailwind CSS
- ✅ **Login/Register Pages** - Fixed input visibility with improved UX
- ✅ **Dashboard** - Main navigation hub

### Recent UX Improvements (Latest)
- ✅ Fixed input text color visibility in login/register forms
- ✅ Added proper text styling (text-gray-900, bg-white, placeholder:text-gray-400)
- ✅ Improved form contrast and readability

---

## 📂 Project Structure

```
solutionpath/
├── backend/                    # Express + TypeScript + Prisma
│   ├── src/
│   │   ├── controllers/       # API business logic
│   │   ├── routes/            # API endpoints
│   │   ├── middleware/        # Auth & RBAC
│   │   ├── utils/             # Helper functions
│   │   └── config/            # Database configuration
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── migrations/        # Database migrations
│   ├── .env                   # Environment variables
│   └── package.json
│
└── frontend/                   # Next.js + TypeScript + Tailwind
    ├── app/
    │   ├── (auth)/
    │   │   ├── login/         # Login page ✅
    │   │   └── register/      # Register page ✅
    │   ├── dashboard/         # Dashboard page ✅
    │   ├── layout.tsx         # Root layout with AuthProvider
    │   ├── page.tsx           # Home/landing page
    │   └── globals.css        # Global styles
    ├── lib/
    │   ├── api/               # API client functions
    │   ├── context/           # React Context (Auth)
    │   └── types/             # TypeScript definitions
    ├── components/            # Reusable UI components
    ├── .env.local             # Frontend environment variables
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Docker (for PostgreSQL)
- PostgreSQL running in Docker on port 5432

### Installation & Running

#### 1. Start Backend (Port 5000)
```bash
cd backend
npm install
npm run dev
```

#### 2. Start Frontend (Port 3000)
```bash
cd frontend
npm install
npm run dev
```

#### 3. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health

---

## 🔐 Test Credentials

### Admin Account
```
Email: simin@example.com
Password: simin123
Role: ADMIN
```

**Admin Privileges:**
- Full system access
- User management
- Solution catalog management
- Create/edit/delete all resources

---

## 📊 Database Schema

### Current Models

#### User
- Email, password (hashed)
- First name, last name
- Role: ADMIN | MANAGER | USER
- Active status

#### Infrastructure (To be replaced with Plant/Unit)
- Name, description, category
- Tags, details (JSON)
- Status: ACTIVE | INACTIVE | DEPRECATED
- Owner (User)

#### Solution
- Name, description, category
- Tags, features (JSON), pricing (JSON)
- Relationships to other solutions

#### SolutionRelationship
- Relationship types: COMPLEMENTARY, REQUIRED, ALTERNATIVE, UPGRADE
- Strength (1-10 scale)
- Description

#### Roadmap
- Name, description
- Start date, end date (5-year planning)
- Status: DRAFT | PENDING_APPROVAL | APPROVED | IN_PROGRESS | COMPLETED | CANCELLED
- Linked to infrastructure/plant
- Owner (User)

#### RoadmapItem
- Solution reference
- Planned date, completed date
- Estimated cost, actual cost
- Priority (1-5), quarter, year
- Status: PLANNED | IN_PROGRESS | COMPLETED | ON_HOLD | CANCELLED

---

## 🔄 Planned Changes

### 1. Database Restructuring
**Replace Infrastructure with Plant/Unit Model:**

```prisma
model Plant {
  id          String   @id @default(uuid())
  name        String
  description String?
  location    String?
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  units       Unit[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Unit {
  id          String   @id @default(uuid())
  name        String
  description String?
  plantId     String
  plant       Plant    @relation(fields: [plantId], references: [id])
  solutions   UnitSolution[]
  infrastructure UnitInfrastructure[]
  roadmaps    Roadmap[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model UnitSolution {
  id         String   @id @default(uuid())
  unitId     String
  unit       Unit     @relation(fields: [unitId], references: [id])
  solutionId String
  solution   Solution @relation(fields: [solutionId], references: [id])
  addedAt    DateTime @default(now())
  notes      String?
}

model UnitInfrastructure {
  id          String   @id @default(uuid())
  unitId      String
  unit        Unit     @relation(fields: [unitId], references: [id])
  name        String
  description String?
  category    String
  details     Json?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

### 2. Remove Approval System
- Remove `Approval` model
- Remove approval-related API endpoints
- Remove approval UI components

### 3. Update API Endpoints

**New Endpoints:**
```
Plants:
GET    /api/plants              - Get user's plants
POST   /api/plants              - Create new plant
GET    /api/plants/:id          - Get plant details
PUT    /api/plants/:id          - Update plant
DELETE /api/plants/:id          - Delete plant

Units:
GET    /api/plants/:plantId/units        - Get plant units
POST   /api/plants/:plantId/units        - Create unit
GET    /api/units/:id                    - Get unit details
PUT    /api/units/:id                    - Update unit
DELETE /api/units/:id                    - Delete unit

Unit Solutions:
GET    /api/units/:unitId/solutions      - Get unit solutions
POST   /api/units/:unitId/solutions      - Add solution to unit
DELETE /api/units/:unitId/solutions/:id  - Remove solution

Unit Infrastructure:
GET    /api/units/:unitId/infrastructure      - Get unit infrastructure
POST   /api/units/:unitId/infrastructure      - Add infrastructure
PUT    /api/units/:unitId/infrastructure/:id  - Update infrastructure
DELETE /api/units/:unitId/infrastructure/:id  - Delete infrastructure

Suggestions (Recommendations):
GET    /api/units/:unitId/suggestions    - Get solution suggestions for unit
POST   /api/suggestions/based-on-selections  - Get suggestions based on selected solutions
```

### 4. Frontend Pages to Build

```
/dashboard                    - Main hub (current)
/plants                       - List all plants
/plants/new                   - Create new plant
/plants/[id]                  - Plant details & units
/plants/[id]/units/new        - Create new unit
/units/[id]                   - Unit details (solutions + infrastructure)
/units/[id]/suggestions       - Solution suggestions for unit
/solutions                    - Browse solution catalog
/solutions/[id]               - Solution details
/roadmaps                     - List roadmaps
/roadmaps/[id]                - Roadmap timeline view
/admin                        - User management (ADMIN only)
```

### 5. Dashboard Updates

**Remove:**
- Approvals card
- Infrastructure card (replace with "My Plants")

**Update:**
- Infrastructure → My Plants
- Add "Browse Solutions" card
- Keep Recommendations card (highlighted)
- Admin Panel → User Management (admin only)

---

## 🔧 API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "USER"
  },
  "token": "jwt-token"
}
```

#### POST /api/auth/login
Login with email and password.

#### GET /api/auth/profile
Get current user profile (requires authentication).

---

### Recommendation Engine

#### POST /api/recommendations/based-on-selections
Get solution recommendations based on selected solutions.

**Request:**
```json
{
  "solutionIds": ["solution-id-1", "solution-id-2", "solution-id-3"]
}
```

**Response:**
```json
{
  "recommendations": [
    {
      "solution": {
        "id": "uuid",
        "name": "Azure Active Directory",
        "description": "...",
        "category": "Identity Management"
      },
      "score": 18,
      "reasons": [
        "complementary with Microsoft 365",
        "required with Azure Cloud"
      ],
      "relationshipType": "REQUIRED"
    }
  ],
  "message": "Found 5 recommended solutions based on your selections"
}
```

---

## 🎨 UI/UX Design Guidelines

### Color Palette
- **Primary**: Indigo-600 (#4F46E5)
- **Secondary**: Purple-600 (#9333EA)
- **Success**: Green-600
- **Error**: Red-600
- **Text**: Gray-900 (headings), Gray-600 (body)
- **Background**: Gray-50, White
- **Borders**: Gray-300

### Input Styling
All form inputs must include:
```css
className="... text-gray-900 bg-white placeholder:text-gray-400"
```

This ensures:
- Visible input text (text-gray-900)
- White background (bg-white)
- Visible placeholder text (placeholder:text-gray-400)

### Button Styles
- **Primary**: `bg-indigo-600 hover:bg-indigo-700`
- **Secondary**: `border-2 border-indigo-600 text-indigo-600`
- **Danger**: `bg-red-600 hover:bg-red-700`

---

## 📝 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/solutionpath
JWT_SECRET=solutionpath-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 🛠️ Development Workflow

### Making Database Changes

1. **Update schema.prisma**
```bash
cd backend
# Edit prisma/schema.prisma
```

2. **Create migration**
```bash
npx prisma migrate dev --name description-of-change
```

3. **Generate Prisma Client**
```bash
npx prisma generate
```

4. **Restart backend server**

### Adding New API Endpoints

1. Create controller in `backend/src/controllers/`
2. Create routes in `backend/src/routes/`
3. Register routes in `backend/src/index.ts`
4. Create API client function in `frontend/lib/api/`
5. Add TypeScript types in `frontend/lib/types/`

---

## 🔒 Security Features

- ✅ JWT token-based authentication
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Role-based access control (RBAC)
- ✅ Protected API endpoints with middleware
- ✅ Input validation
- ✅ SQL injection protection (Prisma ORM)
- ✅ CORS enabled

---

## 📦 Dependencies

### Backend
- express - Web framework
- prisma & @prisma/client - Database ORM
- jsonwebtoken - JWT authentication
- bcryptjs - Password hashing
- cors - Cross-origin resource sharing
- dotenv - Environment variables
- typescript - Type safety

### Frontend
- next - React framework
- react & react-dom - UI library
- tailwindcss - Utility-first CSS
- typescript - Type safety

---

## 🤝 Contributing

When making changes:
1. Update this README with new features
2. Add TypeScript types for new models
3. Document new API endpoints
4. Update frontend API clients
5. Test authentication flows

---

## 📄 License

Proprietary - All rights reserved

---

## 📞 Support

For questions or issues, contact the development team.

---

**Last Updated:** November 4, 2025
**Version:** 1.0.0
**Status:** Active Development
