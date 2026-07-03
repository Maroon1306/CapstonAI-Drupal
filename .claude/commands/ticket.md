# Ticket: fetch Linear ticket, plan, implement, ship

## Arguments
$ARGUMENTS = Linear ticket identifier (e.g. CAP-566)

## Instructions

Follow these steps sequentially. Do NOT skip any step.

### Step 1: Fetch ticket from Linear
Use the Linear MCP tool to fetch the ticket details:
- `get_issue` with the ticket identifier from `$ARGUMENTS`
- Read the title, description, priority, and labels
- Display a summary to the user

### Step 2: Plan implementation
Enter plan mode and create an implementation plan:
1. Explore the relevant codebase areas mentioned in the ticket
2. Identify files to modify, existing patterns to reuse
3. Write a detailed plan with:
   - Context (why this change is needed)
   - Step-by-step implementation
   - Files to modify
   - Verification steps
4. Exit plan mode and wait for user approval

### Step 3: Create branch
Create a branch from develop following the convention from the ticket:
```
git checkout -b <ticket-git-branch-name> develop
```
Use the `gitBranchName` field from the Linear ticket response. If not available, generate one from the ticket ID and title (e.g. `cap-566/dashboard-boost-score`).

### Step 4: Implement
Implement the approved plan. Follow project conventions from CLAUDE.md.
Mark the task as in progress in Linear using `save_issue` with status "In Progress".

### Step 5: Quality checks
Run all quality checks before committing. Fix any errors before proceeding.

```bash
pnpm type-check
pnpm build
```

If type-check or build fail, fix the errors and re-run until clean.

### Step 6: Commit
Run the /commit skill to stage and commit all changes.

### Step 7: Push and create PR
```
git push -u origin <branch-name>
```
Create a PR towards `develop` referencing the ticket:
```
gh pr create --base develop --title "<type>(scope): <description> (<TICKET-ID>)" --body "..."
```
Include in the PR body:
- Summary of changes (bullet points)
- Link to Linear ticket
- Test plan

### Step 8: Review
Run the code-review skill on the PR. Collect all findings.

### Step 9: Fix critical issues
From the review results, fix ONLY issues scored **75+**.
After fixing, re-run quality checks (Step 5), commit and push.

### Step 10: Update Linear
Mark the ticket as "In Review" in Linear using `save_issue`.
Display the PR URL to the user.
