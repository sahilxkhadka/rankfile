# How the ranking works

Everything comes from GitHub's public API and covers the past year.

1. For each country, take the most-followed people whose profile location names the country or one of its cities (`config/countries.json`). That is 250 people per country, set in `config/settings.json`. GitHub's search shows 1,000 people at most, and 250 is what one refresh can cover in the six hours GitHub allows it. GitHub's search also returns "Guadalajara, Spain" for Mexico, so anyone whose location clearly names another country is left out (`scripts/lib/places.mjs`). Someone who names two countries is ranked in both.
2. Read each person's contribution calendar, reviews, pull requests, followers and repositories.
3. Rank them.

## The overall score

The Overall ranking uses a score out of 1,000, made of five parts.

| Part | Points | Full marks at |
|:--|--:|:--|
| Consistency | 300 | 260 days with a contribution |
| Volume | 250 | 10,000 public contributions, log scale |
| Collaboration | 200 | 1,500 pull requests, issues and reviews (reviews count twice), log scale |
| Reach | 150 | 50,000 followers, log scale |
| Craft | 100 | 50,000 stars on their ten most-starred repositories, log scale |

Counting contributions alone would put accounts that post hundreds of automated commits a day on top. Volume earns 250 points at most, so it can't carry an account there. The code is in [`scripts/lib/metrics.mjs`](../scripts/lib/metrics.mjs), and the website uses the same file.

## Commits with Claude

Claude Code adds a co-author line to commits it helps write. We search each person's public commits from the past year for that line (`noreply@anthropic.com`), and divide by all their public commits in the same search. It never changes the score.

GitHub's commit search also finds copies of a commit in other people's repositories. So the count never goes above the person's own commits, and it is marked unclear and left off the With Claude ranking when copies outnumber them five to one.

It misses private work, commits where the line was removed, and code from Claude that was committed by hand.

The search allows 30 requests a minute, so each refresh checks as many people as it can, top ranks first. A dot in a table means "not checked yet".

## Rising and streaks

The Rising ranking compares the last 13 full weeks with the 13 before: `(recent - before) / (before + 50)`. The 50 keeps a jump from 1 to 10 from reading as 900%. Each week counts up to 100 contributions, so a script that commits in bulk can't fake a surge. The ranking lists people with at least 100 in the earlier 13 weeks. A current streak survives an empty today, because today isn't over yet. GitHub shows one year, so the longest streak we can see is "365+".

## Private contributions

GitHub shows how many private contributions someone made only if they chose to share that. For those who did, private days count towards active days, streaks, Rising and the yearly charts, because GitHub's calendar mixes them in. The Contributions ranking and the Volume score count public work only. The Total contributions ranking adds the private work people share. Nobody else can check private work, so that list is easier to inflate, and it never touches the score.

## Projects

Once a month, the day after the rankings, `scripts/projects.mjs` looks at what GitHub's search finds, which is the most starred projects and those with many forks or with issues for beginners or helpers, and at the best-known project of every ranked person. It keeps the ones that have an open source license, had at least 12 commits in the past year, and aren't lists, courses or exercises. Then it asks GitHub who made the commits.

- The rankings by stars, forks and activity go down to 1,000. All of those projects are listed, whoever works on them.
- Activity is the number of commits to the main branch in the past 30 days. Commits by bots count too, because GitHub doesn't tell them apart.
- Other projects are listed if several ranked people work on them, which takes three commits in a year, or if one does and many people starred them. There is room for 1,500 (`config/settings.json`).
- "This year" is the past 52 weeks on the project's main branch. GitHub names a project's hundred biggest contributors of all time, so someone who is new to a very large project can be missing.
- Wants help counts open issues with a label such as `good first issue` or `help wanted`, in projects that changed in the past two months.
- Kept by one lists projects where one person wrote at least 70% of the past year's commits.

## What this can't see

- Location is free text, so some people are missed and some land in the wrong country.
- GitHub can't list people by contributions. Someone with few followers is missing until they add themselves.
- Private contributions of people who haven't shared them on GitHub.

## Keeping the data fresh

The [Refresh rankings](../.github/workflows/refresh.yml) workflow collects every country once a month, from the 1st, and starts with the one that has waited longest. Every day after that it looks for countries that were missed, and stops at once when there are none. In between, everyone sees the same ready-made pages, and no visit uses GitHub's API. Only the profile photos come from GitHub.

- It commits every 25 minutes, so a run that stops early loses little and the next one carries on from there.
- When a push fails, it tries again, then carries the results into the next round.
- When GitHub fails or limits a request, that country keeps its last good rankings.
- A result that looks wrong never replaces a good one: a list that shrinks by half, empty calendars, duplicates or incomplete rows.
- The website is a static build of the last good data, so it stays up whatever happens to a refresh.

To refresh sooner, run the workflow by hand from the Actions tab. Give it a country's name in `only` to refresh just that one.

## Not on the list?

Add your username to [`config/guests.json`](../config/guests.json) in a pull request, and make sure your GitHub location names one country. The next refresh ranks you with everyone else, however many followers you have.

## Leaving the rankings

Open an issue from your account. We add a hash of your login to `config/opt-out.json`, so the list doesn't name you:

```sh
printf %s "rankfile-$(echo YOUR_LOGIN | tr A-Z a-z)" | sha256sum
```
