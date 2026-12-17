# Smart IT Help Desk

A university IT help desk where the **ontology does the thinking**. A student reports a problem, and an OWL ontology built in Protégé, reasoned over by the HermiT reasoner, decides the ticket category, the support team that gets it and the suggested solution. None of this is hard-coded in the application.

![Python](https://img.shields.io/badge/Flask-000000?logo=flask&logoColor=white) ![Java](https://img.shields.io/badge/Java-OWL%20API%20%2B%20HermiT-ED8B00?logo=openjdk&logoColor=white) ![Ontology](https://img.shields.io/badge/Ontology-Prot%C3%A9g%C3%A9-7B61FF) [![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

![Student dashboard with the Smart IT assistant robot, recent tickets, system status and ticket counters](docs/screenshots/dashboard.jpg)

<table>
<tr>
<td><img src="docs/screenshots/tickets.jpg" alt="Ticket log: each ticket shows its ID, priority, inferred category and support team"></td>
<td><img src="docs/screenshots/knowledge-base.jpg" alt="Knowledge base with troubleshooting guides filtered by category"></td>
</tr>
<tr>
<td align="center"><sub>Each ticket's category and team are inferred by HermiT</sub></td>
<td align="center"><sub>Knowledge base: guides students can follow on their own</sub></td>
</tr>
</table>

## Features

- **Ticket lifecycle**: create a ticket and follow it from `Open` to `In Progress`, `Resolved` and `Closed`.
- **Ontology-based classification**: category, department and solution type are inferred by HermiT from the rules in the `.owl` file.
- **Two roles**: students see only their own tickets; support staff see every ticket, change statuses and reply.
- **Comments**: a conversation thread on each ticket, labelled Student or Support.
- **Knowledge base**: guides with search and category filters.
- **Interface**: dark, animated single-page frontend with the Smart IT assistant robot, usable on mobile.
- **Fails safely**: if the reasoner cannot run, the ticket is still saved and can be classified later with one click.

## How it works

```
Browser (frontend/)
   │  fetch /api/...
   ▼
Flask (backend/app.py) ──► SQLite (backend/tickets.db, created on first run)
   │
   │  mvn exec:java
   ▼
Java ReasonerBridge ──► OWL API + HermiT ──► ontology/Smart_IT_Help_Desk.owl
```

1. The student picks an issue type, for example *Wi-Fi or internet*. Flask maps it to an ontology class (`NetworkIssue`).
2. Flask starts the Java program, which loads the ontology and adds the new ticket as a fact: a `SupportTicket` with a `hasIssueType` link to an individual of that issue class.
3. HermiT checks the ontology is consistent and infers what the rules imply:
   - the ticket's category class, such as `NetworkTicket`
   - the department it is `assignedTo`, such as `NetworkTeam`
   - the solution class it `suggestsSolution`, such as `NetworkSolution`
4. The program prints the result as JSON. Flask looks up the matching troubleshooting steps, stores everything in SQLite and returns it to the browser.

To change how tickets are routed, edit the ontology in Protégé. No Python change is needed.

### Issue types

| Issue type shown to the student | Ontology class | Inferred category | Solution |
| --- | --- | --- | --- |
| Wi-Fi or internet | `NetworkIssue` | `NetworkTicket` | `NetworkSolution` |
| Laptop or hardware | `HardwareIssue` | `HardwareTicket` | `HardwareSolution` |
| Software or installation | `SoftwareIssue` | `SoftwareTicket` | `SoftwareSolution` |
| Account or password | `AccountIssue` | `AccountTicket` | `AccountSolution` |
| University platform or portal | `UniversityPlatformIssue` | `PlatformTicket` | `PlatformSolution` |

## Requirements

| Tool | Version | Check |
| --- | --- | --- |
| Python | 3.9 or newer | `python --version` |
| Java (JDK) | 8 or newer | `java -version` |
| Maven | 3.6 or newer | `mvn -v` |

The first ticket needs internet access so Maven can download OWL API and HermiT.

## Quick start

**Windows**: double-click `run.bat`.
**macOS / Linux**: `./run.sh`

Both scripts create a virtual environment, install the Python packages and start the server. Then open **http://127.0.0.1:5000**.

Manual start:

```bash
pip install -r requirements.txt
cd backend
python app.py
```

If `mvn -v` does not work in your terminal, point the app to Maven:

```bash
set MAVEN_CMD=C:\path\to\apache-maven\bin\mvn.cmd         # Windows cmd
$env:MAVEN_CMD = "C:\path\to\apache-maven\bin\mvn.cmd"    # PowerShell
export MAVEN_CMD=/path/to/apache-maven/bin/mvn            # macOS, Linux
```

The first ticket is slow because Maven downloads libraries and compiles the reasoner once. Later tickets take a few seconds each.

## Accounts

- **Students** create an account on the sign-in screen (name, email, password of at least 6 characters).
- **Support admin**: on the first run the terminal prints the admin email and a random password. It is shown once, so write it down. To choose your own, set `ADMIN_PASSWORD` (and optionally `ADMIN_EMAIL`) before the first run.

| Role | Can do |
| --- | --- |
| Student | Create tickets, see own tickets, comment, re-run classification, close or delete own tickets |
| Support | Everything a student can do, on all tickets, plus setting any status (including `Open` and `In Progress`) |

## Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `MAVEN_CMD` | Full path of Maven | found on `PATH` |
| `ADMIN_EMAIL` | First admin email | `admin@university.edu` |
| `ADMIN_PASSWORD` | First admin password | random, printed once |
| `FLASK_DEBUG` | `1` turns on Flask debug mode | `0` |

## Project structure

```
Smart_IT_Help_Desk/
├── backend/
│   └── app.py              Flask API, SQLite, calls the reasoner
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js           single-page UI and the built-in knowledge base articles
├── ontology/
│   └── Smart_IT_Help_Desk.owl   Protégé ontology (classes, rules, sample data)
├── reasoner/
│   ├── pom.xml             Maven project (OWL API 5.1.20, HermiT 1.4.3)
│   └── src/main/java/ReasonerBridge.java
├── requirements.txt
├── run.bat                 Windows launcher
└── run.sh                  macOS / Linux launcher
```

## API

All endpoints except `/api/me`, `/api/register`, `/api/login`, `/api/logout` and `/api/articles` require a signed-in session.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/register` | Create a student account |
| `POST` | `/api/login` | Sign in (limited to 8 failed attempts per 5 minutes) |
| `POST` | `/api/logout` | Sign out |
| `GET` | `/api/me` | Current user, or `null` |
| `GET` | `/api/tickets` | List tickets (own, or all for support) |
| `POST` | `/api/tickets` | Create a ticket and classify it |
| `PATCH` | `/api/tickets/<id>` | Change status |
| `DELETE` | `/api/tickets/<id>` | Delete a ticket |
| `POST` | `/api/tickets/<id>/comments` | Add a comment |
| `POST` | `/api/tickets/<id>/classify` | Run the reasoner again on a ticket |
| `POST` | `/api/tickets/clear` | Delete all visible tickets with the given statuses |
| `GET` | `/api/articles` | Knowledge base articles |

Example:

```bash
curl -X POST http://127.0.0.1:5000/api/tickets \
  -H "Content-Type: application/json" -b cookies.txt \
  -d '{"title":"No Wi-Fi in the library","description":"Cannot connect since this morning","issueType":"Wi-Fi or internet","priority":"High"}'
```

Priorities are `Low`, `Medium`, `High` and `Critical`.

## Troubleshooting

**A ticket was saved without a category.** The reasoner failed: Maven not found, no internet on the first run, or no Java. The ticket is kept and the message says why. Fix the cause, open the ticket and press **Classify with the reasoner**.

**"Maven was not found."** Install Maven and add it to `PATH`, or set `MAVEN_CMD`.

**The first ticket times out.** The first run downloads dependencies. Run `mvn -q compile` once inside `reasoner/` and try again.

**Lost the admin password.** Delete `backend/tickets.db` (this removes all tickets and users) and start again, or set `ADMIN_PASSWORD` before that first run.

## Known limits

- The category comes from the issue type the student picks, not from the text of the report.
- The knowledge base articles live in `frontend/script.js`; `/api/articles` returns an empty list and the frontend falls back to the built-in ones.
- The server listens on `127.0.0.1` only and uses Flask's development server. Put it behind a production WSGI server before exposing it to a network.
- Each ticket starts a new Maven and JVM process, which is why classification takes a few seconds.

## Built with

Python · Flask · SQLite · Java · Maven · OWL API · HermiT · Protégé · HTML, CSS and vanilla JavaScript
