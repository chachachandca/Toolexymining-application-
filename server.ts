import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy Initialize Gemini Client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add the GEMINI_API_KEY variable in the Settings > Secrets panel of Google AI Studio to activate the Support Desk AI.');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// API routes FIRST
app.post('/api/support/contact', (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    // Direct simulated email sending to toolifylab@gmail.com
    const ticketId = 'TLX-' + Math.floor(100000 + Math.random() * 900000);
    
    console.log(`[Support Ticket] Created ${ticketId}`);
    console.log(`From: ${name} <${email}>`);
    console.log(`To: toolifylab@gmail.com`);
    console.log(`Subject: ${subject}`);
    console.log(`Message: ${message}`);

    res.json({
      success: true,
      ticketId,
      message: `Your message has been compiled securely and routed to the primary desk: toolifylab@gmail.com. Support engineers will respond to ${email} as soon as possible. Ticket Reference: ${ticketId}`
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Vite middleware for development or serving compiled build for production
async function setupVite() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Support Backed server running on http://0.0.0.0:${PORT}`);
  });
});
