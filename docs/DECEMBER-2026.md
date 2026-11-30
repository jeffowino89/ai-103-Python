# December 2026: a faster AI-103 journey

Review date: November 30, 2026. The live [Microsoft study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103) still names **April 16, 2026** as the effective skills date. Its page footer was updated October 31, 2026. An older effective date is not, on its own, evidence of an obsolete curriculum.

## Assessment

The existing `EXAM_DOMAINS` list matches the five official domains and their weight ranges. The 90-day curriculum has useful coverage across all five; the long tutorials already include image/video workflows, custom speech and speech translation. Retain them. This review compares objective coverage and sampled implementation guidance; it is **not** a line-by-line technical certification of every tutorial snippet or all 60 authored questions.

The mismatch is with the learner: intermediate Python experience and Azure identity escalation work make another 30 days of elementary programming inefficient. The December overlay uses a diagnostic plus hands-on proof before accelerating. It does not infer completed work from GitHub, dates or the learner's job title.

| Existing material | December treatment | Evidence required |
| --- | --- | --- |
| Python setup, types, loops, functions, collections (days 1–14) | Conditional targeted review, not mandatory daily repetition | 4/4 Python diagnostic answers and independent JSON challenge implementation/tests |
| APIs, JSON, errors, tests, typing, async (days 15–21, 26) | Retain in a short bridge and apply throughout | Error-path tests, bounded retry explanation, async/blocking distinction |
| NumPy/pandas and unrelated mini-projects (22–25, 27–30) | Optional reference | Not explicitly named exam objectives; revisit when needed for a lab |
| Azure/Entra fundamentals (31, 39–40) | Accelerate terminology only after identity gate | 3/3 identity answers and local-vs-hosted credential/data-plane/tool-policy explanation |
| Foundry, deployments, AI governance (31–42) | Start early; retain AI-specific security work | Narrow-scoped allow/deny tests, network/DNS diagram, cost/quality decisions |
| Generation and agents (43–60) | Main build track | Tool schemas, memory isolation, bounded orchestration, safety tests and evaluation |
| Vision, language/speech, extraction (61–75) | Dedicated sessions, not optional omissions | Multimodal evidence, generation/edit controls, speech/translation, ingestion and analyzer outputs |
| Capstone/exam (76–90) | Capstone starts in week one; decide readiness at month end | Reproducible system, fresh assessment evidence, repair queue and cleanup |

## Implementation guidance changes

- **Foundry resources and SDKs:** Original day 32 teaches a hub/project path. Current [Foundry docs](https://learn.microsoft.com/en-us/azure/foundry/) and the [SDK/endpoint guide](https://learn.microsoft.com/en-us/azure/foundry/how-to/develop/sdk-overview) distinguish new Foundry and classic. Follow a quickstart matching the selected resource/endpoint and record the installed versions. Older tutorials remain visibly flagged; their code is not silently treated as current.
- **Identity roles:** Current [RBAC guidance](https://learn.microsoft.com/en-us/azure/foundry/concepts/rbac-foundry) describes renamed Foundry roles and scope-dependent access. Verify current role definitions for the exact operation; avoid categorical claims that one historical role is always the answer.
- **Agents:** Use current [Agent Service documentation](https://learn.microsoft.com/en-us/azure/foundry/agents/overview) to choose a managed or code-based path. Keep authorization and approval in execution policy, separate from prompting.
- **Retrieval:** Use the [hybrid-search guide](https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview) to compare lexical/vector fusion with semantic reranking. Evaluate exact identifiers and paraphrases, preserve citations and enforce access before generation.
- **Practice/readiness:** Preserve all 60 authored questions. Relabel percentage-based practice points and self-rated checklist coverage so neither impersonates Microsoft's scaled scoring or predicts a pass. Familiar repeated items are weak readiness evidence.

## Month and workload

| Dates | Focus | Deliverable |
| --- | --- | --- |
| Dec 1–6 | Diagnostic, targeted Python bridge, Foundry connection and security | Reliable keyless client with validated JSON output |
| Dec 7–13 | Agent tools, memory isolation, safety, orchestration and evaluation | Bounded agent with tested execution policy and baseline quality evidence |
| Dec 14–20 | Search, grounding, OCR/extraction and vision | Search-backed answers with citations, abstention and multimodal controls |
| Dec 21–27 | Language/speech, monitoring, integration and CI | End-to-end demo with quality gates and teardown |
| Dec 28–31 | Fresh practice, weak-area repair, readiness decision and backup | Evidence-based book-or-defer decision; no automatic exam booking |

Default workload is about **36 hours across December** (roughly 8–9 hours/week). Most sessions are 75–90 minutes, Wednesdays 45, Christmas Eve and New Year's Eve 30, and Christmas Day protected rest. The 100-minute mock can span two blocks if the selected daily cap is 90 minutes. A 60-minute cap means finishing remaining work in consolidation blocks; reducing a time cap does not magically reduce the syllabus. Calendar events are not created or changed. The December target is ambitious; live access restrictions or diagnostic gaps can justify carrying work into January.

The capstone is a **public-opportunity triage assistant**, connecting the learner's contracting interest with exam skills. Use only public/synthetic fixtures. It extracts requirements, retrieves source evidence, answers with citations, isolates sessions and requires approval before an action. Offline reference exercises are included; actual cloud provisioning, agent execution and paid-service validation remain learner-run labs and must not be claimed from local tests.

## Progress and portability

December extends the same `ai103journey.v1` localStorage object with a `december` field. Original task IDs, notes, hours, quizzes, skills, attempts, spend and achievements are retained. The new default route is `#/december`; all old routes work.

The existing Focus timer captures the selected December session when a block starts and logs minutes into December progress, without changing original journey hours. Changing views during a block does not move its destination.

The Azure preview workflow now skips the unnecessary Oryx build for this static app and avoids installing OIDC helper packages into the deployable folder. A duplicate workflow referencing an absent generic deployment token was removed; the resource-specific deployment workflow and its existing secret remain the deployment path.

Export backs up the complete state. Import accepts old Journey exports and new backups. Original tasks are unioned, existing notes/quiz results win conflicts, per-day hours use the maximum rather than being summed, and duplicate attempt/spend IDs are skipped. A new backup replaces December state only after explicit in-app confirmation. Import rejects invalid structures and only accepts known fields. Cross-origin data cannot be discovered automatically; export from the old browser/origin, then import on the new one. No account or cross-device sync is implied.

## Validation

```bash
node scripts/validate-content.js
node scripts/smoke-day.js
node scripts/smoke-practice.js
node scripts/smoke-features.js
node scripts/smoke-december.js
python3 -m unittest discover -s labs/december -p 'test_*.py' -v
```

Browser QA covers the new workspace, diagnostic feedback, session filtering, notes and checkbox persistence after reload, preserved original routes, and the objective map. Local Python tests cover JSON validation/deduplication, tool policy failures/idempotency and deterministic source-ID/abstention checks. None of those checks validates live Azure access, current subscription quotas or actual exam readiness.
