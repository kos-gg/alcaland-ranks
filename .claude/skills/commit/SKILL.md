---
name: commit
description: Commit changes in alcaland-ranks following the project's commit convention ("<github-user> - <title>" plus a one- or two-sentence intent). Use whenever the user asks to commit, make a commit, or save the work in git.
---

# Commit

## Message format

```
<github-user> - <Title in imperative mood>

<Intent: what this commit is for, in one or two short sentences.>
```

- `<github-user>` is the GitHub login of whoever is committing: `gh api user --jq .login` (for example `sanxei95`).
- The title says what changes, in the imperative, sentence case, no trailing period: `sanxei95 - Add experience bar under level display`.
- The body gives the intent with the fewest words possible. It is there for traceability, not to describe the diff line by line.
- Everything in English.
- If the session asks for an attribution trailer (such as `Co-Authored-By`), add it after the body, separated by a blank line.

Example:

```
sanxei95 - Add experience bar under level display

Show how far each WoW Forever character is into its level, with the exact amounts on hover.
```

## Steps

1. Run `git status` and `git diff` to see what is being committed. Make sure there are no stray files, such as build output.
2. If the current branch is `main`, create a branch first (`feature/<short-name>` or `fix/<short-name>`).
3. Stage only the files that belong to this change, by name, not with `git add -A`.
4. Commit with a heredoc so the body keeps its line breaks:
   ```bash
   git commit -F - <<'EOF'
   sanxei95 - Add experience bar under level display

   Show how far each WoW Forever character is into its level, with the exact amounts on hover.
   EOF
   ```
5. Show the result with `git log -1 --stat`.

Do not push. Pushing and opening a pull request is the `pull-request` skill.
