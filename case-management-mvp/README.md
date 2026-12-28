# Case management – MVP scope (NP Care)

A clickable Commerce Hub prototype of case management, cut down to what is in scope for the National Pen MVP. Built with Cimpress UI (`@cimpress-ui/react`). The fuller exploration is at [case-management](../case-management/).

Live link: https://commerce-ux.github.io/Prototypes/case-management-mvp/

## Who to sign in as

| Agent | Queue | Try this |
|---|---|---|
| Emma Walsh, care agent | Customer Care | Open order NPDEV_W8D2XK5P and create a case from the ⋮ menu. |
| Owen Fitzgerald, freight specialist | Freight Specialist | Pick up the trace task on CASE-10022, reply and mark it done. |
| Hannah Byrne, finance specialist | Finance | Pick up the refund task on CASE-10021, reply and mark it done. |
| Tanishq Bhatia, care supervisor | All queues | Give CASE-10022 an owner, then create a follow-up to the completed CASE-10024. |

## How it works

- **One NP Care plan.** Create case has fixed fields: customer, customer email, order, optional items, title, request type, problem category, problem code (only for the Customer category), summary, contact channel, priority and evidence links.
- **Ownership is a task.** Every case gets an overview task, "Handle the care request", in the Customer Care queue, assigned to the creator and due in 5 days. Whoever holds it owns the case. Cases have no owner field.
- **Tasks are where assignment happens.** Each task has a queue, an optional assignee, a due date and a status (Open, In Progress, Done, Cancelled). Queue members claim tasks; supervisors can assign them. Moving a task to another queue clears the assignee. There is no automatic routing.
- **Status is the decision.** Open, In Progress, Waiting for customer, Waiting for specialist, Resolved, Closed. Resolved and Closed are only available when every other task is done or cancelled. Choosing one marks the overview task done and completes the case.
- **Completed cases are locked.** They can't be edited or reopened. "Create follow-up case" starts a new case with the same customer and order, and the two cases link to each other.
- **Evidence is shared as links** to S3 or SharePoint, on the case, on notes and on task replies. There is no file upload in the MVP.
- **Lists show the same fields for every case:** case number and title, status, priority, owner, open tasks, next due date, created and updated. Search covers case number, title, customer name, customer email and order number.

Not in this version: notifications and reminders, file upload, task priority, per-type detail screens.

## Usage log

For research, the prototype keeps an anonymous log of screens visited and actions taken. It never logs typed text, only its length. Each browser gets a random tester ID, and events go to the research team's Google Sheet. Facilitators can see a summary at `#/facilitator` (passcode needed). Events from `localhost` are tagged `mvp-local`, so they stay apart from real sessions.

## Updating

Edit `index.html` and push to `main`. The Pages workflow publishes it. Demo data is saved in the browser; use "Start again with fresh data" on the sign-in page to reset it.
