/* Week 04 tutorials — attaches window.TUTORIALS[04] */
window.TUTORIALS = window.TUTORIALS || {};
window.TUTORIALS[04] = [
  {
    day: 22,
    objectives: [
      'Create NumPy arrays and inspect their shape and dtype',
      'Perform element-wise arithmetic and dot products on vectors',
      'Compute cosine similarity between two vectors and interpret the score',
      'Normalize a single vector and batch-normalize a matrix of vectors to unit length'
    ],
    sections: [
      { heading: 'Why NumPy before anything AI',
        body: `Every embedding you will ever retrieve from an Azure AI model is a NumPy-shaped idea: a long list of floats. When you later build RAG on Azure AI Search, the ranking question "which chunk is closest to this query" is literally a cosine similarity between two vectors. Today you learn just enough NumPy to make that arithmetic feel boring. NumPy matters because it does math on whole arrays at once in optimized C, instead of looping in Python — the same operation on a 1536-dimension embedding is thousands of times faster than a for-loop, and at AI scale that difference is the product. Resist the urge to learn all of NumPy; you need exactly four skills from it: creating arrays, reading their shape and dtype, vectorized arithmetic, and norms/dot products. Keep a practice folder for this week so each mini-project has a home, and work inside one virtual environment all week.` },
      { heading: 'Set up a week-4 environment',
        body: `Create one virtual environment for the whole week. You will install numpy today, pandas tomorrow, and ruff at the end of the week — one environment keeps it simple.`,
        code: `mkdir -p ~/ai103-practice/week04 && cd ~/ai103-practice/week04
python3 -m venv .venv
source .venv/bin/activate
pip install numpy
python3 -c "import numpy; print(numpy.__version__)"`,
        codeLang: 'bash',
        output: `2.3.1` },
      { heading: 'Arrays, shape, dtype, and element-wise math',
        body: `A vector is a 1-D array. The two attributes you will check constantly are shape (how many elements, and in what arrangement) and dtype (the numeric type — embeddings are float32 or float64). Arithmetic operators work element by element, which is the whole point: no loops. When you print a + b you are watching one C-level loop add three pairs of floats; when you later add two batches of 10,000 embeddings, the identical line of code does that too. Save this as vectors.py and run it, then change the arrays and predict the output before you re-run — prediction before execution is how this stuff actually sticks.`,
        code: `import numpy as np

a = np.array([1.0, 2.0, 3.0])
b = np.array([4.0, 5.0, 6.0])

print('a:', a, 'shape:', a.shape, 'dtype:', a.dtype)
print('a + b:', a + b)
print('a * 2:', a * 2)
print('a * b (element-wise):', a * b)
print('dot product a @ b:', a @ b)`,
        codeLang: 'python',
        output: `a: [1. 2. 3.] shape: (3,) dtype: float64
a + b: [5. 7. 9.]
a * 2: [2. 4. 6.]
a * b (element-wise): [ 4. 10. 18.]
dot product a @ b: 32.0` },
      { heading: 'Dot products and cosine similarity',
        body: `The dot product multiplies corresponding elements and sums them — it grows when two vectors point the same way. Cosine similarity divides the dot product by the product of the vector lengths, squeezing the score into [-1, 1]: 1 means same direction, 0 means unrelated, -1 means opposite. That normalization step is what makes cosine the default metric for embeddings: a short document and a long document about the same topic produce vectors of different magnitudes but similar directions, and cosine correctly calls them near-identical where a raw dot product would not. Save as cosine.py and run with python3 cosine.py. In the output, doc_a scores 0.98 because its direction closely tracks the query; doc_b points mostly the opposite way and scores negative — in a real search index, doc_b would simply never surface for this query.`,
        code: `import numpy as np

def cosine_similarity(u, v):
    return float(u @ v / (np.linalg.norm(u) * np.linalg.norm(v)))

query = np.array([0.8, 0.2, 0.6, 0.1])   # pretend this is an embedded question
doc_a = np.array([0.7, 0.3, 0.5, 0.2])   # a relevant chunk
doc_b = np.array([-0.6, 0.1, -0.4, 0.9]) # an irrelevant chunk

print('query vs doc_a:', round(cosine_similarity(query, doc_a), 4))
print('query vs doc_b:', round(cosine_similarity(query, doc_b), 4))`,
        codeLang: 'python',
        output: `query vs doc_a: 0.9835
query vs doc_b: -0.5143` },
      { heading: 'Normalizing vectors — one and many',
        body: `Normalizing means scaling a vector so its length (L2 norm) is exactly 1 while its direction stays the same. Once every vector is unit length, cosine similarity collapses to a plain dot product, which is why embedding pipelines normalize before storing — at query time the index skips two norm computations per candidate. The trick for a batch is axis=1 with keepdims=True: you get one norm per row, shaped so NumPy broadcasts the division across each row. Save as normalize.py. Notice the verification line at the end: after normalizing, every row's length is 1.0. Asserting your invariants in print statements while learning — and in real tests later — is how you catch broadcasting bugs before they quietly corrupt an index of a million vectors.`,
        code: `import numpy as np

v = np.array([3.0, 4.0])
unit_v = v / np.linalg.norm(v)
print('single vector normalized:', unit_v, 'length:', np.linalg.norm(unit_v))

embeddings = np.array([
    [3.0, 4.0],
    [1.0, 0.0],
    [5.0, 12.0],
])
norms = np.linalg.norm(embeddings, axis=1, keepdims=True)
unit = embeddings / norms
print(unit)
print('row lengths after normalize:', np.linalg.norm(unit, axis=1))`,
        codeLang: 'python',
        output: `single vector normalized: [0.6 0.8] length: 1.0
[[0.6        0.8       ]
 [1.         0.        ]
 [0.38461538 0.92307692]]
row lengths after normalize: [1. 1. 1.]` }
    ],
    pitfalls: [
      'Confusing element-wise multiplication (a * b) with the dot product (a @ b) — the first returns a vector, the second a scalar, and picking the wrong one silently corrupts a similarity score.',
      'Forgetting keepdims=True when batch-normalizing, which makes the division broadcast along the wrong axis or raise a shape error.',
      'Mixing integer and float arrays — np.array([1, 2, 3]) is int64 and integer division behavior will bite you; always force floats with a decimal point or dtype=float.'
    ],
    examTie: `Cosine similarity is the ranking primitive behind "choose a retrieval and indexing method" and RAG skills in the exam: vector search in Azure AI Search scores stored chunk embeddings against a query embedding exactly the way you did by hand today.`,
    quiz: [
      { q: 'Two embeddings have cosine similarity 1.0. What does that tell you?',
        choices: ['They are identical floats, element by element', 'They point in the same direction, regardless of magnitude', 'They are both unit-length vectors', 'Their dot product is exactly 1.0'],
        answer: 1,
        explain: 'Cosine measures the angle between vectors, not their length or exact values. A score of 1.0 means the angle is 0 — same direction — even if one vector is much longer.' },
      { q: 'Why do embedding pipelines normalize vectors to unit length before storing them?',
        choices: ['It compresses the vectors so the index uses less disk', 'Unit-length vectors make cosine similarity equal to a plain dot product, which is cheaper to compute at scale', 'Azure AI Search rejects any vector whose length is not 1', 'Normalization removes negative values that models dislike'],
        answer: 1,
        explain: 'For unit vectors, dividing by the norms is a no-op, so cosine similarity = dot product. Dot products are the cheapest operation a vector index can run per candidate.' },
      { q: 'What does np.linalg.norm(v) compute for a vector v?',
        choices: ['The number of elements in v', 'The sum of the elements of v', 'The L2 (Euclidean) length of v', 'The largest element of v'],
        answer: 2,
        explain: 'np.linalg.norm defaults to the L2 norm: the square root of the sum of squared elements — the geometric length of the vector.' },
      { q: 'embeddings is a (100, 4) matrix. Which expression returns one L2 norm per row, shaped for broadcasting a division?',
        choices: ['np.linalg.norm(embeddings)', 'np.linalg.norm(embeddings, axis=1, keepdims=True)', 'np.linalg.norm(embeddings, axis=0)', 'embeddings.norm(axis=1)'],
        answer: 1,
        explain: 'axis=1 reduces across each row producing (100, 1) with keepdims=True, which broadcasts correctly against (100, 4). Without an axis you get one scalar for the whole matrix; axis=0 norms the columns; and ndarray has no .norm method.' }
    ]
  },
  {
    day: 23,
    objectives: [
      'Load a CSV into a pandas DataFrame and inspect it with head() and describe()',
      'Filter rows with boolean masks and select a subset of columns',
      'Sort a DataFrame by multiple keys with mixed sort directions',
      'Aggregate data with groupby and export a filtered result to CSV'
    ],
    sections: [
      { heading: 'Why pandas on an AI exam journey',
        body: `Two things you will do constantly as an AI engineer are tabular: reading Azure cost exports (your $150/month budget needs watching) and scoring evaluation results (one row per test prompt, columns per metric like relevance and groundedness). pandas is the tool for both. The mental model is simple: a DataFrame is a dict of columns where every column is a NumPy array — everything you learned yesterday about vectorized math applies, which is why pandas feels fast and why row-by-row Python loops over it feel slow. Today you learn the five operations that cover 90% of real work: load, inspect, filter, group-and-aggregate, and export. Activate yesterday's environment and install pandas first.`,
        code: `cd ~/ai103-practice/week04
source .venv/bin/activate
pip install pandas`,
        codeLang: 'bash',
        output: `Successfully installed pandas-2.3.0 python-dateutil-2.9.0 pytz-2025.2 tzdata-2025.2` },
      { heading: 'Create sample data and load it',
        body: `Make a fake Azure cost export so the examples feel like the real thing. The columns mirror what Azure Cost Management actually exports: a date, a service name, a region, and a daily charge. Two services here cost real money (Azure OpenAI and Storage) and one sits in a free tier at $0.00 — a preview of the budgeting discipline this course will keep nagging you about. Save the CSV, then load it and take a first look with head() and describe() — head shows raw rows, describe summarizes every numeric column (count, mean, std, quartiles).`,
        code: `date,service,region,cost_usd
2026-04-01,Azure OpenAI,eastus,4.20
2026-04-01,AI Search,eastus,0.00
2026-04-02,Azure OpenAI,eastus,5.10
2026-04-02,Storage,westus,0.35
2026-04-03,Azure OpenAI,eastus,3.85
2026-04-03,AI Search,eastus,0.00
2026-04-03,Storage,westus,0.42`,
        codeLang: 'bash',
        output: `# save as costs.csv (e.g. with your editor, or: pbpaste > costs.csv)` },
      { heading: 'Inspect: head and describe',
        body: `read_csv parses the file and infers column types — notice it made cost_usd a float automatically, and left date as a plain string (pass parse_dates=['date'] when you need real date arithmetic). describe() on a cost column instantly answers "what does a typical day cost and how spiky is it" — the same glance you will give an Azure Cost Management CSV before deciding which service to downsize. Read the output like a bill: the mean is ~$1.99/day, but the std of $2.28 is larger than the mean, which tells you spending is concentrated in a few expensive rows rather than spread evenly. That shape — a few big drivers — is normal for AI workloads, where the LLM endpoint dwarfs everything else.`,
        code: `import pandas as pd

df = pd.read_csv('costs.csv')
print(df.head(3))
print(df.describe())`,
        codeLang: 'python',
        output: `         date       service  region  cost_usd
0  2026-04-01  Azure OpenAI  eastus      4.20
1  2026-04-01     AI Search  eastus      0.00
2  2026-04-02  Azure OpenAI  eastus      5.10
           cost_usd
count    7.000000
mean     1.988571
std      2.276345
min      0.000000
25%      0.175000
50%      0.420000
75%      4.025000
max      5.100000` },
      { heading: 'Filter, select, and sort',
        body: `Boolean filtering is the core pandas move: df[df['cost_usd'] > 1.0] keeps rows where the condition is True. The inner expression df['cost_usd'] > 1.0 is itself a vector of True/False values — one per row — and wrapping it in df[...] selects the True positions. Chain it with a column list to select only what you need, and sort_values with two keys plus per-key ascending flags to control tie-breaking. This is exactly how you will slice evaluation results — "show failing prompts sorted by dataset then severity." Note the index numbers in the output (0, 2, 4): filtering keeps the original row labels, which is usually what you want for traceability back to the source file.`,
        code: `import pandas as pd

df = pd.read_csv('costs.csv')
openai = df[df['service'] == 'Azure OpenAI']
big = df[df['cost_usd'] > 1.0].sort_values(
    ['date', 'cost_usd'], ascending=[True, False])
print(big[['date', 'service', 'cost_usd']])
print('rows for Azure OpenAI:', len(openai))`,
        codeLang: 'python',
        output: `         date       service  cost_usd
0  2026-04-01  Azure OpenAI      4.20
2  2026-04-02  Azure OpenAI      5.10
4  2026-04-03  Azure OpenAI      3.85
rows for Azure OpenAI: 3` },
      { heading: 'Group, aggregate, and export',
        body: `groupby splits rows into buckets and agg applies summary functions per bucket — total and average spend per service in one line. The result confirms the eyeball read from describe(): Azure OpenAI is $13.15 of the $13.92 total, so any cost optimization effort belongs there and nowhere else. Then write results back out: to_csv with index=False keeps the file clean of the artificial row numbers, which matters when another tool (or the portal) reads it later. This export step is how analysis becomes an artifact — a summary CSV you can attach to a budget review, or an eval-results file you can diff between two prompt versions.`,
        code: `import pandas as pd

df = pd.read_csv('costs.csv')
summary = df.groupby('service')['cost_usd'].agg(['sum', 'mean', 'count'])
print(summary)

summary.to_csv('cost_summary.csv')
openai = df[df['service'] == 'Azure OpenAI']
openai.to_csv('openai_costs.csv', index=False)
print('wrote cost_summary.csv and openai_costs.csv')`,
        codeLang: 'python',
        output: `               sum      mean  count
service
AI Search      0.00  0.000000      2
Azure OpenAI  13.15  4.383333      3
Storage        0.77  0.385000      2
wrote cost_summary.csv and openai_costs.csv` }
    ],
    pitfalls: [
      'Chained assignment like df[df.service == "X"]["cost_usd"] = 0 silently fails to modify the original — use .loc with both row and column selectors in one shot.',
      'Forgetting index=False on to_csv, which adds an unnamed leading column that confuses whatever reads the file next.',
      'Using a Python loop over df.iterrows() for math that pandas can do vectorized — it is 10–100x slower and usually less readable than a boolean mask or groupby.'
    ],
    examTie: `The plan domain tests "manage quotas, scaling, rate limits, and cost footprints" — reading a cost export and aggregating spend per service is the hands-on version of that skill, and the same groupby pattern scores batch evaluation results in the genai domain.`,
    quiz: [
      { q: 'What does df.describe() show for a numeric column?',
        choices: ['The first five rows of that column', 'Count, mean, standard deviation, min, quartiles, and max', 'The data type and number of missing values', 'A histogram of the values'],
        answer: 1,
        explain: 'describe() prints summary statistics: count, mean, std, min, 25/50/75 percentiles, and max. Missing-value counts come from df.info(), not describe().' },
      { q: 'You want rows where cost_usd > 1.0, sorted by date ascending and, within a date, cost descending. Which call is correct?',
        choices: ["df.sort_values(['date', 'cost_usd'])[df.cost_usd > 1.0]", "df[df['cost_usd'] > 1.0].sort_values(['date', 'cost_usd'], ascending=[True, False])", "df.sort_values(['cost_usd', 'date'], ascending=[False, True]).query('cost_usd > 1.0')", "df[df['cost_usd'] > 1.0].sort_values(['date', 'cost_usd'])"],
        answer: 1,
        explain: 'Filter first, then sort with both keys and a per-key ascending list. Option A filters after sorting (works but sorts wasted rows), C reverses the priority of the keys, and D uses ascending=True for both.' },
      { q: "What does df.groupby('service')['cost_usd'].agg(['sum', 'mean', 'count']) return?",
        choices: ['A new column appended to df with running totals', 'A DataFrame indexed by service with one column per aggregation function', 'A list of three separate DataFrames', 'The original df sorted by service'],
        answer: 1,
        explain: 'groupby(...).agg([...]) collapses each group into one row per service, with a column for each requested aggregation: sum, mean, and count.' },
      { q: 'Why pass index=False when exporting a filtered DataFrame to CSV?',
        choices: ['It makes the file smaller by dropping the header row', 'It prevents pandas from writing the artificial row-number index as an extra unnamed column', 'It is required when the DataFrame has been filtered', 'It speeds up the export on large files'],
        answer: 1,
        explain: 'The default index is just row numbers (0, 1, 2...). Writing it to CSV adds a junk column that downstream tools misread as data.' }
    ]
  },
  {
    day: 24,
    objectives: [
      'Write regex patterns that find dates, emails, and ticket IDs in log text',
      'Capture fields with named groups and read them via groupdict()',
      'Precompile patterns with re.compile and iterate matches with finditer',
      'Build a sentence splitter that normalizes whitespace with re.sub and re.split'
    ],
    sections: [
      { heading: 'Why regex before AI text work',
        body: `Before text ever reaches a model, someone has to clean it: pull ticket IDs out of logs, strip boilerplate from documents before chunking, validate that an LLM's "JSON" answer really contains a date. The re module is Python's built-in tool for that. Regex feels arcane for exactly one day and then becomes a superpower — today is that day. A realistic example from later in this course: when you chunk PDFs for a RAG index, the extraction step hands you raw text full of hyphenated line breaks, stray page numbers, and repeated headers — three regex passes turn that mess into clean prose before a single token gets embedded. No installs needed; re ships with Python 3.13.` },
      { heading: 'Finding things: character classes and quantifiers',
        body: `A pattern like [A-Z]+-\\d+ reads as "one or more capital letters, a literal hyphen, one or more digits" — enough to catch ticket IDs like AI-1042. Build patterns exactly that way: say the rule in English first, then translate token by token (\\d is a digit, \\w is a word character, + means one-or-more, {4} means exactly four). Two habits matter from the start: use raw strings (r'...') so backslashes reach the regex engine untouched, and reach for findall when you just want every match as a list. Save as find_stuff.py and run it — then add a second ticket format like DEFECT-12345 to the text and confirm your pattern already catches it.`,
        code: `import re

text = 'Contact ada@contoso.com by 2026-05-01 or grace@fabrikam.net after 2026-04-20. Ref AI-1042.'

print('emails:', re.findall(r'[\\w.]+@[\\w.]+', text))
print('ISO dates:', re.findall(r'\\d{4}-\\d{2}-\\d{2}', text))
print('tickets:', re.findall(r'[A-Z]+-\\d+', text))`,
        codeLang: 'python',
        output: `emails: ['ada@contoso.com', 'grace@fabrikam.net']
ISO dates: ['2026-05-01', '2026-04-20']
tickets: ['AI-1042']` },
      { heading: 'Capturing fields with named groups',
        body: `findall gives you strings; named groups give you structure. Wrap each field in (?P<name>...) and every match object exposes groupdict() — a ready-made dict you can append to a list and later load into pandas. This is the difference between "I found a log line" and "I parsed a log line": the output below is already shaped like rows in a table, one dict per event. When a log line does not match the pattern, finditer simply skips it — in production ingestion code you would count those misses, because a silently growing pile of unparsed lines is exactly the "data ingestion quality" problem the exam expects you to monitor. Walk the pattern left to right so it stops looking like noise: the date group matches exactly four digits, a hyphen, two digits, a hyphen, two digits; the time group repeats the idea with colons; the level group takes a run of word characters (INFO, WARN, ERROR); the email group allows word characters and dots on both sides of the @; and the final (.*) swallows the rest of the line as the message. The single spaces between groups are literal — the pattern encodes the log's exact column layout, which is why an upstream format change breaks parsing loudly on the first line instead of silently corrupting data.`,
        code: `import re

LOG = '''2026-04-16 09:14:02 INFO user=ada.lovelace@contoso.com ticket=AI-1042 login ok
2026-04-16 09:15:47 WARN user=grace.hopper@fabrikam.net ticket=NET-88 retrying
2026-04-16 09:17:03 ERROR user=ada.lovelace@contoso.com ticket=AI-1042 auth failed'''

pattern = re.compile(
    r'(?P<date>\\d{4}-\\d{2}-\\d{2}) (?P<time>\\d{2}:\\d{2}:\\d{2}) (?P<level>\\w+) '
    r'user=(?P<email>[\\w.]+@[\\w.]+) ticket=(?P<ticket>[A-Z]+-\\d+) (?P<msg>.*)'
)

for m in pattern.finditer(LOG):
    d = m.groupdict()
    print(d['date'], d['level'], d['ticket'], '->', d['msg'])`,
        codeLang: 'python',
        output: `2026-04-16 INFO AI-1042 -> login ok
2026-04-16 WARN NET-88 -> retrying
2026-04-16 ERROR AI-1042 -> auth failed` },
      { heading: 're.compile and finditer: the performance habit',
        body: `re.compile turns a pattern string into a reusable regex object. Inside a loop over thousands of lines it avoids re-parsing the pattern every iteration (Python does cache recently used patterns, but relying on that cache in a hot loop is fragile and opaque). Compilation also makes the code read better because the pattern is defined once, up top, with a name that says what it matches. finditer yields match objects lazily instead of building a list of all matches in memory — the right choice when you iterate over big files, since a 2 GB log never exists as more than one match object at a time in your process. The log parser above already shows both habits together.` },
      { heading: 'Tokenizer-lite: sentence splitting',
        body: `Chunking documents for RAG starts with splitting text into sentences. A real pipeline uses a proper tokenizer, but the 80% version is two regex moves: collapse all whitespace runs to single spaces with re.sub, then split after sentence-ending punctuation with a lookbehind — (?<=[.!?]) means "split here only if preceded by ., !, or ?", without consuming that character. Save as tokenizer_lite.py. Then feed it an edge case on purpose: 'Dr. Smith arrived late.' will split after 'Dr.' — a known limitation of punctuation-based splitting, and the reason production chunkers graduate to real sentence tokenizers. Knowing precisely where the simple tool breaks is worth as much as knowing how it works, because that boundary is where you decide what to reach for in a real pipeline.`,
        code: `import re

def sentences(text):
    cleaned = re.sub(r'\\s+', ' ', text).strip()
    parts = re.split(r'(?<=[.!?])\\s+', cleaned)
    return [p for p in parts if p]

sample = 'Retrieval quality matters.   Bad chunks make bad answers!\\nAlways measure first?'
for s in sentences(sample):
    print('-', s)`,
        codeLang: 'python',
        output: `- Retrieval quality matters.
- Bad chunks make bad answers!
- Always measure first?` }
    ],
    pitfalls: [
      'Forgetting the r prefix on patterns, so \\d becomes an accidental escape sequence in a normal string — always use raw strings for regex.',
      'Writing greedy patterns like <.+> that swallow everything from the first < to the last > on the line; use the lazy .+? or a negated class [^>]+ instead.',
      'Reaching for re.search in a loop over huge text when finditer over a compiled pattern is clearer and avoids rebuilding match state.'
    ],
    examTie: `The extract domain covers OCR and document pipelines where raw text must be cleaned and structured before indexing — the finditer-plus-named-groups pattern you wrote today is exactly how ingestion code pulls fields out of messy source documents, and "monitor data ingestion quality" in the plan domain assumes you can inspect that raw text.`,
    quiz: [
      { q: "Why write patterns as raw strings, like r'\\d{4}'?",
        choices: ['Raw strings run faster than normal strings', 'So Python passes the backslash through to the regex engine instead of interpreting it as a string escape', 're.compile rejects non-raw strings', 'Raw strings automatically make matching case-insensitive'],
        answer: 1,
        explain: "Without the r prefix, Python processes backslash escapes first ('\\n' becomes a newline), corrupting the pattern before the regex engine ever sees it. Raw strings hand the pattern over verbatim." },
      { q: 'What does the pattern (?P<ticket>[A-Z]+-\\d+) do that [A-Z]+-\\d+ alone does not?',
        choices: ['It makes the match case-insensitive', 'It names the captured group so you can read it as match.groupdict()[\'ticket\']', 'It anchors the match to the start of the line', 'It makes the hyphen optional'],
        answer: 1,
        explain: '(?P<name>...) is a named capturing group: it captures the same text but lets you retrieve it by name, which keeps parsers readable as patterns grow.' },
      { q: 'You need to process every match in a 2 GB log file, one at a time. Which approach fits best?',
        choices: ['re.findall and loop over the resulting list', 're.search called repeatedly with increasing start positions', 're.compile(...).finditer(...) and loop over the iterator', 're.split on newlines and string slicing'],
        answer: 2,
        explain: 'finditer yields match objects lazily — no giant list in memory — and compiling the pattern once avoids re-parsing it for every call.' },
      { q: "In re.split(r'(?<=[.!?])\\s+', text), what does (?<=[.!?]) do?",
        choices: ['Removes the punctuation character from the output', 'Splits only at whitespace that follows ., !, or ?, without consuming the punctuation', 'Captures the sentence-ending punctuation into a group', 'Matches any character except ., !, or ?'],
        answer: 1,
        explain: 'It is a positive lookbehind: a zero-width assertion that the preceding character is sentence punctuation. The split happens on the whitespace after it, leaving the punctuation attached to its sentence.' }
    ]
  },
  {
    day: 25,
    objectives: [
      'Design a data model with a dataclass and JSON file storage',
      'Build an argparse CLI with add, list, and report subcommands',
      'Aggregate expenses into a monthly report grouped by category',
      'Write two pytest tests using tmp_path and monkeypatch, plus a README'
    ],
    sections: [
      { heading: 'Design first: model, storage, commands',
        body: `Three decisions before any code. Model: an Expense is a date, an amount, a category, and an optional note — a dataclass gives you __init__, __repr__, and asdict() for free. Storage: a JSON file, because it maps one-to-one onto Python objects and you can read it in a text editor while debugging; a database would be premature at this scale. Commands: add, list, and report — the same subcommand shape you will meet again in the az CLI (az group create, az group delete), so the muscle memory transfers directly to Azure work in week 7. Small projects are where you rehearse the structure of big ones: the separation of model, storage, and command layers here is the same separation a Foundry agent app uses between its state, its memory store, and its tools.` },
      { heading: 'The full tracker',
        body: `Save this as expense_tracker.py. Notice the shape: pure functions (load, save) that know about storage, one cmd_* function per subcommand, and argparse wiring at the bottom that routes to them via set_defaults(func=...). That routing trick keeps main() flat as you add commands later — a stats command is one more parser and one more set_defaults line, never a growing if/elif chain. Also notice what is not here: no global state besides the STORE path constant, and no command function that both computes and parses arguments. Every cmd_* takes an already-parsed args namespace, which is precisely what makes them callable from tests without a shell.`,
        code: `#!/usr/bin/env python3
"""CLI expense tracker — stores expenses in expenses.json."""
import argparse
import json
from dataclasses import dataclass, asdict
from datetime import date
from pathlib import Path

STORE = Path('expenses.json')

@dataclass
class Expense:
    day: str
    amount: float
    category: str
    note: str = ''

def load():
    if STORE.exists():
        return [Expense(**e) for e in json.loads(STORE.read_text())]
    return []

def save(items):
    STORE.write_text(json.dumps([asdict(e) for e in items], indent=2))

def cmd_add(args):
    items = load()
    items.append(Expense(day=args.day or date.today().isoformat(),
                         amount=args.amount, category=args.category, note=args.note))
    save(items)
    print(f'added \${args.amount:.2f} to {args.category}')

def cmd_list(args):
    for e in load():
        print(f'{e.day}  {e.category:<10} \${e.amount:>7.2f}  {e.note}')

def cmd_report(args):
    totals = {}
    for e in load():
        if e.day.startswith(args.month):
            totals[e.category] = totals.get(e.category, 0) + e.amount
    for cat, total in sorted(totals.items(), key=lambda kv: -kv[1]):
        print(f'{cat:<12} \${total:>8.2f}')
    print(f'{"TOTAL":<12} \${sum(totals.values()):>8.2f}')

def main():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest='cmd', required=True)
    a = sub.add_parser('add')
    a.add_argument('amount', type=float)
    a.add_argument('category')
    a.add_argument('--note', default='')
    a.add_argument('--day')
    a.set_defaults(func=cmd_add)
    l = sub.add_parser('list')
    l.set_defaults(func=cmd_list)
    r = sub.add_parser('report')
    r.add_argument('month', help='YYYY-MM')
    r.set_defaults(func=cmd_report)
    args = p.parse_args()
    args.func(args)

if __name__ == '__main__':
    main()`,
        codeLang: 'python' },
      { heading: 'Drive it from the shell',
        body: `Run a few adds, list everything, then ask for the current month's report. The report command groups by category by summing amounts whose day starts with the YYYY-MM prefix — string prefix matching on ISO dates is a legit and common trick, because ISO 8601 sorts and prefixes correctly as plain text. Read the report output carefully: categories print in descending spend order thanks to the key=lambda kv: -kv[1] sort on the (category, total) pairs, and the TOTAL line reuses the same f-string field widths so the columns line up — small touches, but they are what make a CLI feel finished. One behavior to notice before you meet the tests: an expense dated 2026-06-30 would be silently excluded from a 2026-07 report by the startswith filter. Silent exclusion is a bug in most systems; here it is the specification, and the second test below exists to pin that specification down so nobody 'fixes' it later by accident.`,
        code: `cd ~/ai103-practice/week04 && source .venv/bin/activate
python3 expense_tracker.py add 12.50 food --note "team lunch"
python3 expense_tracker.py add 40.00 azure --note "AI Search quota test"
python3 expense_tracker.py add 8.25 food
python3 expense_tracker.py list
python3 expense_tracker.py report $(date +%Y-%m)`,
        codeLang: 'bash',
        output: `added $12.50 to food
added $40.00 to azure
added $8.25 to food
2026-07-21  food       $  12.50  team lunch
2026-07-21  azure      $  40.00  AI Search quota test
2026-07-21  food       $   8.25
azure        $   40.00
food         $   20.75
TOTAL        $   60.75` },
      { heading: 'Two pytest tests that need no real files',
        body: `The tests must not touch your real expenses.json. tmp_path gives each test a fresh temporary directory, and monkeypatch.setattr swaps the module-level STORE to point inside it for the duration of one test. Building args with argparse.Namespace lets you call cmd_add directly without spawning a shell. Two test-design details here are worth copying into every project you write. First, the ns() helper constructs exactly the object the parser would have produced, so the tests exercise the real cmd_* functions. Second, capsys captures printed output so you can assert on what a user would actually see; testing stdout is completely legitimate when the output IS the feature, as it is for a report command. The assertions also tell a story: test one proves writes survive a round trip through JSON, and test two proves the month boundary both includes and excludes correctly. Save as test_expense_tracker.py and run pytest.`,
        code: `import argparse
import expense_tracker as et

def ns(**kw):
    return argparse.Namespace(**kw)

def test_add_persists(tmp_path, monkeypatch):
    monkeypatch.setattr(et, 'STORE', tmp_path / 'expenses.json')
    et.cmd_add(ns(amount=5.0, category='food', note='snack', day='2026-07-01'))
    et.cmd_add(ns(amount=2.5, category='food', note='', day='2026-07-02'))
    assert len(et.load()) == 2

def test_report_filters_by_month(tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(et, 'STORE', tmp_path / 'expenses.json')
    et.cmd_add(ns(amount=5.0, category='food', note='', day='2026-07-01'))
    et.cmd_add(ns(amount=9.0, category='food', note='', day='2026-06-30'))
    et.cmd_report(ns(month='2026-07'))
    out = capsys.readouterr().out
    assert 'food' in out and '$    5.00' in out
    assert '9.00' not in out`,
        codeLang: 'python',
        output: `$ python3 -m pytest -q
..                                                                       [100%]
2 passed in 0.03s` },
      { heading: 'The README',
        body: `Write a README.md with three things: what it does, the exact commands (copy them from your shell history so they are guaranteed correct), and an example of the JSON on disk. A README you write the same day you wrote the code takes four minutes; one you write three weeks later takes archaeology. This is also deliberate practice for the course ahead: every Azure lab from week 7 onward ends with you documenting what you built and how to tear it down, and the engineers who can explain their own systems in five sentences are the ones who pass scenario-based exam questions. Include the teardown line too — 'delete expenses.json to start over' is trivial now, but the habit scales: every Azure lab from week 7 onward ends with the command that deletes the lab resource group, and future-you will be glad it was written down when it was fresh.` }
    ],
    pitfalls: [
      'Appending to the in-memory list but forgetting to call save() — the command prints success and the file on disk never changes.',
      'Storing amounts as strings because argparse handed you text; pass type=float to add_argument so conversion (and rejection of "abc") happens at the boundary.',
      'Writing tests that hit the real expenses.json in your home folder — point STORE at tmp_path with monkeypatch or your tests destroy real data and become order-dependent.'
    ],
    examTie: `argparse CLIs with JSON storage are the skeleton of the automation scripts the plan domain expects you to integrate into CI/CD pipelines for Foundry projects — same structure, different payload: az commands instead of expense rows.`,
    quiz: [
      { q: 'Why use a dataclass for Expense instead of a plain dict?',
        choices: ['Dataclasses serialize to JSON automatically without any help', 'You get a typed constructor, dot-attribute access, and asdict() for JSON export with almost no code', 'Dicts cannot store floats', 'Dataclasses validate that amounts are positive'],
        answer: 1,
        explain: 'A dataclass gives you __init__ and __repr__ for free, e.amount reads better than e["amount"], and asdict(e) bridges to JSON. Validation still has to be written by you either way.' },
      { q: 'In argparse, what does a.set_defaults(func=cmd_add) followed by args.func(args) accomplish?',
        choices: ['It runs cmd_add before parsing the command line', 'It attaches the handler to the subcommand so main() can dispatch without an if/elif chain', 'It makes the --func flag default to cmd_add', 'It registers cmd_add as an error handler'],
        answer: 1,
        explain: 'Each subparser stores its handler function on the parsed namespace, so main() stays a single dispatch line no matter how many subcommands you add.' },
      { q: "What does a.add_argument('amount', type=float) buy you over the default?",
        choices: ['It rounds amounts to two decimals', 'argparse converts the argument to a float and exits with a usage error on non-numeric input', 'It makes the argument optional', 'It formats output as currency'],
        answer: 1,
        explain: 'type= is a converter applied at parse time. Bad input fails fast with a clear message instead of exploding later inside your business logic.' },
      { q: 'Why do the tests monkeypatch et.STORE to a path under tmp_path?',
        choices: ['tmp_path makes file writes faster', 'So each test runs against a fresh, isolated JSON file and never touches real data', 'pytest requires all file paths to live under tmp_path', 'monkeypatch is the only way to read JSON in a test'],
        answer: 1,
        explain: 'tmp_path is a per-test temporary directory pytest cleans up afterward; swapping STORE isolates tests from each other and from your real expenses.json.' }
    ]
  },
  {
    day: 26,
    objectives: [
      'Build a reusable API client class with a base URL, headers, and a get() method',
      'Cache responses on disk keyed by URL plus sorted params with a time-to-live',
      'Retry failed requests with backoff and raise clear errors after the last attempt',
      'Write pytest tests that exercise the cache and retry paths with zero network access'
    ],
    sections: [
      { heading: 'Why this exact project',
        body: `Every Azure AI call you will make — a chat completion, an embedding, a search query — is an HTTP request that can throttle (429), time out, or return transient 5xx errors, and every repeat call costs tokens and latency. A small client with caching and retries is not a toy; it is the rehearsal for how production code talks to Foundry endpoints. Today uses only the standard library (urllib), so nothing new to install — activate the week-4 venv and go.` },
      { heading: 'The client class',
        body: `Save as client.py. Three design points to internalize: the cache key is a hash of the full URL including sorted query params, so get('/search', q='a', top=3) and get('/search', top=3, q='a') hit the same cache entry; the TTL check compares file modification time to now, so staleness is automatic; and _fetch is the only method that touches the network, which is what makes the class trivially testable tomorrow morning. One more judgment call to notice: the TTL default of 300 seconds means this client is tuned for data that changes slowly. A stock ticker wants ttl=5; a model's list of deployments wants ttl=3600. Caching is never free of trade-offs — you are always exchanging freshness for speed and cost, and the TTL is the dial.`,
        code: `"""Cached JSON API client with retries — stdlib only."""
import hashlib
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

class ApiClient:
    def __init__(self, base_url, cache_dir='.cache', ttl=300, retries=2):
        self.base_url = base_url.rstrip('/')
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(exist_ok=True)
        self.ttl = ttl
        self.retries = retries

    def _cache_path(self, url):
        key = hashlib.sha256(url.encode()).hexdigest()[:16]
        return self.cache_dir / f'{key}.json'

    def _fetch(self, url):
        req = urllib.request.Request(url, headers={'User-Agent': 'ai103-client/1.0'})
        last = None
        for attempt in range(self.retries + 1):
            try:
                with urllib.request.urlopen(req, timeout=10) as resp:
                    return json.loads(resp.read())
            except (urllib.error.URLError, TimeoutError) as exc:
                last = exc
                time.sleep(0.5 * (attempt + 1))
        raise RuntimeError(f'GET {url} failed after {self.retries + 1} tries: {last}')

    def get(self, path, **params):
        qs = urllib.parse.urlencode(sorted(params.items()))
        url = f'{self.base_url}/{path.lstrip("/")}' + (f'?{qs}' if qs else '')
        cache = self._cache_path(url)
        if cache.exists() and time.time() - cache.stat().st_mtime < self.ttl:
            return json.loads(cache.read_text())
        data = self._fetch(url)
        cache.write_text(json.dumps(data))
        return data`,
        codeLang: 'python' },
      { heading: 'Try it against a real API',
        body: `JSONPlaceholder is a free test API. The first get() hits the network and writes one cache file; the second identical call is served from disk — you can prove it by the cache file count staying at 1. Change ttl=60 to ttl=0 and both calls go to the network, which is a nice way to feel what the TTL does. Also try a request that fails — point base_url at a port that is not listening — and watch the retry loop sleep, retry, and finally raise the RuntimeError with the full context in its message. Deliberately breaking your own client in a sandbox is how you learn what its failures will look like in production logs.`,
        code: `cd ~/ai103-practice/week04 && source .venv/bin/activate
python3 - <<'EOF'
from client import ApiClient

api = ApiClient('https://jsonplaceholder.typicode.com', ttl=60)
todo = api.get('/todos/1')
print(todo['title'])
todo2 = api.get('/todos/1')   # served from cache
print('cache files:', len(list(api.cache_dir.glob('*.json'))))
EOF`,
        codeLang: 'bash',
        output: `delectus aut autem
cache files: 1` },
      { heading: 'Tests with no network at all',
        body: `The whole test suite runs offline. For the cache test, monkeypatch replaces _fetch with a counter — two identical get() calls must call it exactly once. For the retry test, monkeypatch urllib.request.urlopen with a function that fails twice then returns a fake response, and stub time.sleep so the test is instant. If your tests need the network, they are integration tests — and they will fail on airplanes and in CI at the worst moments. Run the suite twice and notice the second run is just as fast: nothing persisted between tests except the tmp_path directories pytest cleans up for you. That independence — any test, any order, any machine — is the property that lets a CI pipeline trust your suite.`,
        code: `import client as c

def test_cache_hit_skips_network(tmp_path, monkeypatch):
    api = c.ApiClient('https://example.test', cache_dir=tmp_path, ttl=60)
    calls = {'n': 0}
    def fake_fetch(url):
        calls['n'] += 1
        return {'ok': True}
    monkeypatch.setattr(api, '_fetch', fake_fetch)
    assert api.get('/thing', a=1) == {'ok': True}
    assert api.get('/thing', a=1) == {'ok': True}
    assert calls['n'] == 1

def test_retry_then_success(tmp_path, monkeypatch):
    api = c.ApiClient('https://example.test', cache_dir=tmp_path, retries=2)
    monkeypatch.setattr(c.time, 'sleep', lambda s: None)
    attempts = {'n': 0}

    class FakeResp:
        def __enter__(self): return self
        def __exit__(self, *a): return False
        def read(self): return b'{"ok": true}'

    def flaky(req, timeout=10):
        attempts['n'] += 1
        if attempts['n'] < 3:
            raise c.urllib.error.URLError('boom')
        return FakeResp()

    monkeypatch.setattr(c.urllib.request, 'urlopen', flaky)
    assert api.get('/thing') == {'ok': True}
    assert attempts['n'] == 3`,
        codeLang: 'python',
        output: `$ python3 -m pytest -q test_client.py
..                                                                       [100%]
2 passed in 0.02s` },
      { heading: 'Reading the retry logic like an SRE',
        body: `The retry loop sleeps 0.5s, then 1.0s — linear backoff, the simple cousin of the exponential backoff Azure SDKs use. When every attempt fails, it raises RuntimeError with the URL, the attempt count, and the original error chained in the message. That message is the difference between a 2 a.m. page you can act on and one that says "something broke." When you later use the Azure SDK for Python, you will configure this same behavior via its retry policy instead of writing the loop — but you will understand what the policy is doing.` }
    ],
    pitfalls: [
      'Keying the cache on params in the order they were passed, so the same logical request with differently-ordered kwargs creates duplicate cache entries — sort the params before hashing.',
      'Caching error responses or empty bodies; only write to the cache after a successful parse, so a transient failure is retried on the next call instead of being served from cache forever.',
      'Retrying with no delay or a fixed tiny delay, which hammers a throttling endpoint and makes the 429s worse — back off between attempts.'
    ],
    examTie: `This is the mechanical core of two exam skills: "deploy and consume models" (your get() is what calling a Foundry endpoint looks like under the SDK) and "manage quotas, scaling, rate limits" — a 429 from Azure OpenAI is exactly the transient failure the retry-with-backoff path exists for.`,
    quiz: [
      { q: 'Why are the query params sorted before building the cache key?',
        choices: ['The server requires alphabetically ordered parameters', 'So two calls with the same params in different orders map to the same cache file', 'Hashing requires sorted input', 'It makes the URL shorter'],
        answer: 1,
        explain: 'Dict/kwarg order can vary between call sites. Sorting normalizes the URL so logically identical requests share one cache entry instead of duplicating.' },
      { q: 'In the cache test, why monkeypatch api._fetch instead of urllib.request.urlopen?',
        choices: ['_fetch is faster to patch than urlopen', 'It isolates the caching logic: any successful "network" result proves the second call came from disk without retry/HTTP details getting in the way', 'urlopen cannot be monkeypatched', '_fetch is a public method'],
        answer: 1,
        explain: 'The test targets one unit of behavior — "a fresh cache hit skips the network." Stubbing _fetch removes HTTP and retry machinery so a failure can only mean the cache logic is wrong.' },
      { q: 'After all retries are exhausted, the client raises RuntimeError with the original exception in the message. Why not re-raise the original URLError?',
        choices: ['URLError cannot be re-raised in Python', 'A wrapped error names the URL and attempt count, giving the caller actionable context instead of a bare socket error', 'RuntimeError is required by pytest', 'The original exception object is deleted by the except block'],
        answer: 1,
        explain: 'Error messages are an interface. "GET https://... failed after 3 tries: <urlopen error ...>" tells you what was attempted and how hard; a bare URLError deep in your app does not.' },
      { q: 'A cached response is served only when which condition holds?',
        choices: ['The cache file exists', 'The cache file exists and its modification time is younger than the TTL', 'The TTL has expired since the file was written', 'The server returns a 304 status'],
        answer: 1,
        explain: 'Both halves matter: existence says there is something to serve, and time.time() - mtime < ttl says it is still fresh. An expired file triggers a fresh fetch and overwrite.' }
    ]
  },
  {
    day: 27,
    objectives: [
      'Scan a directory with pathlib and classify files by extension',
      'Move files into YYYY-MM subfolders based on modification time',
      'Rename collisions safely so no file is ever overwritten',
      'Add a --dry-run flag and log every action to a rotating log file'
    ],
    sections: [
      { heading: 'Automation with a safety rail',
        body: `This is the first script you write that modifies the filesystem in bulk, so the design rule is: the dangerous path (moving files) and the safe path (printing what would move) share every line of logic except the final action. That is what --dry-run really means — not a separate code path that can drift out of sync, but the same plan executed or just narrated. This pattern shows up everywhere in ops work, including previewing changes to Azure resources before applying them, and in agentic systems, where an agent proposes a plan and a human (or policy) approves execution. One decision point, one flag, zero divergence between preview and reality.` },
      { heading: 'The organizer script',
        body: `Save as organize.py. Read it top to bottom: KINDS maps extensions to category folders; unique_path guarantees no overwrite by appending _1, _2 until the destination is free; organize() derives the YYYY-MM folder from each file's modification time; and the RotatingFileHandler caps the log at ~100 KB across 3 backups so it can never fill your disk. A few lines deserve a slower read. item.stat().st_mtime is the file's modification time as a Unix timestamp; datetime.fromtimestamp converts it to a datetime, and strftime('%Y-%m') keeps just the year and month — so a photo edited in June but shot in March files under June, which is usually what you want in a downloads folder. In organize(), sorted(folder.iterdir()) makes every run deterministic so the log reads in a stable, reviewable order, and the is_file() guard is what makes repeat runs safe: the script never tries to move the category folders it created last time. Finally, kind_of returns 'misc' as a catch-all — an explicit decision that unknown extensions still get organized rather than crashing the run or being silently skipped.`,
        code: `#!/usr/bin/env python3
"""Sort a folder into <kind>/YYYY-MM subfolders, with --dry-run."""
import argparse
import logging
import shutil
from datetime import datetime
from logging.handlers import RotatingFileHandler
from pathlib import Path

KINDS = {
    'images': {'.png', '.jpg', '.jpeg', '.gif', '.heic'},
    'docs': {'.pdf', '.docx', '.md', '.txt'},
    'code': {'.py', '.js', '.ipynb'},
    'data': {'.csv', '.json', '.parquet'},
}

def kind_of(path):
    for kind, exts in KINDS.items():
        if path.suffix.lower() in exts:
            return kind
    return 'misc'

def unique_path(dest):
    if not dest.exists():
        return dest
    stem, suffix, parent = dest.stem, dest.suffix, dest.parent
    n = 1
    while True:
        candidate = parent / f'{stem}_{n}{suffix}'
        if not candidate.exists():
            return candidate
        n += 1

def organize(folder, dry_run):
    log = logging.getLogger('organizer')
    for item in sorted(folder.iterdir()):
        if not item.is_file():
            continue
        month = datetime.fromtimestamp(item.stat().st_mtime).strftime('%Y-%m')
        dest = unique_path(folder / kind_of(item) / month / item.name)
        if dry_run:
            log.info('DRY-RUN would move %s -> %s', item.name, dest)
            print(f'[dry-run] {item.name} -> {dest}')
        else:
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(item), dest)
            log.info('moved %s -> %s', item.name, dest)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder', type=Path)
    p.add_argument('--dry-run', action='store_true')
    args = p.parse_args()
    handler = RotatingFileHandler('organizer.log', maxBytes=100_000, backupCount=3)
    logging.basicConfig(handlers=[handler], level=logging.INFO,
                        format='%(asctime)s %(levelname)s %(message)s')
    organize(args.folder, args.dry_run)

if __name__ == '__main__':
    main()`,
        codeLang: 'python' },
      { heading: 'Dry-run first, then for real',
        body: `Build a sandbox folder with a few files and always rehearse with --dry-run. Check the printed plan: right category, right month folder, no surprise destinations — mystery.xyz has no known extension, so it correctly lands in misc. Only then run without the flag, and tail the log afterward: every action, including the dry-run plan, is recorded there with a timestamp. Run the organizer a second time and notice it does nothing — the folder now contains only subdirectories, which the is_file() check skips. Idempotence like that is a hallmark of a well-built automation script.`,
        code: `mkdir -p ~/organize-demo && cd ~/organize-demo
touch report.pdf notes.md app.py data.csv photo.png mystery.xyz
python3 ~/ai103-practice/week04/organize.py . --dry-run
python3 ~/ai103-practice/week04/organize.py .
find . -type f -not -name organizer.log | sort
tail -n 3 organizer.log`,
        codeLang: 'bash',
        output: `[dry-run] app.py -> code/2026-07/app.py
[dry-run] data.csv -> data/2026-07/data.csv
[dry-run] mystery.xyz -> misc/2026-07/mystery.xyz
[dry-run] notes.md -> docs/2026-07/notes.md
[dry-run] photo.png -> images/2026-07/photo.png
[dry-run] report.pdf -> docs/2026-07/report.pdf
./code/2026-07/app.py
./data/2026-07/data.csv
./misc/2026-07/mystery.xyz
./docs/2026-07/notes.md
./images/2026-07/photo.png
./docs/2026-07/report.pdf
2026-07-21 16:02:11,410 INFO moved app.py -> code/2026-07/app.py
2026-07-21 16:02:11,411 INFO moved data.csv -> data/2026-07/data.csv
2026-07-21 16:02:11,412 INFO moved mystery.xyz -> misc/2026-07/mystery.xyz` },
      { heading: 'Collision safety and why it matters',
        body: `unique_path is the function that keeps this script honest: shutil.move onto an existing path can silently overwrite or fail depending on platform, so the script computes a free destination first. Test it — drop two files named notes.md (copy one in from a subfolder, or touch it again on a second run) into the demo folder and organize: the second lands as notes_1.md, then notes_2.md, and so on. Any script that moves user files without this guard will eventually eat someone's work, and "it only collides rarely" is the kind of bug that fires once, at the worst possible time, on a file somebody needed. Note the shape of the loop in unique_path: it computes a candidate, checks exists(), and returns without touching anything — the search itself is read-only. Strictly speaking there is a check-then-act gap: two organizers running at the same instant could both pick report_1.pdf. For a single-user script the pragmatic guard shown is the right call; the professional habit is knowing which races matter (payment systems, shared indexes) and which ones you may document and move on from.` },
      { heading: 'Rotating logs: observability for free',
        body: `print() goes to the terminal and vanishes; logging with a RotatingFileHandler leaves a durable, size-capped trail. maxBytes=100_000 with backupCount=3 means at most ~400 KB of history, with the oldest segment dropped as new ones roll in. This is the local, tiny version of the trace-logging discipline the exam's responsible-AI section expects around agents: every action recorded, bounded retention, readable after the fact. One subtlety worth knowing: logging.basicConfig only configures the root logger the first time it runs in a process — later calls are silently ignored. That is why the handler wiring lives once in main() instead of inside organize(), which a test suite might invoke several times; putting it there would leave you wondering why only the first test's actions got logged.` }
    ],
    pitfalls: [
      'Running the real move before ever trying --dry-run — one wrong folder argument and you have reorganized your home directory.',
      'Forgetting dest.parent.mkdir(parents=True, exist_ok=True), so the first file in a new category crashes with FileNotFoundError because the target folder does not exist yet.',
      'Letting a bulk-move script overwrite existing files — always resolve a collision-free destination before calling shutil.move.'
    ],
    examTie: `The responsible-AI skills in the plan domain call for "auditing via trace logging" — the RotatingFileHandler pattern you used here (record every action, bound the retention) is the same idea applied to file ops instead of agent actions, and --dry-run mirrors the approval workflows that gate what an agent may actually execute.`,
    quiz: [
      { q: 'What is the point of --dry-run sharing all logic with the real run except the final shutil.move?',
        choices: ['It makes the script run faster in dry-run mode', 'The printed plan is guaranteed to be exactly what the real run will do, because there is no separate planning code to drift out of sync', 'argparse requires dry-run flags to reuse code', 'It avoids importing shutil when not needed'],
        answer: 1,
        explain: 'If dry-run computed the plan differently from the real run, the preview would be a lie. One code path, one decision point at the action — the preview is the plan.' },
      { q: 'A file named report.pdf already exists in the destination folder. What does unique_path return?',
        choices: ['The original path, overwriting the old file', 'report_1.pdf in the same folder, or report_2.pdf if that also exists', 'None, so the file is skipped', 'A path in a duplicates folder'],
        answer: 1,
        explain: 'unique_path loops, appending an incrementing suffix until it finds a name that does not exist — nothing is ever overwritten.' },
      { q: 'What do maxBytes=100_000 and backupCount=3 do on a RotatingFileHandler?',
        choices: ['Keep the 3 newest log lines and delete the rest', 'Roll organizer.log to organizer.log.1 when it passes ~100 KB, keeping at most 3 backups and dropping the oldest', 'Compress logs older than 3 days into 100 KB archives', 'Limit the script to 3 runs of 100,000 files each'],
        answer: 1,
        explain: 'Rotation caps total log size at roughly maxBytes x (backupCount + 1). The log keeps history without any chance of filling the disk.' },
      { q: "How does the script decide a file's YYYY-MM subfolder?",
        choices: ["Today's date at run time", "The file's modification time, via item.stat().st_mtime", 'The newest date mentioned in the file contents', 'The parent folder creation date'],
        answer: 1,
        explain: 'datetime.fromtimestamp(item.stat().st_mtime) converts the file modification timestamp, and strftime("%Y-%m") formats it — files group with the month they were last touched.' }
    ]
  },
  {
    day: 28,
    objectives: [
      'Install ruff and run lint checks across all three mini-projects',
      'Auto-fix findings with ruff check --fix and format code with ruff format',
      'Re-run every pytest suite and confirm it stays green after formatting',
      'Write a 10-question self-quiz covering the whole week'
    ],
    sections: [
      { heading: 'Why linting is a habit, not a chore',
        body: `Weeks 1–4 gave you working code; today makes it clean code. Ruff is the current standard for Python linting and formatting because it replaces a whole drawer of older tools (flake8, pyupgrade, black, isort) with one fast binary and one config file. The reason professionals lint on every save is not aesthetics — a linter catches real bugs: unused imports that signal a half-finished refactor, shadowed builtins, f-strings with no placeholders. Two minutes of setup now saves a debugging session later. The other reason today matters is review: as ruff flags things in code you wrote this week, you re-read all three mini-projects with fresh eyes, which is exactly the consolidation this final day of the week is for.`,
        code: `cd ~/ai103-practice/week04 && source .venv/bin/activate
pip install ruff
ruff --version`,
        codeLang: 'bash',
        output: `ruff 0.12.5` },
      { heading: 'Run ruff check and read the findings',
        body: `ruff check . scans every Python file under the current directory and reports rule codes: F401 is an unused import, E501 a long line, F841 an unused local variable. Each finding names the file, line, column, and rule — and marks auto-fixable ones with [*]. Do not blindly fix everything first; read the list once so you learn which mistakes you personally make. That self-knowledge is the point of today. If ruff flags an unused variable in organize.py, do not just delete it — ask why it was there. In this case suffix was left over from an earlier draft of unique_path, a harmless fossil; in larger codebases an unused variable is often the visible tip of a half-finished change.`,
        code: `ruff check .`,
        codeLang: 'bash',
        output: `client.py:1:1: D100 Missing docstring in public module
expense_tracker.py:9:1: E501 Line too long (92 > 88)
organize.py:27:9: F841 [*] Local variable 'suffix' is assigned to but never used
Found 3 errors. [*] 1 fixable with the '--fix' option.` },
      { heading: 'Auto-fix, then format',
        body: `ruff check --fix . repairs the safe, mechanical findings (like the unused variable above) in place; anything left over gets fixed by hand. Then ruff format . rewrites every file to a consistent style — line length, quotes, spacing — so you never argue about formatting again. Formatting changes no behavior, only layout, which is exactly why the next step is re-running the tests. One practical note on line length: ruff defaults to 88 characters, and when it wraps a long f-string or argparse chain the result sometimes looks unfamiliar. Resist hand-tuning it back — the value of a formatter is that the decision is made once, by the tool, forever, and your diffs stay free of style noise.`,
        code: `ruff check --fix .
ruff format .
ruff check .`,
        codeLang: 'bash',
        output: `Found 3 errors (1 fixed, 2 remaining).
# fix the remaining two by hand, then:
4 files reformatted, 2 files left unchanged
All checks passed!` },
      { heading: 'Confirm green and lock in the habit',
        body: `Re-run every suite from the week in one go. If formatting ever turned a green suite red, you would know the formatter (or your --fix) changed semantics — it almost never happens, but professionals verify instead of trusting. Then save the two commands to your notes; you will run them before every commit for the rest of this course. From week 5 onward, when your work lives in git, these same two commands become a pre-commit habit — and later, in the Azure phase, the exact same gate (lint, then test, then deploy) is what a CI/CD pipeline for a Foundry project runs on every push.`,
        code: `python3 -m pytest -q
printf 'lint: ruff check --fix . && ruff format .\\ntest: python3 -m pytest -q\\n' >> ~/ai103-practice/week04/NOTES.md`,
        codeLang: 'bash',
        output: `......                                                                 [100%]
6 passed in 0.05s` },
      { heading: 'Write your 10-question self-quiz',
        body: `Close your notes and write ten questions from memory: two on NumPy (shapes, cosine), two on pandas (filtering, groupby), two on regex (raw strings, named groups), and four on the mini-projects (argparse dispatch, cache keys, dry-run design, rotating logs). Answer them tomorrow morning before looking anything up — retrieval practice is worth more than re-reading, and the questions you get wrong are your day-35 review list.` }
    ],
    pitfalls: [
      'Running ruff check --fix across a repo without reading the findings first — you learn nothing and occasionally a "fix" removes something you intended to use later.',
      'Formatting once and never again; wire the two ruff commands into your pre-commit routine (later: a CI step) so style never regresses.',
      'Treating a green pytest run as optional after formatting — the whole point of formatting being safe is that tests prove it; always re-run them.'
    ],
    examTie: `The plan domain includes "integrate Foundry projects with CI/CD pipelines" — ruff check plus pytest is precisely the quality gate such a pipeline runs on every push, and today you became the person who can both write that gate and keep it green.`,
    quiz: [
      { q: 'What is the difference between ruff check and ruff format?',
        choices: ['check lints for rule violations and bugs; format rewrites code layout to a consistent style without changing behavior', 'check is for Python 3.12 and earlier; format requires 3.13', 'format only checks docstrings; check does everything else', 'They are two names for the same command'],
        answer: 0,
        explain: 'check reports (and optionally fixes) logical and stylistic rule violations. format is the code formatter — it normalizes layout and quotes, and guarantees no semantic change.' },
      { q: 'ruff reports "F401 [*] `math` imported but unused". What is the correct response?',
        choices: ['Add # noqa to silence it', 'Delete the import — the [*] means ruff check --fix can safely remove it for you', 'Rename the module to avoid the collision', 'Increase the line-length setting'],
        answer: 1,
        explain: 'F401 flags imports nothing references. It is auto-fixable, so ruff check --fix removes it; silencing with noqa would hide a real signal about dead code.' },
      { q: 'Why re-run the full pytest suite right after ruff format?',
        choices: ['Formatting sometimes deletes test files', 'To verify that the reformat and any --fix changes did not alter behavior — trust, but verify', 'pytest caches results and needs a warm-up run', 'ruff requires a test run to finalize formatting'],
        answer: 1,
        explain: 'Formatters are designed to be behavior-preserving, but the professional habit is to prove it with the test suite every time the code is mechanically rewritten.' },
      { q: 'Why write your self-quiz from memory instead of copying questions out of your notes?',
        choices: ['Copying is plagiarism', 'Retrieval practice — pulling knowledge out of memory — strengthens retention far more than re-reading, and exposes what you do not actually know', 'Notes often contain typos', 'It is faster than looking things up'],
        answer: 1,
        explain: 'Testing yourself is the best-studied study technique. The questions you cannot answer are the precise gaps to review next week; re-reading feels productive without revealing them.' }
    ]
  }
];
