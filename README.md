[README.md](https://github.com/user-attachments/files/36272065/README.md)
<div align="center">
  <img src="assets/smart-it-hero.png" alt="Smart IT Help Desk — futuristic assistant robot and intelligent support workflow" width="100%" />

  <h1>Smart IT Help Desk</h1>
  <p><strong>Ontology-Driven University IT Support & Ticket Management System</strong></p>
  <p>Submit an IT issue, manage support tickets, and classify requests through an OWL ontology powered by the HermiT reasoner.</p>

  <p>
    <img src="https://img.shields.io/badge/Python-3.9%2B-3776AB?logo=python&logoColor=white" alt="Python 3.9+" />
    <img src="https://img.shields.io/badge/Flask-3.x-000000?logo=flask&logoColor=white" alt="Flask" />
    <img src="https://img.shields.io/badge/Java-8%2B-ED8B00?logo=openjdk&logoColor=white" alt="Java 8+" />
    <img src="https://img.shields.io/badge/Maven-3.6%2B-C71A36?logo=apachemaven&logoColor=white" alt="Maven 3.6+" />
    <img src="https://img.shields.io/badge/Knowledge%20Representation-OWL-6C5CE7" alt="OWL" />
    <img src="https://img.shields.io/badge/Reasoner-HermiT-0EA5E9" alt="HermiT" />
    <img src="https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white" alt="SQLite" />
  </p>

  <p>
    <a href="https://github.com/Mohamed-233/Smart-IT-Help-Desk">Repository</a>
    ·
    <a href="#getting-started">Get Started</a>
    ·
    <a href="#api-overview">API Overview</a>
  </p>
</div>

---

## Overview

**Smart IT Help Desk** is a university-focused IT support application. Students can create accounts, submit technical issues, and track their tickets. Support staff can review requests, update ticket statuses, and reply to students.

The project uses an **OWL ontology** created in Protégé to represent issue types, ticket categories, support teams, and solution types. A Java bridge runs the **HermiT** reasoner over that ontology and returns the classification result to the Flask backend. Ticket records and account data are stored in SQLite.

> **Important:** Ticket classification is based on the issue type selected by the student and the ontology's reasoning rules. The current version does not use NLP or a language model to infer a category directly from the free-text description.

## Contents

- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Running the Application](#running-the-application)
- [User Roles](#user-roles)
- [Configuration](#configuration)
- [API Overview](#api-overview)
- [Troubleshooting](#troubleshooting)
- [Current Limitations](#current-limitations)
- [Potential Improvements](#potential-improvements)

## Key Features

| Feature | Description |
| --- | --- |
| Ticket management | Students can submit tickets and follow them through the support process. |
| Ontology-based classification | The OWL ontology and HermiT reasoner determine the ticket category, responsible support team, and solution type. |
| Student accounts | Students can register, sign in, and view their own tickets. |
| Support-staff workflow | Support staff can view tickets, change their statuses, and reply. |
| Knowledge base | Articles can be searched and filtered by category. |
| Smart assistant interface | A dark interface with an animated Smart IT assistant robot. |
| Persistent storage | SQLite stores application data; the database is created on the first run. |

## How It Works

The application is split into a browser-based frontend, a Python backend, a Java reasoning bridge, and an OWL ontology.

```mermaid
flowchart TD
    A[Student or Support Staff] --> B[Frontend<br/>HTML · CSS · JavaScript]
    B --> C[Flask Backend<br/>backend/app.py]
    C --> D[(SQLite Database)]
    C --> E[Java Reasoner Bridge]
    E --> F[HermiT Reasoner]
    F --> G[OWL Ontology<br/>Protégé]
    G --> F
    F --> E
    E --> C
    C --> B
```

### Ticket classification flow

1. A student selects an issue type and submits a ticket.
2. The Flask backend sends the relevant ticket information to the Java reasoner bridge.
3. The Java program loads the OWL ontology and adds the ticket information as a fact.
4. HermiT performs ontology reasoning using the classes and relationships defined in the ontology.
5. The reasoner returns the inferred category, support team, and solution type as JSON.
6. Flask stores the ticket and its classification result in SQLite and returns the response to the frontend.

The first classification may take longer because Maven downloads the required Java libraries and compiles the reasoner. Later classifications should be faster.

## Technology Stack

| Layer | Technologies | Responsibility |
| --- | --- | --- |
| Frontend | HTML, CSS, JavaScript | User interface and ticket interactions |
| Backend | Python, Flask | Application routes, authentication, ticket workflow, and API |
| Database | SQLite | Persistent ticket and account data |
| Knowledge representation | OWL, Protégé | Defines issue classes, relationships, and classification knowledge |
| Reasoning | Java, OWL API, HermiT | Loads the ontology and performs logical inference |
| Build tool | Apache Maven | Builds and launches the Java reasoner component |

## Project Structure

```text
Smart-IT-Help-Desk/
├── backend/
│   └── app.py                         # Flask application and API
├── frontend/
│   ├── index.html                     # Main application page
│   ├── script.js                      # Frontend interactions and knowledge-base articles
│   └── style.css                      # Application styling
├── ontology/
│   └── Smart_IT_Help_Desk.owl         # OWL ontology edited with Protégé
├── reasoner/
│   ├── pom.xml                        # Maven dependencies and build configuration
│   └── src/main/java/
│       └── ReasonerBridge.java        # Java bridge to the OWL reasoner
├── .gitignore
├── README.md
├── requirements.txt
├── run.bat                            # Windows launcher
└── run.sh                             # macOS/Linux launcher
```

The SQLite database (`backend/tickets.db`) is created automatically when the application first runs; it may not exist in a fresh clone.

## Getting Started

### Prerequisites

Install the following tools before running the application:

| Tool | Minimum version | Verify installation |
| --- | --- | --- |
| Python | 3.9+ | `python --version` |
| Java JDK | 8+ | `java -version` |
| Apache Maven | 3.6+ | `mvn -v` |

Make sure `python`, `java`, and `mvn` are available from your terminal's `PATH`.

### 1. Clone the repository

```bash
git clone https://github.com/Mohamed-233/Smart-IT-Help-Desk.git
cd Smart-IT-Help-Desk
```

### 2. Start the application

**Windows** — double-click `run.bat`, or run it from Command Prompt:

```bat
run.bat
```

**macOS / Linux** — make the script executable, then run it:

```bash
chmod +x run.sh
./run.sh
```

The launcher scripts create a Python virtual environment, install the packages listed in `requirements.txt`, and start the Flask server.

### 3. Open the application

When the server is running, open:

```text
http://127.0.0.1:5000
```

### Manual startup

If you prefer to start Flask manually:

```bash
python -m venv .venv
```

Activate the environment:

```bash
# Windows PowerShell
.\.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate
```

Install dependencies and start the backend:

```bash
pip install -r requirements.txt
cd backend
python app.py
```

**Note:** The Java reasoner still requires a working Java and Maven installation, even when Flask is started manually.

## User Roles

### Students

- Create an account from the sign-in screen.
- Submit IT support tickets.
- View and follow their own tickets.
- Add comments where supported by the ticket workflow.
- Close or delete their own tickets, according to the application's current permissions.

### Support staff

- Access the support dashboard.
- View submitted tickets.
- Update ticket statuses.
- Reply to tickets.

### First-run administrator account

On the first run, the application prints the support administrator email and a randomly generated password in the terminal. **Save the password when it is displayed; it is shown only once.** You can set your own initial credentials with the environment variables described below before the first run.

## Configuration

The application supports the following environment variables:

| Variable | Purpose | Default |
| --- | --- | --- |
| `MAVEN_CMD` | Full path to the Maven executable | `mvn` found on `PATH` |
| `ADMIN_EMAIL` | Email for the initial support administrator | `admin@university.edu` |
| `ADMIN_PASSWORD` | Password for the initial support administrator | Random password printed once |
| `FLASK_DEBUG` | Enables Flask debug mode when set to `1` | `0` |

Examples for setting a custom Maven executable:

```powershell
# Windows PowerShell
$env:MAVEN_CMD = "C:\path\to\apache-maven\bin\mvn.cmd"
```

```bash
# macOS / Linux
export MAVEN_CMD=/path/to/apache-maven/bin/mvn
```

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before the first application run if you want to choose the initial administrator credentials.

## API Overview

The Flask backend currently exposes the following routes:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/register` | Register a student account |
| `POST` | `/api/login` | Sign in |
| `POST` | `/api/logout` | Sign out |
| `GET` | `/api/me` | Get the current user |
| `GET` / `POST` | `/api/tickets` | List or create tickets |
| `PATCH` / `DELETE` | `/api/tickets/<id>` | Update or delete a ticket |
| `POST` | `/api/tickets/<id>/comments` | Add a ticket comment |
| `POST` | `/api/tickets/<id>/classify` | Run classification for a ticket |
| `POST` | `/api/tickets/clear` | Clear tickets (permission-controlled) |
| `GET` | `/api/articles` | Retrieve knowledge-base articles |

## Troubleshooting

### Maven is not found

Check that Maven is installed and that `mvn -v` works. If it does not, set `MAVEN_CMD` to the full path of `mvn` (or `mvn.cmd` on Windows), as shown in [Configuration](#configuration).

### A ticket is saved without a category

The ticket may still be saved if the reasoner cannot run. Common causes include:

- Java is not installed or is not available on `PATH`.
- Maven is not installed or `MAVEN_CMD` points to an invalid location.
- The first-run dependency download cannot reach the internet.

Resolve the underlying issue, open the ticket, and use **Classify with the reasoner** to try again.

### The first classification is slow

On its first run, Maven downloads the OWL API and HermiT dependencies and compiles the Java reasoner. This initial setup can take longer than later runs.

## Current Limitations

- The category is based on the issue type selected by the student; the free-text report is not currently analyzed using NLP or a language model.
- Knowledge-base articles are currently stored in `frontend/script.js` rather than a separate database or content service.
- A live hosted demo and application screenshots are not included in this repository yet.

## Potential Improvements

These are possible future enhancements, not features currently implemented:

- Add natural-language analysis to suggest an issue type from the student's description.
- Move knowledge-base articles into a managed database or editable admin interface.
- Add automated tests for API routes, permissions, and ontology classification cases.
- Add deployment instructions and a hosted demo environment.
- Add real application screenshots and a short walkthrough video.

## Contributing

Contributions and suggestions are welcome. To propose a change:

1. Fork the repository.
2. Create a feature branch.
3. Make and test your changes locally.
4. Open a pull request describing the change.

## License

No license file is currently included. Unless a license is added to the repository, the project should not be assumed to grant permission for reuse, redistribution, or modification.

---

<div align="center">
  <strong>Smart IT Help Desk</strong><br />
  <sub>Ontology-driven support. Clearer ticket workflows.</sub>
</div>
