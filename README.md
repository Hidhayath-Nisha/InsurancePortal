# Insurance Application Management Portal

Read-only portal for browsing insurance applications. React and TypeScript render the table, while FastAPI fetches the records from Supabase. Search, product and status filters, and sorting update the table in the browser. The date filter and row action options are static.

## Set up Supabase

For a fresh project, run this in the Supabase SQL Editor to create the table and seed three demo applications. Coverage and premium are stored in whole US dollars. The UI displays missing values as hyphens and calculates expiry from `expiry_date`.

```sql
CREATE TABLE IF NOT EXISTS public.mock_data (
    application_id text PRIMARY KEY,
    application_date date NOT NULL,
    expiry_date date,
    owner_name text,
    phone text,
    product text NOT NULL,
    status smallint NOT NULL CHECK (status IN (1, 2, 3)),
    term_months smallint CHECK (term_months IN (6, 12, 24)),
    coverage integer CHECK (coverage >= 0),
    premium integer CHECK (premium >= 0),
    policy_number text CHECK (policy_number ~ '^[A-Za-z0-9]+$'),
    underwriting_status text
);

INSERT INTO public.mock_data (
    application_id, application_date, expiry_date, owner_name, phone, product,
    status, term_months, coverage, premium, policy_number, underwriting_status
)
VALUES
    ('DEMO001', CURRENT_DATE, CURRENT_DATE + 10, 'Taylor Reed', '212-555-0101',
     'NewBridge Final Expense', 1, NULL, NULL, NULL, NULL, NULL),
    ('DEMO002', CURRENT_DATE - 1, NULL, 'Maya Chen', '212-555-0142',
     'NewBridge Term', 2, 12, 250000, 48, NULL, 'In review'),
    ('DEMO003', CURRENT_DATE - 2, NULL, 'Jordan Ellis', '212-555-0168',
     'NewBridge Final Expense', 3, 6, 25000, 34, 'NB26F608', 'Approved')
ON CONFLICT (application_id) DO NOTHING;
```

Status values are `1` for Quote Started, `2` for Submitted, and `3` for Issued. Terms are measured in months.

With a publishable key, FastAPI reads as the Supabase `anon` role. This SQL grants read access to every row of the demo table and keeps row-level security enabled. Use it for fictional records you are comfortable exposing through the Supabase Data API.

```sql
ALTER TABLE public.mock_data ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE public.mock_data TO anon;
CREATE POLICY "Allow anonymous reads of demo applications"
    ON public.mock_data
    FOR SELECT TO anon
    USING (true);
```

## Run locally

You’ll need Node.js with npm, Python 3.11 or later, and a Supabase project.

1. Copy [`.env.example`](.env.example) to `.env` in the project root and fill in the project URL and publishable key. Git ignores the local `.env`.

   ```dotenv
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=sb_publishable_your_key_here
   ```

2. Install Python dependencies and start FastAPI from the project root.

   ```bash
   python3 -m venv .venv
   .venv/bin/python -m pip install -r requirements.txt
   .venv/bin/python -m uvicorn backend.main:app --reload
   ```

3. In a second terminal, install the frontend dependencies and start Vite.

   ```bash
   npm ci
   npm run dev
   ```

Open [the portal](http://localhost:5173). Vite proxies `/api/applications` to FastAPI on port 8000. You can also check [the API response](http://127.0.0.1:8000/api/applications) or open [the FastAPI docs](http://127.0.0.1:8000/docs).

Run `npm run build` to type-check and build the frontend.

## Deploy to Vercel

Import the repository with the **Vite** framework preset and use the repository root as the project root. Vercel serves the React build and runs [`api/applications.py`](api/applications.py) as a Python Function at `/api/applications`.

In **Settings → Environment Variables**, add `SUPABASE_URL` and `SUPABASE_KEY` for Production and any Preview deployments that should read demo data. Redeploy after adding or changing the variables. Open `/api/applications` on your deployment URL to verify that it returns a JSON array.
