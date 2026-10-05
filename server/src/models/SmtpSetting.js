import mongoose from 'mongoose';

// Single document (_id: 'smtp') holding the mail server details entered in Admin > Email settings
const smtpSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'smtp' },
    provider: { type: String, enum: ['smtp', 'gmail_script'], default: 'smtp' },
    scriptUrl: { type: String, default: '', trim: true }, // Google Apps Script web app (sends via your Gmail over HTTPS)
    scriptSecretEnc: { type: String, default: '' },
    host: { type: String, default: '', trim: true },
    port: { type: Number, default: 587 },
    encryption: { type: String, enum: ['ssl', 'tls', 'none'], default: 'tls' },
    username: { type: String, default: '', trim: true },
    passEnc: { type: String, default: '' }, // password stored encrypted, never sent back to the browser
    fromEmail: { type: String, default: '', trim: true },
    fromName: { type: String, default: '', trim: true },
    notifyEmail: { type: String, default: '', trim: true }, // gets "new paid order" mails
  },
  { timestamps: true }
);

export default mongoose.model('SmtpSetting', smtpSchema);
