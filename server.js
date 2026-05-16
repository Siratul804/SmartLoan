require('dotenv').config();
const express = require('express');
const twilio = require('twilio');
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Twilio Credentials
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve frontend files from root directory

// Endpoint to make a call
app.post('/api/make-call', async (req, res) => {
    const { phoneNumber, message } = req.body;

    if (!phoneNumber || !message) {
        return res.status(400).json({ success: false, error: 'Phone number and message are required.' });
    }

    if (!accountSid || !authToken || !twilioPhoneNumber) {
        return res.status(500).json({ success: false, error: 'Twilio is not configured. Please fill in the .env file or use Demo Mode.' });
    }

    // Ensure number is in E.164 format (Bangladesh: +880...)
    let formattedNumber = phoneNumber.trim();
    if (!formattedNumber.startsWith('+')) {
        if (formattedNumber.startsWith('0')) {
            formattedNumber = '+880' + formattedNumber.substring(1);
        } else if (!formattedNumber.startsWith('880')) {
            formattedNumber = '+880' + formattedNumber;
        } else {
            formattedNumber = '+' + formattedNumber;
        }
    }

    try {
        const call = await client.calls.create({
            twiml: `<Response><Say voice="alice">${message}</Say></Response>`,
            to: formattedNumber,
            from: twilioPhoneNumber,
        });

        res.json({ success: true, callSid: call.sid });
    } catch (error) {
        console.error('Twilio Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
