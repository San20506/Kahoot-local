# Quick Start Guide - MongoDB Setup

## Option 1: MongoDB Atlas (Recommended - 5 minutes)

MongoDB Atlas is a free cloud database - no installation needed!

### Steps:
1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create a free account
3. Create a free cluster (M0 - Free tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/kahoot_clone`)
6. Update `server/.env`:
   ```
   MONGODB_URI=mongodb+srv://your-connection-string
   ```

---

## Option 2: Install MongoDB Locally (Ubuntu/Debian)

```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu $(lsb_release -cs)/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update package database
sudo apt-get update

# Install MongoDB
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify it's running
sudo systemctl status mongod
```

---

## After MongoDB is Ready

### Terminal 1 - Backend
```bash
cd /home/sandy/Projects/Kahoot-local/server
npm run dev
```

### Terminal 2 - Frontend
```bash
cd /home/sandy/Projects/Kahoot-local/client
npm run dev
```

### Open Browser
http://localhost:5173

---

## Quick Test (If using Atlas)

The app will connect automatically - just update the `.env` file!
