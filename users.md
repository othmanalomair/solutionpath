# SolutionPath Test User Accounts

## 🔐 Test Credentials

All test accounts are ready to use on http://localhost:3000

---

## 👨‍💼 Administrator Account

**Role:** ADMIN

```
Email:    simin@example.com
Password: simin123
Name:     Simin User
```

### Admin Dashboard Features:
- 👥 **User Management** - Create, edit, delete users and manage permissions
- 💡 **Solution Management** - Manage solution catalog and relationships
- Full system access

### What You'll See:
- Blue-indigo gradient "User Management" card
- Purple-pink gradient "Solution Management" card
- Admin-specific getting started checklist

---

## 📊 Account Manager

**Role:** MANAGER

```
Email:    sarah.manager@example.com
Password: manager123
Name:     Sarah Johnson
```

### Manager Dashboard Features:
- 📊 **Customer's Roadmap** - View and manage all customer roadmaps
- Track customer progress
- Provide recommendations to customers
- Generate reports

### What You'll See:
- Green-teal gradient "Customer's Roadmap" card
- Manager-specific getting started checklist

---

## 👤 Normal User (Customer)

**Role:** USER

```
Email:    john.user@example.com
Password: user123
Name:     John Smith
```

### User Dashboard Features:
- 🏭 **My Plant** - Manage plants, units, and solutions
- 💡 **Solutions** - Browse solution catalog
- 🗺️ **Roadmaps** - Create and manage 5-year roadmaps
- ✨ **Recommendations** - Get AI-powered solution suggestions

### What You'll See:
- Clean white cards for Plant, Solutions, Roadmaps
- Purple gradient "Recommendations" card (highlighted)
- User workflow getting started checklist

---

## 🎯 Quick Login Guide

### For Testing Admin Features:
1. Go to http://localhost:3000/login
2. Login with: `simin@example.com` / `simin123`
3. You'll see: User Management + Solution Management cards

### For Testing Manager Features:
1. Go to http://localhost:3000/login
2. Login with: `sarah.manager@example.com` / `manager123`
3. You'll see: Customer's Roadmap card

### For Testing User Features:
1. Go to http://localhost:3000/login
2. Login with: `john.user@example.com` / `user123`
3. You'll see: My Plant + Solutions + Roadmaps + Recommendations cards

---

## 📋 User Comparison Table

| Feature | USER | MANAGER | ADMIN |
|---------|------|---------|-------|
| **Dashboard Cards** | 4 cards | 1 card | 2 cards |
| Manage Own Plant | ✅ | ❌ | ❌ |
| View Solutions | ✅ | ❌ | ❌ |
| Create Roadmaps | ✅ | ❌ | ❌ |
| Get Recommendations | ✅ | ❌ | ❌ |
| View Customer Roadmaps | ❌ | ✅ | ❌ |
| Manage Users | ❌ | ❌ | ✅ |
| Manage Solutions | ❌ | ❌ | ✅ |

---

## 🔄 Switching Between Accounts

To test different dashboard views:

1. **Sign out** from current account (click "Sign Out" button in header)
2. **Login** with different credentials from above
3. Dashboard will automatically show role-appropriate cards

---

## 🎨 Visual Differences by Role

### USER Dashboard:
- White cards with indigo accents
- Purple gradient for Recommendations
- 4 feature cards + getting started guide

### MANAGER Dashboard:
- Green-teal gradient card
- Focus on customer management
- 1 primary card + getting started guide

### ADMIN Dashboard:
- Blue-indigo gradient (User Management)
- Purple-pink gradient (Solution Management)
- 2 admin cards + getting started guide

---

## 📝 Notes

- All passwords are simple for testing purposes
- Change passwords in production
- Accounts can be modified via Admin panel or database
- Each role has a completely different experience

---

## 🔒 Security Information

**Database:** PostgreSQL (Docker container on port 5432)
**Database Name:** solutionpath
**Authentication:** JWT tokens
**Password Hashing:** bcrypt with 10 rounds

---

**Created:** November 4, 2025
**Application:** SolutionPath - Infrastructure & Roadmap Planning
**Environment:** Development/Testing

---

## 🆘 Troubleshooting

### Can't Login?
- Verify backend is running: http://localhost:5000/health
- Verify frontend is running: http://localhost:3000
- Check credentials match exactly (case-sensitive)

### Wrong Dashboard?
- Sign out completely
- Clear browser cache if needed
- Login again with correct credentials

### Need More Users?
- Admin can create users via User Management panel
- Or register new accounts at http://localhost:3000/register (will be USER by default)

---

**For role changes, contact system administrator or update directly in database.**
