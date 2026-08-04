# New GitHub repository setup

The Cursor cloud agent token can **push** to `hopper911/Restaurant-Management-Software` but cannot **create** or **rename** repositories (GitHub App restriction: `Resource not accessible by integration`).

## What you do (once, ~1 minute)

1. On GitHub, create a new **empty** public repository:
   - Owner: `hopper911`
   - Name: `mirotech-ops-intelligence`
   - Do **not** add a README, license, or `.gitignore`
2. Grant the **Cursor** GitHub App access to that repo (Organization/Account → Applications → Cursor → Repository access → include `mirotech-ops-intelligence`).
3. Reply in this chat: **“repo ready”**

Then the agent can push this project’s `main` history into that repo.

## Manual push (if you prefer)

From this branch after brand updates are committed:

```bash
git remote add mirotech https://github.com/hopper911/mirotech-ops-intelligence.git
git push -u mirotech HEAD:main
```
