This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Environment variables

Copy the example environment file to `.env.local`:

```powershell
Copy-Item .env.example .env.local
```

Or, in Bash:

```bash
cp .env.example .env.local
```

Replace the placeholder values in `.env.local` with your credentials:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `RESEND_API_KEY` | API key used to send verification emails |
| `NEXTAUTH_URL` | Application URL, such as `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Secret used to sign NextAuth tokens |
| `GEMINI_API_KEY` | Gemini API key for AI message suggestions |
| `GEMINI_URL` | Gemini streaming endpoint and model |
| `SIGNUP_SECRET` | Separate secret used to sign signup tokens |

Generate separate values for `NEXTAUTH_SECRET` and `SIGNUP_SECRET` with
`openssl rand -base64 32`. Get the Gemini key from
[Google AI Studio](https://aistudio.google.com/app/apikey). Keep all credentials
server-side, do not use a `NEXT_PUBLIC_` prefix, and do not commit `.env.local`.
Restart the development server after changing environment variables.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
