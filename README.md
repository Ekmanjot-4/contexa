# Contexa

### Context-aware memory for projects that evolve through meetings.

Contexa is an AI-powered project memory and continuity platform designed to solve a common problem in collaborative work: **important context gets buried across meetings**.

Teams rarely lose information because it was never discussed. They lose it because decisions change, deadlines move, responsibilities shift, blockers emerge, and the reasoning behind those changes becomes difficult to reconstruct later.

Contexa turns meeting conversations into **structured, project-level memory**.

Instead of treating meetings as isolated chronological records, Contexa organizes information around the **project, topics, decisions, changes, action items, and relationships between them**. Users can then ask questions about a project and receive contextual answers grounded in the meetings that produced that information.

> **Contexa preserves context, not just chronology.**

---

## What Contexa Does

A typical Contexa workflow looks like this:

```text
Create Project
      ↓
Add Meetings
      ↓
Extract project information
      ↓
Build Project Memory
      ↓
Ask questions about the project
      ↓
Receive contextual answers + source meetings
```

For every meeting, Contexa extracts structured information such as:

- Decisions
- Action items
- Changes
- Conflicts and blockers
- Important project context
- Entities and relationships
- Uncertain information requiring review

This information is stored as project memory and can be queried later.

### Example

Suppose a team initially agrees that:

> Dashboard deadline → Friday

A later meeting says:

> "Let's move the dashboard deadline to Tuesday."

A traditional meeting archive gives you two pieces of text.

Contexa can understand the **relationship between those meetings** and answer:

> **What changed about the dashboard deadline?**

with the relevant change and the meetings that support it.

This makes Contexa useful for reconstructing **how a project evolved**, rather than simply searching through old meeting transcripts.

---

# Why Contexa?

Modern project communication is distributed across recurring meetings, conversations, decisions, and changing requirements.

The problem is not simply:

> "Where is the information?"

It is:

> **"What is the current context, what changed, and why?"**

Contexa is designed around that distinction.

### Chronology vs. Context

Traditional meeting systems primarily organize information like:

```text
Meeting 1
Meeting 2
Meeting 3
Meeting 4
```

Contexa aims to organize it more like:

```text
Project
│
├── Dashboard
│   ├── Deadline
│   ├── Decisions
│   ├── Changes
│   └── Related Meetings
│
├── Authentication
│   ├── Decisions
│   ├── Blockers
│   └── Action Items
│
└── API
    ├── Changes
    └── Dependencies
```

This contextual structure makes it easier to understand the state of a project without manually reconstructing its history.

---

# Core Features

### Meeting Intelligence

Contexa processes meeting transcripts using an LLM and extracts structured project information.

### Project Memory

Extracted information is associated with the relevant project instead of remaining trapped inside individual meeting records.

### Contextual Q&A

Users can ask questions about a project and receive answers grounded in its accumulated meeting context.

### Source-backed Answers

Answers include the meetings used to construct the response, allowing users to verify important information against the original context.

### Knowledge Graph

Contexa represents important project relationships using a graph structure, allowing related entities, decisions, meetings, and changes to be connected.

### Uncertainty Handling

The extraction pipeline can flag ambiguous or uncertain information using `needsReview` rather than treating every model output as unquestionable fact.

### Privacy-aware Logging

PII such as email addresses and phone numbers is masked before relevant information is written to application logs.

### LLM Observability

Contexa records LLM operation metadata including:

- Latency
- Input tokens
- Output tokens
- Total tokens
- Estimated cost
- Success/failure

### API Protection

The backend uses authentication, project-level authorization, and rate limiting to protect application and AI endpoints.

---

# Tech Stack

## Frontend

- React
- Vite
- Axios

## Backend

- Node.js
- Express
- MongoDB
- JWT authentication
- bcrypt

## AI

- Groq API
- Structured LLM outputs

## Knowledge Graph

- Neo4j

## Infrastructure

- Docker
- GitHub Actions
- Vercel
- Render

---

# Run Contexa Locally in ~10 Minutes

## Prerequisites

Make sure you have:

- Node.js 20+
- npm
- MongoDB
- Neo4j
- A Groq API key

You can run MongoDB and Neo4j locally or use hosted instances.

---

## 1. Clone the repository

```bash
git clone https://github.com/Ekmanjot-4/contexa.git
cd contexa
```

---

## 2. Configure the backend

```bash
cd backend
npm install
```

Create:

```text
backend/.env
```

Add:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

GROQ_API_KEY=your_groq_api_key

