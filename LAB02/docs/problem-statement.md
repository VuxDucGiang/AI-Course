# Problem Statement – DormFix

## 1. Who is the user?
First-year and sophomore students living in university dormitories, along with dorm maintenance staff who handle repair tickets.

## 2. What is their pain?
Today, students report broken lights, AC leaks, or plumbing issues via scattered Zalo/Messenger messages or paper forms at the front desk. Requests get lost, students have no way to track whether a technician has seen their ticket, and staff struggle to prioritize urgent repairs.

## 3. Proposed solution
**DormFix** is a lightweight web app where students submit maintenance requests with a room number, title, and description, and track their status (*Open*, *In Progress*, *Resolved*) in one shared list.

## 4. Why now / why us?
A focused CRUD + status tracking workflow can be built cleanly in 7 weeks of part-time work and solves an immediate daily pain point on campus.

## 5. First guess at the main user flow
1. Student opens DormFix and views current maintenance requests.
2. Student creates a new request with room number, title, and description.
3. Student or staff edits details or updates status (*Open* -> *In Progress* -> *Resolved*).
4. Resolved or duplicate requests can be removed.

## 6. Risks and open questions
- **Scope creep:** Avoid building full campus SSO, push notifications, or photo uploads in v1.
- **Abuse/spam:** In later iterations, add authentication so only verified residents can submit and edit their own requests.
