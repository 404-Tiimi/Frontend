# Haaga-Helia survey service – Frontend (Course Ohjelmistoprojekti 1)
This project is a collaboration project in a course Ohjelmistoprojekti 1 where participants create functioning application that has possible real life use case.

This repository contains the frontend of the survey service. Users can open a survey via a shared link, answer it anonymously and survey creators can view the results as a report. The survey creation and management is done in the Thymeleaf admin interface in the [backend](https://github.com/404-Tiimi/Backend).

# Technology stack
The frontend is built with React and TypeScript, using:

- **React 19** component based user interface.
- **TypeScript** typed code, for example the shared survey data type in `src/types.ts`.
- **Vite** development server and production builds.
- **Material UI (MUI)** UI components and the dark theme.
- **MUI X Charts** bar charts in the report view.
- **React Router** routing with `HashRouter`.
- **ESLint** linting.
- **GitHub Actions + GitHub Pages** building and deploying the application.

# Application structure
```
src/
├── main.tsx                  # Entry point, wraps the app in HashRouter
├── App.tsx                   # Routes
├── types.ts                  # InquiryData type shared by the views
└── Components/
    ├── InquiryView.tsx       # Answering a survey
    └── ReportView.tsx        # Viewing the answers of a survey
```

# Implemented capabilities
- Open a survey by its id and show its title, description and questions.
- Answer open text questions and single-choice (radio button) questions.
- Send the answers of one submission to the backend as a response session.
- Show a success or error message after submitting.
- View a report of a survey: answers grouped by question.
- Show the answers of single-choice questions as a bar chart and the answers of open questions as a list.
- Show the number of answers per question.

# Usage and Routing
The application has two views. The routing uses `HashRouter`, so the route is written after the `#` sign. This way GitHub Pages does not return 404 when a page is opened directly or refreshed.

| Route | View | Description |
| --- | --- | --- |
| `/#/inquiry/:id` | InquiryView | Answer the survey with the given id |
| `/#/report/:id` | ReportView | View the answers of the survey with the given id |

For example the survey 1 is answered in `https://<deployment-url>/Frontend/#/inquiry/1` and its report is found in `https://<deployment-url>/Frontend/#/report/1`.

The frontend has no login. Creating and editing surveys requires login and is done in the backend's management interface.

# Backend API
The frontend uses the following [backend](https://github.com/404-Tiimi/Backend) REST endpoints. The base URL is set with `VITE_API_URL`.

| Method | Endpoint | Used in | Description |
| --- | --- | --- | --- |
| GET | `inquiry/{id}` | InquiryView, ReportView | Fetch a survey and its questions |
| POST | `sessions` | InquiryView | Create a response session for one submission |
| POST | `answers` | InquiryView | Save the answers of the session |
| GET | `answers` | ReportView | Fetch all answers |

Request body of `POST answers`:

```json
{
  "sessionId": 1,
  "answers": [
    { "questionId": 1, "text": "Good food" }
  ]
}
```

# Getting started
Requirements: Node.js 22 or newer and npm.

```bash
git clone https://github.com/404-Tiimi/Frontend.git
cd Frontend
npm ci
```

Create a file `.env.local` to the project root and set the backend address there:

```env
VITE_API_URL=http://localhost:8080/
```

The URL must end with `/`, because the app appends paths such as `inquiry/1` and `sessions` to it. `.env.local` is ignored by git, do not commit it.

Start the development server:

```bash
npm run dev
```

## Scripts
| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type check and build the application to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm run deploy` | Build and publish `dist/` to GitHub Pages manually with `gh-pages` |

# Contribution
??

# Deployment
The frontend is deployed to GitHub Pages. The workflow `.github/workflows/deploy.yml` runs on every push to `main`: it installs the dependencies, builds the application and publishes `dist/` to GitHub Pages.

The address of the backend is added as a repository secret named `VITE_API_URL` under **Settings > Secrets and variables > Actions**. Vite embeds the value into the application at build time, so the frontend must be built again if the backend address changes.

The application is served from the path `/Frontend/` (the `base` setting in `vite.config.ts`). The backend and database are deployed to https://csc.fi/ (Rahti and Pukki), see the backend README.