NEO4J_URI=your_neo4j_uri
NEO4J_USERNAME=your_neo4j_username
NEO4J_PASSWORD=your_neo4j_password

FRONTEND_URL=http://localhost:5173
```

Then start the backend:

```bash
npm run dev
```

The API should now be available at:

```text
http://localhost:5000
```

You can verify it with:

```text
http://localhost:5000/health
```

Expected response:

```json
{
  "status": "ok"
}
```

---

## 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create:

```text
frontend/.env
```

Add:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the URL shown by Vite, normally:

```text
http://localhost:5173
```

---

# First Run

Once Contexa is running:

1. Create an account.
2. Log in.
3. Create a project.
4. Add a meeting transcript.
5. Let Contexa extract the meeting information.
6. Open the project context.
7. Ask a question about the project.

For example:

```text
What decisions have been made about the dashboard?
```

or:

```text
What changed about the dashboard deadline?
```

Contexa will return the answer along with relevant source meetings.

---

# Architecture

At a high level:

```text
                 ┌──────────────┐
                 │   React UI   │
                 └──────┬───────┘
                        │
                      Axios
                        │
                        ▼
                 ┌──────────────┐
                 │ Express API  │
                 └──────┬───────┘
                        │
          ┌─────────────┼─────────────┐
          │             │             │
          ▼             ▼             ▼
      MongoDB         Groq          Neo4j
     Application     LLM API     Knowledge Graph
       Memory
          │             │             │
          └─────────────┼─────────────┘
                        ▼
                 Project Context
                        │
                        ▼
                 Contextual Q&A
```

The backend acts as the central orchestration layer between the application database, LLM services, and knowledge graph.

---

# Security & Reliability

Contexa includes several safeguards around authentication and AI-generated information.

### Authentication

Users authenticate using JWT-based authentication.

### Authorization

Projects are protected at the project level so authenticated users cannot access another user's project data.

### Rate Limiting

API endpoints are rate-limited, with stricter limits applied to AI-powered question answering.

### Error Handling

External AI and database operations are wrapped with error handling so failures do not silently propagate through the application.

### Uncertain Information

The extraction pipeline can mark ambiguous information with `needsReview`.

### Source Verification

Q&A responses include source meetings so users can verify generated answers against the underlying project context.

### PII Protection

Sensitive identifiers such as emails and phone numbers are masked before being written to relevant application logs.

---

# Development

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm run dev
```

Run backend tests:

```bash
cd backend
npm test
```

Build the frontend:

```bash
cd frontend
npm run build
```

---

# Project Structure

```text
contexa/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── data/
│   ├── raw/
│   ├── cleaned/
│   └── evals/
│
├── .github/
│   └── workflows/
│
└── README.md
```

---

# Current Scope

Contexa's current MVP focuses on:

- Meeting ingestion
- Structured information extraction
- Project-level context
- Knowledge graph relationships
- Contextual project Q&A
- Source-backed answers
- Authentication and authorization
- AI observability
- Rate limiting
- Deployment

The system deliberately focuses on **project memory and contextual retrieval** rather than attempting to become a general-purpose meeting assistant.

---

# Future Work

Potential extensions include:

- Retrieval-augmented generation improvements
- More advanced graph reasoning
- Automatic transcript ingestion
- Audio-to-text pipelines
- Improved semantic search
- Human feedback loops
- Larger evaluation datasets
- Automated regression evaluation
- More sophisticated confidence estimation
- Project-level change timelines

---

# Evaluation

Contexa is being evaluated using a labelled dataset of realistic, messy project conversations.

The evaluation focuses on whether the system correctly identifies:

- Decisions
- Action items
- Changes
- Conflicts
- Project entities
- Uncertain information

The evaluation pipeline is designed to produce reproducible metrics rather than relying solely on qualitative examples.

---

# Limitations

Contexa uses an LLM, so generated information is not guaranteed to be correct.

The system therefore treats uncertainty as a first-class concern through:

- `needsReview` flags
- Source-backed answers
- Structured extraction
- Evaluation datasets
- LLM observability

The current MVP is optimized for a single deployed application instance. Some infrastructure components, such as rate-limit storage, would require additional infrastructure such as Redis for horizontally scaled deployments.

---

# Deployment

The current application architecture supports separate frontend and backend deployments.

```text
Frontend → Vercel
Backend  → Render
Database → MongoDB
Graph    → Neo4j
LLM      → Groq
```

Environment-specific configuration is supplied through deployment environment variables.

---

# Project Philosophy

Contexa is built around a simple idea:

> **A project's memory should reflect how the project evolved, not just when someone
