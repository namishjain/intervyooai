# Intervyoo

Intervyoo is an AI-powered interview preparation app. Users sign in with an email and password, verify a one-time code sent to their email, then submit a job description, a self-description, and a PDF resume to receive a personalized interview report.

## How it works

1. **Sign in:** The frontend sends an email and password to the backend. The backend sends a one-time verification code through its configured SMTP provider and sets an HTTP-only JWT session cookie after the code is verified.
2. **Submit interview details:** A signed-in user enters a job description and self-description and uploads a PDF resume. The frontend sends these to the backend as a multipart request, including the session cookie.
3. **Generate a report:** The backend extracts text from the PDF and sends it, together with the descriptions, to Google Generative AI. It validates the generated report, stores it in MongoDB for that user, and returns it to the frontend.
4. **Review reports:** The frontend displays the generated report and can load the user's saved report list. Protected backend endpoints use the JWT cookie to verify the session and restrict report access to its owner.

## Requirements

- Node.js 20.19 or later (or Node.js 22.12 or later)
- npm
- A MongoDB database
- An SMTP mail provider account with a verified sending domain (the example uses Resend SMTP)
- A Google Generative AI API key

## Run locally

### 1. Configure the backend

From the repository root, copy the backend environment template:

```powershell
Copy-Item backend\.env.example backend\.env
```

Set the following values in `backend/.env`:

| Variable | Value |
| --- | --- |
| `MONGO_URI` | MongoDB connection string for your database |
| `JWT_SECRET` | A long, random secret used to sign sessions |
| `GOOGLE_GENAI_API_KEY` | Google Generative AI API key |
| `SMTP_HOST` | SMTP server hostname (Resend: `smtp.resend.com`) |
| `SMTP_PORT` | SMTP server port (`465` for implicit TLS, `587` for STARTTLS) |
| `SMTP_SECURE` | `true` for implicit TLS or `false` for STARTTLS |
| `SMTP_USER` | SMTP username (Resend: `resend`) |
| `SMTP_PASSWORD` | SMTP password (Resend: your API key) |
| `EMAIL_FROM` | Verified sender, for example `Intervyoo <auth@example.com>` |
| `FRONTEND_ORIGIN` | `http://localhost:5173` |

The backend exposes `POST /api/auth/signup` with `{ "email": "...", "password": "...", "confirmPassword": "..." }` and `POST /api/auth/login` with `{ "email": "...", "password": "..." }`. Both start the OTP process after validating the account details; `POST /api/auth/verify-otp` accepts `{ "email": "...", "otp": "123456", "purpose": "signup" }` or `"login"` and sets the session cookie on success. Signup passwords must be 8–72 UTF-8 bytes and the confirmation must match.

### 2. Install dependencies

Install dependencies for the AI service, backend, and frontend. Run these commands from the repository root:

```powershell
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 3. Configure the frontend

Copy the frontend environment template:

```powershell
Copy-Item frontend\.env.example frontend\.env
```

Set these values in `frontend/.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:3000
```

Vite reads these values when it starts. Restart the frontend dev server after changing them.

### 4. Start the backend and frontend

Open two terminals at the repository root.

In the first terminal, start the backend:

```powershell
Set-Location backend
node server.js
```

The backend connects to MongoDB and listens on port `3000` by default.

In the second terminal, start the frontend:

```powershell
Set-Location frontend
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Useful frontend commands

Run these from the `frontend` directory:

```powershell
npm run lint
npm run build
```

## Troubleshooting

- **MongoDB connection fails:** verify `MONGO_URI` and confirm your MongoDB network access rules allow your machine to connect.
- **Email verification is unavailable:** check the SMTP settings, credentials, and that the sender in `EMAIL_FROM` is verified with your provider.
- **API requests fail or return CORS errors:** keep `FRONTEND_ORIGIN` set to the exact frontend origin (`http://localhost:5173`) and `VITE_API_BASE_URL` set to `http://localhost:3000`.
- **Changes to frontend environment variables have no effect:** restart Vite after editing `frontend/.env`.

Do not commit `.env` files or put server secrets in frontend variables. Only variables prefixed with `VITE_` are intended for the browser and are visible to users.
