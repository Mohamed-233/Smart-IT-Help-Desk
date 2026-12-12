# Smart IT Help Desk

A university IT help desk. A student describes a problem, and an OWL ontology built in Protégé, reasoned over by HermiT, decides the ticket category, the support team and the suggested solution.

## Features

- Create tickets and follow them from submission to solution.
- Classification by the ontology and the HermiT reasoner, never by hard-coded rules.
- Student accounts and a support-staff role that changes statuses and replies to tickets.
- Knowledge base with search and category filters.
- Animated dark interface with the Smart IT assistant robot.

## How the parts fit together

    Browser (frontend/)  ->  Flask (backend/app.py)  ->  Maven  ->  Java ReasonerBridge  ->  ontology/Smart_IT_Help_Desk.owl
                                  |
                                  +-> SQLite (backend/tickets.db, created on first run)

- `ontology/Smart_IT_Help_Desk.owl` holds the rules, for example "a ticket with a NetworkIssue is a NetworkTicket, assigned to NetworkTeam". Open it in Protégé to edit it.
- `reasoner/` is a small Java program. It loads the ontology, adds the new ticket as a fact, runs HermiT and prints the category, team and solution type as JSON.
- Maven builds and launches that program and downloads OWL API and HermiT on the first run.
- Flask starts the Java program for every new ticket, stores the result in SQLite and serves `frontend/`.

## Requirements

| Tool | Version | Check |
| --- | --- | --- |
| Python | 3.9 or newer | `python --version` |
| Java (JDK) | 8 or newer | `java -version` |
| Maven | 3.6 or newer | `mvn -v` |

## Run it

Windows: double-click `run.bat`.
macOS or Linux: `./run.sh`.

Both create a virtual environment, install the Python packages and start the server. Then open http://127.0.0.1:5000.

By hand:

    pip install -r requirements.txt
    cd backend
    python app.py

If `mvn -v` does not work in your terminal, point to Maven instead:

    set MAVEN_CMD=C:\path\to\apache-maven\bin\mvn.cmd        (Windows cmd)
    $env:MAVEN_CMD = "C:\path\to\apache-maven\bin\mvn.cmd"   (PowerShell)
    export MAVEN_CMD=/path/to/apache-maven/bin/mvn           (macOS, Linux)

The first ticket is slow because Maven downloads libraries and compiles the reasoner once. Later tickets take a few seconds.

## Accounts

- Students create an account on the sign-in screen and see only their own tickets.
- On the first run the terminal prints the support admin email and a random password. It is shown once, so write it down. To choose your own, set `ADMIN_PASSWORD` (and optionally `ADMIN_EMAIL`) before the first run.
- Support staff see all tickets, change statuses and reply. A student can close or delete their own tickets.

## Settings (environment variables)

| Variable | Purpose | Default |
| --- | --- | --- |
| `MAVEN_CMD` | Full path of Maven | found on `PATH` |
| `ADMIN_EMAIL` | First admin email | `admin@university.edu` |
| `ADMIN_PASSWORD` | First admin password | random, printed once |
| `FLASK_DEBUG` | `1` turns on Flask debug mode | `0` |

## If a ticket is saved without a category

The reasoner failed (Maven not found, no internet on the first run, no Java). The ticket is still saved and the message says why. Fix the cause, open the ticket and press "Classify with the reasoner".

## Project layout

    backend/app.py        Flask API, SQLite, calls the reasoner
    frontend/             index.html, style.css, script.js
    ontology/             Protégé OWL file
    reasoner/             Java and Maven project (OWL API + HermiT)
    run.bat, run.sh       one-command start

## API

`POST /api/register`, `POST /api/login`, `POST /api/logout`, `GET /api/me`,
`GET|POST /api/tickets`, `PATCH|DELETE /api/tickets/<id>`, `POST /api/tickets/<id>/comments`,
`POST /api/tickets/<id>/classify`, `POST /api/tickets/clear`, `GET /api/articles`.

## Known limits

- The category comes from the issue type the student picks, not from the text of the report.
- The knowledge base articles live in `frontend/script.js`.
