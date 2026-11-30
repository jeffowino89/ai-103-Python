# December lab bench — macOS

Run these from the repository root in Terminal. Python 3.10+ is sufficient for the local labs; use the supported version specified by the current Azure quickstart for cloud SDK work.

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m unittest discover -s labs/december -p 'test_*.py' -v
python3 labs/december/foundation.py
python3 labs/december/tool_boundary.py
python3 labs/december/evaluate.py
```

These are reference implementations and fixtures, not proof you have completed a lab. The tests validate the supplied reference. For the Python diagnostic gate, implement the following in a new file **before opening foundation.py**, adapt the tests to import your implementation, and explain its behavior aloud.

## Foundation challenge (20–30 minutes)

Implement `normalize(text: str) -> list[dict]` using only the standard library. The input is a JSON array of opportunity records. Require a nonempty string ID and title. Trim both. Preserve the first instance of a duplicate ID, in original order. Reject malformed JSON, non-array input, non-object records and missing/blank fields with `ValueError`. Do not log sensitive records. Return only the id and title fields.

Add tests for malformed JSON, duplicate IDs, empty title and wrong container types. Explain why your deduplication rule differs from a dictionary comprehension's last-write behavior. Then describe how you would apply HTTP timeouts, bounded retry and async I/O to a remote ingestion step.

Knowledge shortcut: 4/4 Python diagnostic answers **plus** your own implementation and passing tests. If you miss a question, review its original-day links, then retry after the repair. Basic syntax becomes reference; testing, JSON, HTTP reliability and async stay in the plan.

## Tool boundary (December 8)

Read `tool_boundary.py`, then add an approval expiry or session-bound approval test. Only `lookup` and `draft` exist. Drafting in this toy policy requires approval and an idempotency key. It returns a local string; nothing is sent. An in-memory execution set only protects one process. A production action boundary needs durable, atomic idempotency and an authenticated approval record bound to the exact action, arguments, principal and expiry. Never accept an LLM-supplied boolean as real approval.

## Evaluation (December 12)

`evaluate.py` demonstrates deterministic format and source-ID checks, **not** semantic groundedness, factual accuracy or safety. Extend it with a held-out labeled dataset, adversarial examples and current Foundry evaluators. Add latency/token measurements from live calls. Keep test data public or synthetic. A correct citation ID can still support a false claim; manually inspect evidence.

## Search live probe (December 14)

This is the one live Azure script. It does not provision resources or create an index. Follow the [official Search quickstart](https://learn.microsoft.com/en-us/azure/search/search-get-started-text) to create and populate an index with string fields `id` and `title` (title searchable). Give your signed-in principal **Search Index Data Reader** on the intended search resource. `az login` is local developer auth; a deployed service should use its own managed identity and narrow roles. Verify network/DNS access separately.

```bash
python3 -m pip install azure-search-documents azure-identity
az login
export AZURE_SEARCH_ENDPOINT='https://YOUR-SERVICE.search.windows.net'
export AZURE_SEARCH_INDEX='YOUR-INDEX'
python3 labs/december/search_probe.py 'identity'
python3 -m pip freeze > sdk-versions.local
```

For hybrid/vector and semantic queries, use the [current hybrid-search guide](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview) and the correct embedding dimensions/model for your schema. The supplied probe is **lexical only**. Compare five exact-ID/paraphrase queries in all modes. Semantic ranking and some Foundry features depend on service tier, model and region. If unavailable, mark a design exercise as design-only; do not claim live proof.

## Foundry cloud sessions

Use the current [SDK and endpoint guide](https://learn.microsoft.com/en-us/azure/foundry/how-to/develop/sdk-overview) and [Agent Service guide](https://learn.microsoft.com/en-us/azure/foundry/agents/overview). Select the quickstart that matches **new Foundry versus classic** and record the SDK version and endpoint. The original day 32 hub tutorial is retained as historical/reference material, not the default new-Foundry setup. Do not mix packages, endpoint types or role names from incompatible quickstarts.

On macOS, start with a venv, VS Code and Azure CLI; use `python3` and `source .venv/bin/activate`. No Windows-specific tools or Docker requirement is imposed. Cloud provisioning and billable labs happen only when you run them; this app does not provision or call Azure.

Budget notifications are alerts, not hard caps. Review current pricing and resource existence; tear down lab resources deliberately. Use the existing app's Azure Lab & Budget view to track actual spend.
