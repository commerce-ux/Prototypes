# Case management in Commerce Hub

A clickable prototype of cases and tasks for National Pen, built with Cimpress UI (`@cimpress-ui/react`). Everything is dummy data and stays in your browser.

Live link: https://commerce-ux.github.io/Prototypes/case-management/

## How it works

- Sign in as one of the agents on the first screen. Use **Log out** (top right) to switch agents.
- Work is saved in the browser, so cases stay when you switch agents. **Start again with fresh data** on the sign-in screen resets it.

| Agent | Team | Role |
| --- | --- | --- |
| Emma Walsh | Customer Care | Care agent: oversees case completion and customer communication. Creates a complaint from order NPDEV_W8D2XK5P and sends a task to Production Support. |
| Owen Fitzgerald | Production Support | Investigates customer complaints. Claims the task from Team tasks, adds findings and closes it. |
| Hannah Byrne | Finance | Provides a resolution. Claims the refund task on CASE-10021 and closes it with the refund reference. |
| Tanishq Bhatia | Customer Care | Care supervisor: sees every queue, assigns and moves cases, reopens CASE-10024. |

Case creation currently allows only Complaint › Product quality › Damaged Product or Printing Issue. Other options are shown but disabled.

## Workflow

- **Intake:** a new case is Open, has an assigned team, and its owner is Unassigned.
- **Claim:** “Assign to me” makes you the owner and moves it to In Progress.
- **Handoff:** changing the assigned team clears the owner, so the case lands in the new team’s queue.
- Tasks work the same way, with their own assigned team and assignee, and inherit the case description, items and files.

## Updating

Replace `index.html` and push to `main`. The build only copies `index.html` into `dist/`.
