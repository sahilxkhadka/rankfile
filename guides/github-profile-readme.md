---
title: How to make a GitHub profile README
short: Make a profile README
description: Create the special repository, what to write in it, and how to make images that suit light and dark mode. With a template to copy.
kind: profile
published: 2026-12-29
---
A profile README is an ordinary `README.md` in a public repository that has the same name as your username. GitHub shows it at the top of your profile.

## Create it

1. On GitHub, open the **+** menu and choose **New repository**.
2. Name it exactly like your username. For `octocat`, that is `octocat/octocat`.
3. Make it **Public**, and turn on **Add README**.
4. Create the repository, then press **Edit README**.

It shows on your profile as soon as the file has something in it. If it doesn't, check that the repository is public, that the name matches, and that `README.md` is in the root and not in a folder. ([GitHub's documentation](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme))

## What to put in it

Someone who lands on your profile wants to know what you do and what to look at first. Three short parts answer that:

1. **One sentence** on what you work on.
2. **Two or three links** to things you made, each with a line on what it does.
3. **A way to reach you.**

Long lists of technology logos say little that your repositories don't already show. If you want a badge or two, [these are worth having](/guides/github-profile-badges/).

## A template

```markdown
### Hi, I'm NAME

I build THING for PEOPLE at COMPANY.

- [project-one](https://github.com/USERNAME/project-one): what it does, in one line
- [project-two](https://github.com/USERNAME/project-two): what it does, in one line

Find me at [example.com](https://example.com).
```

## Images for light and dark mode

Half your visitors see your profile in the other theme. GitHub understands the `picture` element, so an image can come in two versions:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="chart-dark.svg">
  <img src="chart-light.svg" alt="What the chart shows">
</picture>
```

## Keep it from breaking

An image that another server draws disappears when that server does. It has happened: the public server behind the popular `github-readme-stats` cards [was reported paused in January 2026](https://github.com/anuraghazra/github-readme-stats/issues/4737), which left broken images on many profiles. For anything you depend on, commit the image to your own repository, or have a scheduled GitHub Action draw it there.

## Taking it down

Make the repository private, empty the file, or rename the repository. Any one of these removes the README from your profile.
