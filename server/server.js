import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';
import nodemailer from 'nodemailer';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Groq SDK
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

// Nodemailer Transporter Setup
const transporter = nodemailer.createTransport({
    service: 'gmail', // Or any other email service
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// API endpoint to generate summary
app.post('/api/summarize', async (req, res) => {
    const { transcript, prompt } = req.body;

    if (!transcript || !prompt) {
        return res.status(400).json({ error: 'Transcript and prompt are required.' });
    }

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful assistant that summarizes meeting transcripts.',
                },
                {
                    role: 'user',
                    content: `Here is the transcript:\n\n${transcript}\n\nPlease summarize it based on the following instruction: "${prompt}"`,
                },
            ],
            model: 'llama3-8b-8192',
        });

        const summary = chatCompletion.choices[0]?.message?.content || 'Sorry, I could not generate a summary.';
        res.json({ summary });
    } catch (error) {
        console.error('Error with Groq API:', error);
        res.status(500).json({ error: 'Failed to generate summary.' });
    }
});

// API endpoint to share summary via email
app.post('/api/share', async (req, res) => {
    const { summary, recipientEmail } = req.body;

    if (!summary || !recipientEmail) {
        return res.status(400).json({ error: 'Summary and recipient email are required.' });
    }

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: recipientEmail,
        subject: 'Your AI-Generated Meeting Summary',
        text: `Here is your meeting summary:\n\n${summary}`,
    };

    try {
        await transporter.sendMail(mailOptions);
        res.json({ message: `Summary sent to ${recipientEmail}` });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ error: 'Failed to send email.' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});