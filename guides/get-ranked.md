---
title: How to appear in your country's GitHub ranking
short: Get on your country's list
description: Set a location GitHub users can be found by, check whether you are already ranked, and add yourself if you have few followers.
kind: rankfile
published: 2026-12-29
---
Two things put you on a list: a location on your GitHub profile that names one country, and either enough followers or a request to be added.

## 1. Set your location

Open [your profile settings](https://github.com/settings/profile) and fill in **Location**. Write the country, or a large city and the country:

| Location | What happens |
| --- | --- |
| `Osaka, Japan` | Ranked in Japan |
| `Japan` | Ranked in Japan |
| `Earth` or `Remote` | Not found, because no country is named |
| `Berlin / Tokyo` | Can end up in both lists, or in the wrong one |

## 2. Check whether you are in

[Search for your username](/). For each country we look at the {{perCountry}} most-followed people who name it. How many followers that takes depends on where you live: in some countries a handful is enough, in others it takes hundreds. [See the number for each country](/guides/followers-to-rank/).

## 3. Add yourself if you aren't

You don't need a following. Add your username to `config/guests.json` in [the repository](https://github.com/sahilxkhadka/rankfile) and open a pull request. From the next monthly refresh you are ranked with everyone else, by the same rules.

## What moves you up

Followers get people looked at, but they are only {{reach}} of the 1,000 points in the score. The largest part, {{consistency}} points, is [how many days you were active](/how/#score) in the past year. The middle person in the world's top 1,000 was active on {{topDays}} days.

Posting hundreds of automated commits a day does not help much: public contributions count on a log scale that stops at 10,000.

## Leaving

If you'd rather not be listed, [you can opt out](/how/#opt-out). The list of opt-outs stores a hash, so it doesn't name you either.
