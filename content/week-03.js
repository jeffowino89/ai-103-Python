/* Week 03 tutorials — attaches window.TUTORIALS[03] */
window.TUTORIALS = window.TUTORIALS || {};
window.TUTORIALS[03] = [
  {
    day: 15,
    objectives: [
      'Create and activate a Python virtual environment with python3 -m venv',
      'Install packages with pip and pin them to a requirements.txt with pip freeze',
      'Recreate an identical environment from requirements.txt in a second folder',
      'Upgrade, uninstall, and inspect packages with pip install -U, pip uninstall, and pip show',
      'Produce a repeatable new-project checklist covering venv, .gitignore, and requirements'
    ],
    sections: [
      {
        heading: '1. Why virtual environments are non-negotiable',
        body: `Every Python project you touch in this journey — the Azure AI Foundry SDK, OpenAI clients, evaluation harnesses — drags in its own dependency tree. If you install everything into the system Python, one project's upgrade silently breaks another, and your Mac's own tooling can get clobbered. A virtual environment (venv) is an isolated folder holding its own python3 binary and its own site-packages, so each project gets exactly the versions it was built against. On the exam and in real jobs, reproducibility is the point: a requirements.txt plus a venv means any teammate (or CI pipeline) can rebuild your environment byte-for-byte. Treat "activate the venv first" as muscle memory before any pip command. One more framing that helps: the venv is disposable, the requirements file is precious. You should feel completely comfortable deleting .venv and rebuilding it from scratch — it is a cache, not an asset. What you must never lose is the small text file that describes it, because that file is what travels into git, into pull requests, and into deployment pipelines. Over the next ninety days you will create a fresh venv for nearly every lab, so the few commands below should end up as reflexes rather than things you look up.`
      },
      {
        heading: '2. Create and activate your first venv',
        body: `Create a sandbox project, build a venv inside it, and activate it. The convention is to name the environment folder .venv so tools like VS Code detect it automatically. After activation your prompt gains a (.venv) prefix and which python3 points inside the folder — verify both before installing anything. Note that python3 -m venv works out of the box on macOS with no third-party tools.`,
        code: `mkdir -p ~/ai103/week03/venv-lab && cd ~/ai103/week03/venv-lab
python3 -m venv .venv
source .venv/bin/activate
which python3
python3 --version`,
        codeLang: 'bash',
        output: `/Users/you/ai103/week03/venv-lab/.venv/bin/python3
Python 3.13.3`
      },
      {
        heading: '3. Install requests and freeze the environment',
        body: `With the venv active, install requests — the HTTP library you will use all week. pip installs the latest version plus its dependencies (urllib3, certifi, charset-normalizer, idna). Then capture the exact state with pip freeze, which prints every installed package pinned to an exact version. Redirect that into requirements.txt. This file is the contract that makes your project reproducible; commit it to git on day one and refresh it whenever you add or upgrade a package.`,
        code: `pip install requests
pip freeze > requirements.txt
cat requirements.txt`,
        codeLang: 'bash',
        output: `Collecting requests
Successfully installed certifi-2025.4.26 charset-normalizer-3.4.2 idna-3.10 requests-2.32.3 urllib3-2.4.0
certifi==2025.4.26
charset-normalizer==3.4.2
idna==3.10
requests==2.32.3
urllib3==2.4.0`
      },
      {
        heading: '4. Prove reproducibility in a second folder',
        body: `The whole point of requirements.txt is that a stranger can rebuild your environment. Simulate that stranger: copy only requirements.txt into a fresh folder, create a new venv, and install from the file with pip install -r. Then compare pip freeze output from both environments — they should match exactly. This is precisely what happens later when an Azure deployment or a GitHub Actions runner builds your app: it runs pip install -r requirements.txt in a clean container and expects your code to work.`,
        code: `mkdir -p ~/ai103/week03/rebuild && cd ~/ai103/week03/rebuild
cp ../venv-lab/requirements.txt .
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pip freeze`,
        codeLang: 'bash',
        output: `Successfully installed certifi-2025.4.26 charset-normalizer-3.4.2 idna-3.10 requests-2.32.3 urllib3-2.4.0
certifi==2025.4.26
charset-normalizer==3.4.2
idna==3.10
requests==2.32.3
urllib3==2.4.0`
      },
      {
        heading: '5. Upgrade, uninstall, and inspect',
        body: `Day-to-day maintenance uses three commands. pip show requests reveals the installed version, license, dependencies (Requires), and what depends on it (Required-by) — your first stop when debugging version conflicts. pip install -U somepackage upgrades to the latest release, and pip uninstall somepackage removes it; both change your freeze output, so regenerate requirements.txt afterward. Practice all three now so the workflow is boring and automatic before you hit real dependency pressure with Azure SDK packages.`,
        code: `pip show requests
pip install -U idna
pip uninstall -y idna
pip install "idna==3.10"
pip freeze > requirements.txt`,
        codeLang: 'bash',
        output: `Name: requests
Version: 2.32.3
Summary: Python HTTP for Humans.
Requires: certifi, charset-normalizer, idna, urllib3
Required-by:`
      },
      {
        heading: '6. Your personal new-project checklist',
        body: `Write this checklist into your notes and follow it for every project from now on: (1) mkdir and cd into the project, git init; (2) python3 -m venv .venv and source .venv/bin/activate; (3) create a .gitignore containing .venv/, __pycache__/, and .env so secrets and caches never reach git; (4) install packages and immediately pip freeze > requirements.txt; (5) add a README line documenting the setup commands. Five steps, two minutes, and you never again wonder which Python your script is using. In phase 2 this exact discipline is what keeps your Azure AI projects deployable. Two optional upgrades to note in your checklist for later: python3 -m pip install --upgrade pip right after creating a venv (fresh venvs ship an older pip), and python3 -m venv --prompt myproject .venv if you want the prompt prefix to show the project name instead of the folder name. Neither is required, but both remove small daily frictions. Write the checklist in your own words, keep it in your notes app, and follow it verbatim for the rest of this program — consistency here is what makes every future week start in thirty seconds instead of thirty minutes.`
      }
    ],
    pitfalls: [
      'Running pip install before activating the venv, which pollutes the system Python — always check for the (.venv) prompt prefix or run which python3 first.',
      'Committing the .venv folder to git. It is huge and machine-specific; commit requirements.txt and add .venv/ to .gitignore instead.',
      'Hand-editing requirements.txt with unpinned names like "requests" instead of "requests==2.32.3", which loses reproducibility — let pip freeze generate the file.'
    ],
    examTie: 'AI-103 expects you to deploy and manage Azure AI solutions through CI/CD pipelines; a pinned requirements.txt and clean venv workflow is the foundation every pipeline build step relies on.',
    quiz: [
      {
        q: 'You ran pip install openai but which python3 shows /usr/bin/python3. What went wrong?',
        choices: [
          'pip is broken and must be reinstalled',
          'The venv was never activated, so the package went into the system Python',
          'The openai package only installs globally',
          'macOS blocks venv installs by default'
        ],
        answer: 1,
        explain: 'Without source .venv/bin/activate, pip belongs to the system Python. Activate the venv, verify with which python3, then reinstall.'
      },
      {
        q: 'Which command captures the exact installed versions for reproducibility?',
        choices: ['pip list > env.txt', 'pip freeze > requirements.txt', 'python3 -m pip save', 'pip show --all'],
        answer: 1,
        explain: 'pip freeze emits name==version lines for every installed package — the exact format pip install -r consumes.'
      },
      {
        q: 'A teammate clones your repo. What is the correct sequence to rebuild your environment?',
        choices: [
          'Copy your .venv folder over the network',
          'python3 -m venv .venv, activate it, then pip install -r requirements.txt',
          'pip install --system requirements.txt',
          'Run your main script and install whatever ImportError mentions'
        ],
        answer: 1,
        explain: 'Environments are rebuilt from requirements.txt, never copied. Create a fresh venv, activate, and install from the pinned file.'
      },
      {
        q: 'What does pip show requests tell you that pip freeze does not?',
        choices: [
          'The download size of the wheel',
          'Metadata like dependencies (Requires) and reverse dependencies (Required-by)',
          'Whether the package is malicious',
          'The changelog since your installed version'
        ],
        answer: 1,
        explain: 'pip show displays package metadata including what it requires and what requires it — essential when untangling version conflicts.'
      }
    ]
  },
  {
    day: 16,
    objectives: [
      'Make HTTP GET requests with the requests library against a public JSON API',
      'Pass query parameters and custom headers, and inspect status codes and response headers',
      'Handle network failures with timeouts, raise_for_status(), and try/except',
      'Build a reusable get_json(url, **params) helper with sensible defaults'
    ],
    sections: [
      {
        heading: '1. Why raw HTTP still matters in the SDK era',
        body: `Every Azure SDK call you will make in phase 2 — a chat completion, a document analysis, a search query — is an HTTPS request with a JSON body under the hood. The SDKs are conveniences over exactly the patterns you practice today: verbs, status codes, headers, params, timeouts, retries. Understanding the requests library means SDK errors (a 401 from a bad key, a 429 from a rate limit) stop being mysteries and start being readable signals. Today you work against JSONPlaceholder, a free fake REST API at jsonplaceholder.typicode.com that needs no key, so you can focus on mechanics. Activate the venv from day 15 with requests installed before you start. A quick mental model to carry through the day: an HTTP request is a method (GET reads, POST creates, PUT replaces, DELETE removes), a URL, headers (metadata like auth and content type), and an optional body; the response is a status code, headers, and a body. Everything requests does is a friendly wrapper around assembling those four parts and parsing the three that come back. When you later read that an Azure model deployment expects "POST to /chat/completions with an api-key header and a JSON body," you will recognize every noun in that sentence because you built each one by hand today.`
      },
      {
        heading: '2. Your first GET request',
        body: `Create fetch_posts.py in your week03 folder. The core pattern is three lines: call requests.get with a URL, check the response, and parse the body with response.json(), which hands you native Python dicts and lists. Always print the status code alongside the data while learning — 200 means success, and training yourself to look at it now pays off when Azure returns 401s and 429s later.`,
        code: `import requests

resp = requests.get("https://jsonplaceholder.typicode.com/posts/1")
print("Status:", resp.status_code)
print("Content-Type:", resp.headers["Content-Type"])

post = resp.json()
print("Title:", post["title"])
print("Keys:", sorted(post.keys()))`,
        codeLang: 'python',
        output: `$ python3 fetch_posts.py
Status: 200
Content-Type: application/json; charset=utf-8
Title: sunt aut facere repellat provident occaecati excepturi optio reprehenderit
Keys: ['body', 'id', 'title', 'userId']`
      },
      {
        heading: '3. Query params and custom headers',
        body: `Never concatenate query strings by hand — pass a dict to the params argument and requests will URL-encode it correctly, which matters the moment a value contains spaces or ampersands. Headers go in the headers dict; a descriptive User-Agent is polite practice, and in Azure work this is where Authorization and api-key headers live. You can inspect the fully assembled URL on resp.url to confirm the encoding.`,
        code: `import requests

resp = requests.get(
    "https://jsonplaceholder.typicode.com/posts",
    params={"userId": 1, "_limit": 3},
    headers={"User-Agent": "ai103-journey/1.0"},
    timeout=10,
)
print("URL:", resp.url)
print("Status:", resp.status_code)
for post in resp.json():
    print(post["id"], "-", post["title"][:40])`,
        codeLang: 'python',
        output: `$ python3 fetch_posts.py
URL: https://jsonplaceholder.typicode.com/posts?userId=1&_limit=3
Status: 200
1 - sunt aut facere repellat provident occa
2 - qui est esse
3 - ea molestias quasi exercitationem repell`
      },
      {
        heading: '4. Timeouts and raise_for_status',
        body: `Two habits separate toy scripts from production code. First, always pass timeout — requests waits forever by default, and a hung network call will freeze your program (or your Azure Function) indefinitely; timeout=10 bounds the damage. Second, call resp.raise_for_status(), which raises an HTTPError for any 4xx or 5xx response instead of letting you parse an error page as if it were data. Wrap the whole call in try/except requests.RequestException — that single base class catches connection errors, timeouts, and HTTP errors — and decide explicitly whether to retry, degrade, or fail.`,
        code: `import requests

try:
    resp = requests.get(
        "https://jsonplaceholder.typicode.com/posts/99999",
        timeout=10,
    )
    resp.raise_for_status()
    print(resp.json())
except requests.HTTPError as e:
    print("HTTP error:", e.response.status_code)
except requests.Timeout:
    print("The request timed out")
except requests.RequestException as e:
    print("Network problem:", e)`,
        codeLang: 'python',
        output: `$ python3 fetch_posts.py
HTTP error: 404`
      },
      {
        heading: '5. A reusable get_json helper',
        body: `You will call APIs constantly for the next 75 days, so codify the pattern once. A good get_json helper hard-codes the boring defaults — a timeout, a User-Agent, raise_for_status — and lets callers vary only the URL and params. Save this as api_helper.py; you will import it on day 17 and write tests for it on days 18 and 21. Notice the helper returns the parsed JSON directly, so callers never touch response objects unless they need to. Design choices worth copying: the timeout is a parameter with a default rather than a hard-coded constant, so tests and impatient scripts can tighten it; the **params catch-all means callers pass filters exactly as they would to requests.get; and the docstring states the contract — parsed JSON out, exceptions on failure — in one line. As the journey continues you will extend this helper rather than scatter raw requests calls through your code: add retry logic once, add logging once, and every API call in the project inherits the improvement. That is the real payoff of the twenty minutes you spend on it today.`,
        code: `import requests
from typing import Any

DEFAULT_HEADERS = {"User-Agent": "ai103-journey/1.0"}

def get_json(url: str, timeout: float = 10.0, **params: Any) -> Any:
    """GET a URL and return the parsed JSON body, raising on failure."""
    resp = requests.get(url, params=params, headers=DEFAULT_HEADERS, timeout=timeout)
    resp.raise_for_status()
    return resp.json()

if __name__ == "__main__":
    todos = get_json("https://jsonplaceholder.typicode.com/todos", userId=2, _limit=2)
    for todo in todos:
        print(todo["id"], todo["completed"], todo["title"][:30])`,
        codeLang: 'python',
        output: `$ python3 api_helper.py
3 False fugit veniam minus
4 True et porro tempora`
      }
    ],
    pitfalls: [
      'Building query strings with f-strings or + concatenation — unencoded &, spaces, or # corrupt the request; always use the params dict.',
      'Omitting timeout, so a stalled server hangs your script forever. There is no default timeout in requests; set one on every call.',
      'Calling resp.json() on an error response without raise_for_status() first, which either raises a confusing JSONDecodeError or quietly returns an error body that looks like data.'
    ],
    examTie: 'AI-103 tests consuming deployed models and AI services from code; status-code handling, auth headers, and timeout discipline are exactly what the exam expects when you call an Azure AI Foundry endpoint.',
    quiz: [
      {
        q: 'Why should you pass query parameters via the params dict instead of embedding them in the URL string?',
        choices: [
          'It makes the request faster',
          'requests handles URL-encoding of special characters correctly',
          'Servers reject hand-built query strings',
          'The params dict enables HTTPS'
        ],
        answer: 1,
        explain: 'Characters like &, spaces, and # have meaning in URLs. The params dict URL-encodes values so they arrive intact.'
      },
      {
        q: 'What does resp.raise_for_status() do when the server returns 404?',
        choices: [
          'Returns None so you can check it',
          'Retries the request automatically',
          'Raises an HTTPError exception',
          'Prints a warning and continues'
        ],
        answer: 2,
        explain: 'raise_for_status() turns any 4xx/5xx response into an HTTPError you can catch, instead of letting error bodies flow downstream as if they were data.'
      },
      {
        q: 'Your script occasionally freezes for minutes on a network call. What is the fix?',
        choices: [
          'Wrap the call in a while loop',
          'Pass a timeout argument to every requests call',
          'Switch from GET to POST',
          'Set resp.timeout after the call'
        ],
        answer: 1,
        explain: 'requests has no default timeout — without one it waits indefinitely. A timeout=10 argument bounds how long a call can stall.'
      },
      {
        q: 'Which base exception class catches connection errors, timeouts, and HTTP errors from requests?',
        choices: ['requests.HTTPError', 'requests.RequestException', 'requests.ConnectionError', 'OSError'],
        answer: 1,
        explain: 'All requests exceptions — Timeout, ConnectionError, HTTPError — subclass RequestException, so one except clause handles the family.'
      }
    ]
  },
  {
    day: 17,
    objectives: [
      'Extract deeply nested fields from JSON payloads safely with .get() and defensive helpers',
      'Normalize a list of heterogeneous API records into flat dictionaries',
      'Follow pagination links or tokens to retrieve complete result sets',
      'Persist a cleaned subset of an API response as pretty-printed JSON'
    ],
    sections: [
      {
        heading: '1. Real payloads are nested, missing, and messy',
        body: `The tidy JSON from tutorials is a lie you will stop believing the first time you call a real API. Azure responses — a Document Intelligence analysis, an AI Search result set — nest data four or five levels deep, omit keys entirely when a value is absent, and sprinkle in nulls. Writing record["a"]["b"]["c"] is a crash waiting to happen: one missing intermediate key raises KeyError and kills your batch job. Today's skill is defensive traversal: get what you need, tolerate what is missing, and reshape what you get into structures your code can actually use. Keep using the api_helper.py get_json function from day 16. A useful framing for the day: your program has an inside and an outside. Outside the boundary live APIs you do not control — their schemas change, their optional fields vanish, their nulls multiply. Inside the boundary live your functions, which deserve clean, predictable shapes. Everything today — safe traversal, normalization, pagination, persistence — happens at that boundary, in the thin translation layer between the two. Engineers who skip this layer end up with API quirks smeared across their entire codebase, where a single upstream change breaks twelve files. Engineers who build it change one function and move on. That is the habit you are installing today, and it transfers directly to handling Azure AI responses later.`
      },
      {
        heading: '2. Safe deep access with .get and a dig helper',
        body: `dict.get(key) returns None instead of raising, and you can chain it — but chained .get calls crash when an intermediate value is None, because None has no .get. The robust pattern is a small dig() helper that walks a path of keys, bailing out to a default the moment anything is missing or not a dict. Save this as json_lab.py. This exact function earns its keep in phase 2 when you pull content out of choices[0].message.content in a chat completion response.`,
        code: `from typing import Any

def dig(data: Any, *keys: str, default: Any = None) -> Any:
    """Walk nested dicts safely: dig(d, 'a', 'b', 'c') -> d['a']['b']['c'] or default."""
    cur = data
    for key in keys:
        if not isinstance(cur, dict):
            return default
        cur = cur.get(key)
        if cur is None:
            return default
    return cur

payload = {"user": {"name": "Ada", "address": {"city": "London"}}}
print(dig(payload, "user", "address", "city"))
print(dig(payload, "user", "address", "zip", default="unknown"))
print(dig(payload, "company", "name", default="none"))`,
        codeLang: 'python',
        output: `$ python3 json_lab.py
London
unknown
none`
      },
      {
        heading: '3. Normalizing nested records into flat dicts',
        body: `Tabular tools — CSV writers, pandas, Excel, SQL inserts — all want flat rows: one dict per record with scalar values. API responses give you the opposite. The normalization step maps each nested record to a flat dict with exactly the columns you choose, using dig() so sparse records do not break the row. This "flatten at the boundary" habit keeps the mess at the API edge and clean structures everywhere else. Run this against JSONPlaceholder users, whose payloads contain nested address and company objects. Two deliberate decisions to notice in flatten_user. First, every fallback is an explicit empty string rather than None, so downstream CSV writers and string operations never have to null-check — decide your null policy once, at the boundary. Second, the function lowercases the email as it flattens; small canonicalizations like this are cheapest to apply here, in the one place all records flow through, rather than remembered at every call site. If you later need the raw record too, keep it: add a "raw" key holding the original dict, or write both cleaned and raw files. The flattened row is a view, not a destruction of the source data.`,
        code: `from api_helper import get_json
from json_lab import dig

def flatten_user(u: dict) -> dict:
    return {
        "id": u.get("id"),
        "name": u.get("name", ""),
        "email": u.get("email", "").lower(),
        "city": dig(u, "address", "city", default=""),
        "company": dig(u, "company", "name", default=""),
    }

users = get_json("https://jsonplaceholder.typicode.com/users")
rows = [flatten_user(u) for u in users]
for row in rows[:3]:
    print(row)`,
        codeLang: 'python',
        output: `$ python3 normalize.py
{'id': 1, 'name': 'Leanne Graham', 'email': 'sincere@april.biz', 'city': 'Gwenborough', 'company': 'Romaguera-Crona'}
{'id': 2, 'name': 'Ervin Howell', 'email': 'shanna@melissa.tv', 'city': 'Wisokyburgh', 'company': 'Deckow-Crist'}
{'id': 3, 'name': 'Clementine Bauch', 'email': 'nathan@yesenia.net', 'city': 'McKenziehaven', 'company': 'Romaguera-Jacobson'}`
      },
      {
        heading: '4. Pagination: fetching the complete dataset',
        body: `APIs almost never return everything in one response. Azure services typically paginate with a nextLink URL or a continuation token in the response body; simpler APIs use page or offset parameters. The universal pattern is a loop: fetch a page, yield its items, then follow the "next" pointer until it comes back absent. Simulate that here by paging through posts ten at a time with _start and _limit parameters, stopping when a page returns fewer items than requested. In phase 2, Azure SDK list operations return pageable objects that wrap this same loop — recognizing the pattern now makes those SDKs feel familiar.`,
        code: `from api_helper import get_json

def iter_posts(page_size: int = 10, max_posts: int = 35):
    start = 0
    while start < max_posts:
        page = get_json(
            "https://jsonplaceholder.typicode.com/posts",
            _start=start, _limit=page_size,
        )
        if not page:
            break
        yield from page
        start += len(page)

posts = list(iter_posts())
print("Fetched:", len(posts))
print("First id:", posts[0]["id"], "Last id:", posts[-1]["id"])`,
        codeLang: 'python',
        output: `$ python3 paginate.py
Fetched: 35
First id: 1 Last id: 35`
      },
      {
        heading: '5. Saving a cleaned subset to disk',
        body: `Once you have flattened rows, persist them so downstream steps do not re-hit the API. json.dump with indent=2 produces human-readable, diff-friendly files; always pass ensure_ascii=False so non-English text stays readable, and open files with encoding="utf-8" explicitly (macOS defaults to UTF-8, but be explicit for portability). Round-trip the file by loading it back and printing the count — verifying what you wrote is a cheap habit that catches serialization bugs early.`,
        code: `import json
from api_helper import get_json
from json_lab import dig

users = get_json("https://jsonplaceholder.typicode.com/users")
cleaned = [
    {"id": u["id"], "name": u["name"], "city": dig(u, "address", "city")}
    for u in users
]

with open("users_clean.json", "w", encoding="utf-8") as f:
    json.dump(cleaned, f, indent=2, ensure_ascii=False)

with open("users_clean.json", encoding="utf-8") as f:
    reloaded = json.load(f)
print("Saved and reloaded", len(reloaded), "users")
print(reloaded[0])`,
        codeLang: 'python',
        output: `$ python3 save_clean.py
Saved and reloaded 10 users
{'id': 1, 'name': 'Leanne Graham', 'city': 'Gwenborough'}`
      }
    ],
    pitfalls: [
      'Chaining raw subscripts like data["a"]["b"]["c"] on API payloads — one omitted key anywhere in the chain raises KeyError mid-batch; use .get or a dig() helper with defaults.',
      'Assuming a paginated API returns everything in the first response, silently training on 10% of the data; loop until the next-page pointer is absent.',
      'Writing JSON with json.dump defaults and no explicit encoding, which escapes non-ASCII text into unreadable \\uXXXX sequences — pass ensure_ascii=False and encoding="utf-8".'
    ],
    examTie: 'AI-103 RAG and extraction skills revolve around reshaping API payloads — AI Search results, Content Understanding analyzer output — into clean structures for grounding and storage.',
    quiz: [
      {
        q: 'Why does payload.get("a").get("b") still crash on some responses?',
        choices: [
          '.get() is deprecated in Python 3.13',
          'If payload["a"] is None, calling .get on None raises AttributeError',
          'It only works for two levels of nesting',
          'JSON forbids chained method calls'
        ],
        answer: 1,
        explain: 'Chained .get is safe only when every intermediate value is a dict. A None or list in the middle breaks the chain — a dig() helper that type-checks each step avoids this.'
      },
      {
        q: 'An Azure API response contains a nextLink field. What should your code do?',
        choices: [
          'Ignore it — it is metadata',
          'Call it once and cache the result forever',
          'Loop, following nextLink until it is absent, to collect all pages',
          'Report an error, since paging means the query failed'
        ],
        answer: 2,
        explain: 'nextLink is a continuation pointer. Following it until absent guarantees you retrieve the complete result set, not just the first page.'
      },
      {
        q: 'What is the purpose of "flattening" API records into flat dicts?',
        choices: [
          'It compresses the data for network transfer',
          'It maps nested payloads into one scalar-valued dict per record for tabular tools',
          'It encrypts sensitive fields',
          'It is required before json.dump will work'
        ],
        answer: 1,
        explain: 'CSV writers, pandas, and databases expect flat rows. Normalizing at the API boundary keeps nesting from leaking through your whole program.'
      },
      {
        q: 'Which call produces human-readable JSON files that preserve non-English characters?',
        choices: [
          'json.dump(data, f)',
          'json.dump(data, f, indent=2, ensure_ascii=False)',
          'json.dumps(data, compress=True)',
          'print(data, file=f)'
        ],
        answer: 1,
        explain: 'indent=2 pretty-prints for humans and diffs; ensure_ascii=False keeps characters like é or 中 as themselves instead of \\uXXXX escapes.'
      }
    ]
  },
  {
    day: 18,
    objectives: [
      'Install pytest in a venv and write assertion-based tests for existing functions',
      'Use pytest.mark.parametrize to test many input/output pairs compactly',
      'Verify that invalid input raises expected exceptions with pytest.raises',
      'Organize tests in a tests/ folder and run them with pytest -v'
    ],
    sections: [
      {
        heading: '1. Why pytest, and why now',
        body: `You have been verifying code by reading printed output — fine for exploration, useless as a safety net. The moment you refactor get_json on day 21 or wrap an Azure SDK call in phase 2, you need machine-checked proof that the old behavior still works. pytest is the standard: it discovers any test_*.py file, runs every test_* function, and treats a bare assert failure as a failed test with a beautiful diff of what differed. Install it into your week03 venv (then freeze!), and create a tests/ folder next to your modules. Tests for your day 15–17 code are today's deliverable. It is worth being precise about what a test gives you. A test is an executable specification: it says "dig with a missing key returns the default" in a form the machine checks on every run, forever. Documentation drifts, memory fades, but a green test suite is current proof. Tests also change how you write code — functions that are easy to test are small, take their inputs as parameters, and avoid hidden global state, so the act of writing tests quietly improves your design. You will feel this today: dig and flatten_user are trivial to test precisely because they were written as pure functions.`,
        code: `cd ~/ai103/week03/venv-lab && source .venv/bin/activate
pip install pytest
pip freeze > requirements.txt
mkdir -p tests
pytest --version`,
        codeLang: 'bash',
        output: `Successfully installed iniconfig-2.1.0 packaging-25.0 pluggy-1.6.0 pytest-8.3.5
pytest 8.3.5`
      },
      {
        heading: '2. Testing existing functions with plain asserts',
        body: `A pytest test is just a function whose name starts with test_, containing ordinary asserts. Write tests for the dig() helper from day 17, covering the happy path, a missing key, a None in the middle, and a non-dict intermediate. Put the file at tests/test_json_lab.py and run pytest -v from the project root — pytest inserts the root into sys.path, so from json_lab import dig just works. Read the verbose output carefully; seeing each test named and PASSED is the feedback loop you will live in for the rest of the journey.`,
        code: `from json_lab import dig

PAYLOAD = {"user": {"name": "Ada", "address": {"city": "London", "geo": None}}}

def test_dig_happy_path():
    assert dig(PAYLOAD, "user", "address", "city") == "London"

def test_dig_missing_key_returns_default():
    assert dig(PAYLOAD, "user", "phone", default="n/a") == "n/a"

def test_dig_none_intermediate():
    assert dig(PAYLOAD, "user", "address", "geo", "lat") is None

def test_dig_non_dict_intermediate():
    assert dig(PAYLOAD, "user", "name", "first") is None`,
        codeLang: 'python',
        output: `$ pytest -v
tests/test_json_lab.py::test_dig_happy_path PASSED
tests/test_json_lab.py::test_dig_missing_key_returns_default PASSED
tests/test_json_lab.py::test_dig_none_intermediate PASSED
tests/test_json_lab.py::test_dig_non_dict_intermediate PASSED
====== 4 passed in 0.03s ======`
      },
      {
        heading: '3. parametrize: many cases, one test',
        body: `Testing ten input/output pairs by writing ten functions is copy-paste noise. @pytest.mark.parametrize("argnames", [values...]) runs one test function once per row, reporting each row as its own named case so a failure points at the exact input. Use it for the flatten_user logic: feed several user dicts — complete, missing company, missing address — and assert the flattened result. The parameterized IDs in the output (flatten_user[user0], etc.) tell you precisely which case broke.`,
        code: `import pytest
from normalize import flatten_user

@pytest.mark.parametrize(
    "record, expected_city, expected_company",
    [
        ({"id": 1, "name": "A", "email": "A@X.IO",
          "address": {"city": "Lagos"}, "company": {"name": "Acme"}}, "Lagos", "Acme"),
        ({"id": 2, "name": "B", "email": "B@X.IO",
          "address": {"city": "Oslo"}}, "Oslo", ""),
        ({"id": 3, "name": "C", "email": "C@X.IO"}, "", ""),
    ],
)
def test_flatten_user(record, expected_city, expected_company):
    row = flatten_user(record)
    assert row["city"] == expected_city
    assert row["company"] == expected_company
    assert row["email"] == row["email"].lower()`,
        codeLang: 'python',
        output: `$ pytest -v
tests/test_normalize.py::test_flatten_user[record0-Lagos-Acme] PASSED
tests/test_normalize.py::test_flatten_user[record1-Oslo-] PASSED
tests/test_normalize.py::test_flatten_user[record2--] PASSED
====== 3 passed in 0.02s ======`
      },
      {
        heading: '4. Asserting exceptions with pytest.raises',
        body: `Good code fails loudly on bad input, and that failure is a behavior worth pinning down in tests. pytest.raises is a context manager: the test passes only if the enclosed code raises the expected exception type. Combine it with requests to verify that your get_json helper propagates an HTTPError on a 404 (thanks to raise_for_status) — this test uses a live endpoint, which is acceptable for a learning project; in phase 2 you will mock Azure calls instead. You can also capture the exception with "as excinfo" to assert on details like the status code.`,
        code: `import pytest
import requests
from api_helper import get_json

def test_get_json_404_raises_http_error():
    with pytest.raises(requests.HTTPError) as excinfo:
        get_json("https://jsonplaceholder.typicode.com/posts/999999")
    assert excinfo.value.response.status_code == 404

def test_get_json_bad_host_raises_request_exception():
    with pytest.raises(requests.RequestException):
        get_json("https://nonexistent.invalid/api", timeout=5)`,
        codeLang: 'python',
        output: `$ pytest -v
tests/test_api_helper.py::test_get_json_404_raises_http_error PASSED
tests/test_api_helper.py::test_get_json_bad_host_raises_request_exception PASSED
====== 2 passed in 1.84s ======`
      },
      {
        heading: '5. Layout and everyday commands',
        body: `Keep the layout flat and boring: modules at the project root, tests in tests/, one test module per source module (test_json_lab.py tests json_lab.py). Commands you will type hundreds of times: pytest -v for the full named list, pytest -x to stop at the first failure when debugging, pytest -k dig to run only tests whose names contain "dig", and pytest -q for quiet one-line output in scripts. Finish by re-freezing requirements.txt so pytest is pinned, and commit. From now on, no module in this journey ships without a test file beside it. One judgment call to develop early: how much testing is enough? For this journey the answer is "the behaviors you would be embarrassed to break" — the contract of each public function, its known edge cases, and every bug you have actually fixed (a bug gets a regression test so it can never sneak back). You are not chasing 100% coverage; you are buying confidence per minute spent. The pytest homepage in today's resources is worth a skim now and a deeper read in week 6, when fixtures will let you share setup across tests — flag it in your notes for then.`
      }
    ],
    pitfalls: [
      'Naming files or functions without the test_ prefix — pytest silently collects nothing and you believe your code is tested when zero tests ran; always check the collected count in the output.',
      'Testing that an exception happens with try/except and assert False, which is verbose and easy to get backwards — pytest.raises expresses the intent directly and fails if no exception is raised.',
      'Writing one giant test function that asserts twenty things, so the first failure hides the other nineteen; prefer many small tests or parametrize so every case reports independently.'
    ],
    examTie: 'AI-103 includes validating AI solutions with evaluations; the pytest discipline of parameterized cases and explicit failure assertions maps directly onto building evaluation harnesses for model outputs.',
    quiz: [
      {
        q: 'You ran pytest and it reported "no tests ran". Your file is named helpers_check.py with a function check_dig(). What is wrong?',
        choices: [
          'pytest needs a config file first',
          'Neither the file nor the function matches the test_* discovery pattern',
          'Tests must live inside the source module',
          'pytest only runs doctests by default'
        ],
        answer: 1,
        explain: 'pytest discovers files matching test_*.py (or *_test.py) and functions starting with test_. Rename to test_helpers.py and test_dig.'
      },
      {
        q: 'What does @pytest.mark.parametrize give you over a for-loop with asserts inside one test?',
        choices: [
          'Faster execution through parallelism',
          'Each case runs and reports as an independent named test, so one failure does not hide the rest',
          'It validates types of the parameters',
          'It removes the need for asserts'
        ],
        answer: 1,
        explain: 'A for-loop stops at the first failure; parametrize runs every row as its own case with a readable ID like test_flatten[record1-Oslo-].'
      },
      {
        q: 'Which snippet correctly asserts that get_json raises HTTPError on a 404?',
        choices: [
          'assert pytest.raises(HTTPError, get_json(url))',
          'with pytest.raises(requests.HTTPError): get_json(bad_url)',
          'try: get_json(bad_url) except: pass',
          'pytest.expect_error(get_json, bad_url)'
        ],
        answer: 1,
        explain: 'pytest.raises is a context manager: the block inside must raise the given exception type or the test fails.'
      },
      {
        q: 'You are debugging one failing area among 200 tests. Which command runs only tests with "dig" in the name?',
        choices: ['pytest --only dig', 'pytest -k dig', 'pytest dig', 'pytest -v dig.py'],
        answer: 1,
        explain: 'The -k flag filters collected tests by a name substring expression, so pytest -k dig runs just the matching subset.'
      }
    ]
  },
  {
    day: 19,
    objectives: [
      'Annotate function parameters and return values with built-in generic types',
      'Model nullable and multi-type values with Optional and Union',
      'Annotate a dataclass and define a TypedDict describing a JSON API record',
      'Demonstrate that annotations have zero effect on runtime behavior'
    ],
    sections: [
      {
        heading: '1. What type hints are — and what they are not',
        body: `Python type hints are documentation that tools can read. The interpreter ignores them completely: a function annotated to take str will happily accept an int at runtime and fail (or not) somewhere downstream. What you get in return is enormous: editors autocomplete and flag mistakes before you run anything, and static checkers like mypy catch whole classes of bugs — passing a dict where a list was expected — without executing a line. In the Azure SDKs you will meet signatures like def complete(self, *, messages: list[ChatMessage], model: str) -> ChatCompletion; reading annotations fluently is reading the API contract. Today you annotate your own week-3 code and prove to yourself that runtime behavior never changes. Why invest in something the interpreter ignores? Because the cost of a type error grows with distance from where it is made: a wrong type caught by your editor as you type costs a second, caught by a checker in CI costs a minute, caught by a test costs an hour, and caught in production against a live Azure deployment costs an afternoon. Annotations move whole categories of bugs leftward on that timeline for free. They also compound with tooling you already have — VS Code's Pylance reads them to power autocomplete, go-to-definition, and instant red squiggles, which means annotating your functions makes your editor measurably smarter about your own code.`
      },
      {
        heading: '2. Annotating a module end to end',
        body: `Modern Python 3.13 syntax uses built-in generics directly: list[str], dict[str, int], tuple[float, float] — no imports from typing needed for the common cases. Annotate every parameter and every return type, including -> None for functions that return nothing; that explicit None catches "forgot to return" bugs in checkers. Take your day-17 flattening code and fully annotate it as typed_lab.py. Functions that can legitimately find nothing return Optional values — that is the next section.`,
        code: `def flatten_user(u: dict) -> dict:
    return {
        "id": u.get("id"),
        "name": u.get("name", ""),
        "city": u.get("address", {}).get("city", ""),
    }

def summarize(rows: list[dict], key: str) -> dict[str, int]:
    counts: dict[str, int] = {}
    for row in rows:
        value = str(row.get(key, ""))
        counts[value] = counts.get(value, 0) + 1
    return counts

users = [{"id": 1, "name": "Ada", "address": {"city": "London"}},
         {"id": 2, "name": "Grace", "address": {"city": "London"}}]
rows = [flatten_user(u) for u in users]
print(summarize(rows, "city"))`,
        codeLang: 'python',
        output: `$ python3 typed_lab.py
{'London': 2}`
      },
      {
        heading: '3. Optional, Union, and complex shapes',
        body: `Optional[str] means "str or None" — the correct type for any lookup that might miss, like a field in a sparse API record. Python 3.10+ offers the cleaner str | None spelling, and str | int replaces Union[str, int]. For nested API shapes, compose the built-ins: list[dict[str, Any]] describes "a list of records with string keys and anything as values" — import Any from typing when a value genuinely can be any type. A function returning Optional should make callers confront the None case; annotate get_json-style lookups honestly instead of lying that they always succeed.`,
        code: `from typing import Any

def find_user(users: list[dict[str, Any]], user_id: int) -> dict[str, Any] | None:
    for u in users:
        if u.get("id") == user_id:
            return u
    return None

def city_of(user: dict[str, Any] | None) -> str:
    if user is None:
        return "unknown"
    address = user.get("address")
    if not isinstance(address, dict):
        return "unknown"
    return str(address.get("city", "unknown"))

users = [{"id": 1, "address": {"city": "Nairobi"}}]
print(city_of(find_user(users, 1)))
print(city_of(find_user(users, 99)))`,
        codeLang: 'python',
        output: `$ python3 optional_lab.py
Nairobi
unknown`
      },
      {
        heading: '4. Annotated dataclasses and TypedDict for API records',
        body: `A @dataclass turns annotations into a real class: the declared fields become __init__ parameters, and you get __repr__ and __eq__ free. Use dataclasses for data your program owns. For data arriving as JSON, TypedDict is the right tool — it describes the expected keys and value types of a plain dict without changing anything at runtime; json.loads output can be treated as your TypedDict for checking purposes. Define both for a "user record" and convert the API dict into your dataclass at the boundary, exactly the pattern you will use for Azure responses.`,
        code: `from dataclasses import dataclass
from typing import TypedDict

class UserRecord(TypedDict, total=False):
    id: int
    name: str
    email: str

@dataclass
class User:
    id: int
    name: str
    email: str = "unknown@example.com"

def to_user(record: UserRecord) -> User:
    return User(
        id=record.get("id", 0),
        name=record.get("name", "anonymous"),
        email=record.get("email", "unknown@example.com"),
    )

raw: UserRecord = {"id": 7, "name": "Lin"}
user = to_user(raw)
print(user)
print(user.email)`,
        codeLang: 'python',
        output: `$ python3 models.py
User(id=7, name='Lin', email='unknown@example.com')
unknown@example.com`
      },
      {
        heading: '5. Proving annotations are runtime-silent',
        body: `Close the loop empirically: annotations live in function.__annotations__ as plain metadata and are never enforced. Pass the "wrong" types to an annotated function and watch it run anyway — Python raises only the errors it always would have (like AttributeError when a method is missing), never a type error from the hint itself. This is why you pair hints with tests: hints catch mistakes in the editor and in CI via a checker, tests catch mistakes at runtime. You need both, and neither replaces the other. If you want to see a checker in action, pip install mypy into your venv and run mypy typed_lab.py — it will report either "Success: no issues found" or a precise file-and-line complaint, all without executing your program. You do not need to adopt mypy for every script in this journey, but knowing it exists matters: professional Azure teams run it (or Pylance's strict mode) in CI, and exam scenarios about "validating code before deployment" are describing exactly this layer. Annotate as you write from now on — retrofitting hints onto a large untyped codebase is miserable, while adding them line-by-line as you go costs almost nothing.`,
        code: `def greet(name: str, times: int) -> str:
    return " ".join([f"Hello, {name}!"] * times)

print(greet.__annotations__)

# Wrong types on purpose — no TypeError from the annotations:
print(greet(123, 2))
print(greet("Ada", 0) == "")`,
        codeLang: 'python',
        output: `$ python3 runtime_proof.py
{'name': <class 'str'>, 'times': <class 'int'>, 'return': <class 'str'>}
Hello, 123! Hello, 123!
True`
      }
    ],
    pitfalls: [
      'Believing annotations enforce types at runtime and skipping validation of external data — hints are ignored by the interpreter, so untrusted API input still needs real checks.',
      'Annotating a lookup as returning dict when it can return None; honest Optional returns force callers to handle the missing case instead of crashing on None.get later.',
      'Using a dataclass to describe raw JSON directly; a TypedDict matches what json.loads actually returns, and conversion into a dataclass should be an explicit boundary step.'
    ],
    examTie: 'Reading and writing typed Python is assumed throughout AI-103: Foundry SDK method contracts, structured JSON outputs from models, and evaluator inputs are all expressed as annotated types.',
    quiz: [
      {
        q: 'A function annotated def f(x: int) -> int is called with f("hello"). What happens?',
        choices: [
          'Python raises TypeError immediately',
          'The call proceeds; annotations are not enforced at runtime',
          'Python converts "hello" to int automatically',
          'The interpreter refuses to start the script'
        ],
        answer: 1,
        explain: 'Type hints are metadata for editors and static checkers. Runtime behavior is unchanged unless a checker like mypy runs separately.'
      },
      {
        q: 'What is the correct annotation for a function that returns a user record or None when not found?',
        choices: ['-> dict', '-> dict | None', '-> None | dict | Any', '-> Optional[dict, None]'],
        answer: 1,
        explain: 'dict | None (equivalent to Optional[dict]) honestly advertises both outcomes so callers handle the missing case.'
      },
      {
        q: 'Which construct describes the expected keys and value types of a dict produced by json.loads, without creating a class at runtime?',
        choices: ['@dataclass', 'TypedDict', 'NamedTuple', 'Protocol'],
        answer: 1,
        explain: 'TypedDict is purely a static description of dict shape — the runtime object stays an ordinary dict, exactly what JSON parsing returns.'
      },
      {
        q: 'What does @dataclass generate from your annotated fields?',
        choices: [
          'Runtime type validation of every field',
          'An __init__ taking the fields as parameters, plus __repr__ and __eq__',
          'A database table mapping',
          'JSON serialization methods'
        ],
        answer: 1,
        explain: 'Dataclasses generate boilerplate — __init__, __repr__, __eq__ — from field annotations. They do not validate types at runtime.'
      }
    ]
  },
  {
    day: 20,
    objectives: [
      'Write and run a coroutine with async def and asyncio.run',
      'Run multiple I/O-bound tasks concurrently with asyncio.gather',
      'Measure sequential versus concurrent execution time with asyncio.sleep stand-ins',
      'Recognize async client patterns in Azure SDK documentation'
    ],
    sections: [
      {
        heading: '1. Why async exists: I/O waits, not CPU work',
        body: `A call to an Azure OpenAI endpoint might take 800 ms — nearly all of it your program sitting idle waiting for the network. Async lets one thread do useful work during those waits: when a coroutine hits an await on I/O, it suspends and the event loop runs another coroutine that is ready. This is cooperative multitasking, not parallelism — async will not speed up CPU-bound math, and a blocking call like requests.get inside a coroutine freezes the whole loop. For an AI engineer calling model endpoints, search indexes, and storage in the same workflow, async is how you stop paying latency serially. That is why the Azure SDKs ship async twins of every client. Keep the vocabulary straight, because the exam and the docs use it loosely: a coroutine function is what async def creates; a coroutine is the object you get from calling it; the event loop is the scheduler that decides which suspended coroutine resumes next; and a task is a coroutine the loop is actively managing. You do not create threads, you do not manage the loop yourself in scripts — asyncio.run owns it — but knowing these four nouns makes every async stack trace and every SDK README dramatically easier to read. Today's goal is not mastery of the whole asyncio API; it is fluency with the three or four patterns that cover 95% of AI engineering work.`
      },
      {
        heading: '2. Your first coroutine',
        body: `async def defines a coroutine function — calling it does not run the body, it returns a coroutine object that something must drive. asyncio.run() is that driver for scripts: it creates an event loop, runs the coroutine to completion, and closes the loop. Inside a coroutine, await pauses at I/O; asyncio.sleep is the standard stand-in for real network latency while you learn. Save as async_hello.py and run it. Notice the output order — the sleep yields control, so "After await" prints once the sleep finishes.`,
        code: `import asyncio

async def fetch_model_response(prompt: str) -> str:
    print(f"Sending: {prompt}")
    await asyncio.sleep(0.5)  # stand-in for network latency
    return f"response to: {prompt}"

async def main() -> None:
    result = await fetch_model_response("What is RAG?")
    print("Got:", result)

asyncio.run(main())`,
        codeLang: 'python',
        output: `$ python3 async_hello.py
Sending: What is RAG?
Got: response to: What is RAG?`
      },
      {
        heading: '3. asyncio.gather: many waits at once',
        body: `asyncio.gather(*coroutines) schedules them all on the loop and returns their results as a list, in argument order, when every one has finished. The total elapsed time collapses to roughly the slowest single task instead of the sum — three 1-second tasks complete in about 1 second, not 3. This is the pattern for fanning out: embed ten chunks, summarize five documents, call two model deployments and keep the faster answer. One caution: gather with default settings lets the first exception propagate while siblings keep running in the background; for independent best-effort tasks pass return_exceptions=True and inspect the results.`,
        code: `import asyncio
import time

async def call_endpoint(name: str, latency: float) -> dict:
    await asyncio.sleep(latency)  # pretend network call
    return {"endpoint": name, "latency": latency}

async def main() -> None:
    start = time.perf_counter()
    results = await asyncio.gather(
        call_endpoint("gpt-4o-mini", 1.0),
        call_endpoint("embed-small", 0.6),
        call_endpoint("search-index", 0.8),
    )
    elapsed = time.perf_counter() - start
    for r in results:
        print(r)
    print(f"Total wall time: {elapsed:.2f}s")

asyncio.run(main())`,
        codeLang: 'python',
        output: `$ python3 gather_demo.py
{'endpoint': 'gpt-4o-mini', 'latency': 1.0}
{'endpoint': 'embed-small', 'latency': 0.6}
{'endpoint': 'search-index', 'latency': 0.8}
Total wall time: 1.00s`
      },
      {
        heading: '4. Sequential versus gathered, measured',
        body: `Make the win concrete by timing both styles on identical work. Sequential awaits serialize the latencies; gather overlaps them. Write compare_timing.py with the same five fake API calls run both ways and print both totals — you should see roughly 3.0s versus 0.9s. This 3x on five calls becomes 10x or more on real workloads where latencies are higher and calls more numerous. Keep this script: when you hit throttling on Azure later, you will extend it with a semaphore to cap concurrency — asyncio.Semaphore(5) acquired inside each task is the standard rate-limit-friendly shape.`,
        code: `import asyncio
import time

LATENCIES = [0.9, 0.7, 0.5, 0.6, 0.3]

async def fake_call(i: int, latency: float) -> int:
    await asyncio.sleep(latency)
    return i

async def sequential() -> float:
    start = time.perf_counter()
    for i, lat in enumerate(LATENCIES):
        await fake_call(i, lat)
    return time.perf_counter() - start

async def concurrent() -> float:
    start = time.perf_counter()
    await asyncio.gather(*(fake_call(i, lat) for i, lat in enumerate(LATENCIES)))
    return time.perf_counter() - start

async def main() -> None:
    seq = await sequential()
    con = await concurrent()
    print(f"Sequential: {seq:.2f}s")
    print(f"Concurrent: {con:.2f}s")
    print(f"Speedup:    {seq / con:.1f}x")

asyncio.run(main())`,
        codeLang: 'python',
        output: `$ python3 compare_timing.py
Sequential: 3.00s
Concurrent: 0.90s
Speedup:    3.3x`
      },
      {
        heading: '5. Reading Azure SDK async patterns',
        body: `Open the README of any Azure AI client library (azure-ai-projects or azure-openai on PyPI) and find the async sample. You will see the same three moves every time: the client comes from an aio namespace or async variant, calls are awaited, and the client is used as an async context manager — async with — so its underlying HTTP session closes cleanly. Write these three patterns in your notes with the example: async with AsyncOpenAI(...) as client: response = await client.chat.completions.create(...). Nothing there is new beyond what you wrote today; the SDKs are your gather_demo with production-grade sessions, retries, and auth layered on.`
      }
    ],
    pitfalls: [
      'Calling a coroutine without await — you get a coroutine object (and a "never awaited" warning) instead of a result, and the code appears to run while doing nothing.',
      'Using blocking libraries like requests or time.sleep inside a coroutine, which stalls the entire event loop; use asyncio.sleep and async-native clients (aiohttp, or the SDK aio clients).',
      'Firing unbounded gather over hundreds of Azure calls and hitting 429 rate limits; wrap tasks with asyncio.Semaphore to cap concurrency at what your quota allows.'
    ],
    examTie: 'AI-103 agentic and GenAI solutions routinely fan out to models, tools, and search in one turn; knowing await, gather, and async context-managed clients is prerequisite fluency for the Foundry SDK sections.',
    quiz: [
      {
        q: 'What does calling an async def function (without await) return?',
        choices: [
          'The function result after running to completion',
          'A coroutine object that has not executed any of the body',
          'An exception, since async functions must be awaited at call time',
          'A thread handle'
        ],
        answer: 1,
        explain: 'An async def call only creates a coroutine object. Nothing runs until it is awaited or passed to a runner like asyncio.run or gather.'
      },
      {
        q: 'Three coroutines each await asyncio.sleep(1). About how long does asyncio.gather of all three take?',
        choices: ['3 seconds', '1 second', '0.33 seconds', 'It depends on CPU count'],
        answer: 1,
        explain: 'gather runs them concurrently on the event loop, so total time is the slowest task, not the sum — about 1 second.'
      },
      {
        q: 'Why is requests.get() inside a coroutine a bug?',
        choices: [
          'requests is deprecated on Python 3.13',
          'It blocks the entire event loop, freezing all other coroutines during the call',
          'It cannot parse JSON inside async code',
          'It requires a timeout in async contexts'
        ],
        answer: 1,
        explain: 'The event loop is single-threaded; a blocking call monopolizes it. Async code needs async-native I/O — aiohttp or the Azure SDK aio clients.'
      },
      {
        q: 'You must call a model endpoint 200 times but your quota allows 10 concurrent requests. What is the idiomatic guard?',
        choices: [
          'asyncio.Semaphore(10) acquired inside each task',
          'Run ten separate Python processes',
          'asyncio.gather with return_exceptions=True',
          'Add time.sleep(1) between awaits'
        ],
        answer: 0,
        explain: 'A semaphore caps how many tasks hold a "slot" at once, bounding concurrency to your quota while still overlapping the allowed calls.'
      }
    ]
  },
  {
    day: 21,
    objectives: [
      'Extend pytest coverage of the get_json helper with success and failure cases',
      'Compose a 10-question self-quiz covering all of week 3',
      'Re-implement an async gather example from memory without referencing notes',
      'Tidy the project repository: current requirements.txt, no dead code, clean layout'
    ],
    sections: [
      {
        heading: '1. How to review so it sticks',
        body: `Review that works is retrieval, not re-reading. Today you will close every tab of notes for the active parts and produce artifacts from memory: tests for your API helper, a self-written quiz, and an async script typed cold. The struggle of recalling is what consolidates the skill — if you have to peek, note the gap and re-attempt that piece at the end. Budget roughly 30 minutes on tests, 20 on the quiz, 20 on async-from-memory, and 20 on repo hygiene. Everything today happens inside your week03 project with the venv active. Set up the environment for honest retrieval before you begin: close the browser tabs with this week's tutorials, move your notes to another desktop, and keep only your editor and terminal open. The discomfort you feel reaching for a forgotten flag or keyword is precisely the sensation that matters — psychologists call it desirable difficulty, and it is the difference between practice that feels smooth and practice that actually works. Keep a scratch pad beside you; every time you have to look something up, write it down. That list is not a failure record, it is a personalized study plan generated by your own gaps, and it is more valuable than anything in this week's material.`
      },
      {
        heading: '2. Test get_json: success and failure paths',
        body: `Your api_helper.py from day 16 deserves real coverage. Write tests/test_get_json.py with three cases: a success path asserting the parsed body comes through, a failure path asserting HTTPError propagates on a 404, and a params path asserting query parameters reach the server (JSONPlaceholder echoes them in the filtered results). If your helper sets a default timeout, also assert that passing timeout overrides it without error. This trio — happy path, error path, configuration path — is the minimum shape of coverage for any wrapper function, including the Azure client wrappers you will write in phase 2.`,
        code: `import pytest
import requests
from api_helper import get_json

POSTS = "https://jsonplaceholder.typicode.com/posts"

def test_get_json_success_returns_parsed_body():
    post = get_json(f"{POSTS}/1")
    assert post["id"] == 1
    assert "title" in post

def test_get_json_passes_params_to_server():
    results = get_json(POSTS, userId=1, _limit=3)
    assert len(results) == 3
    assert all(p["userId"] == 1 for p in results)

def test_get_json_404_raises_http_error():
    with pytest.raises(requests.HTTPError) as excinfo:
        get_json(f"{POSTS}/999999")
    assert excinfo.value.response.status_code == 404`,
        codeLang: 'python',
        output: `$ pytest -v
tests/test_get_json.py::test_get_json_success_returns_parsed_body PASSED
tests/test_get_json.py::test_get_json_passes_params_to_server PASSED
tests/test_get_json.py::test_get_json_404_raises_http_error PASSED
====== 3 passed in 2.61s ======`
      },
      {
        heading: '3. Write your 10-question self-quiz',
        body: `Write the quiz in a plain text file week3_quiz.md, two questions per topic: venvs/pip, requests, JSON handling, pytest, typing/async (combine the last two). Make each question demand production, not recognition — "write the command that rebuilds an environment from requirements.txt" beats "what does pip install -r do". Strong candidates: why chained .get still crashes, the three lines of a gather-based fan-out, what pytest.raises asserts, the difference between TypedDict and a dataclass, why timeout matters. Answer each from memory, then check against your week's code and score yourself honestly; anything missed becomes Monday's warm-up.`,
        code: `# week3_quiz.md (excerpt — you write all 10)

1. Write the exact commands to create a venv, install requests,
   and pin the environment to requirements.txt.
2. A teammate clones your repo. List the three commands they run
   before your code works.
3. Why is requests.get(url, params=d) better than f-string URLs?
...
10. Sketch the async pattern for calling 3 endpoints concurrently
    and timing the result.`,
        codeLang: 'bash'
      },
      {
        heading: '4. Async from memory, cold',
        body: `Close your notes and type this from recall: five fake endpoint calls with different latencies, run sequentially and with gather, printing both wall times and the speedup. Do not copy day 20's file — the point is proving the three primitives (async def, await, asyncio.gather inside asyncio.run) live in your fingers now. If you stall on syntax, that is the signal to redo this exercise tomorrow morning before new material. When your output looks like the run below, you are done — your numbers will vary slightly with machine timing.`,
        code: `$ python3 async_from_memory.py
Sequential: 2.80s
Concurrent: 0.92s
Speedup:    3.0x`,
        codeLang: 'bash'
      },
      {
        heading: '5. Repo hygiene before week 4',
        body: `Finish with a five-minute tidy that you will repeat every Friday. Regenerate requirements.txt from the active venv so pytest and requests are pinned. Delete dead code: scratch files, commented-out experiments, unused imports — version control remembers them, you do not need to. Confirm the layout: modules at root, tests/ beside them, .gitignore excluding .venv/ and __pycache__/. Finally run the full suite one last time; a green run is your exit criteria for the week. Next week starts NumPy and pandas, and everything you built this week — the venv, the helper, the tests — carries forward. Take thirty seconds to write a one-paragraph summary at the top of your week3 notes answering three questions: what can I now do that I could not do on day 15, what felt hardest, and what will I do differently in week 4. This tiny retrospective habit is how self-directed learners improve their process, not just their knowledge — and your process is what has to survive eighty more days. When the summary is written and the suite is green, close the laptop; rest is part of the system too.`,
        code: `source .venv/bin/activate
pip freeze > requirements.txt
rm -f scratch.py old_fetch.py
cat .gitignore
pytest -q`,
        codeLang: 'bash',
        output: `.venv/
__pycache__/
.env
..........
====== 10 passed in 4.12s ======`
      }
    ],
    pitfalls: [
      'Reviewing by re-reading notes instead of producing from memory — recognition feels like mastery but collapses the first time you must type gather syntax cold.',
      'Writing self-quiz questions that ask for definitions only; production-style prompts ("write the command", "sketch the pattern") expose real gaps that definitions hide.',
      'Freezing requirements.txt from the wrong shell (venv not active) and pinning your system Python packages instead of the project ones — verify the (.venv) prompt prefix first.'
    ],
    examTie: 'Sustained AI-103 prep is a 90-day systems problem: weekly retrieval practice and repo hygiene are what keep your evaluation harnesses, SDK samples, and lab projects runnable when exam week arrives.',
    quiz: [
      {
        q: 'Why is re-implementing the async example from memory more effective than re-reading day 20?',
        choices: [
          'It is faster than reading',
          'Retrieval practice forces recall, which consolidates memory far better than recognition',
          'Typing burns more calories',
          'The file might have been deleted'
        ],
        answer: 1,
        explain: 'Active recall is the strongest known study technique; re-reading creates fluency illusions — familiarity mistaken for ability.'
      },
      {
        q: 'What is the minimum test trio for a wrapper function like get_json?',
        choices: [
          'One test that calls every function once',
          'Happy path, error path (expected exception), and configuration/params path',
          'Only a performance benchmark',
          'Tests for the requests library itself'
        ],
        answer: 1,
        explain: 'Cover the success contract, the failure contract (HTTPError on 404), and that options like params actually reach the server — the same shape you will use for Azure client wrappers.'
      },
      {
        q: 'Your requirements.txt suddenly lists 40 packages you never installed. Most likely cause?',
        choices: [
          'pip freeze is broken',
          'You ran pip freeze with the venv deactivated, capturing the system Python',
          'A dependency attack',
          'pytest adds them automatically'
        ],
        answer: 1,
        explain: 'pip freeze reflects whatever Python environment is active. Without the venv activated, it dumps the system site-packages.'
      },
      {
        q: 'Which files belong in .gitignore for this project?',
        choices: [
          'requirements.txt and tests/',
          '.venv/, __pycache__/, and .env',
          'Only .git itself',
          'All .py files'
        ],
        answer: 1,
        explain: 'Never commit machine-specific environments, bytecode caches, or secrets. requirements.txt and tests/ are exactly what SHOULD be committed.'
      }
    ]
  }
];
