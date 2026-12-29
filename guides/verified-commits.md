---
title: Get the green Verified mark on your GitHub commits
short: Verified commits
description: Sign commits with the SSH key you already have. Four commands, one click on GitHub, and what the mark does and doesn't prove.
kind: profile
published: 2026-12-29
---
Anyone can write your name and email on a commit. A signature shows that it came from someone with your key, and GitHub marks it **Verified**. You don't need GPG: Git has been able to sign with an SSH key since version 2.34.

## Set it up

If you push over SSH you already have a key. Tell Git to sign with it, and to do so every time:

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
git config --global tag.gpgsign true
```

Then tell GitHub about it. In [SSH and GPG keys](https://github.com/settings/keys), press **New SSH key** and choose **Signing Key** as the type. If the key is there for logging in, add it a second time: the two uses are separate.

Make a commit, push it, and look for the mark beside it.

## It says Unverified

- The key was added for authentication only. Add it again as a signing key.
- The committer email isn't one of your confirmed addresses on GitHub.
- An old Git. Check with `git --version`.

## Show when someone else uses your name

By default, an unsigned commit has no mark at all. With **vigilant mode**, on the same settings page, GitHub marks every unsigned commit in your name as **Unverified**. Turn it on after signing works on all your machines.

## Good to know

- Commits made on github.com are signed by GitHub, so they show as Verified already.
- The result is stored with the commit. If you delete or replace the key later, [older commits stay verified](https://docs.github.com/en/authentication/managing-commit-signature-verification/about-commit-signature-verification).
- The mark says who signed, not that the code is good or safe.
