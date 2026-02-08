import twilio from 'twilio';

let client = null;
let accountSid = null;
let authToken = null;
let twilioPhoneNumber = null;

// Initialize Twilio client
export function initializeTwilio() {
  // Read environment variables when function is called, not at module load time
  accountSid = process.env.TWILIO_ACCOUNT_SID;
  authToken = process.env.TWILIO_AUTH_TOKEN;
  twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !twilioPhoneNumber) {
    console.warn('Twilio credentials not configured. SMS sending will be disabled.');
    return false;
  }

  client = twilio(accountSid, authToken);
  console.log('Twilio client initialized successfully');
  return true;
}

// Send SMS message
export async function sendSMS(toPhoneNumber, messageBody) {
  if (!client) {
    throw new Error('Twilio client not initialized');
  }

  try {
    const message = await client.messages.create({
      body: messageBody,
      from: twilioPhoneNumber,
      to: toPhoneNumber
    });

    return {
      success: true,
      sid: message.sid,
      status: message.status
    };
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw error;
  }
}

// Validate Twilio webhook signature
export function validateWebhook(req) {
  if (!authToken) {
    console.warn('Cannot validate webhook - Twilio auth token not configured');
    return true; // Allow in development
  }

  const signature = req.headers['x-twilio-signature'];
  const url = `${req.protocol}://${req.get('host')}${req.originalUrl}`;

  return twilio.validateRequest(authToken, signature, url, req.body);
}

export default {
  initializeTwilio,
  sendSMS,
  validateWebhook
};
