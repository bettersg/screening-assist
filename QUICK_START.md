# Quick Start Guide

## ✅ Port Configuration

- **Frontend**: Port **3001** (changed from 5173)
- **Backend**: Port **8000**
- **Ollama**: Port **11434**

Port 5173 has been cleared and is no longer used.

## 🚀 Starting the Application

### Option 1: Use the startup script (Recommended)

```bash
./start.sh
```

This will:
- Check if Ollama is running
- Clear ports 3001, 8000, and 5173
- Start backend on port 8000
- Start frontend on port 3001
- Show logs in real-time

### Option 2: Manual startup

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
python -m api.main
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## 🛑 Stopping the Application

```bash
./stop.sh
```

Or manually:
```bash
# Kill processes on specific ports
lsof -ti :3001 | xargs kill -9
lsof -ti :8000 | xargs kill -9
```

## 📍 Access Points

- **Frontend UI**: http://localhost:3001
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] Python 3.10+ installed
- [ ] Node.js 18+ installed
- [ ] Ollama installed and running (`ollama serve`)
- [ ] Ollama model pulled (`ollama pull llama3.1:latest`)
- [ ] Backend dependencies installed (`pip install -r backend/requirements.txt`)
- [ ] Frontend dependencies installed (`npm install` in frontend/)
- [ ] `.env` file created in backend/ (copy from `.env.example`)

## 🔧 Configuration

### Backend (.env)
```bash
cd backend
cp .env.example .env
# Edit .env with your settings
```

Key settings:
- `OLLAMA_ENDPOINT=http://127.0.0.1:11434`
- `OLLAMA_MODEL=llama3.1:latest`
- `ALLOWED_ORIGINS=http://localhost:3001`

### Frontend (vite.config.ts)
Already configured to:
- Run on port 3001
- Proxy API requests to backend (port 8000)

## 📄 Adding Your Documents

Place your PDF documents in:
- `docs/screening/` - Screening protocols
- `docs/reporting/` - Reporting guidelines

Then upload via API:
```bash
curl -X POST "http://localhost:8000/api/documents/upload" \
  -F "file=@docs/screening/your_protocol.pdf" \
  -F "document_type=screening_guide" \
  -F "title=Your Protocol Title"
```

Or use the admin UI once the frontend is running.

## 🐛 Troubleshooting

### Port already in use
```bash
# Run the stop script
./stop.sh

# Or manually kill processes
lsof -ti :3001 | xargs kill -9
lsof -ti :8000 | xargs kill -9
```

### Ollama not responding
```bash
# Check if Ollama is running
curl http://127.0.0.1:11434/api/tags

# Start Ollama
ollama serve

# Verify model is available
ollama list
```

### Backend won't start
```bash
# Check logs
cat logs/backend.log

# Verify virtual environment
cd backend
source venv/bin/activate
python -m api.main
```

### Frontend won't start
```bash
# Check logs
cat logs/frontend.log

# Reinstall dependencies
cd frontend
rm -rf node_modules
npm install
npm run dev
```

## 📊 Next Steps

1. **Upload your screening and reporting PDFs**
2. **Configure screening questions** via admin UI or API
3. **Set up decision tree** for reporting workflow
4. **Test with synthesized data** (included in database seed)
5. **Customize for your organization's protocols**

## 🔐 Security Note

This is a development setup. Before production:
- Enable Supabase authentication
- Configure SSL/TLS
- Review and test RLS policies
- Conduct security audit
- Obtain legal/compliance review

---

For detailed documentation, see [README.md](README.md)
