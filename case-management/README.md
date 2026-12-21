# Case management in Commerce Hub

A clickable prototype of cases and tasks for National Pen, built with Cimpress UI (`@cimpress-ui/react`). Everything is dummy data and stays in your browser.

Live link: https://commerce-ux.github.io/Prototypes/case-management/

## How it works

- Sign in as one of the agents on the first screen. Use **Log out** (top right) to switch agents.
- Work is saved in the browser, so cases stay when you switch agents. **Start again with fresh data** on the sign-in screen resets it.

| Agent | Team | Journey |
| --- | --- | --- |
| John Murphy | Customer Care | Create a case from order NPDEV_W8D2XK5P, tag items, add a first task |
| Marcus Weber | Production Support | Claim and close the reprint task |
| Priya Nair | Customer Care | Assign a queue case to yourself, then hand it off to Logistics |
| Aoife Byrne | Logistics | Pick up the handoff from the Logistics queue |
| Kelly O’Brien | Finance | Claim and finish the refund task on CASE-10021 |
| Tanishq Bhatia | Care supervisor | See every queue and reopen CASE-10024 |

## Workflow

- **Intake:** a new case is Open, has an assigned team, and its owner is Unassigned.
- **Claim:** “Assign to me” makes you the owner and moves it to In Progress.
- **Handoff:** changing the assigned team clears the owner, so the case lands in the new team’s queue.
- Tasks work the same way, with their own assigned team and assignee, and inherit the case description, items and files.

## Updating

Replace `index.html` and push to `main`. The build only copies `index.html` into `dist/`.
