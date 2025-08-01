# Supachat

Supachat is a real-time chat application inspired by Discord, built with Next.js and Supabase.

## Tech Stack

- **Frontend**: Next.js (React), TypeScript, Tailwind CSS
- **Backend**: Supabase (Auth, Realtime Database, Storage)
- **UI Components**: shadcn/ui
- **AI**: Genkit for Emoji Suggestions

## Features

- User authentication (Sign up, Log in) with Supabase Auth.
- Real-time messaging in a public channel.
- User presence (online/offline status).
- Typing indicators.
- Sending text messages and images.
- Image uploads handled by Supabase Storage.
- AI-powered emoji suggestions based on message content.
- Modern, responsive, dark-themed UI.

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

- Node.js (v18 or later)
- npm or yarn
- A Supabase account

### Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-repo/supachat.git
    cd supachat
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up Supabase:**
    - Go to [supabase.com](https://supabase.com/) and create a new project.
    - Navigate to the **SQL Editor** in your Supabase project dashboard.
    - Open the `supabase/schema.sql` file from this project, copy its content, and run it in the SQL Editor. This will create the necessary tables, policies, and storage buckets.

4.  **Configure environment variables:**
    - In your Supabase project, go to **Project Settings > API**.
    - Find your **Project URL** and **Project API keys** (the `anon` `public` key).
    - Create a `.env.local` file in the root of the project by copying the example file:
      ```bash
      cp .env.example .env.local
      ```
    - Open `.env.local` and replace the placeholder values with your Supabase URL and anon key.

5.  **Run the development server:**
    ```bash
    npm run dev
    ```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result. You can now sign up for a new account and start chatting!
