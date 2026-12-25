<div align="center">

# Wander GitRank

**Every commit comes from somewhere.**<br>
GitHub developers in 150 countries, ranked by how they work.

[World boards](rankings/world/score.md) · [Countries](#countries) · [How ranking works](docs/method.md) · [Contributing](CONTRIBUTING.md)

</div>

Most GitHub rankings sort by one number, and automated commits win. Wander GitRank looks at steady days, code review, momentum and teamwork, and shows how much of someone's public work is co-authored with Claude.

- **Seven boards**: Wander Score, contributions, Claude co-pilots, current streak, momentum, code reviews and followers.
- **Country and city boards**, all readable right here as Markdown.
- **Anyone can join**: add your username to [`config/guests.json`](config/guests.json), no following needed.
- **Passports**: a page per developer with their year, stamps, a share card and a README badge.
- **Duels**: any two developers, eight rounds.
- **A website worth exploring**: a globe that flies as you scroll, a split-flap board, and a plane cabin that fills with Claude users.

<!-- rankings:start -->
<!-- rankings:end -->

## Run it

```sh
npm install
npm run dev
```

The rankings refresh through the [Refresh rankings](.github/workflows/refresh.yml) workflow, which needs no secrets. [CONTRIBUTING.md](CONTRIBUTING.md) explains the rest.

## Licence

[MIT](LICENSE). See [NOTICE.md](NOTICE.md) for the data this builds on. Not affiliated with GitHub or Anthropic.
