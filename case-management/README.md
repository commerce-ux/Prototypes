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

- **Cases** have a reporter (whoever opened it, fixed) and an owner (set to the creator, can be changed). Cases that arrive without an owner, such as web emails, wait in a team’s queue until someone picks them up.
- **Tasks** have a team (required) and an assignee (optional). Unassigned tasks wait in the team’s queue; “Assign to me” picks them up.
- The case drawer is one conversation: the opening post, comments, task cards and system events, with a pinned comment box (Attach, Add task).
- Open cases show on the order page as a badge with a popover, on the progress bar and on tagged line items.

- **To-dos** in the header list notifications for case owners, reporters and task assignees. You can mute a case (from a notification or the case ⋮ menu) or pause all notifications.
- Create case is the same form wherever you start: customer and order, title, case type › category › subcategory › sub-subcategory (optional), what happened, items (optional checkboxes), priority, tasks.

## Updating

Replace `index.html` and push to `main`. The build only copies `index.html` into `dist/`.
