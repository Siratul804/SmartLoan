# SmartLoan Automated Calling System

A premium dashboard to manage automated debt collection calls using Twilio.

## Setup Instructions

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment Variables:**
   Rename `.env.example` to `.env` and fill in your Twilio credentials:
   - `TWILIO_ACCOUNT_SID`: Found in your Twilio Console.
   - `TWILIO_AUTH_TOKEN`: Found in your Twilio Console.
   - `TWILIO_PHONE_NUMBER`: Your Twilio purchased number.

3. **Run the Application:**
   ```bash
   npm run dev
   ```
   The dashboard will be available at `http://localhost:3000`.

## Features
- **Bangladeshi Number Support:** Automatically prefixes numbers with `+880`.
- **Customizable Message:** Admin can set the text for the automated voice.
- **Real-time Logs:** Keep track of initiated calls (stored locally).
- **Modern UI:** Built with Tailwind CSS 4.0 for a premium feel.

## Important Note on Twilio
If you are using a **Twilio Trial Account**, you can only make calls to **Verified Caller IDs**. You must verify the destination Bangladeshi number in the Twilio Console before it will work.
