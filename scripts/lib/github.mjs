const API = 'https://api.github.com';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class GitHub {
  constructor(token, deadline) {
    if (!token) throw new Error('Set GITHUB_TOKEN. A token without any scopes is enough.');
    this.headers = { authorization: `Bearer ${token}`, 'user-agent': 'rankfile', accept: 'application/vnd.github+json' };
    this.deadline = deadline;
  }

  get timeLeft() {
    return this.deadline - Date.now();
  }

  /** Waits, unless that would run past the time budget. */
  async pause(ms) {
    if (ms > this.timeLeft) throw new OutOfTime();
    await sleep(ms);
  }

  async waitForLimit(response, what) {
    const retryAfter = Number(response.headers.get('retry-after'));
    const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000 - Date.now();
    const empty = response.headers.get('x-ratelimit-remaining') === '0';
    const wait = retryAfter ? retryAfter * 1000 : empty ? Math.max(reset, 0) + 2000 : 60_000;
    console.log(`  ${what} rate limited, waiting ${Math.round(wait / 1000)}s`);
    await this.pause(wait);
  }

  /** With `partial`, someone or something that is gone comes back as null instead of failing the rest. */
  async graphql(query, variables, { partial = false } = {}) {
    for (let attempt = 1; ; attempt++) {
      let response;
      try {
        response = await fetch(`${API}/graphql`, {
          method: 'POST',
          headers: this.headers,
          body: JSON.stringify({ query, variables }),
          signal: AbortSignal.timeout(30_000),
        });
      } catch (error) {
        if (attempt >= 3) throw error;
        await this.pause(3000 * attempt);
        continue;
      }
      if (response.status === 401) throw new Error('GitHub rejected the token (401).');
      const body = await response.json().catch(() => null);
      const limited = response.status === 429 || response.status === 403 || body?.errors?.some((e) => e.type === 'RATE_LIMITED');
      if (limited) {
        await this.waitForLimit(response, 'GraphQL');
        continue;
      }
      if (body?.data && (!body.errors || (partial && body.errors.every((e) => e.type === 'NOT_FOUND' || e.type === 'FORBIDDEN')))) return body.data;
      if (attempt >= 2) throw new Error(`GraphQL ${response.status}: ${JSON.stringify(body?.errors ?? body)?.slice(0, 200)}`);
      await this.pause(3000);
    }
  }

  /** One address of the REST API: its status, and what came back. Anything gone or broken is null. */
  async rest(path) {
    for (let attempt = 1; ; attempt++) {
      const response = await fetch(`${API}${path}`, { headers: this.headers, signal: AbortSignal.timeout(30_000) }).catch(() => null);
      if (response?.status === 401) throw new Error('GitHub rejected the token (401).');
      if (response?.status === 429 || (response?.status === 403 && (response.headers.get('retry-after') || response.headers.get('x-ratelimit-remaining') === '0'))) {
        await this.waitForLimit(response, path.split('?')[0]);
        continue;
      }
      if (response && response.status < 500) return { status: response.status, data: response.ok ? await response.json().catch(() => null) : null };
      if (attempt >= 3) return { status: response?.status ?? 0, data: null };
      await this.pause(2000 * attempt);
    }
  }

  async countCommits(q) {
    for (let attempt = 1; ; attempt++) {
      const response = await fetch(`${API}/search/commits?per_page=1&q=${encodeURIComponent(q)}`, {
        headers: this.headers,
        signal: AbortSignal.timeout(30_000),
      }).catch(() => null);
      if (response?.ok) return (await response.json()).total_count;
      if (response?.status === 422) return null; // GitHub can't search this account's commits
      if (response?.status === 403 || response?.status === 429) {
        await this.waitForLimit(response, 'commit search');
        continue;
      }
      if (attempt >= 3) return null;
      await this.pause(3000 * attempt);
    }
  }
}

export class OutOfTime extends Error {}
