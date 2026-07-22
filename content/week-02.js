/* Week 02 tutorials — attaches window.TUTORIALS[02] */
window.TUTORIALS = window.TUTORIALS || {};
window.TUTORIALS[02] = [
  {
    day: 8,
    objectives: [
      'Iterate over sequences using for and while loops with enumerate(), zip(), and range()',
      'Rewrite five imperative loops as list, dict, and set comprehensions, including one nested comprehension',
      'Use break, continue, and the loop else clause intentionally inside a search function',
      'Build a comprehension that filters and transforms a list of log records'
    ],
    sections: [
      { heading: '1. Looping like a Python developer',
        body: 'Python rarely loops over indexes. The for statement iterates directly over items in any iterable — lists, dict keys, file lines, SDK result pages — which removes an entire class of off-by-one bugs. When you genuinely need a counter, use enumerate() to get the index and the value together; the optional start argument shifts the counter, handy for 1-based reporting. When you need to walk two sequences in lockstep, use zip() — it pairs items positionally and stops silently at the shorter sequence. That truncation is usually what you want, but if a length mismatch would indicate a bug, Python 3.10+ offers zip(a, b, strict=True), which raises ValueError instead of hiding the problem. range() is for counts and numeric sequences, not for indexing into lists: range(3) yields 0, 1, 2 and accepts range(start, stop, step) forms. Unpacking in the loop header (for name, price in zip(...)) keeps the body clean. Internalize these helpers now, because every Azure SDK you will use in phase 2 returns collections and paged results you will iterate exactly this way.',
        code: `models = ['gpt-4.1-mini', 'gpt-4.1-nano', 'Phi-4']
prices = [0.40, 0.10, 0.00]

for i, name in enumerate(models, start=1):
    print(f'{i}. {name}')

for name, price in zip(models, prices):
    print(f'{name}: \${price}/1M input tokens')

for attempt in range(3):
    print(f'retry attempt {attempt + 1}')`,
        codeLang: 'bash',
        output: `1. gpt-4.1-mini
2. gpt-4.1-nano
3. Phi-4
gpt-4.1-mini: $0.4/1M input tokens
gpt-4.1-nano: $0.1/1M input tokens
Phi-4: $0.0/1M input tokens
retry attempt 1
retry attempt 2
retry attempt 3` },
      { heading: '2. while loops and loop control',
        body: 'A while loop repeats until its condition flips, which makes it the right tool when you do not know the iteration count up front — polling an Azure deployment until its provisioning state reaches Succeeded is the canonical example you will meet in phase 2. break exits the nearest enclosing loop immediately; continue skips the rest of the current iteration and jumps to the next one. The lesser-known else clause on a loop runs only when the loop finished WITHOUT hitting break. Read it as "no break happened" rather than "otherwise". That makes for/else perfect for search functions: break (or return) on a hit, and let the else block handle the not-found case with no sentinel boolean cluttering the code. One caution: a while loop whose condition never becomes False runs forever, so always bound retries with a counter or a deadline — runaway polling loops burn API quota and, on metered Azure services, real money.',
        code: `def find_deployment(deployments, target):
    for d in deployments:
        if d['status'] == 'Failed':
            continue  # skip failed entries entirely
        if d['name'] == target:
            return f\"found {target} in state {d['status']}\"
    else:
        # runs only when break never happened (no return above)
        return f'{target} not found among {len(deployments)} deployments'

deps = [
    {'name': 'gpt-4o', 'status': 'Failed'},
    {'name': 'gpt-4.1-mini', 'status': 'Succeeded'},
]
print(find_deployment(deps, 'gpt-4.1-mini'))
print(find_deployment(deps, 'Phi-4'))`,
        codeLang: 'python',
        output: `found gpt-4.1-mini in state Succeeded
Phi-4 not found among 2 deployments` },
      { heading: '3. Comprehensions: rewriting loops',
        body: 'A comprehension is a loop collapsed into an expression: [transform(item) for item in seq if keep(item)]. The order matters — expression first, then the for clause, then optional if clauses — and it reads almost like English. The telltale sign a comprehension applies is a loop whose body is a single append() call; the telltale sign it does NOT apply is a loop with side effects (printing, writing files, calling APIs), multiple statements, or logic that needs a comment to parse. Keep comprehensions to one readable line. Dict comprehensions ({k: v for ...}) and set comprehensions ({x for ...}) use braces; a nested comprehension like [cell for row in grid for cell in row] flattens two levels — read the for clauses left to right, exactly as the nested loops they replace. Today, take five loops you wrote earlier this week and rewrite each as a comprehension, including one nested case. If you need the value of an expensive expression twice, the walrus operator works inside comprehensions: [y for x in xs if (y := f(x)) > 0].',
        code: `rows = [['day', 'hours'], [8, 2.0], [9, 2.0], [10, 2.0]]

# 1) filter + transform (was: loop with if + append)
hours = [r[1] for r in rows[1:] if r[1] >= 2.0]

# 2) dict comprehension (was: loop building a dict)
week = {r[0]: r[1] for r in rows[1:]}

# 3) set comprehension (was: loop with add)
busy_days = {r[0] for r in rows[1:] if r[1] > 1.5}

# 4) nested comprehension (was: two nested loops)
flat = [v for row in rows[1:] for v in row]

# 5) conditional expression inside (was: if/else append)
labels = [f'day {d}' if isinstance(d, int) else d for d in flat]

print(hours)
print(week)
print(busy_days)
print(*labels, sep='\\n')`,
        codeLang: 'python',
        output: `[2.0, 2.0, 2.0]
{8: 2.0, 9: 2.0, 10: 2.0}
{8, 9, 10}
day 8
2.0
day 9
2.0
day 10
2.0` },
      { heading: '4. Comprehensions over real log records',
        body: 'The payoff task: filter and transform structured records in one expression. AI application logs are lists of dicts — one dict per request carrying latency, token counts, and HTTP status. A single comprehension can keep only the errors and reshape each record into a compact summary line. This filter-transform-collect pattern shows up everywhere in the AI-103 workflow: pulling failed responses out of an evaluation batch for human review, extracting token counts for a cost report, or selecting documents that need re-indexing. When you only need to consume values once — like totaling tokens — use a generator expression instead: sum(x for x in xs) computes the total without materializing an intermediate list in memory. Chain comprehensions with sorted(), min(), max(), or any() and you have most of a reporting script in a few lines. Write the code below, run it, then modify it to also report the slowest successful request.',
        code: `logs = [
    {'id': 1, 'status': 200, 'latency_ms': 412, 'tokens': 921},
    {'id': 2, 'status': 429, 'latency_ms': 18,  'tokens': 0},
    {'id': 3, 'status': 200, 'latency_ms': 388, 'tokens': 1104},
    {'id': 4, 'status': 500, 'latency_ms': 90,  'tokens': 0},
]

errors = [f\"req {r['id']}: HTTP {r['status']}\" for r in logs if r['status'] >= 400]
total_tokens = sum(r['tokens'] for r in logs if r['status'] == 200)

print(errors)
print('successful tokens:', total_tokens)`,
        codeLang: 'python',
        output: `['req 2: HTTP 429', 'req 4: HTTP 500']
successful tokens: 2025` }
    ],
    pitfalls: [
      'Looping with range(len(items)) when enumerate(items) says the same thing without index arithmetic — reviewers read it as un-Pythonic and it is easier to get wrong.',
      'Putting side effects (prints, network calls) inside a comprehension. Comprehensions are for building collections; use a normal loop when the point is the effect, not the list.',
      'Expecting the loop else clause to run when break fires. It runs only on normal exhaustion of the loop — exactly the opposite of what most newcomers assume.'
    ],
    examTie: 'AI-103 skill "consume models via the Azure AI Foundry SDKs" means iterating over streaming chunks, choice lists, paged results, and evaluation datasets in Python; fluent iteration and comprehension skills are the mechanical foundation for every SDK call you will write in phase 2.',
    quiz: [
      { q: 'What does enumerate(models, start=1) yield on each iteration?',
        choices: ['Just the model name', 'A (index, value) tuple starting the index at 1', 'A (value, index) tuple', 'The index only, starting at 1'],
        answer: 1,
        explain: 'enumerate yields (index, value) pairs; start=1 merely shifts the counter, so the first pair is (1, first_item).' },
      { q: 'In a for loop with an else clause, when does the else block execute?',
        choices: ['Only if the loop body raised an exception', 'Only if break executed', 'Only if the loop completed without break', 'Always, after the loop ends'],
        answer: 2,
        explain: 'The loop else runs when the iterable is exhausted without break. That is what makes for/else ideal for search-not-found handling.' },
      { q: 'Which is the idiomatic rewrite of: result = []; for x in xs: if x > 0: result.append(x * 2)?',
        choices: ['result = [x * 2 for x in xs if x > 0]', 'result = [x for x in xs * 2 if x > 0]', 'result = (x * 2 if x > 0 for x in xs)', 'result = {x * 2 for x in xs if x > 0}'],
        answer: 0,
        explain: 'The list comprehension keeps transform-then-filter order: expression, for clause, if clause. Option 3 is a generator (lazy, not a list) and option 4 builds a set.' },
      { q: 'You zip() a list of 3 model names with a list of 5 prices. How many pairs do you get?',
        choices: ['5, with missing prices as None', '3', '8', 'It raises ValueError'],
        answer: 1,
        explain: 'zip stops at the shortest input silently. If you need the strict behavior, Python 3.10+ offers zip(a, b, strict=True), which raises on length mismatch.' }
    ]
  },
  {
    day: 9,
    objectives: [
      'Write functions using default, keyword-only, and positional-only parameters',
      'Apply *args and **kwargs and justify when each is appropriate',
      'Trace LEGB name resolution through nested functions and closures',
      'Implement a retry helper that calls a function up to N times on failure'
    ],
    sections: [
      { heading: '1. Parameters: defaults, keyword-only, positional-only',
        body: 'A well-designed signature tells the caller what is required, what is optional, and how arguments may be passed. Default values make parameters optional — but never use a mutable default like [] or {}, because Python evaluates default expressions once at definition time and shares that single object across all calls, so mutations leak between invocations. Use None as the default and create the list inside the body. Two markers refine a signature further: a bare / forces everything before it to be positional-only (callers cannot use the parameter name, which frees you to rename it later), and a bare * forces everything after it to be keyword-only. Keyword-only parameters are your best friend for SDK-style functions with many options: callers must write temperature=0.2, which documents itself at the call site and prevents the classic bug of swapping two same-typed positional arguments. Browse any Azure SDK client method and you will see exactly this shape — a few positional essentials followed by a wall of keyword-only options.',
        code: `def chat(model, /, prompt, *, temperature=0.7, max_tokens=256, tags=None):
    tags = tags if tags is not None else []
    return (f'{model} | temp={temperature} | max={max_tokens} '
            f'| tags={tags} | prompt={prompt!r}')

# model must be positional; the options must be named
print(chat('gpt-4.1-mini', 'Summarize RAG', temperature=0.2))
print(chat('gpt-4.1-mini', 'Classify', max_tokens=64, tags=['prod']))`,
        codeLang: 'python',
        output: `gpt-4.1-mini | temp=0.2 | max=256 | tags=[] | prompt='Summarize RAG'
gpt-4.1-mini | temp=0.7 | max=64 | tags=['prod'] | prompt='Classify'` },
      { heading: '2. *args and **kwargs',
        body: '*args collects any extra positional arguments into a tuple; **kwargs collects any extra named arguments into a dict. The names args and kwargs are pure convention — the asterisks do the work — but follow the convention so other developers recognize the pattern instantly. Use *args when a function genuinely accepts a variable number of similar items, like averaging any number of evaluation scores. Use **kwargs when you are forwarding options through to another function: a wrapper that accepts **opts and passes them to an SDK client keeps working even when the SDK adds new parameters, which is exactly how higher-level agent frameworks stay compatible with evolving model clients. The trap is using **kwargs to avoid designing a real signature — an explicit parameter list documents itself, enables autocomplete, and fails loudly on typos, while **kwargs silently accepts temperature=0.2 misspelled as tempurature and your call runs with the wrong setting.',
        code: `def mean_score(*scores):
    if not scores:
        return 0.0
    return sum(scores) / len(scores)

def make_client(endpoint, **opts):
    # forwards unknown options straight through, like SDK wrappers do
    defaults = {'api_version': '2025-04-01-preview', 'retries': 3}
    defaults.update(opts)
    return f"client({endpoint}, {defaults})"

print(mean_score(0.9, 0.8, 0.95))
print(make_client('https://myhub.services.ai.azure.com', retries=5))`,
        codeLang: 'python',
        output: `0.8833333333333333
client(https://myhub.services.ai.azure.com, {'api_version': '2025-04-01-preview', 'retries': 5})` },
      { heading: '3. Scope, LEGB, and closures',
        body: 'Python resolves a name by searching four scopes in order: Local (the current function), Enclosing (any outer functions), Global (the module), Built-in (len, print, and friends). The first match wins, which is why a local variable shadows a global of the same name. Assignment inside a function creates a local name unless you declare global or nonlocal — so x = x + 1 inside a function raises UnboundLocalError when x only exists outside, because the assignment makes x local everywhere in that function, including before the assignment line. A closure is a nested function that captures variables from its enclosing scope and keeps them alive after the outer function returns. Closures power factories: write a function that builds and returns a configured checker, and the threshold travels with it. Note the idiom below: mutating a captured dict needs no nonlocal declaration, because you are not rebinding the name. This closure machinery is how decorators (coming on day 19) and many SDK callback hooks work under the hood.',
        code: `def make_threshold_checker(limit):
    calls = {'n': 0}  # captured by the closure (enclosing scope)
    def check(cost):
        calls['n'] += 1        # mutating enclosing state, no nonlocal needed
        return cost <= limit
    check.calls = calls
    return check

under_budget = make_threshold_checker(5.00)
print(under_budget(3.20))
print(under_budget(6.10))
print('checks performed:', under_budget.calls['n'])`,
        codeLang: 'python',
        output: `True
False
checks performed: 2` },
      { heading: '4. Building a retry helper',
        body: 'Transient failures are a fact of life against cloud APIs: HTTP 429 rate limits and 503 availability blips usually succeed if you wait and try again. A retry helper wraps any callable, catches the failure, waits, and retries up to N times before giving up. Write it without a decorator for now — just a function that takes a function plus its arguments. Notice how the whole day composes here: max_attempts is a defaulted parameter, *args and **kwargs forward an arbitrary call signature to the wrapped function, and the loop with a final bare raise handles the exhausted case. A bare raise inside an except block re-raises the active exception unchanged — essential, because swallowing the last failure would leave the caller believing the call succeeded. Production retry logic adds exponential backoff and jitter, and the Azure SDKs ship that built in, but writing one yourself makes you fluent in what those SDK options actually control. You will reuse this exact helper against rate-limited model endpoints in phase 2.',
        code: `import time

def retry(fn, max_attempts=3, delay=0.5, *args, **kwargs):
    for attempt in range(1, max_attempts + 1):
        try:
            return fn(*args, **kwargs)
        except Exception as exc:
            if attempt == max_attempts:
                raise
            print(f'attempt {attempt} failed: {exc}; retrying')
            time.sleep(delay)

flaky = {'fails': 2}
def call_api(prompt):
    if flaky['fails'] > 0:
        flaky['fails'] -= 1
        raise ConnectionError('HTTP 429: rate limited')
    return 'OK: ' + prompt

print(retry(call_api, 3, 0.1, 'hello'))`,
        codeLang: 'python',
        output: `attempt 1 failed: HTTP 429: rate limited; retrying
attempt 2 failed: HTTP 429: rate limited; retrying
OK: hello` }
    ],
    pitfalls: [
      'Using a mutable default like def f(tags=[]): the list is created once and shared across calls, so items leak between invocations. Default to None and build the list inside.',
      'Assuming assignment to a name inside a function updates the global. Without a global or nonlocal declaration, it creates a local — and reading it before assignment raises UnboundLocalError.',
      'Catching the exception on the final attempt inside retry and swallowing it. The last attempt must re-raise, or callers cannot tell the operation failed.'
    ],
    examTie: 'AI-103 expects you to implement resilient model consumption — handling 429s with retries and configuring client options like temperature and max tokens. Clean signatures, **kwargs forwarding, and a home-grown retry helper are the direct Python mechanics behind that exam skill.',
    quiz: [
      { q: 'Why is def f(items=[]) dangerous?',
        choices: ['Lists cannot be default values in Python', 'The list is evaluated once at definition time and shared across calls', 'It makes items keyword-only', 'It raises SyntaxError'],
        answer: 1,
        explain: 'Default expressions are evaluated once when the function is defined. Every call that omits items mutates the same shared list.' },
      { q: 'What does a bare * in a signature like def f(a, *, b): mean?',
        choices: ['b is optional', 'a accepts multiple values', 'b must be passed by keyword', 'a must be passed by keyword'],
        answer: 2,
        explain: 'Everything after a bare * is keyword-only: f(1, b=2) works but f(1, 2) raises TypeError.' },
      { q: 'In LEGB, which scope does Python search second when resolving a name inside a nested function?',
        choices: ['Built-in', 'Global', 'Local', 'Enclosing'],
        answer: 3,
        explain: 'Order is Local, Enclosing, Global, Built-in. A nested function looks in its own body first, then the enclosing function body.' },
      { q: 'In the retry helper, why is raise used inside the final-attempt branch?',
        choices: ['To convert the exception to a custom type', 'To re-raise the caught exception so the caller knows all attempts failed', 'To skip the sleep', 'To exit the program'],
        answer: 1,
        explain: 'A bare raise inside an except block re-raises the active exception. Without it, the helper would silently return None after the last failure.' }
    ]
  },
  {
    day: 10,
    objectives: [
      'Split a single-file script into two modules that import from each other',
      'Use the three import forms — import x, from x import y, and aliasing — and explain the trade-offs',
      'Guard executable code with if __name__ == "__main__": so a module is both importable and runnable',
      'Apply json, pathlib, and datetime from the standard library to a small real task'
    ],
    sections: [
      { heading: '1. Why modules, and how import finds them',
        body: 'A module is just a .py file. Importing it runs the file top to bottom exactly once, caches the result in sys.modules, and hands you a namespace of everything it defined — functions, classes, constants. That run-once behavior is why imports at the top of five different files do not execute the module five times. Python searches for modules along sys.path: the directory of the script you ran first, then any PYTHONPATH entries, then site-packages (where pip installs go), then the standard library. That search order explains the classic beginner trap: naming your file json.py or os.py shadows the stdlib, and imports explode with AttributeError messages that seem to make no sense. Organizing code into modules keeps files small and focused, lets you test pieces in isolation, and mirrors how the Azure SDKs are laid out — azure.ai.projects, azure.identity, azure.core — each a module or package with a single responsibility. This split of one script into two modules is the smallest possible working version of that layered architecture.',
        code: `mkdir -p ~/ai103/week2 && cd ~/ai103/week2
cat > textstats.py << 'EOF'
"""Tiny text statistics module."""

def word_count(text):
    return len(text.split())

def reading_minutes(text, wpm=200):
    return round(word_count(text) / wpm, 2)
EOF
cat > report.py << 'EOF'
import textstats

sample = 'Retrieval augmented generation grounds answers in your data ' * 20
print('words:', textstats.word_count(sample))
print('minutes:', textstats.reading_minutes(sample))
EOF
python3 report.py`,
        codeLang: 'bash',
        output: `words: 180
minutes: 0.9` },
      { heading: '2. The three import forms',
        body: 'import textstats binds the module name in your namespace; you call textstats.word_count(), which keeps the origin of every name visible — the most explicit and readable form, and the default you should reach for. from textstats import word_count pulls one name directly into your namespace, convenient for heavily used names but it hides provenance and can collide with your own functions. Aliasing (import datetime as dt) shortens long names by strong community convention; you will also see numpy as np and pandas as pd later in the course. Avoid from module import * entirely: it dumps an unknown set of names into your file, breaks static analysis, and makes name collisions invisible until runtime. When you browse Azure SDK samples you will see all three forms — from azure.identity import DefaultAzureCredential is everywhere — so knowing the mechanics lets you read samples fluently instead of copy-pasting blindly. One more practical note: imports belong at the top of the file, one per line, grouped stdlib-then-third-party-then-local. Function-level imports are legal but signal a circular-dependency problem you should fix by restructuring, not by hiding.',
        code: `import datetime as dt
from pathlib import Path
import json

today = dt.date.today()
here = Path('.').resolve()
print(today.isoformat(), here.name, json.dumps({'ok': True}))`,
        codeLang: 'python',
        output: `2026-01-22 week2 {"ok": true}` },
      { heading: '3. The __name__ guard',
        body: 'Every module has a dunder variable __name__ set by the interpreter. When you run a file directly with python3 file.py, __name__ is the string __main__; when another module imports that same file, __name__ is the module name. Wrapping your runnable code in if __name__ == "__main__": therefore gives you a file that is both an importable library and a runnable script. Without the guard, importing a module to reuse one helper would also execute its demo prints, input() prompts, or network calls — a classic and embarrassing bug in shared code. The guard also defines where tests can safely import from. Add it to every script from now on; it is a near-universal Python convention, and the project scaffolding you build in phase 2 assumes it.',
        code: `cat >> textstats.py << 'EOF'

if __name__ == '__main__':
    demo = 'modules keep scripts importable and runnable'
    print('demo words:', word_count(demo))
EOF
python3 textstats.py
python3 -c "import textstats; print('import was clean:', textstats.word_count('one two'))"`,
        codeLang: 'bash',
        output: `demo words: 6
import was clean: 2` },
      { heading: '4. Three stdlib modules you will use weekly',
        body: 'json converts between Python objects and JSON text — every Azure REST response is JSON, so json.loads and json.dumps are constant companions, with json.load and json.dump as their file-based twins. pathlib.Path builds filesystem paths with the / operator and behaves identically on macOS, Windows, and Linux, which matters the moment your code moves from your Mac into a Linux container. datetime handles timestamps; always produce timezone-aware datetimes with dt.datetime.now(dt.timezone.utc), because Azure records every createdAt, expiresOn, and timestamp field in UTC, and naive local datetimes silently corrupt comparisons. The exercise below combines all three into the read-stamp-write pattern you will reuse for experiment logs: build an event dict with a UTC timestamp, serialize it, and write it to a dated file path under your home directory.',
        code: `import datetime as dt
import json
from pathlib import Path

event = {
    'at': dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds'),
    'day': 10,
    'topic': 'modules',
}
outdir = Path.home() / 'ai103' / 'week2' / 'logs'
outdir.mkdir(parents=True, exist_ok=True)
path = outdir / (dt.date.today().isoformat() + '.json')
path.write_text(json.dumps(event, indent=2))
print('wrote', path)
print(path.read_text())`,
        codeLang: 'python',
        output: `wrote /Users/you/ai103/week2/logs/2026-01-22.json
{
  "at": "2026-01-22T14:03:11+00:00",
  "day": 10,
  "topic": "modules"
}` }
    ],
    pitfalls: [
      'Naming a file after a stdlib module (json.py, datetime.py). Your file shadows the real one, and imports explode with confusing AttributeError messages.',
      'Running code at module top level without the __name__ guard, so importing one helper also executes demo code, prompts, or network calls.',
      'Using naive datetime.now() timestamps. Azure compares times in UTC; naive local times silently corrupt logs and expiry checks.'
    ],
    examTie: 'AI-103 assumes you can structure a Python app that consumes Azure AI services: SDK clients live in modules, config is loaded from JSON files, and every sample uses the __main__ guard. This day builds the exact organizational habits those solutions require.',
    quiz: [
      { q: 'What is the value of __name__ when a module is imported by another module?',
        choices: ['"__main__"', 'The module name, like "textstats"', 'None', '"imported"'],
        answer: 1,
        explain: '__name__ is "__main__" only when the file is run directly. On import it equals the module name, which is exactly what the guard checks.' },
      { q: 'You create week2/json.py and then run "import json" in a script in week2. What happens?',
        choices: ['The stdlib json loads normally', 'Your json.py shadows the stdlib and likely breaks code expecting the real json', 'Python raises ImportError immediately', 'Both load and merge'],
        answer: 1,
        explain: 'The script directory comes first in sys.path, so your file wins. Calls like json.dumps then fail because your module lacks them.' },
      { q: 'Which import form keeps the origin of a function most visible at the call site?',
        choices: ['from textstats import word_count', 'from textstats import *', 'import textstats', 'import textstats as ts'],
        answer: 2,
        explain: 'import textstats forces textstats.word_count() at every call site, so readers always know which module provides the function.' },
      { q: 'Why prefer dt.datetime.now(dt.timezone.utc) over dt.datetime.now() for log timestamps?',
        choices: ['It is faster', 'It produces a timezone-aware UTC time that matches how Azure records times', 'Naive datetimes cannot be serialized to JSON', 'It uses less memory'],
        answer: 1,
        explain: 'Azure services store and compare times in UTC. Timezone-aware UTC datetimes avoid silent local-time skew; note JSON serialization needs str conversion either way.' }
    ]
  },
  {
    day: 11,
    objectives: [
      'Wrap file and parsing operations in try/except blocks catching specific exception types',
      'Use else and finally clauses and state precisely when each runs',
      'Define and raise a custom exception for a budget-overrun condition',
      'Chain exceptions with raise ... from ... to preserve root causes'
    ],
    sections: [
      { heading: '1. Catch what you expect, specifically',
        body: 'try/except lets a program respond to failure instead of dying. The cardinal rule is to catch specific exception types — FileNotFoundError, json.JSONDecodeError, ValueError — and never a bare except:. A bare except swallows everything, including KeyboardInterrupt and your own programming bugs, turning a two-minute fix into an afternoon mystery; even except Exception: is usually broader than you intend at small scale. Order matters when you stack handlers: Python checks them top to bottom and runs the first match, so list subclasses before their parents (FileNotFoundError before OSError). Handle exceptions close to where you can do something sensible — retry, substitute a documented default, or report clearly and abort. Letting exceptions propagate is also a legitimate choice when the caller is better positioned to decide. Cloud programming is exception-driven: rate limits, expired tokens, and missing deployments all arrive as typed exceptions (azure.core.exceptions.HttpResponseError and friends), so this skill is daily bread in phase 2. Run the example, then deliberately create a broken config (a file containing only the text {oops) and watch the JSONDecodeError branch fire.',
        code: `import json
from pathlib import Path

def load_config(path):
    try:
        text = Path(path).read_text()
        return json.loads(text)
    except FileNotFoundError:
        print(f'config {path} missing; using defaults')
        return {'model': 'gpt-4.1-mini', 'max_tokens': 256}
    except json.JSONDecodeError as exc:
        print(f'config {path} is not valid JSON: {exc}')
        raise SystemExit(1)

print(load_config('missing.json'))`,
        codeLang: 'python',
        output: `config missing.json missing; using defaults
{'model': 'gpt-4.1-mini', 'max_tokens': 256}` },
      { heading: '2. else and finally: the forgotten clauses',
        body: 'An else clause after except runs only when the try block raised nothing. Its purpose is discipline: keep the try block as small as possible — ideally just the one risky call — and put success-only work in else, so you never accidentally catch an exception raised by code you did not mean to guard. finally runs ALWAYS: on success, on a handled exception, and even while an unhandled exception is propagating out of the function. That makes finally the correct home for cleanup like closing a file handle, releasing a client connection, or deleting a temp resource. The full order to memorize: try, then matching except (only on failure), then else (only on success), then finally (no matter what). Note that modern Python often replaces finally with context managers — the with statement from day 12 is finally in disguise — but you still need finally for resources that have no context manager.',
        code: `def parse_hours(raw):
    handle = None
    try:
        handle = open('/dev/null')  # stand-in for a real resource
        value = float(raw)
    except ValueError:
        print(f'{raw!r} is not a number; defaulting to 1.0')
        value = 1.0
    else:
        print(f'parsed {value} cleanly')
    finally:
        if handle:
            handle.close()
        print('resource released')
    return value

print(parse_hours('2.5'))
print(parse_hours('oops'))`,
        codeLang: 'python',
        output: `parsed 2.5 cleanly
resource released
2.5
'oops' is not a number; defaulting to 1.0
resource released
1.0` },
      { heading: '3. Custom exceptions for your domain',
        body: 'When a failure is specific to your problem domain, define your own exception class. The payoff is readability and precision at the call site: except BudgetOverrunError: says exactly what went wrong and cannot accidentally catch someone else\'s unrelated error. A custom exception is usually a two-line subclass of Exception; override __init__ to attach the relevant numbers as attributes so handlers can react programmatically — log the amount over budget, page an operator, or downgrade to a cheaper model — instead of parsing message strings. Always call super().__init__ with a human-readable message so the exception still prints well in tracebacks. This mirrors how the Azure SDKs are designed: azure.core.exceptions.HttpResponseError carries status_code and reason attributes precisely so your handler can branch on them. Modeling your own errors the same way makes your application code feel like a natural extension of the SDK.',
        code: `class BudgetOverrunError(Exception):
    """Raised when a request would exceed the daily spend cap."""

    def __init__(self, spent, cap):
        super().__init__(f'spend {spent:.2f} exceeds cap {cap:.2f}')
        self.spent = spent
        self.cap = cap

def charge(spent, amount, cap=5.00):
    if spent + amount > cap:
        raise BudgetOverrunError(spent + amount, cap)
    return spent + amount

try:
    print(charge(4.50, 0.30))
    print(charge(4.80, 0.40))
except BudgetOverrunError as exc:
    print('blocked:', exc, '| over by', round(exc.spent - exc.cap, 2))`,
        codeLang: 'python',
        output: `4.8
blocked: spend 5.20 exceeds cap 5.00 | over by 0.2` },
      { heading: '4. Exception chaining with raise ... from',
        body: 'When you catch a low-level error and raise a higher-level domain error in its place, use raise NewError(...) from exc. This records the original exception as the __cause__ attribute, and the traceback shows both layers with the line "The above exception was the direct cause of the following exception" — the friendly domain error AND the underlying FileNotFoundError or HTTP error that triggered it. Without from, Python still chains implicitly (with the noisier wording "During handling of the above exception, another exception occurred"), which implies your handler itself failed rather than deliberately translated the error. Explicit chaining is what you want when wrapping SDK errors in your own application exceptions: callers see a clean, documented API of your exception types, while you keep the original status code and request ID available for debugging and for the trace logging that responsible-AI review workflows expect.',
        code: `import json

class ConfigError(Exception):
    """The application configuration could not be loaded."""

def load_config(path):
    try:
        with open(path) as f:
            return json.load(f)
    except (OSError, json.JSONDecodeError) as exc:
        raise ConfigError(f'could not load config from {path}') from exc

try:
    load_config('missing.json')
except ConfigError as exc:
    print('caught:', exc)
    print('caused by:', type(exc.__cause__).__name__, '-', exc.__cause__)`,
        codeLang: 'python',
        output: `caught: could not load config from missing.json
caused by: FileNotFoundError - [Errno 2] No such file or directory: 'missing.json'` }
    ],
    pitfalls: [
      'Writing a bare except: or except Exception: at the top of a script. It hides real bugs, catches Ctrl-C, and makes rate-limit handling impossible to reason about.',
      'Putting success-path code inside the try block. An exception raised by that code gets caught by a handler meant for something else — move success work to else.',
      'Raising a new exception inside except without from, then losing the original cause. Debugging a wrapped Azure error without the underlying status code is painful.'
    ],
    examTie: 'AI-103 skills around consuming models and monitoring an AI solution depend on disciplined exception handling: branching on HttpResponseError status codes for retries, raising domain errors for budget and quota breaches, and preserving causes for trace logging.',
    quiz: [
      { q: 'Why should you avoid a bare except: clause?',
        choices: ['It is a syntax error in Python 3.13', 'It catches everything including KeyboardInterrupt and programming bugs, hiding real failures', 'It is slower than typed handlers', 'It only works inside loops'],
        answer: 1,
        explain: 'Bare except catches BaseException — including system-exiting signals — and masks bugs. Always name the specific exceptions you can actually handle.' },
      { q: 'Given try/except/else/finally, which clause runs when the try block succeeds?',
        choices: ['except and finally', 'else only', 'else and finally', 'finally only'],
        answer: 2,
        explain: 'On success, except is skipped, else runs, and finally always runs last. On failure with a matching handler, except runs, else is skipped, finally still runs.' },
      { q: 'What is the main benefit of storing spent and cap as attributes on BudgetOverrunError?',
        choices: ['It makes the exception faster to raise', 'Handlers can react programmatically (log, alert, block) without parsing the message string', 'It is required by the Exception base class', 'It prevents the exception from propagating'],
        answer: 1,
        explain: 'Structured attributes let calling code branch on values — exactly how Azure SDK exceptions expose status_code for retry decisions.' },
      { q: 'What does raise ConfigError(...) from exc do that a plain raise does not?',
        choices: ['Suppresses the original exception entirely', 'Sets __cause__ explicitly so the traceback shows both the domain error and its root cause', 'Retries the failing operation', 'Converts exc into a warning'],
        answer: 1,
        explain: 'Explicit chaining records exc as __cause__. The traceback then reads "The above exception was the direct cause", preserving the root error for debugging.' }
    ]
  },
  {
    day: 12,
    objectives: [
      'Read a text file line by line inside a with block',
      'Build cross-platform paths and search for files using pathlib',
      'Serialize a nested dict to JSON and load it back losslessly',
      'Write a study-log script that appends dated entries to a JSON file'
    ],
    sections: [
      { heading: '1. Reading files with context managers',
        body: 'The with statement guarantees a file is closed even if an exception interrupts processing — it is the standard way to touch files in Python, and it works because file objects are context managers whose exit code calls close() for you. Iterating directly over the file object yields one line at a time, which keeps memory flat no matter how large the file grows; read() slurps everything into one string and is appropriate only for files you know are small. Always pass encoding="utf-8" explicitly: macOS defaults to UTF-8, but Windows historically does not, and your phase-3 capstone may run in a Linux container where locale assumptions differ again. Explicit encoding makes the same bytes decode identically everywhere. The strip or rstrip() call matters too — each line arrives with its trailing newline, and forgetting to remove it is the most common source of "phantom blank lines" in beginner output.',
        code: `mkdir -p ~/ai103/week2
cat > ~/ai103/week2/notes.txt << 'EOF'
day 8: loops and comprehensions
day 9: functions, scope, retry helper
day 10: modules and imports
day 11: error handling
EOF
cat > ~/ai103/week2/count_lines.py << 'EOF'
from pathlib import Path

count = 0
with open(Path.home() / 'ai103/week2/notes.txt', encoding='utf-8') as f:
    for line in f:
        count += 1
        print(f'{count}: {line.rstrip()}')
print('total lines:', count)
EOF
python3 ~/ai103/week2/count_lines.py`,
        codeLang: 'bash',
        output: `1: day 8: loops and comprehensions
2: day 9: functions, scope, retry helper
3: day 10: modules and imports
4: day 11: error handling
total lines: 4` },
      { heading: '2. pathlib: paths that behave',
        body: 'pathlib.Path replaces string concatenation for filesystem paths and should be your default over the older os.path functions. The / operator joins segments readably, and the resulting object knows how to answer everyday questions: .exists(), .is_file(), .stem (name without extension), .suffix (the extension), and .parent. Searching uses patterns: .glob("*.json") matches files directly inside a directory, while .rglob("*.json") recurses through every subdirectory. Path.home() keeps your scripts free of hardcoded /Users/jeff paths — important because the same code will eventually run under CI agents and in Azure Container Apps with different home directories and no Desktop folder. Two gotchas worth remembering: glob returns a lazy iterator (wrap it in list() if you need to reuse it), and Path objects are not strings, so pass them directly to open() or json tooling, or wrap them in str() when an API insists. Prefer pathlib over os.path in new code, but recognize both, because older samples and some SDK internals still use os.path.join and os.path.exists.',
        code: `from pathlib import Path

root = Path.home() / 'ai103' / 'week2'
print('exists:', root.exists())
for p in sorted(root.glob('*.py')):
    print(f'{p.name:20} stem={p.stem} suffix={p.suffix}')
py_files = list(root.rglob('*.py'))
print('recursive .py count:', len(py_files))`,
        codeLang: 'python',
        output: `exists: True
count_lines.py      stem=count_lines suffix=.py
recursive .py count: 1` },
      { heading: '3. JSON round-trips',
        body: 'json.dump writes a Python object to a file as JSON text; json.load reads it back; json.dumps and json.loads do the same with strings instead of files. Dicts, lists, strings, numbers, booleans, and None round-trip perfectly. Tuples silently come back as lists, and datetime, Path, or set objects are not serializable at all — convert them with .isoformat() or str() first, as you practiced on day 10. Pass indent=2 for human-readable files and sort_keys=True for stable diffs when the file lives in version control. This round-trip discipline is not academic: JSON is the wire format of every Azure AI API call you will make, the storage format for evaluation datasets and fine-tuning data (JSONL, one object per line), and the shape of every SDK response you will parse. Getting fluent here pays off almost every remaining day of the course. Try changing a value in the file by hand and reloading it to confirm the round-trip really is lossless.',
        code: `import json
from pathlib import Path

data = {
    'student': 'you',
    'week': 2,
    'days': [
        {'day': 8, 'topic': 'loops', 'hours': 2.0, 'done': True},
        {'day': 9, 'topic': 'functions', 'hours': 2.0, 'done': True},
    ],
    'notes': None,
}
path = Path.home() / 'ai103/week2/progress.json'
with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, sort_keys=True)

with open(path, encoding='utf-8') as f:
    loaded = json.load(f)
print(loaded == data)
print(loaded['days'][1]['topic'])`,
        codeLang: 'python',
        output: `True
functions` },
      { heading: '4. The study-log script',
        body: 'Now combine the week: a script that appends a dated entry to a JSON log file. The pattern is read-modify-write — load the existing list (or start empty if the file does not exist yet), append the new entry as a dict, and write the whole list back. Notice the deliberate split of failure modes from day 11: a missing file is a normal first-run condition, so return an empty list; a corrupt file means potential data loss, so exit with a clear message rather than silently overwriting something the user might want to rescue. This exact append-to-JSON-log shape reappears when you record prompt experiments, token usage, and evaluation runs later in the course. Run it twice to confirm appending works, then deliberately corrupt the file with echo "not json" > and watch your error handling earn its keep.',
        code: `import json
import sys
from datetime import date
from pathlib import Path

LOG = Path.home() / 'ai103/week2/study-log.json'

def load_entries():
    try:
        return json.loads(LOG.read_text(encoding='utf-8'))
    except FileNotFoundError:
        return []
    except json.JSONDecodeError as exc:
        sys.exit(f'corrupt log {LOG}: {exc}')

def add_entry(day, topic, hours):
    entries = load_entries()
    entries.append({'date': date.today().isoformat(),
                    'day': day, 'topic': topic, 'hours': hours})
    LOG.write_text(json.dumps(entries, indent=2), encoding='utf-8')
    return len(entries)

if __name__ == '__main__':
    n = add_entry(12, 'file io and json', 2.0)
    n = add_entry(12, 'pathlib practice', 0.5)
    print('entries in log:', n)
    print(LOG.read_text(encoding='utf-8'))`,
        codeLang: 'python',
        output: `entries in log: 2
[
  {
    "date": "2026-01-26",
    "day": 12,
    "topic": "file io and json",
    "hours": 2.0
  },
  {
    "date": "2026-01-26",
    "day": 12,
    "topic": "pathlib practice",
    "hours": 0.5
  }
]` }
    ],
    pitfalls: [
      'Forgetting encoding="utf-8" and relying on the platform default. The script works on your Mac and then mojibake-decodes in a Linux container running the same code.',
      'Trying to json.dump a datetime or Path object. Python raises "Object of type datetime is not JSON serializable" — convert to .isoformat() or str() first.',
      'Appending JSON by writing one object per line with plain write calls, then failing to json.load the file. Either keep one valid JSON document (read-modify-write) or deliberately use JSON Lines and parse line by line.'
    ],
    examTie: 'AI-103 solutions constantly move JSON: reading evaluation datasets, writing trace logs, and parsing SDK responses. The file I/O and JSON round-trip skills from this day are the plumbing behind the "implement evaluations" and "observability and tracing" skills on the exam.',
    quiz: [
      { q: 'Why is a with block preferred over f = open(...); ...; f.close()?',
        choices: ['It is faster', 'It guarantees the file closes even if an exception occurs', 'It locks the file for other processes', 'It enables binary mode automatically'],
        answer: 1,
        explain: 'The context manager calls close() on exit no matter how the block ends — success or exception — which a manual close cannot guarantee without try/finally.' },
      { q: 'What does Path("data").glob("*.json") return?',
        choices: ['A list of matching file contents as strings', 'An iterator of Path objects for .json files directly inside data/', 'A single Path to the first match', 'Matching files at any depth under data/'],
        answer: 1,
        explain: 'glob returns an iterator of Path objects, non-recursive. Use rglob for a recursive search. You still need read_text or open to get contents.' },
      { q: 'After data = json.load(f), what does a tuple that was dumped earlier come back as?',
        choices: ['A tuple', 'A list', 'A string', 'It raises TypeError'],
        answer: 1,
        explain: 'JSON has no tuple type — arrays deserialize as Python lists. Round-tripping a tuple silently changes its type.' },
      { q: 'In the study-log script, why catch FileNotFoundError separately from JSONDecodeError?',
        choices: ['FileNotFoundError is faster to catch', 'A missing log is a normal first-run condition (start empty), while a corrupt log is a real error to report', 'JSONDecodeError cannot be caught', 'They are the same exception'],
        answer: 1,
        explain: 'The two failures mean different things: no file yet is expected, so return []; an unparseable file means data loss risk, so exit with a clear message.' }
    ]
  },
  {
    day: 13,
    objectives: [
      'Write a StudySession class with attributes, methods, and a useful __repr__',
      'Refactor the class into a @dataclass with type annotations and defaults',
      'Add a classmethod alternative constructor such as StudySession.from_dict',
      'Validate fields in __post_init__ and reject bad data at construction time'
    ],
    sections: [
      { heading: '1. Classes from scratch',
        body: 'A class bundles data (attributes) and behavior (methods) around one concept. __init__ runs at construction and stores values on self, which is simply the instance being created — Python passes it implicitly as the first argument of every regular method. Methods read and mutate that instance state, so complete() needs no parameters beyond self. Define __repr__ to produce an unambiguous, developer-facing string: the convention is output that looks like a valid constructor call, and when a list of objects prints inside a traceback or log line, a good __repr__ tells you exactly which object you are looking at instead of a memory address. (Its friend __str__ is the user-facing pretty version; when in doubt, write __repr__ first.) Model the things in your domain — a StudySession today, a ModelDeployment or EvaluationRun next month — and your code starts reading like the problem it solves. Write this version by hand first — you need to feel the boilerplate once so the dataclass refactor in the next section feels earned.',
        code: `class StudySession:
    def __init__(self, day, topic, hours):
        self.day = day
        self.topic = topic
        self.hours = hours
        self.completed = False

    def complete(self):
        self.completed = True

    def __repr__(self):
        state = 'done' if self.completed else 'open'
        return f'StudySession(day={self.day}, topic={self.topic!r}, hours={self.hours}, {state})'

s = StudySession(13, 'classes and dataclasses', 2.5)
print(s)
s.complete()
print(s)`,
        codeLang: 'python',
        output: `StudySession(day=13, topic='classes and dataclasses', hours=2.5, open)
StudySession(day=13, topic='classes and dataclasses', hours=2.5, done)` },
      { heading: '2. Refactoring to @dataclass',
        body: 'Most classes are mostly boilerplate: an __init__ that assigns arguments to self one by one, plus __repr__ and __eq__ written by hand. The @dataclass decorator from the dataclasses module generates all of that from type-annotated field declarations — you declare day: int and the constructor parameter, the attribute assignment, the repr line, and the equality comparison all appear. You keep only the methods carrying real behavior. Rules to remember: fields with defaults must come after fields without (exactly like function parameters), and mutable defaults are rejected outright — write tags: list = field(default_factory=list) so each instance gets a fresh list, the same trap you met with function defaults on day 9. The type annotations are not enforced at runtime; they exist for readers, IDEs, and checkers. The generated __eq__ compares field by field, which makes testing pleasant: assert session == StudySession(...) just works. If you ever need instances usable as dict keys or in sets, @dataclass(frozen=True) makes them immutable and hashable — a good fit for value objects like model identifiers.',
        code: `from dataclasses import dataclass, field

@dataclass
class StudySession:
    day: int
    topic: str
    hours: float
    completed: bool = False
    tags: list = field(default_factory=list)

    def complete(self):
        self.completed = True

    def cost_label(self):
        return 'deep work' if self.hours >= 2.0 else 'light review'

s = StudySession(13, 'classes and dataclasses', 2.5, tags=['python'])
print(repr(s))
print(s.cost_label())
print(s == StudySession(13, 'classes and dataclasses', 2.5, tags=['python']))`,
        codeLang: 'python',
        output: `StudySession(day=13, topic='classes and dataclasses', hours=2.5, completed=False, tags=['python'])
deep work
True` },
      { heading: '3. Alternative constructors with @classmethod',
        body: 'Real data rarely arrives as neatly ordered constructor arguments — it arrives as dicts parsed from JSON files, CSV rows of strings, and SDK response payloads. A classmethod constructor like from_dict takes cls instead of self (Python passes the class implicitly), converts and cleans the incoming shape, and returns cls(...) — an instance of the right class, even for subclasses. This keeps the main constructor strict and simple while giving you named, discoverable factories: from_dict, from_json_line, from_row. The conversion work (int(), float(), .strip()) belongs inside the factory, not sprinkled across call sites. When you deserialize Azure SDK payloads into your own domain models in phase 2 — turning a deployment listing into Deployment objects, or an evaluation result JSON into EvaluationRun objects — this is precisely the pattern you will reach for.',
        code: `from dataclasses import dataclass

@dataclass
class StudySession:
    day: int
    topic: str
    hours: float
    completed: bool = False

    @classmethod
    def from_dict(cls, data):
        return cls(day=int(data['day']),
                   topic=data['topic'].strip(),
                   hours=float(data['hours']))

row = {'day': '13', 'topic': '  dataclasses  ', 'hours': '2.5'}
s = StudySession.from_dict(row)
print(repr(s))
print(type(s.hours))`,
        codeLang: 'python',
        output: `StudySession(day=13, topic='dataclasses', hours=2.5, completed=False)
<class 'float'>` },
      { heading: '4. Validation in __post_init__',
        body: 'Dataclasses let you hook validation into construction with __post_init__, which the generated __init__ calls immediately after assigning fields. Fail fast here: if day must be 1–90, hours must be positive, and topic must be non-empty, raise ValueError at construction so an invalid object can never exist anywhere in your program. This beats scattering defensive if-checks through every method that touches the object — validate once at the boundary, then trust the object everywhere else. Crucially, __post_init__ also runs for instances built through from_dict, so bad data from a JSON file gets rejected at load time with a clear message rather than exploding mysteriously three function calls later. The discipline transfers directly to AI application configuration: a deployment config with a negative max_tokens, an empty endpoint, or an unknown model name should blow up at startup, not deep inside a request handler with a paying user waiting.',
        code: `from dataclasses import dataclass

@dataclass
class StudySession:
    day: int
    topic: str
    hours: float

    def __post_init__(self):
        if not 1 <= self.day <= 90:
            raise ValueError(f'day must be 1-90, got {self.day}')
        if self.hours <= 0:
            raise ValueError(f'hours must be positive, got {self.hours}')
        if not self.topic.strip():
            raise ValueError('topic must not be empty')

print(StudySession(13, 'dataclasses', 2.5))
for bad in [(0, 'x', 1.0), (13, 'x', -1), (13, '   ', 1.0)]:
    try:
        StudySession(*bad)
    except ValueError as exc:
        print('rejected:', exc)`,
        codeLang: 'python',
        output: `StudySession(day=13, topic='dataclasses', hours=2.5)
rejected: day must be 1-90, got 0
rejected: hours must be positive, got -1
rejected: topic must not be empty` }
    ],
    pitfalls: [
      'Writing tags: list = [] as a dataclass field default. Dataclasses reject mutable defaults outright — use field(default_factory=list).',
      'Forgetting that __post_init__ runs before classmethod constructors return: validation applies to from_dict too, which is what you want, but it means from_dict must clean data first.',
      'Relying on the default object repr (like <__main__.StudySession object at 0x10f...>) in logs. It tells you nothing; always define or generate a meaningful __repr__.'
    ],
    examTie: 'AI-103 solutions model deployments, agent configurations, and evaluation runs as typed objects. Dataclasses with from_dict constructors and __post_init__ validation are the standard Python way to keep those configurations correct before they reach an Azure API call.',
    quiz: [
      { q: 'What does the @dataclass decorator generate for you?',
        choices: ['Database tables', '__init__, __repr__, and __eq__ from annotated fields', 'Async versions of all methods', 'JSON serialization methods'],
        answer: 1,
        explain: 'Dataclasses generate the constructor, repr, and equality from field declarations. Serialization and persistence are still your job (day 12 skills apply).' },
      { q: 'Why does tags: list = [] fail in a dataclass?',
        choices: ['Lists are not allowed as fields', 'Mutable defaults are shared across instances, so dataclasses require field(default_factory=list)', 'The type annotation is wrong', 'It only fails on Python 3.13'],
        answer: 1,
        explain: 'A class-level [] would be one shared list for every instance. default_factory calls list() fresh for each new object.' },
      { q: 'How does a @classmethod constructor receive the class?',
        choices: ['As self', 'As cls, passed implicitly as the first argument', 'Through the global keyword', 'It cannot access the class'],
        answer: 1,
        explain: 'Decorating with @classmethod makes Python pass the class itself as cls, so cls(...) constructs an instance of the right class even in subclasses.' },
      { q: 'When does __post_init__ run?',
        choices: ['Before __init__', 'Immediately after the generated __init__ completes', 'Only when from_dict is called', 'On the first attribute access'],
        answer: 1,
        explain: '__post_init__ is the hook the generated __init__ calls at the end — the right place for validation and derived fields that depend on the constructor arguments.' }
    ]
  },
  {
    day: 14,
    objectives: [
      'Rebuild the day-12 study log as a small package combining a dataclass, JSON persistence, and error handling',
      'Write and answer a 10-question self-quiz covering week-2 topics',
      'Diagnose quiz misses and re-implement one example from scratch',
      'Summarize the five most useful week-2 idioms in your running notes'
    ],
    sections: [
      { heading: '1. The capstone rebuild: studylog package',
        body: 'Today you integrate the entire week into one small package — nothing here is new, and that is the point: the goal is to prove the pieces compose under your own fingers. The design has three modules. models.py holds a StudySession dataclass (day 13) with __post_init__ validation, a from_dict classmethod, and a to_dict serializer built on dataclasses.asdict. store.py owns persistence: loading and saving sessions as JSON (day 12) with the split failure modes from day 11 — a missing log file means "first run, start empty", a corrupt one means "stop and tell the user". __main__.py is the runnable face of the package. Create the layout below under ~/ai103/week2/studylog/ and type every line yourself rather than copy-pasting — the muscle memory is the lesson. As you type, notice which day each line came from; if any line feels unfamiliar, that is your cue to revisit that day before moving on.',
        code: `mkdir -p ~/ai103/week2/studylog && cd ~/ai103/week2/studylog
cat > models.py << 'EOF'
from dataclasses import dataclass, asdict

@dataclass
class StudySession:
    day: int
    topic: str
    hours: float

    def __post_init__(self):
        if not 1 <= self.day <= 90:
            raise ValueError(f'day must be 1-90, got {self.day}')
        if self.hours <= 0:
            raise ValueError('hours must be positive')

    @classmethod
    def from_dict(cls, data):
        return cls(day=data['day'], topic=data['topic'], hours=data['hours'])

    def to_dict(self):
        return asdict(self)
EOF`,
        codeLang: 'bash' },
      { heading: '2. The store module and entry point',
        body: 'store.py keeps all file knowledge in one place: load() returns a list of StudySession objects rebuilt through from_dict (so invalid rows in the JSON get rejected at load time), and save() writes the whole list back through to_dict. The read-modify-write flow in add() is identical to day 12, now with typed objects flowing through it. __main__.py makes the package runnable: from the package PARENT directory, python3 -m studylog asks Python to find the studylog package and execute its __main__.py. That -m invocation is the correct way to run packages — running the file directly by path breaks package-relative imports and confuses sys.path. Notice also the generator expression feeding sum() to total the hours: another week-2 idiom earning its keep in real code. Run the module a second time and confirm the log now holds two entries — the append path only proves itself on the second write.',
        code: `cat > store.py << 'EOF'
import json
import sys
from pathlib import Path
from models import StudySession

LOG = Path.home() / 'ai103/week2/studylog/log.json'

def load():
    try:
        rows = json.loads(LOG.read_text(encoding='utf-8'))
    except FileNotFoundError:
        return []
    except json.JSONDecodeError as exc:
        sys.exit(f'corrupt log {LOG}: {exc}')
    return [StudySession.from_dict(r) for r in rows]

def save(sessions):
    LOG.write_text(json.dumps([s.to_dict() for s in sessions], indent=2),
                   encoding='utf-8')

def add(day, topic, hours):
    sessions = load()
    sessions.append(StudySession(day=day, topic=topic, hours=hours))
    save(sessions)
    return len(sessions)
EOF
cat > __main__.py << 'EOF'
import store

if __name__ == '__main__':
    n = store.add(14, 'week 2 review', 1.5)
    print('entries:', n)
    total = sum(s.hours for s in store.load())
    print('total hours logged:', total)
EOF
cd ~/ai103/week2 && python3 -m studylog`,
        codeLang: 'bash',
        output: `entries: 1
total hours logged: 1.5` },
      { heading: '3. Write your 10-question self-quiz',
        body: 'Retrieval practice beats re-reading, and today you build the quiz yourself — roughly two questions per topic across loops and comprehensions, functions and scope, modules and imports, exceptions, files and JSON, and classes. Good questions target the traps, not the trivia: What does enumerate yield? Why avoid a mutable default? When does a loop else clause run? What does __name__ equal on import? Which try clauses run on success versus failure? What does raise ... from preserve? Why field(default_factory=list)? Writing the question forces you to identify what is actually testable; answering it closed-book forces the recall that cements it. Check your answers against the week-2 notes only after attempting all ten. Every miss is a signal, not a failure — it points at exactly which example to re-implement in the next step. Aim for questions a classmate could not answer from the question alone — "why is X a bug?" beats "what does X stand for?" every time.',
        code: `cat > ~/ai103/week2/self-quiz.md << 'EOF'
# Week 2 self-quiz (answer closed-book)
1. What does enumerate(xs, start=1) yield?
2. Rewrite as a comprehension: squares = []; for n in range(5): squares.append(n*n)
3. When does a loop else clause run?
4. Why is def f(items=[]) a bug?
5. What is the value of __name__ on import?
6. Which file shadows the stdlib: helpers.py or json.py? Why?
7. In try/except/else/finally, which clauses run on success?
8. What does raise X() from exc preserve?
9. What type does a JSON array become after json.load?
10. How do you give a dataclass field a mutable default safely?
EOF
echo quiz written`,
        codeLang: 'bash',
        output: `quiz written` },
      { heading: '4. Review misses and record your idioms',
        body: 'For each question you missed, do not just re-read the day — re-implement one example from a blank file and run it. If the loop else tripped you up, rewrite the find_deployment search from day 8 from memory. If finally was fuzzy, retype the parse_hours demo from day 11 and predict its exact output before executing — predicting first converts passive review into retrieval practice. If dataclass defaults stumped you, recreate the mutable-default error on purpose and read the ValueError message Python gives you; making the mistake deliberately is one of the fastest ways to never make it accidentally. Finish by appending your five most useful idioms to your running notes, in your own words — the starter list below is a prompt, not the answer. This spaced retrieval loop (learn, test, re-implement, summarize) is the same study method you will apply to the five AI-103 exam domains in phase 2.',
        code: `cat >> ~/ai103/week2/notes.txt << 'EOF'

## Week 2 idioms that earned their place
1. [x for x in xs if keep(x)] beats loop+append every time
2. Defaults are None, never [] or {}
3. if __name__ == '__main__': on every runnable module
4. Catch specific exceptions; finally for cleanup; raise ... from ... to chain
5. @dataclass + field(default_factory=list) + __post_init__ validation
EOF
tail -n 8 ~/ai103/week2/notes.txt`,
        codeLang: 'bash',
        output: `## Week 2 idioms that earned their place
1. [x for x in xs if keep(x)] beats loop+append every time
2. Defaults are None, never [] or {}
3. if __name__ == '__main__': on every runnable module
4. Catch specific exceptions; finally for cleanup; raise ... from ... to chain
5. @dataclass + field(default_factory=list) + __post_init__ validation` }
    ],
    pitfalls: [
      'Treating review day as optional. The compounding in this course is real — day 13 dataclasses assume day 9 defaults, and week 3 assumes all of it.',
      'Re-reading notes instead of re-implementing. Recognition feels like mastery; only writing the code from a blank file proves it.',
      'Running python3 studylog/__main__.py instead of python3 -m studylog from the parent directory and getting confusing import errors — packages are meant to be run with -m.'
    ],
    examTie: 'This integration day mirrors the shape of AI-103 lab-style tasks: you are given a partially built solution and must complete the model, persistence, and error-handling pieces so they compose correctly — the same skill of assembling SDK calls into a working app.',
    quiz: [
      { q: 'What does python3 -m studylog do that python3 studylog/__main__.py does not?',
        choices: ['Runs the code twice', 'Runs the package as a module with the package directory handled by the import system', 'Compiles the package to bytecode only', 'Installs the package into site-packages'],
        answer: 1,
        explain: 'The -m flag locates the package on sys.path and executes its __main__.py as a proper module, so package-relative imports resolve correctly.' },
      { q: 'In the studylog package, why does load() return [] on FileNotFoundError but exit on JSONDecodeError?',
        choices: ['FileNotFoundError cannot be caught', 'A missing log is a normal first run; a corrupt log risks silent data loss and must stop the program', 'sys.exit is required for JSON errors', 'It is arbitrary style'],
        answer: 1,
        explain: 'The two failures have different meanings. First run with no file is expected; a corrupt file means continuing could overwrite data the user wants to recover.' },
      { q: 'Why is writing a self-quiz from memory better than re-reading the week-2 tutorials?',
        choices: ['It is faster', 'Retrieval practice strengthens recall and exposes gaps that recognition hides', 'Quizzes are required by the curriculum schema', 'Re-reading takes too much disk space'],
        answer: 1,
        explain: 'Testing yourself forces active recall, which is measurably more effective for retention than passive review — and misses tell you exactly what to re-implement.' },
      { q: 'total = sum(s.hours for s in store.load()) uses which week-2 technique?',
        choices: ['A set comprehension', 'A generator expression feeding sum()', 'The walrus operator', 'A lambda function'],
        answer: 1,
        explain: 'The parenthesized expression is a generator: it yields hours lazily and sum() consumes them without building an intermediate list.' }
    ]
  }
];
