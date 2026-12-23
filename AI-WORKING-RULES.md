# AI Working Rules — OrbitsCX Website

These rules apply to every AI assistant or coding agent working in this repository, including ChatGPT, Claude, Grok, and any other tool connected to GitHub.

## 1. GitHub is the source of truth

- The GitHub repository is the authoritative source. Do not treat chat history, remembered code, local copies, previous tool results, previews, or deployed pages as the current source.
- Before every edit, fetch the latest version from the intended target branch. The default working branch for routine website changes is `main`, unless the user explicitly specifies another branch.
- Refresh every file that will be edited. Also fetch related files when the change depends on them: stylesheets, scripts, shared components, configuration, and linked pages.
- Do not assume a file is unchanged because it was fetched earlier in the conversation or session.
- If you cannot fetch the latest repository contents, stop before editing and explain the limitation. Never reconstruct or overwrite a file from memory.

## 2. Prevent stale writes and concurrent conflicts

- Record the current Git commit and each target file's blob SHA when fetching.
- When updating an existing file through GitHub's Contents API, submit the current blob SHA returned by the latest fetch. For a new file, confirm that the path does not already exist.
- If GitHub rejects a write, reports a conflict, or the file SHA has changed, fetch the latest version again. Reapply the intended change to that version and review the differences before retrying.
- Never force an overwrite, bypass a conflict, or delete another contributor's work to make an update succeed.
- Do not have two AI agents edit the same branch or overlapping files at the same time. The user should designate one active editor. Other agents can review, research, or propose changes until the active editor finishes and commits.
- If another commit appears while work is underway, pause, refresh affected files, and reconcile before continuing.

## 3. Make focused, reversible changes

- Understand the existing implementation before changing it. Inspect relevant HTML, CSS, JavaScript, and dependencies.
- Make the smallest coherent change that satisfies the user's request.
- Preserve existing content, visual design, layout, spacing, responsive behavior, accessibility, links, calculations, validation, and interactions unless the user explicitly asks to change them.
- Do not replace whole files with partial examples or simplified rewrites. Do not add duplicate CSS overrides or parallel implementations when the existing one can be updated cleanly.
- Do not silently expand the scope of a request. If a broader change appears necessary, explain why and ask before proceeding.
- Use a clear, specific commit message. Keep commits focused so changes can be reviewed and reverted independently.

## 4. Verify before reporting completion

After committing:

1. Fetch the changed file(s) again from GitHub and confirm the committed content contains the intended changes.
2. Review the commit diff and check that unrelated content was not altered.
3. Check relevant links, responsive rules, scripts, calculations, and dependent pages when applicable.
4. Check the repository's deployment workflow for the exact commit.
5. Report the commit and workflow status accurately.

A GitHub commit is not proof that a website deployment succeeded. Report a deployment as successful only when the workflow for the relevant commit has completed with a successful conclusion. If it is queued, pending, or running, say so. If it failed or was cancelled, say so. Do not claim to have visually tested a live page unless you actually did.

## 5. Coordinate work across AI assistants

- Before starting, check the latest commit history and refresh the files relevant to the task.
- If the user says another AI has made changes, assume the repository may have changed and fetch again before doing anything.
- Do not rely on another assistant's summary as a substitute for reading the current source.
- When handing work to another assistant, provide the commit SHA, changed file paths, a concise description of the changes, and any outstanding deployment or verification status.
- Do not leave uncommitted changes or an ambiguous partial state without telling the user.

## 6. Project-specific expectations

- This repository contains the OrbitsCX website and the IME Automation sandbox under `sandbox/ime/`. Confirm the target page and its shared dependencies before editing.
- The IME site is a premium, warm industrial-modern experience for manufacturing decision-makers. Preserve its established design language and existing visual quality.
- Use direct, plainspoken, credible language. Avoid generic marketing copy, clichés, and unnecessary jargon. Use American spelling.
- Treat the ROI calculator and other interactive tools as functional software. Preserve existing calculations and behavior; inspect and validate dependent logic before changing them.
- Maintain consistency across related pages, navigation, guide titles, and internal links when a requested change affects shared language or page identity.
- Do not publish, merge branches, change deployment configuration, or modify unrelated areas unless the user explicitly authorizes it.

## 7. Required pre-edit checklist

Before making a repository change, confirm:

- [ ] I have fetched the latest target branch.
- [ ] I have fetched the latest version and SHA of every file I will edit.
- [ ] I have inspected relevant dependencies and the existing implementation.
- [ ] No other agent is currently editing the same branch or overlapping files.
- [ ] My planned change is limited to the user's request.

If any item cannot be confirmed, pause and resolve it before writing.

## Important limitation

This file is a shared policy, not an automatic synchronization mechanism. A GitHub connection does not guarantee that an AI assistant will read this file, refresh its context, or detect another agent's activity automatically. At the start of each new AI session, explicitly instruct the assistant to read `AI-WORKING-RULES.md` and follow it. For every edit, require a fresh GitHub fetch and SHA-validated update as described above.
