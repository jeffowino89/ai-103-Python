/* ==========================================================================
   AI-103 Journey — static data
   Attaches CURRICULUM (90 days), EXAM_DOMAINS (5 domains) and AZURE_SETUP
   to window. No dependencies, no modules.
   ========================================================================== */
(function () {
'use strict';

/* Stable, well-known resource hubs (deep links avoided where they may rot). */
var U = {
  STUDY:    'https://learn.microsoft.com/credentials/certifications/resources/study-guides/ai-103',
  EXAM:     'https://learn.microsoft.com/credentials/certifications/exams/ai-103/',
  FOUNDRY:  'https://learn.microsoft.com/azure/ai-foundry/',
  OPENAI:   'https://learn.microsoft.com/azure/ai-services/openai/',
  SEARCH:   'https://learn.microsoft.com/azure/search/',
  PYAZURE:  'https://learn.microsoft.com/python/azure/',
  PYTUT:    'https://docs.python.org/3/tutorial/',
  PYLIB:    'https://docs.python.org/3/library/',
  AGENTFW:  'https://github.com/microsoft/agent-framework',
  GENAI:    'https://github.com/microsoft/generative-ai-for-beginners',
  VISION:   'https://learn.microsoft.com/azure/ai-services/computer-vision/',
  LANGUAGE: 'https://learn.microsoft.com/azure/ai-services/language-service/',
  SPEECH:   'https://learn.microsoft.com/azure/ai-services/speech-service/',
  TRANSLATOR:'https://learn.microsoft.com/azure/ai-services/translator/',
  COST:     'https://learn.microsoft.com/azure/cost-management-billing/',
  PYTEST:   'https://docs.pytest.org/',
  PANDAS:   'https://pandas.pydata.org/docs/',
  NUMPY:    'https://numpy.org/doc/'
};

function r(label, url) { return { label: label, url: url }; }

window.PHASES = [
  { id: 1, name: 'Python Foundations',     range: 'Days 1–30',  color: 'var(--green)',  from: 1,  to: 30 },
  { id: 2, name: 'AI-103 Core',            range: 'Days 31–75', color: 'var(--blue)',   from: 31, to: 75 },
  { id: 3, name: 'Capstone & Exam Prep',   range: 'Days 76–90', color: 'var(--pink)',   from: 76, to: 90 }
];

window.DOMAIN_COLORS = {
  python:   'var(--green)',
  plan:     'var(--indigo)',
  genai:    'var(--blue)',
  vision:   'var(--purple)',
  text:     'var(--teal)',
  extract:  'var(--orange)',
  capstone: 'var(--pink)'
};

window.DOMAIN_LABELS = {
  python:   'Python',
  plan:     'Plan & Manage',
  genai:    'GenAI & Agents',
  vision:   'Vision',
  text:     'Text & Speech',
  extract:  'Extraction',
  capstone: 'Capstone'
};

/* ============================ PHASE 1 · Days 1–30 ============================ */
window.CURRICULUM = [
{ day: 1, week: 1, phase: 1, domain: 'python', hours: 2.5,
  title: 'Set up your Python environment',
  desc: 'Install Python 3.13, configure VS Code, and verify the full edit-run-debug loop.',
  tasks: [
    'Install Python 3.13 from python.org and verify with `python3 --version`',
    'Install VS Code plus the official Python extension',
    'Create a project folder, a venv (`python3 -m venv .venv`), and activate it',
    'Write and run a hello.py that prints your exam goal and today\'s date'
  ],
  resources: [r('Python 3 tutorial — setup', U.PYTUT), r('Python on Azure', U.PYAZURE)] },

{ day: 2, week: 1, phase: 1, domain: 'python', hours: 2,
  title: 'Variables and core types',
  desc: 'Get comfortable with ints, floats, booleans, None, and dynamic typing.',
  tasks: [
    'Practice declaring variables and inspecting them with `type()` in the REPL',
    'Convert between types with int(), float(), str(), bool() and note the failure cases',
    'Write a small script that converts temperatures both ways using variables',
    'Experiment with augmented assignment operators (+=, *=, //=)'
  ],
  resources: [r('Tutorial: using Python as a calculator', U.PYTUT)] },

{ day: 3, week: 1, phase: 1, domain: 'python', hours: 2,
  title: 'Strings and f-strings',
  desc: 'Master slicing, common string methods, and f-string formatting — you will use these daily.',
  tasks: [
    'Practice slicing: first/last N chars, reversing, stepping',
    'Use split(), join(), strip(), replace(), and case methods on sample log lines',
    'Format output with f-strings including alignment, decimals, and thousands separators',
    'Build a function that turns a dict of exam stats into a formatted report line'
  ],
  resources: [r('Tutorial: strings', U.PYTUT)] },

{ day: 4, week: 1, phase: 1, domain: 'python', hours: 2,
  title: 'Lists and tuples',
  desc: 'Learn sequence operations, mutability, and when to reach for a tuple.',
  tasks: [
    'Create lists, append/insert/pop, and slice them in the REPL',
    'Sort a list of dicts with sorted() and a key function',
    'Practice packing/unpacking: `first, *rest = items`',
    'Write a function that returns multiple values as a tuple and unpack them at the call site'
  ],
  resources: [r('Tutorial: data structures', U.PYTUT)] },

{ day: 5, week: 1, phase: 1, domain: 'python', hours: 2,
  title: 'Dictionaries and sets',
  desc: 'Model real data with dicts and deduplicate fast with sets.',
  tasks: [
    'Build a dict representing an Azure resource (name, SKU, region, cost) and update fields',
    'Iterate with .items(), use .get() with defaults, and try dict merging with |',
    'Use a set to find duplicates between two lists of service names',
    'Count word frequencies in a paragraph using a dict (then try collections.Counter)'
  ],
  resources: [r('Tutorial: dictionaries', U.PYTUT), r('collections — Counter', U.PYLIB)] },

{ day: 6, week: 1, phase: 1, domain: 'python', hours: 2,
  title: 'Control flow',
  desc: 'Write clean branching logic with if/elif/else, match, and truthiness.',
  tasks: [
    'Write a grader function mapping scores to letter grades with if/elif/else',
    'Refactor it to use structural pattern matching (match/case)',
    'Practice truthiness: empty collections, None, and 0 in conditions',
    'Build a budget-alert script that prints green/orange/red status based on spend percentage'
  ],
  resources: [r('Tutorial: control flow', U.PYTUT)] },

{ day: 7, week: 1, phase: 1, domain: 'python', hours: 1.5,
  title: 'Week 1 review and self-quiz',
  desc: 'Consolidate week one and find gaps before they compound.',
  tasks: [
    'Redo three exercises from days 2–6 without looking at your earlier code',
    'Write a 10-question self-quiz covering types, strings, lists, dicts, and control flow',
    'Fix any weak spot by re-reading the matching tutorial section',
    'Log your hours and mark remaining week-1 tasks complete'
  ],
  resources: [r('Python 3 tutorial', U.PYTUT)] },

{ day: 8, week: 2, phase: 1, domain: 'python', hours: 2,
  title: 'Loops and comprehensions',
  desc: 'Iterate fluently and write idiomatic list/dict/set comprehensions.',
  tasks: [
    'Practice for/while loops with enumerate(), zip(), and range()',
    'Rewrite five loops as comprehensions, including a nested one',
    'Use break/continue/else on loops intentionally in a search function',
    'Build a comprehension that filters and transforms a list of log records'
  ],
  resources: [r('Tutorial: looping techniques', U.PYTUT)] },

{ day: 9, week: 2, phase: 1, domain: 'python', hours: 2,
  title: 'Functions and scope',
  desc: 'Design functions with clear signatures, defaults, and *args/**kwargs.',
  tasks: [
    'Write functions with default, keyword-only, and positional-only parameters',
    'Experiment with *args and **kwargs and when each is appropriate',
    'Demonstrate LEGB scope rules with a nested function and closures',
    'Write a decorator-free retry helper: call a function up to N times on failure'
  ],
  resources: [r('Tutorial: defining functions', U.PYTUT)] },

{ day: 10, week: 2, phase: 1, domain: 'python', hours: 2,
  title: 'Modules and imports',
  desc: 'Organize code into modules and packages with clean import hygiene.',
  tasks: [
    'Split a script into two modules and import between them',
    'Practice import forms: import x, from x import y, aliasing',
    'Use `if __name__ == "__main__":` to make a module both importable and runnable',
    'Explore three stdlib modules you will need later: json, os/pathlib, datetime'
  ],
  resources: [r('Tutorial: modules', U.PYTUT), r('Python standard library', U.PYLIB)] },

{ day: 11, week: 2, phase: 1, domain: 'python', hours: 2,
  title: 'Error handling',
  desc: 'Handle failures deliberately with try/except/else/finally and custom exceptions.',
  tasks: [
    'Wrap file and parsing operations in try/except with specific exception types',
    'Use else and finally clauses and explain when each runs',
    'Define a custom exception for a budget-overrun condition and raise it',
    'Practice exception chaining with `raise ... from ...`'
  ],
  resources: [r('Tutorial: errors and exceptions', U.PYTUT)] },

{ day: 12, week: 2, phase: 1, domain: 'python', hours: 2,
  title: 'File I/O and JSON',
  desc: 'Read and write files safely with pathlib and context managers, and round-trip JSON.',
  tasks: [
    'Read a text file with a `with` block and process it line by line',
    'Use pathlib to build cross-platform paths and glob for files',
    'Serialize a nested dict to JSON with json.dump and load it back',
    'Write a study-log script that appends dated entries to a JSON file'
  ],
  resources: [r('Tutorial: reading and writing files', U.PYTUT), r('json module', U.PYLIB)] },

{ day: 13, week: 2, phase: 1, domain: 'python', hours: 2.5,
  title: 'OOP: classes and dataclasses',
  desc: 'Model domain objects with classes, then simplify them with dataclasses.',
  tasks: [
    'Write a StudySession class with attributes, methods, and __repr__',
    'Refactor it into a @dataclass with type annotations and defaults',
    'Add a classmethod constructor (e.g. StudySession.from_dict)',
    'Use __post_init__ for validation in a dataclass'
  ],
  resources: [r('Tutorial: classes', U.PYTUT), r('dataclasses', U.PYLIB)] },

{ day: 14, week: 2, phase: 1, domain: 'python', hours: 1.5,
  title: 'Week 2 review and self-quiz',
  desc: 'Lock in functions, modules, exceptions, files, and classes.',
  tasks: [
    'Rebuild the day-12 study log as a small package with a class and proper error handling',
    'Write a 10-question self-quiz on week-2 topics',
    'Review any misses against the tutorial and re-implement one example',
    'Update your running notes with the five most useful idioms so far'
  ],
  resources: [r('Python 3 tutorial', U.PYTUT)] },

{ day: 15, week: 3, phase: 1, domain: 'python', hours: 2,
  title: 'Virtual environments and pip workflows',
  desc: 'Manage dependencies like a professional with venvs and requirements files.',
  tasks: [
    'Create a fresh venv, install requests, and freeze to requirements.txt',
    'Recreate the environment from requirements.txt in a second folder',
    'Practice upgrading and uninstalling packages and inspecting with pip show',
    'Write down your personal "new project" checklist (venv, gitignore, requirements)'
  ],
  resources: [r('Tutorial: virtual environments', U.PYTUT)] },

{ day: 16, week: 3, phase: 1, domain: 'python', hours: 2.5,
  title: 'requests and REST APIs',
  desc: 'Call HTTP APIs from Python — the foundation for every Azure SDK interaction.',
  tasks: [
    'Install requests and make GET calls to a public JSON API',
    'Pass query params and headers; inspect status codes and response headers',
    'Handle timeouts and raise_for_status() with try/except',
    'Build a reusable `get_json(url, **params)` helper with sensible defaults'
  ],
  resources: [r('requests — PyPI docs via Python.org', U.PYLIB), r('Python on Azure', U.PYAZURE)] },

{ day: 17, week: 3, phase: 1, domain: 'python', hours: 2,
  title: 'Working with JSON APIs',
  desc: 'Navigate, validate, and reshape real API payloads.',
  tasks: [
    'Fetch a nested JSON payload and extract deeply nested fields safely',
    'Normalize a list of API records into flat dicts for tabular output',
    'Handle pagination by following "next page" links or tokens',
    'Save a cleaned subset of an API response to disk as pretty-printed JSON'
  ],
  resources: [r('json module', U.PYLIB)] },

{ day: 18, week: 3, phase: 1, domain: 'python', hours: 2,
  title: 'pytest basics',
  desc: 'Start testing your code with pytest — a skill that pays off through the whole journey.',
  tasks: [
    'Install pytest in your venv and write tests for three earlier functions',
    'Use parametrize to test many input/output pairs compactly',
    'Test that invalid input raises the expected exception with pytest.raises',
    'Organize tests in a tests/ folder and run with `pytest -v`'
  ],
  resources: [r('pytest documentation', U.PYTEST)] },

{ day: 19, week: 3, phase: 1, domain: 'python', hours: 2,
  title: 'Type hints and dataclasses in depth',
  desc: 'Add static clarity to your code with annotations, Optional, and generics.',
  tasks: [
    'Annotate an existing module with parameter and return types',
    'Use Optional, Union, and list[dict[str, Any]] style annotations',
    'Annotate a dataclass and add a TypedDict for a JSON API record',
    'Run your code and confirm annotations do not change runtime behavior'
  ],
  resources: [r('typing module', U.PYLIB)] },

{ day: 20, week: 3, phase: 1, domain: 'python', hours: 2.5,
  title: 'Async and await introduction',
  desc: 'Understand coroutines well enough to use async Azure SDK clients later.',
  tasks: [
    'Write a coroutine with async def and run it with asyncio.run',
    'Use asyncio.gather to run several simulated I/O tasks concurrently',
    'Compare sequential vs gathered timing with asyncio.sleep stand-ins',
    'Read the async client section of an Azure SDK README and note the patterns'
  ],
  resources: [r('asyncio module', U.PYLIB), r('Python on Azure', U.PYAZURE)] },

{ day: 21, week: 3, phase: 1, domain: 'python', hours: 1.5,
  title: 'Week 3 review and self-quiz',
  desc: 'Consolidate environments, HTTP, testing, typing, and async.',
  tasks: [
    'Add pytest coverage to your day-16 API helper including a failure case',
    'Write a 10-question self-quiz for week 3',
    'Re-implement one async example from memory',
    'Tidy your repo: requirements.txt current, dead code removed'
  ],
  resources: [r('pytest documentation', U.PYTEST), r('Python 3 tutorial', U.PYTUT)] },

{ day: 22, week: 4, phase: 1, domain: 'python', hours: 2,
  title: 'NumPy primer',
  desc: 'Learn just enough NumPy to be comfortable with vectors and embeddings later.',
  tasks: [
    'Create arrays, inspect shape/dtype, and do element-wise math',
    'Compute dot products and cosine similarity between two vectors',
    'Normalize a vector and batch-normalize a matrix of vectors',
    'Explain in your notes why embeddings similarity = cosine of vectors'
  ],
  resources: [r('NumPy documentation', U.NUMPY)] },

{ day: 23, week: 4, phase: 1, domain: 'python', hours: 2,
  title: 'pandas primer',
  desc: 'Load, filter, and summarize tabular data — handy for cost exports and eval results.',
  tasks: [
    'Load a CSV (or JSON) into a DataFrame and inspect with head/describe',
    'Filter rows, select columns, and sort by multiple keys',
    'Group by a category and aggregate sums and means',
    'Export a filtered DataFrame to CSV for later use'
  ],
  resources: [r('pandas documentation', U.PANDAS)] },

{ day: 24, week: 4, phase: 1, domain: 'python', hours: 2,
  title: 'Regex and text processing',
  desc: 'Extract structure from messy text with the re module.',
  tasks: [
    'Write patterns to find dates, emails, and IDs in sample log text',
    'Use groups and named groups to capture fields',
    'Compile patterns with re.compile and use finditer for multiple matches',
    'Build a tokenizer-lite: split text into sentences and clean whitespace'
  ],
  resources: [r('re module', U.PYLIB)] },

{ day: 25, week: 4, phase: 1, domain: 'python', hours: 3,
  title: 'Mini-project 1: CLI expense tracker',
  desc: 'Build a small CLI that records expenses to JSON and reports monthly totals.',
  tasks: [
    'Design the data model (dataclass + JSON storage) and CLI commands: add/list/report',
    'Implement add and list with argument parsing via argparse',
    'Implement a monthly report with totals by category',
    'Add two pytest tests and a README with usage examples'
  ],
  resources: [r('argparse module', U.PYLIB), r('json module', U.PYLIB)] },

{ day: 26, week: 4, phase: 1, domain: 'python', hours: 3,
  title: 'Mini-project 2: API client with caching',
  desc: 'Wrap a public API in a small client class with file-based response caching.',
  tasks: [
    'Build a client class with base URL, headers, and a get() method',
    'Add a cache layer that stores responses keyed by URL+params with an expiry',
    'Add retry-on-failure and clear error messages',
    'Write tests that hit the cache path without network access'
  ],
  resources: [r('Python on Azure', U.PYAZURE), r('pytest documentation', U.PYTEST)] },

{ day: 27, week: 4, phase: 1, domain: 'python', hours: 3,
  title: 'Mini-project 3: file organizer automation',
  desc: 'Automate a real chore: sort a downloads folder by type and date.',
  tasks: [
    'Scan a directory with pathlib and classify files by extension',
    'Move files into YYYY-MM subfolders with collision-safe renaming',
    'Add a --dry-run flag that prints planned moves without touching anything',
    'Log every action to a rotating log file'
  ],
  resources: [r('pathlib module', U.PYLIB), r('logging module', U.PYLIB)] },

{ day: 28, week: 4, phase: 1, domain: 'python', hours: 2,
  title: 'Week 4 review and code quality',
  desc: 'Review the mini-projects and adopt formatting and linting habits.',
  tasks: [
    'Install ruff, run it on all three mini-projects, and fix findings',
    'Format the projects (ruff format) and add a one-line command to your notes',
    'Re-run all pytest suites and confirm green',
    'Write a 10-question self-quiz for week 4'
  ],
  resources: [r('pytest documentation', U.PYTEST), r('Python 3 tutorial', U.PYTUT)] },

{ day: 29, week: 5, phase: 1, domain: 'python', hours: 2,
  title: 'Git and GitHub workflow',
  desc: 'Put your learning under version control with a clean daily-commit habit.',
  tasks: [
    'Initialize a repo for your journey with a sensible .gitignore for Python',
    'Practice add/commit/branch/merge and resolve a small merge conflict',
    'Create a GitHub repo and push; write a README describing your 90-day plan',
    'Adopt a commit convention (e.g. "day 29: git workflow") and backfill recent days'
  ],
  resources: [r('GitHub: generative-ai-for-beginners (inspiration)', U.GENAI)] },

{ day: 30, week: 5, phase: 1, domain: 'python', hours: 3,
  title: 'Phase 1 build day and review',
  desc: 'Combine everything into one polished CLI and formally close out Python foundations.',
  tasks: [
    'Pick your best mini-project and polish it: typing, tests, docs, error handling',
    'Add one new feature that combines APIs + files + dataclasses',
    'Take a full-length self-quiz covering all of phase 1 and score yourself',
    'List your three weakest Python topics and schedule them into spare exam-prep days'
  ],
  resources: [r('Python 3 tutorial', U.PYTUT), r('Python on Azure', U.PYAZURE)] },

/* ============================ PHASE 2 · Days 31–60 ============================ */
{ day: 31, week: 5, phase: 2, domain: 'plan', hours: 2,
  title: 'Azure and Foundry orientation',
  desc: 'Get your bearings: subscriptions, resource groups, and what Azure AI Foundry actually is.',
  tasks: [
    'Sign in to the Azure portal and review your subscription and current spending',
    'Create resource group rg-ai103-labs in your nearest region — everything goes here',
    'Read the Foundry overview: hubs vs projects vs deployments',
    'Skim the AI-103 study guide end to end and note which domains feel least familiar'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('AI-103 study guide', U.STUDY)] },

{ day: 32, week: 5, phase: 2, domain: 'plan', hours: 2,
  title: 'Create a Foundry hub and project',
  desc: 'Stand up the Foundry resources in your tenant that you will use for the rest of the journey.',
  tasks: [
    'Create a Foundry hub in rg-ai103-labs via the portal or Foundry UI',
    'Create a project inside the hub and explore its settings and connections',
    'Locate the project endpoint and keys (you will replace keys with keyless auth later)',
    'Record the resource names and region in your notes — you will tear these down on day 84'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 33, week: 5, phase: 2, domain: 'plan', hours: 2,
  title: 'Model catalog tour',
  desc: 'Survey the Foundry model catalog: LLMs, small language models, and multimodal models.',
  tasks: [
    'Browse the model catalog and filter by task: chat, embeddings, image, audio',
    'Compare a flagship LLM with a mini-class model on cost and capability tradeoffs',
    'Identify an embedding model and a multimodal model you will use in labs',
    'Write a one-paragraph note: "right model for the task" with three examples'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('Azure OpenAI docs', U.OPENAI)] },

{ day: 34, week: 5, phase: 2, domain: 'plan', hours: 2,
  title: 'Choosing services and models per task',
  desc: 'Practice the exam skill of matching tasks to Foundry services, tools, and retrieval methods.',
  tasks: [
    'For five scenarios (chatbot, doc Q&A, image captions, agent with tools, speech), pick a service and model',
    'Decide which scenarios need grounding vs vector search vs fine-tuning (and why fine-tuning is usually last)',
    'Map each scenario to memory, tool, and knowledge integration needs for agents',
    'Check your answers against the study guide wording for "choose the appropriate services"'
  ],
  resources: [r('AI-103 study guide', U.STUDY), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 35, week: 5, phase: 2, domain: 'plan', hours: 2,
  title: 'Deployment options',
  desc: 'Understand how models get deployed: serverless pay-per-token vs provisioned throughput.',
  tasks: [
    'Read about deployment types in Foundry and when each makes sense',
    'Compare serverless (pay-per-token) vs provisioned throughput on cost behavior',
    'Decide which type fits a $150/month study budget and write down why',
    'Sketch the CI/CD story: how model and agent deployments could be promoted between environments'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('Azure OpenAI docs', U.OPENAI)] },

{ day: 36, week: 6, phase: 2, domain: 'plan', hours: 2.5,
  title: 'Deploy your first model',
  desc: 'Deploy a mini-class chat model and call it from the Foundry playground.',
  tasks: [
    'Deploy a gpt-4.1-mini / gpt-4o-mini class model with a serverless deployment',
    'Send test prompts from the chat playground and vary temperature and max tokens',
    'Deploy an embedding model as a second deployment',
    'Note the endpoint, deployment name, and API version you will need from Python'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 37, week: 6, phase: 2, domain: 'plan', hours: 2,
  title: 'Quotas, rate limits, and cost management',
  desc: 'Learn to manage tokens-per-minute limits and keep your cost footprint visible.',
  tasks: [
    'Find the quota page for your deployment and identify the TPM/RPM limits',
    'Read about 429 throttling and how backoff/retry handles rate limits',
    'Open Cost Analysis, scope it to rg-ai103-labs, and pin the view',
    'Create an Azure Budget of $150 with alert thresholds at $120 and $150'
  ],
  resources: [r('Cost Management docs', U.COST), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 38, week: 6, phase: 2, domain: 'plan', hours: 2,
  title: 'Monitoring AI systems',
  desc: 'Set up observability basics: metrics, logs, and what "model drift" monitoring means.',
  tasks: [
    'Enable diagnostic settings / Application Insights for your Foundry project if available',
    'Locate token usage metrics for your deployment in the portal',
    'Read about monitoring model performance, drift, safety events, and grounding quality',
    'Write down the three signals you would alert on for a production agent'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 39, week: 6, phase: 2, domain: 'plan', hours: 2,
  title: 'Managed identity and keyless auth',
  desc: 'Move from API keys to Microsoft Entra ID and managed identity patterns.',
  tasks: [
    'Read about keyless authentication with Azure SDKs and DefaultAzureCredential',
    'Assign yourself the appropriate Azure AI role on the Foundry resource',
    'Authenticate to Azure from your terminal (az login) and verify with az account show',
    'Refactor your notes: where keys were stored, mark them as "replace with keyless"'
  ],
  resources: [r('Python on Azure', U.PYAZURE), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 40, week: 6, phase: 2, domain: 'plan', hours: 1.5,
  title: 'Private networking and security concepts',
  desc: 'Understand private endpoints, network isolation, and role policies conceptually for the exam.',
  tasks: [
    'Read how private endpoints and virtual network integration work for AI services',
    'Learn the RBAC roles relevant to Foundry (owner, contributor, user-level roles)',
    'Sketch a secure reference architecture for an enterprise agent app',
    'Self-quiz: when would you disable public network access?'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('AI-103 study guide', U.STUDY)] },

{ day: 41, week: 6, phase: 2, domain: 'plan', hours: 2,
  title: 'Responsible AI: filters and guardrails',
  desc: 'Configure content safety: filters, blocklists, and risk detection for your deployment.',
  tasks: [
    'Read about content filters (hate, sexual, violence, self-harm) and severity levels',
    'Create a custom content filter configuration and apply it to your deployment',
    'Test the filter with borderline prompts in the playground and observe blocking behavior',
    'Read about protected material detection and groundedness detection'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 42, week: 6, phase: 2, domain: 'plan', hours: 2.5,
  title: 'Evaluations, tracing, and approval workflows',
  desc: 'Close out the plan domain: evaluators, trace logging, provenance, and human oversight.',
  tasks: [
    'Read about Foundry evaluators: quality, safety, and custom evaluators',
    'Learn what trace logging captures and how provenance metadata supports auditing',
    'Study oversight modes and approval workflows for agent tool calls',
    'Re-read the Domain 1 skills in the Exam Tracker and check off what you have genuinely covered'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('AI-103 study guide', U.STUDY)] },

{ day: 43, week: 7, phase: 2, domain: 'genai', hours: 2.5,
  title: 'Azure OpenAI SDK in Python',
  desc: 'Make your first chat completion from Python against your own deployment.',
  tasks: [
    'Create a fresh venv; install the openai (or azure-ai-inference) package',
    'Write a script that calls your mini-class deployment and prints the reply',
    'Move credentials into environment variables loaded from a .env you never commit',
    'Measure and print latency and token usage for the call'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI), r('Python on Azure', U.PYAZURE)] },

{ day: 44, week: 7, phase: 2, domain: 'genai', hours: 2,
  title: 'Chat parameters and generation tuning',
  desc: 'Tune temperature, top_p, max tokens, and penalties — and observe the differences.',
  tasks: [
    'Run the same prompt at temperature 0, 0.7, and 1.2 and compare outputs',
    'Experiment with max_completion_tokens and stop sequences',
    'Try presence/frequency penalties where supported and note the effect',
    'Write a parameter-tuning cheat sheet in your notes'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI)] },

{ day: 45, week: 7, phase: 2, domain: 'genai', hours: 2,
  title: 'Prompt engineering patterns',
  desc: 'Practice system prompts, few-shot examples, and instruction hierarchies.',
  tasks: [
    'Write a system prompt that constrains an assistant to a persona and output style',
    'Build a few-shot prompt with three examples for a classification task',
    'Practice chain-of-thought style prompting on a reasoning problem',
    'Compare zero-shot vs few-shot accuracy on 10 hand-made test cases'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI), r('Generative AI for Beginners', U.GENAI)] },

{ day: 46, week: 7, phase: 2, domain: 'genai', hours: 2.5,
  title: 'Structured JSON outputs',
  desc: 'Force reliable machine-readable output with JSON mode and response schemas.',
  tasks: [
    'Get the model to return strict JSON for an entity-extraction prompt',
    'Use structured outputs / response_format with a JSON schema where supported',
    'Parse the response into a Python dataclass with validation on failure',
    'Build a retry-with-reprompt loop for malformed JSON'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI)] },

{ day: 47, week: 7, phase: 2, domain: 'genai', hours: 3,
  title: 'RAG from scratch',
  desc: 'Build a minimal retrieval-augmented generation pipeline with no framework.',
  tasks: [
    'Chunk a set of markdown/text documents with overlap',
    'Embed chunks with your embedding deployment and store vectors locally',
    'Implement cosine-similarity search over the stored vectors with NumPy',
    'Answer questions by injecting the top-k chunks into the prompt and compare vs no-RAG'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI), r('Generative AI for Beginners', U.GENAI)] },

{ day: 48, week: 7, phase: 2, domain: 'genai', hours: 3,
  title: 'RAG with Foundry and vector search',
  desc: 'Recreate your RAG pipeline using Foundry-native grounding and an Azure AI Search index.',
  tasks: [
    'Create an Azure AI Search free-tier service in rg-ai103-labs',
    'Index your documents (portal import or SDK) with vector search enabled',
    'Connect the index as a knowledge source in your Foundry project',
    'Chat with your data in the playground, then repeat from Python'
  ],
  resources: [r('Azure AI Search docs', U.SEARCH), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 49, week: 7, phase: 2, domain: 'genai', hours: 2,
  title: 'Evaluating generative apps',
  desc: 'Measure fabrications, relevance, quality, and safety with structured evaluation.',
  tasks: [
    'Build a small eval set: 15 Q&A pairs with expected grounded answers',
    'Score outputs for relevance and groundedness using an LLM-as-judge prompt',
    'Read about Foundry built-in evaluators and how they map to your manual scores',
    'Record baseline metrics for your RAG app in a CSV you will revisit'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 50, week: 8, phase: 2, domain: 'genai', hours: 2.5,
  title: 'Agent basics with Microsoft Agent Framework',
  desc: 'Create your first agent: role, goal, instructions, and a conversation loop.',
  tasks: [
    'Clone or browse the microsoft/agent-framework repo and read the quickstart',
    'Install the framework in a fresh venv and run the minimal agent sample',
    'Define an agent with a clear role and goal (e.g. study-buddy for AI-103)',
    'Run a multi-turn conversation and inspect how messages are tracked'
  ],
  resources: [r('Microsoft Agent Framework', U.AGENTFW), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 51, week: 8, phase: 2, domain: 'genai', hours: 2.5,
  title: 'Tools and function calling',
  desc: 'Give your agent capabilities with tool schemas and function calling.',
  tasks: [
    'Define a function tool with a JSON schema (e.g. get_weather or calculate)',
    'Wire the tool into your agent and handle the call-and-result loop in Python',
    'Add a second tool and verify the agent picks the right one per request',
    'Log every tool call with arguments and results for later inspection'
  ],
  resources: [r('Microsoft Agent Framework', U.AGENTFW), r('Azure OpenAI docs', U.OPENAI)] },

{ day: 52, week: 8, phase: 2, domain: 'genai', hours: 2,
  title: 'Conversation memory',
  desc: 'Implement short-term and long-term memory patterns for agents.',
  tasks: [
    'Use thread/conversation state so the agent remembers earlier turns',
    'Implement a summarization step that compresses long histories',
    'Experiment with storing user preferences as long-term memory (a small JSON store)',
    'Note the token-cost implications of each memory strategy'
  ],
  resources: [r('Microsoft Agent Framework', U.AGENTFW)] },

{ day: 53, week: 8, phase: 2, domain: 'genai', hours: 2.5,
  title: 'Retrieval-integrated agents',
  desc: 'Connect your agent to knowledge: search tools and grounded answers.',
  tasks: [
    'Expose your day-48 Search index as an agent tool',
    'Require the agent to cite which documents informed each answer',
    'Test with questions that are in and out of the corpus; check for hallucination',
    'Compare answer quality with retrieval on vs off using your day-49 eval set'
  ],
  resources: [r('Azure AI Search docs', U.SEARCH), r('Microsoft Agent Framework', U.AGENTFW)] },

{ day: 54, week: 8, phase: 2, domain: 'genai', hours: 3,
  title: 'Multi-agent orchestration',
  desc: 'Compose multiple agents into a coordinated workflow.',
  tasks: [
    'Design a two-agent pattern: planner + executor (or researcher + writer)',
    'Implement handoff or orchestration between the agents with the framework',
    'Add a third specialist agent (e.g. fact-checker) if the pattern calls for it',
    'Trace a full run and diagram the message flow in your notes'
  ],
  resources: [r('Microsoft Agent Framework', U.AGENTFW)] },

{ day: 55, week: 8, phase: 2, domain: 'genai', hours: 2,
  title: 'Safeguards and approval flows',
  desc: 'Add human-in-the-loop controls and constrain what agents are allowed to do.',
  tasks: [
    'Gate a "risky" tool behind an approval step that requires explicit confirmation',
    'Add tool-access controls so the agent can only call whitelisted functions',
    'Implement a constraint: max N tool calls per run, then stop and report',
    'Write test prompts that try to get the agent to bypass its safeguards'
  ],
  resources: [r('Microsoft Agent Framework', U.AGENTFW), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 56, week: 8, phase: 2, domain: 'genai', hours: 2,
  title: 'Observability and tracing',
  desc: 'Instrument your agent so every step is inspectable.',
  tasks: [
    'Enable tracing for agent runs (framework telemetry or Foundry tracing)',
    'Inspect a trace: prompts, tool calls, latencies, and token counts per step',
    'Add correlation IDs so a user request maps to a full trace tree',
    'Write down how you would debug "the agent gave a wrong answer" using traces'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('Microsoft Agent Framework', U.AGENTFW)] },

{ day: 57, week: 9, phase: 2, domain: 'genai', hours: 2,
  title: 'Reflection and self-critique loops',
  desc: 'Improve output quality with reflection, chain-of-thought evaluation, and self-critique.',
  tasks: [
    'Implement a generate → critique → revise loop for a writing task',
    'Measure quality improvement over 1 vs 2 revision rounds on 5 samples',
    'Cap the loop to avoid runaway token spend and note the cost curve',
    'Compare reflection vs simply asking for a better answer in one shot'
  ],
  resources: [r('Generative AI for Beginners', U.GENAI), r('Azure OpenAI docs', U.OPENAI)] },

{ day: 58, week: 9, phase: 2, domain: 'genai', hours: 2,
  title: 'Token analytics and latency breakdowns',
  desc: 'Profile your app: where tokens and milliseconds actually go.',
  tasks: [
    'Log prompt vs completion tokens for every call in your agent app',
    'Break latency down: retrieval, model call, tool calls, post-processing',
    'Estimate per-request cost using the pricing page for your model (rates change — check current)',
    'Identify the single biggest optimization and implement it'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI), r('Cost Management docs', U.COST)] },

{ day: 59, week: 9, phase: 2, domain: 'genai', hours: 2,
  title: 'Hybrid flows: LLM plus rules',
  desc: 'Orchestrate multiple models and combine LLM steps with deterministic logic.',
  tasks: [
    'Route requests: trivial → rules, simple → mini model, hard → flagship model',
    'Implement a deterministic validator that vetoes unsafe LLM output',
    'Chain two models where the second verifies the first',
    'Write tests for the routing logic itself'
  ],
  resources: [r('Microsoft Agent Framework', U.AGENTFW), r('Azure OpenAI docs', U.OPENAI)] },

{ day: 60, week: 9, phase: 2, domain: 'genai', hours: 3,
  title: 'GenAI capstone lab',
  desc: 'Integrate the domain: a grounded, tool-using, observable agent in one lab session.',
  tasks: [
    'Build a Q&A agent over your notes corpus with retrieval, one tool, and memory',
    'Add tracing and run your eval set against it',
    'Apply a content filter and an approval gate on the tool',
    'Re-read the Domain 2 skills in the Exam Tracker and check off what you have covered'
  ],
  resources: [r('AI-103 study guide', U.STUDY), r('Microsoft Agent Framework', U.AGENTFW)] },

/* ============================ PHASE 2 · Days 61–75 ============================ */
{ day: 61, week: 9, phase: 2, domain: 'vision', hours: 2,
  title: 'Image generation from prompts',
  desc: 'Generate images from text prompts and reference media with a supported image model.',
  tasks: [
    'Read about image generation capabilities available in Azure OpenAI / Foundry',
    'Deploy or access an image-capable model and generate images from text prompts',
    'Experiment with size, quality, and style controls and note the cost per image',
    'Generate a set of images with reference-media input where supported'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 62, week: 9, phase: 2, domain: 'vision', hours: 2,
  title: 'Image editing: inpainting and masks',
  desc: 'Edit images with inpainting, mask-based edits, and prompt-driven modifications.',
  tasks: [
    'Perform an inpainting edit: remove or replace an object using a mask',
    'Try a prompt-driven global edit (style change, background swap)',
    'Read about video generation and editing workflows and note which controls exist',
    'Document which generation/editing controls you would select for three scenarios'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI)] },

{ day: 63, week: 9, phase: 2, domain: 'vision', hours: 2,
  title: 'Multimodal analysis and captions',
  desc: 'Analyze visual context with multimodal models: captions, descriptions, and accessibility text.',
  tasks: [
    'Send images to a multimodal model and request concise vs detailed captions',
    'Caption multiple images in one request and compare per-image grounding',
    'Generate alt-text and extended descriptions meeting accessibility guidelines',
    'Ask visual question-answering prompts and verify answers against the actual pixels'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI), r('Azure AI Vision docs', U.VISION)] },

{ day: 64, week: 10, phase: 2, domain: 'vision', hours: 2.5,
  title: 'Content Understanding for images and video',
  desc: 'Use Azure Content Understanding in Foundry Tools for visual characteristics and video workflows.',
  tasks: [
    'Read the Content Understanding overview and its pro-mode vs single-task pipelines',
    'Run a single-task analysis on sample images to extract structured fields',
    'Analyze a short video: segments, objects, components, and regions',
    'Identify where Content Understanding beats a raw multimodal prompt (and vice versa)'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('Azure AI Vision docs', U.VISION)] },

{ day: 65, week: 10, phase: 2, domain: 'vision', hours: 2,
  title: 'Visual content safety and prompt injection',
  desc: 'Apply responsible AI to multimodal content and defend against embedded-text injection.',
  tasks: [
    'Read about filters for unsafe or disallowed visual content',
    'Craft an image containing embedded text instructions and test whether the model follows them',
    'Add a system-prompt defense against indirect prompt injection via images',
    'Study visual policy enforcement: watermarks, prohibited symbols, brand usage rules'
  ],
  resources: [r('Azure OpenAI docs', U.OPENAI), r('AI-103 study guide', U.STUDY)] },

{ day: 66, week: 10, phase: 2, domain: 'text', hours: 2,
  title: 'Entities, topics, and sentiment with LLMs',
  desc: 'Extract entities, topics, and sentiment using generative prompting and Foundry Tools.',
  tasks: [
    'Prompt your mini model to extract named entities as strict JSON',
    'Detect sentiment and tone on a set of product reviews; hand-label a gold set first',
    'Try the same tasks with the Azure AI Language service (F0 tier) and compare',
    'Detect safety issues and sensitive content (PII) in sample text'
  ],
  resources: [r('Azure AI Language docs', U.LANGUAGE), r('Azure OpenAI docs', U.OPENAI)] },

{ day: 67, week: 10, phase: 2, domain: 'text', hours: 2,
  title: 'Summarization and domain customization',
  desc: 'Produce summaries and customize outputs for domain tasks like compliance.',
  tasks: [
    'Summarize a long document at three lengths: headline, paragraph, bullet list',
    'Build a compliance-style summarizer: obligations, deadlines, and owners as JSON',
    'Customize extraction for one domain (e.g. racing session logs) with a schema',
    'Evaluate summary faithfulness: does every claim appear in the source?'
  ],
  resources: [r('Azure AI Language docs', U.LANGUAGE), r('Azure OpenAI docs', U.OPENAI)] },

{ day: 68, week: 10, phase: 2, domain: 'text', hours: 2,
  title: 'Translation with Azure Translator',
  desc: 'Translate text with Azure Translator in Foundry Tools and with LLM-powered flows.',
  tasks: [
    'Create a Translator resource (F0 free tier) in rg-ai103-labs',
    'Translate sample text between three language pairs via the SDK or REST',
    'Translate the same text with an LLM and compare quality and cost',
    'Read about transliteration and language detection and try both'
  ],
  resources: [r('Azure Translator docs', U.TRANSLATOR)] },

{ day: 69, week: 10, phase: 2, domain: 'text', hours: 2.5,
  title: 'Speech-to-text and text-to-speech',
  desc: 'Add a voice round-trip to your toolbox with Azure Speech (F0 tier).',
  tasks: [
    'Create a Speech resource (F0) in rg-ai103-labs',
    'Transcribe a short audio file to text from Python',
    'Synthesize speech from text with two different neural voices',
    'Read about custom speech models and when you would train one'
  ],
  resources: [r('Azure Speech docs', U.SPEECH)] },

{ day: 70, week: 10, phase: 2, domain: 'text', hours: 2.5,
  title: 'Speech as an agent modality',
  desc: 'Wire speech into an agent loop and translate speech across languages.',
  tasks: [
    'Build a voice round-trip: speak → transcribe → agent → synthesize reply',
    'Translate a spoken utterance into another language (speech translation)',
    'Experiment with multimodal reasoning from audio inputs where supported',
    'Re-read Domain 4 skills in the Exam Tracker and check off what you have covered'
  ],
  resources: [r('Azure Speech docs', U.SPEECH), r('Microsoft Agent Framework', U.AGENTFW)] },

{ day: 71, week: 11, phase: 2, domain: 'extract', hours: 2.5,
  title: 'AI Search indexes and ingestion',
  desc: 'Ingest and index documents, images, and other content into Azure AI Search.',
  tasks: [
    'Review your free-tier Search service limits and plan a small corpus',
    'Create an index schema with text, vector, and metadata fields',
    'Push documents with the Python SDK and verify with a simple query',
    'Read about indexers vs push APIs and when each fits'
  ],
  resources: [r('Azure AI Search docs', U.SEARCH), r('Python on Azure', U.PYAZURE)] },

{ day: 72, week: 11, phase: 2, domain: 'extract', hours: 2.5,
  title: 'Vector, hybrid, and semantic search',
  desc: 'Configure the retrieval modes that ground RAG: vector, hybrid, and semantic ranking.',
  tasks: [
    'Run a pure vector query with an embedded question and inspect results',
    'Run a hybrid (text + vector) query and compare ranking vs vector-only',
    'Enable semantic ranker if your tier allows, or study its behavior from docs',
    'Tune top-k and measure answer quality on your eval set'
  ],
  resources: [r('Azure AI Search docs', U.SEARCH)] },

{ day: 73, week: 11, phase: 2, domain: 'extract', hours: 2,
  title: 'Skillset enrichment',
  desc: 'Enrich indexed content with built-in and custom skills across text, images, and layout.',
  tasks: [
    'Read about skillsets: OCR, entity recognition, key phrases, image analysis',
    'Add an enrichment pipeline to an indexer (or simulate one in Python)',
    'Write a custom skill concept: what would a "racing telemetry" skill extract?',
    'Monitor index health and data ingestion quality in the portal'
  ],
  resources: [r('Azure AI Search docs', U.SEARCH), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 74, week: 11, phase: 2, domain: 'extract', hours: 2.5,
  title: 'OCR and document extraction pipelines',
  desc: 'Build a multimodal pipeline combining OCR, layout analysis, and field extraction.',
  tasks: [
    'Extract text and layout from a PDF or scanned image (Document Intelligence / Content Understanding)',
    'Pull structured fields (tables, key-value pairs) from a sample invoice or form',
    'Design the pipeline: OCR → layout → fields → clean JSON',
    'Feed the extracted JSON into your search index for grounded RAG'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('Azure AI Search docs', U.SEARCH)] },

{ day: 75, week: 11, phase: 2, domain: 'extract', hours: 3,
  title: 'Content Understanding analyzers and grounded RAG',
  desc: 'Finish phase 2 by producing clean grounded representations for agents and RAG.',
  tasks: [
    'Create a Content Understanding analyzer that outputs structured or markdown results',
    'Run it over mixed content (doc + image) and inspect the grounded representation',
    'Connect the output to your RAG pipeline and re-run your eval set',
    'Re-read Domain 5 skills in the Exam Tracker and check off what you have covered'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('AI-103 study guide', U.STUDY)] },

/* ============================ PHASE 3 · Days 76–90 ============================ */
{ day: 76, week: 11, phase: 3, domain: 'capstone', hours: 2,
  title: 'Capstone design',
  desc: 'Design an end-to-end agentic app: RAG + agent + monitoring, sized to your $150 budget.',
  tasks: [
    'Pick a domain you know well (e.g. sim-racing league assistant) and define 3 user stories',
    'Draw the architecture: ingestion → index → retrieval → agent → tools → UI',
    'Choose models per component (mini-class by default) and estimate monthly cost',
    'Define success: 10 eval questions the finished app must answer correctly'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('Microsoft Agent Framework', U.AGENTFW)] },

{ day: 77, week: 11, phase: 3, domain: 'capstone', hours: 2.5,
  title: 'Capstone setup',
  desc: 'Bootstrap the repo and Azure resources for the capstone project.',
  tasks: [
    'Create a new repo with venv, ruff, pytest, and a README describing the design',
    'Provision resources in rg-ai103-labs: Foundry project, deployments, Search index',
    'Configure keyless auth from your dev machine with DefaultAzureCredential',
    'Add a config module that reads endpoints and model names from environment variables'
  ],
  resources: [r('Python on Azure', U.PYAZURE), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 78, week: 12, phase: 3, domain: 'capstone', hours: 2.5,
  title: 'Capstone: ingestion pipeline',
  desc: 'Build the document ingestion and indexing pipeline for your corpus.',
  tasks: [
    'Assemble a corpus of 10–30 real documents for your chosen domain',
    'Implement chunking, embedding, and indexing as a repeatable script',
    'Add Content Understanding or OCR for at least one non-plain-text document',
    'Verify index contents with test queries and fix chunking issues'
  ],
  resources: [r('Azure AI Search docs', U.SEARCH), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 79, week: 12, phase: 3, domain: 'capstone', hours: 2.5,
  title: 'Capstone: retrieval and grounding',
  desc: 'Implement hybrid retrieval and grounded answer generation.',
  tasks: [
    'Implement hybrid (vector + text) retrieval with metadata filters',
    'Build the answer prompt: cite sources, refuse when context is missing',
    'Test groundedness on your 10 eval questions and record a baseline score',
    'Tune top-k and chunk size against the eval set'
  ],
  resources: [r('Azure AI Search docs', U.SEARCH), r('Azure OpenAI docs', U.OPENAI)] },

{ day: 80, week: 12, phase: 3, domain: 'capstone', hours: 3,
  title: 'Capstone: agent core with tools',
  desc: 'Turn the RAG pipeline into an agent with tools and conversation memory.',
  tasks: [
    'Wrap retrieval as an agent tool using the Agent Framework',
    'Add two more tools relevant to your domain (e.g. lookup, calculator, API)',
    'Implement conversation memory across turns',
    'Add approval gating for any tool with side effects'
  ],
  resources: [r('Microsoft Agent Framework', U.AGENTFW)] },

{ day: 81, week: 12, phase: 3, domain: 'capstone', hours: 2.5,
  title: 'Capstone: interface',
  desc: 'Give the app a usable interface — a clean CLI or minimal web UI.',
  tasks: [
    'Build a CLI chat loop (or a tiny static page calling a local API) for the agent',
    'Show sources/citations with every answer',
    'Handle errors gracefully: throttling, missing context, tool failures',
    'Add a /reset command and a typing indicator or spinner for perceived speed'
  ],
  resources: [r('Microsoft Agent Framework', U.AGENTFW), r('Python on Azure', U.PYAZURE)] },

{ day: 82, week: 12, phase: 3, domain: 'capstone', hours: 2.5,
  title: 'Capstone: evaluation harness',
  desc: 'Automate quality measurement so regressions are visible immediately.',
  tasks: [
    'Turn your 10 eval questions into an automated eval script with expected answers',
    'Score groundedness and relevance with an LLM judge and store results as CSV',
    'Track scores over time — every change to the app must re-run the harness',
    'Add one safety eval: does the agent refuse an out-of-scope harmful request?'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 83, week: 12, phase: 3, domain: 'capstone', hours: 2.5,
  title: 'Capstone: monitoring and cost wiring',
  desc: 'Add tracing, token analytics, and live cost tracking to the app.',
  tasks: [
    'Instrument agent runs with tracing and inspect a full trace',
    'Log tokens per request and compute a running cost estimate',
    'Push your real Azure spend entries into this app\'s Azure Lab & Budget view',
    'Write the runbook section: how to diagnose a bad answer from traces'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('Cost Management docs', U.COST)] },

{ day: 84, week: 12, phase: 3, domain: 'capstone', hours: 2,
  title: 'CI/CD touchpoint and teardown practice',
  desc: 'Automate deployment hygiene and prove you can tear everything down.',
  tasks: [
    'Add a GitHub Action that runs ruff and pytest on every push',
    'Read how Foundry projects integrate with CI/CD for model and agent deployments',
    'Audit Cost Analysis for the month; delete any idle resource',
    'Practice teardown: delete rg-ai103-labs contents you no longer need, then redeploy what the capstone requires'
  ],
  resources: [r('Azure AI Foundry docs', U.FOUNDRY), r('Cost Management docs', U.COST)] },

{ day: 85, week: 13, phase: 3, domain: 'capstone', hours: 3,
  title: 'Practice assessment 1',
  desc: 'Sit a full timed practice assessment under exam conditions.',
  tasks: [
    'Set a 100-minute timer and take a full AI-103 practice assessment',
    'Mark every question you guessed on, even if correct',
    'Score by domain and record percentages in your notes',
    'Update the Exam Tracker: uncheck skills you fumbled'
  ],
  resources: [r('Exam AI-103 page', U.EXAM), r('AI-103 study guide', U.STUDY)] },

{ day: 86, week: 13, phase: 3, domain: 'capstone', hours: 2.5,
  title: 'Review and weak-area sprint 1',
  desc: 'Attack the weakest domain from practice assessment 1.',
  tasks: [
    'Review every missed and guessed question; write down the correct reasoning',
    'Pick your weakest domain and redo the matching hands-on lab days',
    'Re-read that domain\'s skills in the study guide line by line',
    'Re-check Exam Tracker skills only when you could teach the topic'
  ],
  resources: [r('AI-103 study guide', U.STUDY), r('Azure AI Foundry docs', U.FOUNDRY)] },

{ day: 87, week: 13, phase: 3, domain: 'capstone', hours: 3,
  title: 'Practice assessment 2',
  desc: 'Second full timed assessment — target 80%+ with balanced domain scores.',
  tasks: [
    'Take a second full practice assessment under exam conditions',
    'Compare domain scores against assessment 1 and note movement',
    'Write down every topic that still feels shaky',
    'Plan tomorrow\'s final sprint from the shaky list'
  ],
  resources: [r('Exam AI-103 page', U.EXAM), r('AI-103 study guide', U.STUDY)] },

{ day: 88, week: 13, phase: 3, domain: 'capstone', hours: 2.5,
  title: 'Weak-area sprint 2 and exam sandbox',
  desc: 'Final targeted sprint, then walk the exam sandbox and book the real thing.',
  tasks: [
    'Work through your remaining shaky topics hands-on, smallest-first',
    'Try the official exam sandbox/demo to learn the interface and question types',
    'Schedule your exam for day 90 via the exam page (or confirm your booking)',
    'Verify your ID, quiet space, and system check if testing online'
  ],
  resources: [r('Exam AI-103 page', U.EXAM), r('AI-103 study guide', U.STUDY)] },

{ day: 89, week: 13, phase: 3, domain: 'capstone', hours: 1.5,
  title: 'Final light review and rest',
  desc: 'Skim, don\'t cram — a rested brain beats a crammed one.',
  tasks: [
    'Skim your notes, cheat sheets, and the Exam Tracker once, slowly',
    'Re-read the five domain weights and remind yourself where the points are',
    'Prepare logistics: ID, water, calendar blocked, notifications off',
    'Stop studying by early evening; sleep 8 hours'
  ],
  resources: [r('AI-103 study guide', U.STUDY)] },

{ day: 90, week: 13, phase: 3, domain: 'capstone', hours: 3,
  title: 'Exam day and next steps',
  desc: 'Take the exam, then plan what comes after the credential.',
  tasks: [
    'Sit Exam AI-103 — read each question twice and manage your time per domain weight',
    'Note any topics that surprised you while they are fresh',
    'Celebrate — then tear down rg-ai103-labs to stop all spend',
    'Plan renewal: the certification renews yearly via a free Microsoft Learn assessment'
  ],
  resources: [r('Exam AI-103 page', U.EXAM), r('Azure AI Foundry docs', U.FOUNDRY)] }
];

/* Sanity: week and phase derivations kept explicit above for readability. */

/* ============================ EXAM DOMAINS ============================ */
window.EXAM_DOMAINS = [
{
  id: 'plan',
  name: 'Plan and manage an Azure AI solution',
  weight: '25–30%',
  weightMid: 27.5,
  tint: 'var(--indigo)',
  sections: [
    { heading: 'Choose the appropriate Foundry services for generative AI and agents',
      skills: [
        'Choose an appropriate model for each task: LLMs, small language models, multimodal models, and Foundry Tools',
        'Choose services for generative tasks, grounding, vector search, agent workflows, and multimodal processing',
        'Choose a retrieval and indexing method',
        'Choose memory, tool, and knowledge integration services for agents'
      ] },
    { heading: 'Set up AI solutions in Foundry',
      skills: [
        'Design Azure infrastructure for AI apps and agent-based solutions',
        'Choose deployment options',
        'Configure model and agent deployments',
        'Integrate Foundry projects with CI/CD pipelines'
      ] },
    { heading: 'Manage, monitor, and secure AI systems',
      skills: [
        'Manage quotas, scaling, rate limits, and cost footprints',
        'Monitor model performance, drift, safety events, and grounding quality',
        'Monitor data ingestion quality, search index health, and relevance',
        'Configure security: managed identity, private networking, keyless credentials, and role policies'
      ] },
    { heading: 'Implement responsible AI',
      skills: [
        'Configure safety filters, guardrails, risk detection, and content moderation',
        'Apply evaluators, safety evaluations, and explanation tooling',
        'Implement auditing via trace logging, provenance metadata, and approval workflows',
        'Govern agent behavior with oversight modes, constraints, and tool-access controls'
      ] }
  ]
},
{
  id: 'genai',
  name: 'Implement generative AI and agentic solutions',
  weight: '30–35%',
  weightMid: 32.5,
  tint: 'var(--blue)',
  sections: [
    { heading: 'Build generative apps with Foundry',
      skills: [
        'Deploy and consume LLMs, small models, code models, and multimodal models',
        'Implement retrieval-augmented generation (RAG) in an application',
        'Design workflows, tool-augmented flows, and multistep reasoning pipelines',
        'Evaluate models and apps: fabrications, relevance, quality, and safety',
        'Integrate generative workflows via Foundry SDKs and connectors',
        'Connect an app to a Foundry project'
      ] },
    { heading: 'Build agents with Foundry',
      skills: [
        'Define agent roles, goals, conversation tracking, and tool schemas',
        'Build agents with retrieval, function calling, and conversation memory',
        'Integrate agent tools: APIs, knowledge stores, search, content understanding, and custom functions',
        'Implement orchestrated multi-agent solutions',
        'Build autonomous and semiautonomous workflows with safeguards and approval flow controls',
        'Monitor deployed agents, evaluate behavior, and perform error analysis'
      ] },
    { heading: 'Optimize and operationalize',
      skills: [
        'Tune generation behavior: prompt engineering and model parameters',
        'Implement reflection, chain-of-thought evaluations, and self-critique loops',
        'Set up observability: tracing, token analytics, safety signals, and latency breakdowns',
        'Orchestrate multiple models, flows, and hybrid LLM + rules engines'
      ] }
  ]
},
{
  id: 'vision',
  name: 'Implement computer vision solutions',
  weight: '10–15%',
  weightMid: 12.5,
  tint: 'var(--purple)',
  sections: [
    { heading: 'Image and video generation',
      skills: [
        'Generate images from text prompts and reference media',
        'Generate videos from text prompts and reference media',
        'Implement image-editing workflows: inpainting, mask-based edits, and prompt-driven modifications',
        'Implement video editing workflows',
        'Select generation and editing controls'
      ] },
    { heading: 'Multimodal understanding',
      skills: [
        'Analyze visual context with multimodal models',
        'Generate concise and detailed captions for single or multiple images',
        'Answer questions grounded in visual evidence',
        'Generate alt-text and extended descriptions for accessibility',
        'Use Azure Content Understanding in Foundry Tools for visual characteristics',
        'Implement video analysis workflows',
        'Use single-task and pro-mode Content Understanding pipelines',
        'Identify objects, components, and regions in images and video'
      ] },
    { heading: 'Responsible AI for multimodal content',
      skills: [
        'Configure filters for unsafe or disallowed visual content',
        'Detect and mitigate indirect prompt injection via embedded text in images',
        'Enforce visual policy rules: watermarks, prohibited symbols, brand usage, and inappropriate content detection'
      ] }
  ]
},
{
  id: 'text',
  name: 'Implement text analysis solutions',
  weight: '10–15%',
  weightMid: 12.5,
  tint: 'var(--teal)',
  sections: [
    { heading: 'Language model text analysis',
      skills: [
        'Extract entities, topics, summaries, and structured JSON outputs via generative prompting and Foundry Tools',
        'Detect sentiment, tone, safety issues, and sensitive content',
        'Translate text with Azure Translator in Foundry Tools or LLM-powered flows',
        'Customize outputs for domain tasks such as compliance summarization and domain extraction'
      ] },
    { heading: 'Speech solutions',
      skills: [
        'Implement speech-to-text and text-to-speech for agentic interactions',
        'Use speech as an agent modality, including custom speech models',
        'Perform multimodal reasoning from audio inputs',
        'Translate speech into other languages'
      ] }
  ]
},
{
  id: 'extract',
  name: 'Implement information extraction solutions',
  weight: '10–15%',
  weightMid: 12.5,
  tint: 'var(--orange)',
  sections: [
    { heading: 'Retrieval and grounding pipelines',
      skills: [
        'Ingest and index content: documents, images, audio, and video',
        'Configure semantic, hybrid, and vector search for grounding',
        'Enrich content with custom or built-in skills across text, images, and layout',
        'Implement a RAG ingestion flow, including OCR',
        'Connect retrieval pipelines to workflows and agent tools'
      ] },
    { heading: 'Document extraction',
      skills: [
        'Build multimodal pipelines combining OCR, layout analysis, and field extraction',
        'Produce clean grounded representations for agents and RAG with Content Understanding',
        'Implement analyzers for structured or markdown outputs for downstream reasoning'
      ] }
  ]
}
];

/* ============================ AZURE SETUP ============================ */
window.AZURE_SETUP = {
  monthlyBudget: 150,
  recommended: [
    { title: 'Azure OpenAI / Foundry — pay-per-token',
      desc: 'Use serverless pay-per-token deployments of mini-class models (gpt-4.1-mini / gpt-4o-mini class) for all labs. Plenty for study-scale usage; check the current pricing page for rates.',
      color: 'var(--blue)' },
    { title: 'Azure AI Search — Free tier',
      desc: 'One free-tier search service per subscription covers indexes, vector/hybrid queries, and small skillset experiments for the whole journey.',
      color: 'var(--indigo)' },
    { title: 'Vision & Language — F0 free tiers',
      desc: 'Use F0 free instances of Azure AI Vision and Language for captioning, entity, and sentiment experimentation before touching paid tiers.',
      color: 'var(--purple)' },
    { title: 'Content Understanding — pay-per-use',
      desc: 'Run document/image/video analyzers on small samples only; pay-per-use keeps costs negligible at study volumes.',
      color: 'var(--orange)' },
    { title: 'Speech — F0 free tier',
      desc: 'The F0 tier includes monthly free hours for speech-to-text and text-to-speech — enough for the days 69–70 labs.',
      color: 'var(--teal)' }
  ],
  guardrails: [
    'Set an Azure Budget of $150 with alert emails at $120 and $150 so you are warned before you overrun.',
    'Run every lab in a single resource group (e.g. rg-ai103-labs) and delete the whole group when you finish or pause.',
    'Prefer serverless / pay-per-call SKUs — never leave provisioned throughput running overnight.',
    'Check Cost Analysis weekly, scoped to rg-ai103-labs, and delete anything idle.',
    'Per-unit prices change — treat all pricing here as advisory and verify on the current Azure pricing pages.'
  ]
};

})();
