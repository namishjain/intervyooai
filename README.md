# Intervyoo

Intervyoo is an AI-powered interview preparation app. Users sign in with an email and password, verify a one-time code sent to their email, then submit a job description, a self-description, and a PDF resume to receive a personalized interview report.

## How it works

1. **Sign in:** The frontend sends an email and password to the backend. The backend sends a one-time verification code through the Brevo API and sets an HTTP-only JWT session cookie after the code is verified.
2. **Submit interview details:** A signed-in user enters a job description and self-description and uploads a PDF resume. The frontend sends these to the backend as a multipart request, including the session cookie.
3. **Generate a report:** The backend extracts text from the PDF and sends it, together with the descriptions, to Google Generative AI. It validates the generated report, stores it in MongoDB for that user, and returns it to the frontend.
4. **Review reports:** The frontend displays the generated report and can load the user's saved report list. Protected backend endpoints use the JWT cookie to verify the session and restrict report access to its owner.

## Requirements

- Node.js 20.19 or later (or Node.js 22.12 or later)
- npm
- A MongoDB database
- A Brevo account with a verified sender email address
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
| `BREVO_API_KEY` | Brevo API key; keep it secret |
| `BREVO_SENDER_EMAIL` | Email address verified in Brevo |
| `BREVO_SENDER_NAME` | Optional sender name, for example `Intervyoo` |
| `FRONTEND_ORIGIN` | `http://localhost:5173` |

The backend exposes `POST /api/auth/signup` with `{ "email": "...", "password": "...", "confirmPassword": "..." }` and `POST /api/auth/login` with `{ "email": "...", "password": "..." }`. Signup sends an email verification code; `POST /api/auth/verify-otp` accepts `{ "email": "...", "otp": "123456", "purpose": "signup" }` and creates the account. Login verifies the password and creates a session directly. Signup passwords must be 8–72 UTF-8 bytes and the confirmation must match.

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

## Run with Docker Compose

First configure `backend/.env` as described above. From the repository root, build and start both services:

```sh
docker compose up --build
```

Open `http://localhost:5173` for the frontend. The backend API is available at `http://localhost:3001` (mapped to port `3000` inside its container). Stop both services with `Ctrl+C`, or run `docker compose down` from another terminal.

## Useful frontend commands

Run these from the `frontend` directory:

```powershell
npm run lint
npm run build
```

## Troubleshooting

- **MongoDB connection fails:** verify `MONGO_URI` and confirm your MongoDB network access rules allow your machine to connect.
- **Email verification is unavailable:** check `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, and that the sender address is verified in Brevo.
- **API requests fail or return CORS errors:** for Docker Compose, keep `FRONTEND_ORIGIN` set to the exact frontend origin (`http://localhost:5173`) and `VITE_API_BASE_URL` set to `http://localhost:3001`. For local development, use `http://localhost:3000`.
- **Changes to frontend environment variables have no effect:** restart Vite after editing `frontend/.env`.

Do not commit `.env` files or put server secrets in frontend variables. Only variables prefixed with `VITE_` are intended for the browser and are visible to users.
