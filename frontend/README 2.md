# Cognition Study Workbench (Frontend)

Local-first UI for the cognition learning loop.

## Run

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

- `/input` Input Desk
  - upload files or paste text
  - generate `input-package.json`
- `/action` Action Desk
  - edit/save `action-card.json`
  - submit/save `submission.json`
- `/archive` Archive Desk
  - list rounds
  - inspect round details
  - compare key fields with previous round

## Local Data Path

All data is written outside frontend, under:

`study/workspace`

Expected structure:

```text
study/workspace/
  session.json
  rounds/
    round-001/
      materials/
      input-package.json
      action-card.json
      diagnosis.json
      submission.json
```

## Notes

- This MVP does not call model APIs.
- Collaboration remains chat-driven; UI handles input/output organization.
