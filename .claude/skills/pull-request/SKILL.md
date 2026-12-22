---
name: pull-request
description: Open a pull request for alcaland-ranks with the project's title convention ("<github-user> - <task>") and the repo's PR template filled in. Use whenever the user asks to open, create or raise a PR/MR, or to push the branch for review.
---

# Pull request

## Title

`<github-user> - <Task description>`: the GitHub login (`gh api user --jq .login`, for example `sanxei95`), then what the task delivers, in the imperative and sentence case. For example: `sanxei95 - Show the experience of WoW Forever characters`.

## Body

Fill in `.github/pull_request_template.md`. Keep its headings and checkboxes, and write everything in English.

- **Summary**: replace the HTML comment with the intent of the PR. Say *what* it does and *why*, from the user's point of view first. Then add a few short bullets for the notable decisions, if there are any. Keep it short: a reviewer should understand the change before opening the diff.
- **Manual testing checklist**: tick `[x]` only if the feature was actually tested by hand in a browser. If it was checked only with automated tests or Playwright screenshots, leave it unticked and say so on a line under the checkbox, with the checks that passed.
- **Dependencies**: if the work relies on a backend change, tick the box and replace the HTML comment with the link to the backend pull request. Backend PRs live in `kos-gg/serresiete-backend`. Find them with `gh pr list --repo kos-gg/serresiete-backend --search "<keywords>" --state all`, or ask the user. If there is no backend dependency, leave the box unticked and replace the comment with `None`.
- If the session asks for an attribution line in pull request descriptions, add it at the end.

## Steps

1. Make sure the work is committed (use the `commit` skill) and that you are not on `main`.
2. Before pushing, run everything in "Before calling it done" in `CODING_RULES.md`. Do not open the PR with failures unless you tell the user about them.
   If port 5173 is in use, it is usually the user's own dev server: leave it running, because Playwright would reuse it without the API mocks. Run the suite on port 5174 instead, with a temporary `playwright.tmp-5174.config.ts`: a copy of `playwright.config.ts` with `baseURL` and the web server `url` on `http://localhost:5174`, the command `pnpm dev --mode acceptance --port 5174 --strictPort` and `reuseExistingServer: false`. Delete it afterwards.
3. Push the branch: `git push -u origin <branch>`.
4. Create the PR against `main` with a heredoc body:
   ```bash
   gh pr create --base main --title "sanxei95 - <task>" --body-file - <<'EOF'
   ## Summary
   ...
   EOF
   ```
5. Give the user the PR URL.
