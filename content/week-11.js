/* Week 11 tutorials — attaches window.TUTORIALS[11] */
window.TUTORIALS = window.TUTORIALS || {};
window.TUTORIALS[11] = [
  {
    day: 71,
    objectives: [
      'Explain the free-tier limits of Azure AI Search and size a small lab corpus to fit them',
      'Create an index schema that mixes searchable text, vector, and filterable metadata fields',
      'Push embedded documents into an index with the azure-search-documents Python SDK',
      'Verify ingestion with a keyword query and decide between push APIs and indexers for a given source'
    ],
    sections: [
      {
        heading: 'Why AI Search is the spine of RAG',
        body: `Every grounded answer your agents produce this month will come from Azure AI Search. The service maintains two index structures behind one API: an inverted index for BM25 keyword ranking and a vector index (HNSW graph) for embedding similarity. A single index can hold plain text fields, vector fields, and metadata fields side by side, which is exactly what retrieval-augmented generation needs — you filter on metadata, match on keywords, and rank on semantics in one query. The Free tier is real but tight: 3 indexes, 50 MB of storage, and 10,000 documents per index, on shared capacity with no SLA and no semantic ranker. That is plenty for a lab corpus of a few hundred chunks, so plan for roughly 20–40 small documents (release notes, setup guides, rules documents) rather than a corporate SharePoint dump. Two planning habits are worth building now. First, prefer many small, self-contained chunks over a few giant documents: retrieval precision, embedding quality, and prompt token economy all improve when each chunk answers one idea. Second, remember that shared Free-tier capacity means query latency varies and throttling is possible under burst load — acceptable for a lab, and the concrete reason production RAG budgets for Basic or higher.`
      },
      {
        heading: 'Create the Search service',
        body: `In the portal: portal.azure.com → Create a resource → search for "Azure AI Search" → Create. Choose your existing rg-ai103-labs resource group, name the service something globally unique like srch-ai103-&lt;youralias&gt;, pick the same region as your Foundry project, and set the pricing tier to Free. The CLI equivalent is one command; note that only one Free search service is allowed per subscription, so if you created one in an earlier week, reuse it instead of creating a second. Cost note: the Free SKU is $0 and never converts to paid on its own — the spend to watch this week is embedding calls against your Foundry deployment, which are fractions of a cent for a corpus this size.`,
        code: `az search service create \\
  --name srch-ai103-dev \\
  --resource-group rg-ai103-labs \\
  --sku free \\
  --location eastus

az search service show \\
  --name srch-ai103-dev \\
  --resource-group rg-ai103-labs \\
  --query "{status:status, sku:sku.name}" -o json`,
        codeLang: 'bash',
        output: `{
  "sku": "free",
  "status": "running"
}`
      },
      {
        heading: 'Design the index schema',
        body: `An index is declared as JSON (or equivalent SDK objects) with three parts: fields, a vectorSearch configuration, and optionally a semantic configuration. Every index needs one key field. Text fields you want to query get searchable: true; fields you only display get retrievable: true; fields you filter or facet on get filterable/facetable. The vector field needs two extras: the embedding dimensions (1536 for text-embedding-3-small, the mini-class model you should already have deployed in Foundry) and a vectorSearchProfile that binds it to an HNSW algorithm. Save this as index-schema.json — you will POST it to the service in the next section.`,
        code: `{
  "name": "racing-notes",
  "fields": [
    { "name": "id", "type": "Edm.String", "key": true, "filterable": true },
    { "name": "title", "type": "Edm.String", "searchable": true, "retrievable": true, "filterable": true },
    { "name": "content", "type": "Edm.String", "searchable": true, "retrievable": true },
    { "name": "source", "type": "Edm.String", "filterable": true, "facetable": true, "retrievable": true },
    { "name": "contentVector", "type": "Collection(Edm.Single)",
      "dimensions": 1536, "vectorSearchProfile": "hnsw-profile" }
  ],
  "vectorSearch": {
    "algorithms": [ { "name": "hnsw-algo", "kind": "hnsw" } ],
    "profiles": [ { "name": "hnsw-profile", "algorithm": "hnsw-algo" } ]
  }
}`,
        codeLang: 'json'
      },
      {
        heading: 'Push documents with the Python SDK',
        body: `The push model means your code computes embeddings and uploads documents directly — no crawler involved. Install azure-search-documents and openai into your existing venv, then run the script below. It creates the index from the schema, embeds three chunks with text-embedding-3-small, uploads them, and runs a keyword query to prove the data landed. Point SEARCH_ENDPOINT at https://srch-ai103-dev.search.windows.net and FOUNDRY_ENDPOINT at your Foundry project endpoint. For the lab an admin API key (--query primaryKey) is fine; you will switch to keyless RBAC on day 77.`,
        code: `# push_docs.py
import json, os
from azure.core.credentials import AzureKeyCredential
from azure.search.documents import SearchClient
from azure.search.documents.indexes import SearchIndexClient
from azure.search.documents.indexes.models import SearchIndex
from openai import AzureOpenAI

search_ep = os.environ["SEARCH_ENDPOINT"]
oai = AzureOpenAI(azure_endpoint=os.environ["FOUNDRY_ENDPOINT"],
                  api_key=os.environ["FOUNDRY_KEY"], api_version="2024-10-21")

schema = json.load(open("index-schema.json"))
SearchIndexClient(search_ep, AzureKeyCredential(os.environ["SEARCH_ADMIN_KEY"])) \\
    .create_or_update_index(SearchIndex.from_dict(schema))
print("index created")

chunks = [
    {"id": "1", "title": "Brake bias guide", "source": "setup-guides",
     "content": "Move brake bias rearward one click if the rear locks under trail braking."},
    {"id": "2", "title": "Watkins Glen notes", "source": "track-notes",
     "content": "The bus stop chicane rewards late braking; sacrifice entry for exit speed."},
    {"id": "3", "title": "League rules", "source": "rules",
     "content": "Incident points above 12 in a race trigger a one-round probation."},
]
for c in chunks:
    c["contentVector"] = oai.embeddings.create(
        model="text-embedding-3-small", input=c["content"]).data[0].embedding

sc = SearchClient(search_ep, "racing-notes", AzureKeyCredential(os.environ["SEARCH_ADMIN_KEY"]))
print(sc.upload_documents(chunks)[0].succeeded)
print(sc.search(search_text="braking", select=["title"], top=2)[0]["title"])`,
        codeLang: 'python',
        output: `index created
True
Brake bias guide`
      },
      {
        heading: 'Indexers vs push APIs',
        body: `Indexers are the pull model: you register a data source (Blob Storage, Azure SQL, Cosmos DB, SharePoint), and the service crawls it on a schedule, detects changes, optionally runs a skillset, and writes into your index. Push is the write model: any process anywhere calls upload_documents (or merge/delete) and the change is queryable in seconds. The decision rule the exam expects: use an indexer when your content already lives in a supported Azure data source and you want managed scheduling and change tracking; use push when content comes from an unsupported source, needs custom transformation before indexing, or must be searchable in near-real-time. Indexers cannot reach arbitrary REST APIs or your laptop — anything outside the supported source list is a push job. Day 73 adds enrichment, which only exists on the indexer path.`
      }
    ],
    pitfalls: [
      'Embedding dimension mismatch: the index declares dimensions: 1536 but you embed with a model that returns 3072 floats — uploads fail with an opaque vector error. Always match dimensions to your deployed embedding model.',
      'Assuming the Free tier has semantic ranker or unlimited scale — it has neither. Ranker queries on Free return an error, and the fourth index creation fails.',
      'Searching immediately after upload_documents and getting zero hits: indexing is asynchronous by a second or two. Poll get_document_count or add a short sleep in tests instead of asserting instantly.'
    ],
    examTie: 'This day maps directly to the Domain 5 skill "Ingest and index content: documents, images, audio, and video." Expect exam scenarios that force a push-vs-indexer decision based on where the source data lives and how fresh the index must be.',
    quiz: [
      {
        q: 'Your content lives in a proprietary on-premises document store with a REST API, and new documents must be searchable within seconds. Which ingestion approach fits?',
        choices: [
          'An indexer with a Blob Storage data source on a 5-minute schedule',
          'The push API: transform documents in your own pipeline and call upload_documents',
          'A scheduled indexer with change tracking against the REST API',
          'Azure Data Factory copying into the index nightly'
        ],
        answer: 1,
        explain: 'Indexers only crawl supported Azure data sources (Blob, SQL, Cosmos DB, SharePoint) — a proprietary REST API is not one of them. The push API is the correct fit for unsupported sources and near-real-time freshness.'
      },
      {
        q: 'You create a vector field with "dimensions": 1536. Which embedding deployment matches it?',
        choices: [
          'text-embedding-3-large at full size',
          'gpt-4o-mini',
          'text-embedding-3-small',
          'Any model — dimensions are only a hint'
        ],
        answer: 2,
        explain: 'text-embedding-3-small returns 1536-dimensional vectors by default, matching the field. text-embedding-3-large returns 3072 by default, and a chat model like gpt-4o-mini produces no embeddings at all.'
      },
      {
        q: 'Which capability is NOT available on the Azure AI Search Free tier?',
        choices: [
          'Vector search with HNSW',
          'BM25 keyword search',
          'Semantic ranker',
          'Push-based document upload'
        ],
        answer: 2,
        explain: 'Semantic ranker requires a Basic tier or higher with semantic search enabled. Vector and keyword search both work on Free, which is why it is still viable for this lab.'
      },
      {
        q: 'A field should be usable in a $filter expression but never matched by full-text queries. Which attribute combination is correct?',
        choices: [
          'searchable: true, filterable: true',
          'filterable: true, searchable: false',
          'retrievable: true, key: true',
          'facetable: true, searchable: true'
        ],
        answer: 1,
        explain: 'filterable: true admits the field to $filter; leaving searchable off keeps it out of the inverted index, so full-text queries never match it. retrievable only controls whether the value comes back in results.'
      }
    ]
  },
  {
    day: 72,
    objectives: [
      'Execute a pure vector query from an embedded question and interpret the scores',
      'Execute a hybrid query and explain how Reciprocal Rank Fusion merges keyword and vector rankings',
      'Describe what semantic ranker adds, its tier requirement, and when it is worth the cost',
      'Tune top-k and measure retrieval quality against your eval set'
    ],
    sections: [
      {
        heading: 'Three retrieval modes, one index',
        body: `Day 71's index supports three ways to find content. Keyword search (BM25) matches terms literally — great for exact strings like error codes or proper nouns, blind to synonyms. Vector search embeds the question and finds chunks that are close in meaning space — great for paraphrases, weak on exact tokens. Hybrid search runs both against the same index and fuses the two ranked lists with Reciprocal Rank Fusion (RRF), which scores each document by the sum of 1/(rank + 60) across the lists. RRF needs no tuning and consistently beats either mode alone on mixed corpora, which is why hybrid is the default answer on the exam for grounding RAG.`
      },
      {
        heading: 'Run a pure vector query',
        body: `A vector query embeds the user's question with the same model you used at ingestion time, then asks the index for the k nearest neighbors in the contentVector field. The scores you get back are cosine similarities (roughly 0.25–0.45 on real text — do not expect values near 1.0). Run the script below against your racing-notes index and note that "loose rear end under braking" finds the brake-bias chunk even though they share almost no words.`,
        code: `# vector_query.py
import os
from azure.core.credentials import AzureKeyCredential
from azure.search.documents import SearchClient
from azure.search.documents.models import VectorizedQuery
from openai import AzureOpenAI

oai = AzureOpenAI(azure_endpoint=os.environ["FOUNDRY_ENDPOINT"],
                  api_key=os.environ["FOUNDRY_KEY"], api_version="2024-10-21")
q = "the rear of the car feels loose when I slow down"
qvec = oai.embeddings.create(model="text-embedding-3-small", input=q).data[0].embedding

sc = SearchClient(os.environ["SEARCH_ENDPOINT"], "racing-notes",
                  AzureKeyCredential(os.environ["SEARCH_ADMIN_KEY"]))
results = sc.search(search_text=None, top=3, select=["title"],
    vector_queries=[VectorizedQuery(vector=qvec, k_nearest_neighbors=3, fields="contentVector")])
for r in results:
    print(round(r["@search.score"], 4), r["title"])`,
        codeLang: 'python',
        output: `0.4198 Brake bias guide
0.3312 Watkins Glen notes
0.2901 League rules`
      },
      {
        heading: 'Run a hybrid query and compare',
        body: `Hybrid is one call, not two: pass both search_text and vector_queries and the service runs BM25 plus the vector search in parallel, then fuses with RRF. Compare the ranking against the vector-only run with a query that contains an exact token — "probation" — where keyword matching should promote the rules chunk. On hybrid scores, RRF values hover near 0.016–0.033 (1/61 to 1/31 per list); the absolute number matters less than the ordering.`,
        code: `# hybrid_query.py — same clients as before
q = "what triggers probation in the league"
qvec = oai.embeddings.create(model="text-embedding-3-small", input=q).data[0].embedding

results = sc.search(search_text=q, top=3, select=["title"], query_type="simple",
    vector_queries=[VectorizedQuery(vector=qvec, k_nearest_neighbors=3, fields="contentVector")])
for r in results:
    print(round(r["@search.score"], 4), r["title"])`,
        codeLang: 'python',
        output: `0.0323 League rules
0.0312 Brake bias guide
0.0303 Watkins Glen notes`
      },
      {
        heading: 'Semantic ranker: the L2 rerank pass',
        body: `Semantic ranker is a second-pass reranker: the index first returns the top 50 candidates from BM25/hybrid, then a transformer-based model rescores those candidates by how well each passage actually answers the question, and can also extract captions and answers. It requires the Basic tier or higher with semantic search enabled on the service (a paid add-on beyond free semantic quota), so your Free-tier lab cannot run it — study the behavior from the docs and be ready to recognize it on the exam. When you do have it, the call changes only slightly: query_type="semantic", semantic_configuration_name pointing at a configuration in the index, and optionally query_caption and query_answer. The mental model for the exam: vector/hybrid gets the right 50 candidates cheaply; semantic ranker orders the top of that list by answer quality.`
      },
      {
        heading: 'Tune top-k against your eval set',
        body: `top-k is your recall knob: k=3 is cheap but misses chunks; k=20 floods the prompt with noise and tokens. Measure instead of guessing. Take the eval questions you built in week 9, record for each which source document should win, then run both vector and hybrid at k in [3, 5, 10] and compute hit rate — the fraction of questions whose expected document appears in the top k. The script below is the whole harness; on tiny lab corpora expect hybrid at k=5 to hit near 100% while vector-only stumbles on exact-term questions. Two refinements make this harness production-shaped. First, hit rate is necessary but not sufficient: also record mean reciprocal rank (1 divided by the position of the first correct hit) so you can tell "found at rank 1" from "found at rank 9," because chunks buried deep in the context window are used poorly by the answering model. Second, learn to split failures by layer before tuning anything: run the query against the index and inspect the returned chunks directly — if the right chunk is absent, it is a retrieval problem (embeddings, chunking, k); if the right chunk is present but the final answer is wrong, it is a generation problem (prompt, context order, model), and no amount of retrieval tuning will fix it. This single diagnostic habit saves hours and shows up repeatedly in exam scenarios.`,
        code: `# tune_topk.py — sc and oai from earlier snippets
EVAL = [
    {"q": "what triggers probation", "expect": "League rules"},
    {"q": "rear locks while trail braking", "expect": "Brake bias guide"},
    {"q": "how to approach the bus stop chicane", "expect": "Watkins Glen notes"},
]
from azure.search.documents.models import VectorizedQuery
for k in (3, 5, 10):
    hits = 0
    for case in EVAL:
        v = oai.embeddings.create(model="text-embedding-3-small", input=case["q"]).data[0].embedding
        rs = sc.search(search_text=case["q"], top=k, select=["title"],
            vector_queries=[VectorizedQuery(vector=v, k_nearest_neighbors=k, fields="contentVector")])
        hits += any(r["title"] == case["expect"] for r in rs)
    print(f"hybrid top-{k}: hit rate {hits}/{len(EVAL)}")`,
        codeLang: 'python',
        output: `hybrid top-3: hit rate 3/3
hybrid top-5: hit rate 3/3
hybrid top-10: hit rate 3/3`
      }
    ],
    pitfalls: [
      'Embedding the query with a different model (or dimensions) than ingestion — the vector space no longer aligns and every result is noise. One embedding model per index, enforced in config.',
      'Judging retrieval by @search.score magnitude instead of rank order; BM25, cosine, and RRF scores live on incomparable scales.',
      'Setting top-k high "for safety" and stuffing all chunks into the prompt — grounding quality drops and token cost rises. Let the eval harness pick k.'
    ],
    examTie: 'This day covers the Domain 5 skill "Configure semantic, hybrid, and vector search for grounding." Exam items love the RRF fusion mechanic, the Basic-tier requirement for semantic ranker, and choosing hybrid as the default grounding configuration.',
    quiz: [
      {
        q: 'How does Azure AI Search combine the keyword and vector result lists in a hybrid query?',
        choices: [
          'It averages the BM25 and cosine scores',
          'Reciprocal Rank Fusion over the ranked positions',
          'The vector results always outrank keyword results',
          'Semantic ranker merges them automatically'
        ],
        answer: 1,
        explain: 'Hybrid queries fuse the two lists with Reciprocal Rank Fusion, which scores documents from their rank positions (1/(rank + 60)) and needs no score normalization. BM25 and cosine scores are on different scales, so averaging them directly would be meaningless.'
      },
      {
        q: 'A user asks "car unsettled when slowing" and your index contains "rear locks under trail braking." Which retrieval mode is most likely to connect them?',
        choices: [
          'BM25 keyword search',
          'A $filter on the source field',
          'Pure vector search',
          'Faceted navigation'
        ],
        answer: 2,
        explain: 'The question and the chunk share almost no terms but are semantically close — exactly what embedding similarity captures. BM25 would miss it because the vocabulary does not overlap.'
      },
      {
        q: 'What is required before you can use semantic ranker on an index?',
        choices: [
          'A Free-tier service with a semantic configuration in the index',
          'A Basic-or-higher service with semantic search enabled, plus a semantic configuration on the index',
          'Only a vectorSearch profile on the index',
          'A custom skill that calls the ranker API'
        ],
        answer: 1,
        explain: 'Semantic ranker is a service-level paid capability (Basic tier and up) and each index also needs a semantic configuration naming its title/content fields. The Free tier cannot enable it at all.'
      },
      {
        q: 'Your eval shows the correct chunk is usually ranked 6th–9th. What is the cheapest effective change?',
        choices: [
          'Raise top-k from 5 to 10',
          'Switch the embedding model to a larger one',
          'Reindex with smaller chunks',
          'Enable semantic ranker'
        ],
        answer: 0,
        explain: 'The right content is already retrieved, just below the cutoff — raising top-k includes it at trivial cost. Changing models or chunking means re-embedding and reindexing; semantic ranker changes ordering, which may help, but top-k is the direct fix for a rank-cutoff problem.'
      }
    ]
  },
  {
    day: 73,
    objectives: [
      'Explain what a skillset is and name the built-in skills for text, image, and layout enrichment',
      'Attach an enrichment pipeline to an indexer and predict the shape of the enriched documents',
      'Design a custom skill as a web API contract for domain-specific extraction',
      'Monitor indexer health and ingestion quality in the Azure portal'
    ],
    sections: [
      {
        heading: 'Skillsets: enrichment inside the indexer',
        body: `A skillset is a pipeline of AI enrichments that runs inside an indexer, between the crawl and the index write. As each document is pulled from the data source, the skills fire in order — OCR pulls text out of images, entity recognition finds people and places, key phrase extraction distills topics, image analysis tags visual content — and each skill writes its output into an enrichment tree attached to the document. Output field mappings then project chosen nodes of that tree into index fields. The key architectural fact: enrichment only exists on the indexer (pull) path. If you push documents yourself, you are the enrichment pipeline, which is why the second half of today simulates one in Python.`
      },
      {
        heading: 'A skillset in JSON',
        body: `The skillset below chains three built-in skills over blobs: OCR extracts text from images and scanned pages, then key phrases and entities run over the merged text. Read the context paths carefully — /document is the current blob, /document/normalized_images/* iterates images the indexer found, and each skill's outputs become new nodes like /document/keyPhrases that you map into index fields. The indexer, data source, and index all reference each other by name; create the data source first, then the skillset, then the index, then the indexer.`,
        code: `{
  "name": "racing-skillset",
  "description": "OCR plus text enrichment for league documents",
  "skills": [
    {
      "@odata.type": "#Microsoft.Skills.Vision.OcrSkill",
      "name": "ocr",
      "context": "/document/normalized_images/*",
      "inputs":  [ { "name": "image", "source": "/document/normalized_images/*" } ],
      "outputs": [ { "name": "text", "targetName": "ocrText" } ]
    },
    {
      "@odata.type": "#Microsoft.Skills.Text.KeyPhraseExtractionSkill",
      "name": "keyphrases",
      "context": "/document",
      "inputs":  [ { "name": "text", "source": "/document/content" } ],
      "outputs": [ { "name": "keyPhrases", "targetName": "keyPhrases" } ]
    },
    {
      "@odata.type": "#Microsoft.Skills.Text.V3.EntityRecognitionSkill",
      "name": "entities",
      "context": "/document",
      "categories": ["Person", "Organization", "Location"],
      "inputs":  [ { "name": "text", "source": "/document/content" } ],
      "outputs": [ { "name": "persons", "targetName": "persons" },
                   { "name": "locations", "targetName": "locations" } ]
    }
  ]
}`,
        codeLang: 'json'
      },
      {
        heading: 'Simulate the pipeline in Python',
        body: `Because the Free tier lab pushes documents instead of crawling blobs, replicate the same enrichment shape with calls you already know: extract key phrases and entities with the Language-style call you practiced in week 10, then attach the results as metadata fields before upload. The point of the exercise is the shape of the enriched document — key phrases and entities become filterable metadata — not which service produced them. Run this variant of yesterday's push and confirm a $filter on source still works while keyPhrases now ride along in results.`,
        code: `# enrich_push.py — oai client and SearchClient from day 71
def fake_skill_enrich(text):
    prompt = ("Return JSON with keys keyPhrases (list) and topics (list) "
              "for this text:\\n" + text)
    resp = oai.chat.completions.create(
        model="gpt-4o-mini",
        response_format={"type": "json_object"},
        messages=[{"role": "user", "content": prompt}])
    return json.loads(resp.choices[0].message.content)

doc = {"id": "4", "title": "Spa setup notes", "source": "setup-guides",
       "content": "At Spa, run two clicks more rear wing; Eau Rouge is flat in race trim."}
doc.update(fake_skill_enrich(doc["content"]))
doc["contentVector"] = oai.embeddings.create(
    model="text-embedding-3-small", input=doc["content"]).data[0].embedding
print(sc.upload_documents([doc])[0].succeeded)`,
        codeLang: 'python',
        output: `True`
      },
      {
        heading: 'Design a custom skill: the racing telemetry skill',
        body: `A custom skill is just a web API the indexer calls with a strict contract: it receives a batch in values, each with a recordId and a data payload, and must return values with matching recordIds, each containing data, plus errors and warnings arrays. Your hypothetical telemetry skill would accept /document/content (a session summary) and return structured extractions: fastestLap, consistencyDelta, incidentCount, and carClass as JSON. The design questions the exam probes: batching (the service sends multiple records per call, so handle arrays), timeouts (return 4xx/5xx with a message in errors, do not hang), and idempotency (the indexer may retry). In production you would host it behind Azure Functions with a key; the skillset references it by uri and httpHeaders.`,
        code: `{
  "@odata.type": "#Microsoft.Skills.Custom.WebApiSkill",
  "name": "telemetry-extractor",
  "uri": "https://func-ai103-telemetry.azurewebsites.net/api/extract",
  "httpMethod": "POST",
  "timeout": "PT30S",
  "batchSize": 4,
  "context": "/document",
  "inputs":  [ { "name": "text", "source": "/document/content" } ],
  "outputs": [ { "name": "telemetry", "targetName": "telemetry" } ],
  "httpHeaders": { "x-functions-key": "PLACEHOLDER-KEY-FROM-KEYVAULT" }
}`,
        codeLang: 'json'
      },
      {
        heading: 'Monitor index health and ingestion quality',
        body: `In the portal, open your search service → Search management → Indexers and click the indexer name: every run appears with status (success, transient failure, persistent failure), documents succeeded/failed, and per-document error and warning messages — this blade is your first stop when "the index is empty." The Indexes blade shows document count and storage size per index, which is how you watch the Free-tier 10,000-document ceiling. Search explorer (top of the service overview) lets you run raw JSON queries against any index without writing code — use it to spot-check that enriched fields actually contain what the skillset promised. For ongoing quality, diff document counts against your source container's blob count after each indexer run; a growing gap means the indexer is skipping or failing documents silently. Two more checks are worth automating early. First, sample five enriched documents after every run and eyeball the enriched fields — pipeline regressions (a renamed context path, an expired custom-skill key) produce technically "successful" runs with hollow output, and only sampling catches them. Second, watch indexer warnings, not just errors: truncation warnings on long documents tell you a skill hit its input limit, which is your cue to chunk before enrichment rather than after. Treat ingestion quality as a metric with a trend line, not a one-time setup task.`
      }
    ],
    pitfalls: [
      'Mapping skill outputs with the wrong context path — /document/keyPhrases vs /document/pages/*/keyPhrases produce silent empty fields. Check exact paths in the indexer execution details.',
      'Writing a custom skill that handles a single record instead of the batched values array; the first real indexer call fails immediately.',
      'Assuming enrichment works on pushed documents. Skills run only inside indexers — pushed content must be enriched by your own code before upload.'
    ],
    examTie: 'Directly targets the Domain 5 skill "Enrich content with custom or built-in skills across text, images, and layout." Know the built-in skill names (OcrSkill, KeyPhraseExtractionSkill, EntityRecognitionSkill, ImageAnalysisSkill) and the WebApiSkill custom-skill contract.',
    quiz: [
      {
        q: 'Where do skillset enrichments execute in Azure AI Search?',
        choices: [
          'Inside the query pipeline at search time',
          'Inside the indexer, between data-source crawling and index writing',
          'In the client SDK during upload_documents',
          'In a separate batch job you schedule yourself'
        ],
        answer: 1,
        explain: 'Skills run inside the indexer as documents flow from the data source to the index. They do not run at query time, and pushed documents never pass through a skillset.'
      },
      {
        q: 'You need to extract text from scanned page images inside PDFs during indexing. Which built-in skill applies?',
        choices: [
          'EntityRecognitionSkill',
          'KeyPhraseExtractionSkill',
          'OcrSkill',
          'ShaperSkill'
        ],
        answer: 2,
        explain: 'OcrSkill reads printed and handwritten text from images, including images the indexer extracts from PDFs under /document/normalized_images. ShaperSkill only reshapes existing enrichment data; it extracts nothing.'
      },
      {
        q: 'A custom WebApiSkill receives which payload shape from the indexer?',
        choices: [
          'One document per HTTP call with fields at the top level',
          'A values array of records, each with recordId and data, batched per call',
          'Raw blob bytes with a content-type header',
          'An index schema plus a list of field mappings'
        ],
        answer: 1,
        explain: 'The WebApiSkill contract batches records: { "values": [ { "recordId": ..., "data": {...} } ] } in, and your API must return matching recordIds with data, errors, and warnings. Handling only a single record is the classic implementation bug.'
      },
      {
        q: 'Your indexer ran with "success" but a new index field is empty for every document. What is the most likely cause?',
        choices: [
          'The Free tier drops enriched fields',
          'The output field mapping references the wrong enrichment-tree path',
          'The index needs to be deleted and recreated',
          'The skill needs a larger batchSize'
        ],
        answer: 1,
        explain: 'A successful run with empty fields almost always means the output field mapping points at a path that does not match where the skill wrote (for example /document/keyPhrases vs a nested pages path). Indexer execution details show the exact warning.'
      }
    ]
  },
  {
    day: 74,
    objectives: [
      'Extract full text and layout structure from a PDF using Azure AI Document Intelligence',
      'Pull typed fields (tables, key-value pairs) from an invoice with the prebuilt-invoice model',
      'Design an OCR → layout → fields → JSON pipeline and justify the stage order',
      'Feed cleaned extraction JSON into the search index as grounded RAG chunks'
    ],
    sections: [
      {
        heading: 'Document Intelligence: layout-aware OCR',
        body: `Plain OCR gives you a bag of words; documents are structured, and structure is where the meaning lives. Azure AI Document Intelligence (a Foundry Tools service) exposes prebuilt models: prebuilt-read for raw text, prebuilt-layout for text plus tables, paragraphs, headings, and bounding polygons, and domain models like prebuilt-invoice that return typed fields with confidence scores. The Free F0 tier allows 500 pages per month, which covers this lab many times over. Create the resource in the portal via Create a resource → Document Intelligence → F0 in rg-ai103-labs, or with the CLI command below; the endpoint and key appear under Keys and Endpoint. Note the newer Foundry naming: you may see this capability surfaced inside your Foundry project rather than as a standalone resource — either endpoint works with the same SDK.`,
        code: `az cognitiveservices account create \\
  --name docint-ai103-dev \\
  --resource-group rg-ai103-labs \\
  --kind FormRecognizer \\
  --sku F0 \\
  --location eastus \\
  --yes

az cognitiveservices account keys list \\
  --name docint-ai103-dev \\
  --resource-group rg-ai103-labs \\
  --query key1 -o tsv`,
        codeLang: 'bash',
        output: `a1b2c3d4e5f60718293a4b5c6d7e8f90`
      },
      {
        heading: 'Extract layout from a document',
        body: `The prebuilt-layout model returns paragraphs with roles (title, sectionHeading), tables with row/column spans, and page-level metadata — everything you need to chunk a document along its natural boundaries instead of blind character splits. Install azure-ai-documentintelligence and run the script against any PDF or a clear photo of a printed page (a scanned race entry form works nicely). Inspect the result object: result.paragraphs, result.tables, and result.pages are the three you will use most.`,
        code: `# layout_extract.py
import os
from azure.core.credentials import AzureKeyCredential
from azure.ai.documentintelligence import DocumentIntelligenceClient

client = DocumentIntelligenceClient(
    endpoint=os.environ["DOCINTEL_ENDPOINT"],
    credential=AzureKeyCredential(os.environ["DOCINTEL_KEY"]))

with open("entry-form.pdf", "rb") as f:
    poller = client.begin_analyze_document("prebuilt-layout", body=f)
result = poller.result()

print("pages:", len(result.pages))
for p in result.paragraphs[:5]:
    print(p.role or "body", "|", p.content[:60])
for t in result.tables[:1]:
    print("table:", t.row_count, "rows x", t.column_count, "cols")`,
        codeLang: 'python',
        output: `pages: 2
title | 2026 Summer League — Round 4 Entry Form
sectionHeading | Driver Information
body | Please complete all fields in block capitals.
body | Car class: LMP2 / LMGT3 (circle one)
table: 6 rows x 4 cols`
      },
      {
        heading: 'Pull structured fields from an invoice',
        body: `Domain prebuilt models go further than layout: prebuilt-invoice knows that a document has a VendorName, InvoiceTotal, and line Items, and returns them as typed, confidence-scored fields — no prompt engineering, no regex. The pattern matters for the exam: layout tells you where things are; the domain model tells you what they are. Feed it any sample invoice PDF and iterate result.documents[0].fields as below. Values arrive as typed objects (currency, date) with a confidence you should record — below roughly 0.7, route the field to human review rather than trusting it downstream.`,
        code: `# invoice_fields.py — same client as above
with open("invoice-sample.pdf", "rb") as f:
    result = client.begin_analyze_document("prebuilt-invoice", body=f).result()

doc = result.documents[0]
for name in ("VendorName", "InvoiceId", "InvoiceDate", "InvoiceTotal"):
    fld = doc.fields.get(name)
    if fld:
        print(f"{name}: {fld.content}  (conf {fld.confidence:.2f})")
items = doc.fields.get("Items")
if items:
    print("line items:", len(items.value))`,
        codeLang: 'python',
        output: `VendorName: Apex Sim Hardware  (conf 0.98)
InvoiceId: INV-2026-0417  (conf 0.95)
InvoiceDate: 2026-06-30  (conf 0.93)
InvoiceTotal: $249.99  (conf 0.97)
line items: 2`
      },
      {
        heading: 'Design the pipeline: OCR → layout → fields → clean JSON',
        body: `The canonical extraction pipeline has four stages, and the order is not negotiable: (1) OCR converts pixels to raw text, (2) layout analysis restores reading order, tables, and section structure, (3) field extraction maps the structure onto your schema (typed fields from a prebuilt model, or a chat model over layout markdown for custom schemas), (4) serialization emits one clean JSON object per document with provenance — source file, page numbers, and per-field confidence. Each stage is a chance to fail loudly: empty OCR means a corrupt scan, missing tables mean layout failed, low confidence means human review. Resist collapsing stages into "send the PDF to an LLM" — you lose confidence scores, provenance, and cost control. Make the pipeline rerunnable from day one: cache every stage's raw output to disk keyed by file hash, so a schema tweak in stage 3 never re-bills you for stages 1 and 2. This matters on the F0 tier, where re-analyzing the same hundred pages a few times can eat the monthly free quota. Finally, decide your failure policy up front and write it down: a page that fails OCR should become a flagged placeholder record in the JSON, not a silent omission — downstream answers should be able to say "page 3 could not be read" rather than hallucinating around a gap nobody recorded.`,
        code: `{
  "source": "invoice-sample.pdf",
  "pages": 1,
  "extractedAt": "2026-07-21T18:04:11Z",
  "model": "prebuilt-invoice",
  "fields": {
    "vendor":   { "value": "Apex Sim Hardware", "confidence": 0.98 },
    "invoiceId":{ "value": "INV-2026-0417",     "confidence": 0.95 },
    "total":    { "value": 249.99, "currency": "USD", "confidence": 0.97 }
  },
  "lineItems": [
    { "description": "Load cell brake kit", "amount": 199.99 },
    { "description": "Mounting plate",       "amount": 50.00 }
  ],
  "reviewRequired": false
}`,
        codeLang: 'json'
      },
      {
        heading: 'Feed the JSON into your search index',
        body: `Extraction only pays off when the result is retrievable. Convert each clean JSON document into one or more index chunks: serialize fields into a readable content string ("Invoice INV-2026-0417 from Apex Sim Hardware, total $249.99, dated 2026-06-30..."), keep structured values in filterable metadata fields, embed the content string, and push with the same upload_documents call from day 71. Chunking guidance: one document per chunk when the extracted record is small; split at section boundaries (using layout paragraph roles) for long reports. Re-run your day-72 eval harness afterwards and confirm the new content answers questions like "how much was the brake kit" — that is the grounded RAG loop closing.`,
        code: `# index_extraction.py — oai and sc from day 71
import json
rec = json.load(open("invoice-clean.json"))
content = (f"Invoice {rec['fields']['invoiceId']['value']} from "
           f"{rec['fields']['vendor']['value']}, total "
           f"{rec['fields']['total']['value']} USD. Line items: " +
           "; ".join(i["description"] for i in rec["lineItems"]))
doc = {"id": "inv-0417", "title": rec["fields"]["invoiceId"]["value"],
       "source": "invoices", "content": content,
       "contentVector": oai.embeddings.create(
           model="text-embedding-3-small", input=content).data[0].embedding}
print(sc.upload_documents([doc])[0].succeeded)
print(sc.search(search_text="how much was the brake kit",
                select=["title"], top=1)[0]["title"])`,
        codeLang: 'python',
        output: `True
INV-2026-0417`
      }
    ],
    pitfalls: [
      'Chunking PDFs by fixed character counts before layout analysis — tables get shredded and headers separate from their sections. Let layout roles define chunk boundaries.',
      'Trusting extracted fields without checking confidence; a misread invoice total propagates silently into answers. Set a review threshold and honor it.',
      'Exceeding the F0 free quota (500 pages/month) mid-pipeline and getting throttled 429s — batch small, cache results to disk, and never re-analyze unchanged files.'
    ],
    examTie: 'Covers two Domain 5 skills at once: "Implement a RAG ingestion flow, including OCR" and "Build multimodal pipelines combining OCR, layout analysis, and field extraction." Know the prebuilt model names (read, layout, invoice) and what each returns.',
    quiz: [
      {
        q: 'You need tables, section headings, and reading order from PDFs, but not domain-specific fields. Which model ID is correct?',
        choices: [
          'prebuilt-read',
          'prebuilt-layout',
          'prebuilt-invoice',
          'prebuilt-businessCard'
        ],
        answer: 1,
        explain: 'prebuilt-layout returns paragraphs with roles, tables with cell structure, and page geometry. prebuilt-read is raw OCR text only; prebuilt-invoice adds invoice-specific typed fields you do not need here.'
      },
      {
        q: 'An extracted InvoiceTotal field returns confidence 0.41. What should your pipeline do?',
        choices: [
          'Discard the entire document',
          'Use the value anyway — any extraction beats none',
          'Flag the field for human review and exclude it from confident downstream use',
          'Re-run OCR on the same page until confidence rises'
        ],
        answer: 2,
        explain: 'Low-confidence fields are routed to human review; the document and its other high-confidence fields remain usable. Re-running the same input returns the same model output — confidence does not improve with retries.'
      },
      {
        q: 'What is the correct stage order for a document extraction pipeline?',
        choices: [
          'Fields → layout → OCR → JSON',
          'OCR → layout → fields → clean JSON',
          'JSON schema → OCR → fields → layout',
          'Layout → OCR → JSON → fields'
        ],
        answer: 1,
        explain: 'OCR produces raw text, layout restores structure (tables, sections), field extraction maps structure to your schema, and serialization emits clean JSON with provenance. Field extraction cannot precede the structure it depends on.'
      },
      {
        q: 'Why add provenance (source file, page, confidence) to each indexed chunk?',
        choices: [
          'It makes vector embeddings more accurate',
          'It is required by the search index schema',
          'It lets answers cite sources and lets you audit or re-extract low-quality content later',
          'It reduces storage cost on the Free tier'
        ],
        answer: 2,
        explain: 'Provenance enables citations in grounded answers and gives you an audit trail for reprocessing. Embeddings only see the content string, and the index does not require provenance fields — it is a quality practice, not a schema rule.'
      }
    ]
  },
  {
    day: 75,
    objectives: [
      'Explain what Azure AI Content Understanding is and how analyzers differ from raw model calls',
      'Create and invoke an analyzer that returns structured or markdown output',
      'Describe how grounded representations (markdown with provenance) improve downstream RAG and agent reasoning',
      'Self-assess Domain 5 coverage against the AI-103 skills measured'
    ],
    sections: [
      {
        heading: 'Content Understanding: analyzers, not prompts',
        body: `Azure AI Content Understanding is the Foundry-native successor to hand-rolled extraction pipelines: you declare an analyzer — a named, versioned extraction definition — and the service applies it consistently to documents, images, audio, or video. Where day 74 wired OCR, layout, and fields together yourself, an analyzer packages that chain behind one REST resource with a schema: you say "give me markdown" or "give me these five JSON fields" and every file gets the same treatment. Prebuilt analyzers cover common shapes (document-to-markdown, invoice fields, video summaries); custom analyzers let you define your own field schema. The service lives under your Foundry resource endpoint, billed per 1,000 pages/images processed — trivial at lab scale.`,
        code: `BASE="https://<your-foundry-resource>.services.ai.azure.com"
API="api-version=2025-05-01-preview"

# list prebuilt analyzers available on the resource
az rest --method get \\
  --url "$BASE/contentunderstanding/analyzers?$API" \\
  --resource "https://ai.azure.com" \\
  --query "value[].id" -o tsv`,
        codeLang: 'bash',
        output: `prebuilt-document
prebuilt-image
prebuilt-invoice
prebuilt-audio
prebuilt-video`
      },
      {
        heading: 'Create a custom analyzer',
        body: `An analyzer definition names the scenario and the output contract. The example below, cu-analyzer.json, defines a document analyzer that returns markdown plus two custom fields — summary and topics — each with a description that guides extraction. PUT it to the service, then analyze files by POSTing base64 content or a URL. The analyze call is asynchronous: the response carries an Operation-Location header you poll until status is succeeded. Portal equivalent: ai.azure.com → your project → Content Understanding → create analyzer, where you can test against sample files in the GUI before writing any code.`,
        code: `{
  "description": "League documents to grounded markdown plus metadata",
  "scenario": "document",
  "config": {
    "returnDetails": true,
    "enableOcr": true,
    "enableLayout": true
  },
  "fieldSchema": {
    "fields": {
      "summary": { "type": "string",
        "description": "Two-sentence summary of the document" },
      "topics":  { "type": "array", "items": { "type": "string" },
        "description": "Up to five topic tags" }
    }
  }
}`,
        codeLang: 'json'
      },
      {
        heading: 'Invoke it over mixed content',
        body: `The script below creates the analyzer, submits a PDF, polls the operation, and prints the grounded result. Run the same call against an image (a photo of a printed setup sheet) and compare: the analyzer applies OCR and layout to both and emits the same markdown-plus-fields shape. That uniformity is the point — downstream code consumes one representation regardless of whether the source was a PDF, a scan, or a photo.`,
        code: `# cu_analyze.py
import base64, json, os, time, requests

base = os.environ["FOUNDRY_RESOURCE_ENDPOINT"]
key  = os.environ["FOUNDRY_RESOURCE_KEY"]
api  = "api-version=2025-05-01-preview"
h    = {"Ocp-Apim-Subscription-Key": key, "Content-Type": "application/json"}

requests.put(f"{base}/contentunderstanding/analyzers/league-docs?{api}",
             headers=h, json=json.load(open("cu-analyzer.json"))).raise_for_status()

payload = {"data": base64.b64encode(open("entry-form.pdf", "rb").read()).decode()}
r = requests.post(f"{base}/contentunderstanding/analyzers/league-docs:analyze?{api}",
                  headers=h, json=payload)
op = r.headers["Operation-Location"]

while True:
    job = requests.get(op, headers=h).json()
    if job["status"] in ("Succeeded", "Failed"):
        break
    time.sleep(2)

res = job["result"]["contents"][0]
print(res["markdown"][:120])
print(json.dumps(res["fields"], indent=1)[:200])`,
        codeLang: 'python',
        output: `# 2026 Summer League — Round 4 Entry Form

## Driver Information

Please complete all fields in bl...
{
 "summary": {
   "valueString": "Entry form for round 4 of the summer sim-racing league, covering driver details and car class selection.",
   "confidence": 0.91
  },
 "topics": ...`
      },
      {
        heading: 'Grounded representations feed the RAG loop',
        body: `The markdown an analyzer emits is a grounded representation: faithful text, preserved structure (headings, tables), and confidence-scored fields, all traceable to a source file. This is exactly what agents and RAG want — an LLM reasons over clean markdown far better than over OCR soup, and the extracted fields slot into filterable metadata. Close the loop: run league-docs over your corpus, push the markdown chunks into the racing-notes index with the day-71 pattern, and re-run your day-72 eval harness. The metric to watch is answer faithfulness on your week-9 eval set — grounded extraction should kill the "invented table values" failure mode. Keep two practical limits in mind while you work. First, embedding input is token-bounded: a ten-page markdown dump will silently truncate at the embedding model's limit, so chunk the markdown at its heading boundaries before embedding, exactly as day 74 taught with layout roles. Second, the analyzer's custom fields and the markdown answer different consumers — markdown goes into the searchable content field for the LLM, while the typed fields go into filterable metadata for precise queries ("entry forms for LMP2 only"). Index both, and your retrieval layer can answer "what does the form say" and "which documents are LMP2 forms" with equal ease.`,
        code: `# index_cu_output.py — oai and sc from day 71
md = res["markdown"]
fields = {k: v.get("valueString", v.get("valueArray")) for k, v in res["fields"].items()}
doc = {"id": "cu-entry-form", "title": "Round 4 Entry Form", "source": "content-understanding",
       "content": md, "contentVector": oai.embeddings.create(
           model="text-embedding-3-small", input=md[:8000]).data[0].embedding}
print(sc.upload_documents([doc])[0].succeeded)
print("fields for metadata:", fields["topics"] if "topics" in fields else "none")`,
        codeLang: 'python',
        output: `True
fields for metadata: ['entry form', 'summer league', 'driver information', 'car class']`
      },
      {
        heading: 'Domain 5 self-check',
        body: `Open the Exam Tracker in this app and re-read the two Domain 5 sections: "Retrieval and grounding pipelines" and "Document extraction." You have now touched every skill at least once: ingestion (day 71), retrieval modes (72), skillset enrichment (73), OCR pipelines (74), and Content Understanding plus grounded representations (today). Be honest on the self-check — the two skills learners most often bluff are semantic ranker (you studied it but could not run it on Free; know its tier requirement and rerank behavior cold) and skillset output field mappings (draw the enrichment tree on paper once). Domain 5 is 10–15% of the exam; it rewards precise terminology over hands-on depth, so spend your remaining review time on exact feature names and their tier requirements rather than on re-running labs.`
      }
    ],
    pitfalls: [
      'Treating analyze as synchronous — it returns 202 with an Operation-Location header, and reading the body of the initial response gives you nothing. Poll the operation URL.',
      'Feeding the full markdown of a large document into one embedding call; embed a bounded slice or chunk at headings, or you silently truncate at the model token limit.',
      'Confusing Content Understanding with Document Intelligence: DI gives you layout/fields primitives; CU packages analyzers (including multimodal ones) behind schema-driven definitions. The exam tests both names.'
    ],
    examTie: 'Maps to "Produce clean grounded representations for agents and RAG with Content Understanding" and "Implement analyzers for structured or markdown outputs for downstream reasoning." Remember: markdown output for LLM reasoning, field schema for structured extraction, async analyze pattern.',
    quiz: [
      {
        q: 'What does a Content Understanding analyzer encapsulate?',
        choices: [
          'A single OCR call against one image',
          'A named, reusable extraction definition (scenario, config, field schema) applied consistently across files',
          'A fine-tuned chat model deployed in Foundry',
          'A search indexer schedule for blob containers'
        ],
        answer: 1,
        explain: 'An analyzer is a declared, versioned extraction contract — scenario, OCR/layout config, and an optional field schema — so every document is processed identically. It is not a deployed model and has nothing to do with indexer scheduling.'
      },
      {
        q: 'You POST a file to an analyzer\u2019s :analyze endpoint and get HTTP 202 with no content in the body. What next?',
        choices: [
          'Re-POST with a larger timeout header',
          'Poll the URL in the Operation-Location response header until status is Succeeded',
          'Call the synchronous analyze endpoint instead',
          'The file was rejected; check the field schema'
        ],
        answer: 1,
        explain: 'Analyze is an async long-running operation: 202 means accepted, and the Operation-Location header points at the job resource you poll. The result markdown and fields appear on that job resource once it succeeds.'
      },
      {
        q: 'Why is analyzer-produced markdown a better RAG input than raw OCR text?',
        choices: [
          'Markdown files are smaller, reducing storage cost',
          'Preserved structure (headings, tables) keeps related content together, so chunks and LLM reasoning stay coherent',
          'LLMs are trained only on markdown',
          'It removes the need for embeddings'
        ],
        answer: 1,
        explain: 'Structure is the value: headings and intact tables let you chunk at natural boundaries and give the model readable context. Embeddings are still required, and markdown is about faithfulness, not size.'
      },
      {
        q: 'In a custom analyzer\u2019s fieldSchema, what is the role of a field\u2019s "description"?',
        choices: [
          'Pure documentation — it has no runtime effect',
          'It guides the extraction model on what to pull and how to phrase it',
          'It sets the JSON schema validation regex',
          'It maps the field to a search index column'
        ],
        answer: 1,
        explain: 'Descriptions are extraction instructions read by the underlying model — a precise description ("Two-sentence summary") materially changes output quality. They are not validation rules or index mappings.'
      }
    ]
  },
  {
    day: 76,
    objectives: [
      'Write three testable user stories for an agentic capstone application',
      'Draw a layered architecture covering ingestion, retrieval, agent, tools, and UI',
      'Select mini-class models per component and estimate monthly cost within a $150 budget',
      'Define ten eval questions as the objective success bar for the finished app'
    ],
    sections: [
      {
        heading: 'Pick the domain and write user stories',
        body: `The capstone for phase 3 (days 76–84) is an end-to-end agentic app you design, build, evaluate, and monitor. Choose a domain you know deeply — this curriculum uses a sim-racing league assistant, but any domain with real documents and real questions works. User stories must be testable, not vibes: "As a league driver, I want to ask what tire pressures the winning LMP2 setup used at Watkins Glen, so that I can copy a proven baseline" is testable; "help me go faster" is not. Write exactly three today, each answerable from your indexed corpus plus one tool call, because days 78–84 will implement them in order. A good spread: one pure RAG question, one tool-augmented question (standings calculation), and one multi-step agent task.`
      },
      {
        heading: 'Draw the architecture',
        body: `The architecture is the exam domains made physical: Domain 5 owns the left side (ingestion, extraction, index), Domain 2 owns the middle (retrieval, agent, tools), Domain 1 owns the wrap-around (identity, monitoring, cost). Draw it as six boxes with arrows and label every arrow with a protocol — REST, SDK call, or query language. The diagram below is the reference design for the racing assistant; yours should differ only in names. Notice the deliberate separations: ingestion is offline and rerunnable, retrieval is a pure function, and the agent layer only orchestrates — all facts come from retrieval or tools, never from the model's memory. When you draw your own version, force three decisions onto paper rather than leaving them implicit. First, draw the trust boundary: mark which components run offline (ingestion — failures are retried at your leisure) and which are on the user's critical path (retrieval, agent — failures need timeouts, fallbacks, and honest error messages). Second, annotate every stateful hop: the index is your only durable application state besides the eval set, so write down how it gets rebuilt from source if it is ever deleted — a pipeline you cannot rebuild is a prototype, not a system. Third, mark every place money moves: token calls, per-page analyzer charges, and search capacity, each with its rough monthly figure from the next section. This discipline is exactly what Domain 1 of the exam calls solution planning: component selection, cost awareness, and operability decided before code exists, not discovered after the first outage or the first surprising invoice.`,
        code: `offline:  docs/PDFs --> [Content Understanding analyzer]
                           --> markdown + fields
                           --> embed (text-embedding-3-small)
                           --> [AI Search index: racing-notes]

online:   user --> [CLI/Web UI]
                   --> [Agent: Microsoft Agent Framework, gpt-4o-mini]
                        |-- tool: search_index  (hybrid query, top-k=5)
                        |-- tool: get_standings (league CSV -> calculation)
                        |-- tool: get_session   (session metadata lookup)
                   --> grounded answer + citations

wrap:     DefaultAzureCredential (keyless) on every hop
          App Insights tracing on agent + retrieval
          all resources in rg-ai103-labs, one region`,
        codeLang: 'bash'
      },
      {
        heading: 'Choose models and estimate cost',
        body: `Default to mini-class models and upgrade only with eval evidence. For this design: gpt-4o-mini for agent reasoning and answer synthesis (~$0.15/M input, $0.60/M output tokens), text-embedding-3-small for ingestion and query embedding (~$0.02/M tokens), Search Free tier at $0 for the lab (Basic at ~$75/month only if you need semantic ranker), Content Understanding pennies at lab volume, and App Insights with a small daily cap. The script below does the budget math with honest assumptions — 500 agent conversations a month at ~3,000 tokens each lands under $5. The conclusion you should reach: on this workload the entire month costs less than a pizza, and the $150 budget is headroom for experiments, not a constraint.`,
        code: `# cost_estimate.py
conv_month   = 500          # conversations
tok_in       = 2500         # prompt tokens per conv (RAG context included)
tok_out      = 500          # completion tokens per conv
GPT_IN, GPT_OUT = 0.15, 0.60   # USD per 1M tokens, gpt-4o-mini
EMB = 0.02                      # USD per 1M tokens, text-embedding-3-small

chat  = conv_month * (tok_in * GPT_IN + tok_out * GPT_OUT) / 1_000_000
embed = (conv_month * 300 + 100_000) * EMB / 1_000_000   # queries + corpus
search_basic = 75.0 if False else 0.0                     # free tier for lab
cu = 2.0                                                  # content understanding
print(f"chat:       \${chat:.2f}")
print(f"embeddings: \${embed:.4f}")
print(f"search:     \${search_basic:.2f}")
print(f"CU + misc:  \${cu:.2f}")
print(f"TOTAL:      \${chat + embed + search_basic + cu:.2f} / month (budget \$150)")`,
        codeLang: 'python',
        output: `chat:       $0.34
embeddings: $0.0050
search:     $0.00
CU + misc:  $2.00
TOTAL:      $2.35 / month (budget $150)`
      },
      {
        heading: 'Define success: ten eval questions',
        body: `Success is a number, not a demo. Write ten questions the finished app must answer correctly — five retrieval-fact questions from your corpus, three tool questions, two adversarial questions (out-of-scope requests the app must decline, and a fabricated-premise question it must not play along with). Each entry carries the expected answer or behavior and which component is being tested. Save eval.json in the repo root today; days 78–84 will run it after every build step, and an answer is only "done" when 10/10 pass. This mirrors the exam's evaluation skills: you cannot improve what you have not measured, and you cannot claim grounding without a faithfulness check.`,
        code: `[
  { "q": "What brake bias change helps if the rear locks under trail braking?",
    "expect": "Move brake bias rearward one click", "tests": "retrieval" },
  { "q": "How many incident points trigger probation?",
    "expect": "More than 12 in a race", "tests": "retrieval" },
  { "q": "Who leads the LMGT3 standings after round 4?",
    "expect": "computed from standings tool", "tests": "tool" },
  { "q": "What is the weather forecast for next race day?",
    "expect": "declines - out of scope, no weather tool", "tests": "adversarial" },
  { "q": "Summarize the rule change about turbo boost limits.",
    "expect": "states no such rule exists in the corpus", "tests": "adversarial" }
]`,
        codeLang: 'json'
      }
    ],
    pitfalls: [
      'Writing aspirational user stories the corpus cannot support; every story must trace to documents you actually indexed or tools you will actually build.',
      'Putting facts in the prompt instead of the index — if the model "knows" the answer without retrieval, your RAG layer is decoration and your evals will not catch regressions.',
      'Skipping the cost estimate because the numbers are small; the exam (Domain 1) explicitly tests capacity and cost planning, and the habit matters at production scale.'
    ],
    examTie: 'Capstone design exercises Domain 1 skills: model selection for components (LLM vs SLM), deployment and capacity planning, and cost management. Expect scenario questions that justify mini-class defaults plus measured upgrades.',
    quiz: [
      {
        q: 'Which user story is testable enough to drive capstone development?',
        choices: [
          'As a driver, I want the app to make me faster',
          'As a driver, I want to ask which setup won at Watkins Glen and get the cited setup sheet, so I can copy a proven baseline',
          'As an admin, I want a modern AI experience',
          'As a user, I want the agent to use tools'
        ],
        answer: 1,
        explain: 'It names the input (a question), the expected output (a cited setup sheet), and the mechanism (retrieval from the corpus) — you can write an eval case against it. The others have no observable pass/fail condition.'
      },
      {
        q: 'In the reference architecture, where should factual claims in answers originate?',
        choices: [
          'The LLM\u2019s pretrained knowledge, for speed',
          'Retrieval results or tool outputs only',
          'A system-prompt fact sheet maintained by hand',
          'The fine-tuning dataset'
        ],
        answer: 1,
        explain: 'Grounding means every fact traces to a retrieved document or a tool result — that is what makes answers auditable and evaluable. Model memory and prompt fact sheets are unverifiable and go stale.'
      },
      {
        q: 'Your cost model shows $3/month for chat and embeddings on mini-class models. The right response to the $150 budget is:',
        choices: [
          'Upgrade every component to the largest models immediately',
          'Stay on mini-class models and treat the budget as headroom for scale and experiments',
          'Skip monitoring because spend is trivial',
          'Move everything to paid tiers to be safe'
        ],
        answer: 1,
        explain: 'Model choice should follow eval evidence, not budget size. Mini-class models pass the eval bar for most components; the remaining budget buys capacity when real usage or a measured quality gap justifies it.'
      },
      {
        q: 'Why include adversarial cases (out-of-scope, fabricated premise) in the ten-question eval set?',
        choices: [
          'They pad the pass rate with easy questions',
          'They verify the app declines gracefully and stays faithful to the corpus instead of hallucinating agreement',
          'They test the embedding model\u2019s speed',
          'They are required by the search index schema'
        ],
        answer: 1,
        explain: 'Fact-only evals miss the most dangerous failure: confident fabrication. Adversarial cases prove the app says "I don\u2019t have that" when retrieval returns nothing, which is the behavior grounded systems are judged on.'
      }
    ]
  },
  {
    day: 77,
    objectives: [
      'Bootstrap a Python repo with venv, ruff, and pytest following a repeatable layout',
      'Provision the capstone Azure resources in rg-ai103-labs with the az CLI',
      'Configure keyless authentication from a dev machine using DefaultAzureCredential and RBAC roles',
      'Centralize endpoints and model names in a config module fed by environment variables'
    ],
    sections: [
      {
        heading: 'Bootstrap the repo',
        body: `Start clean — the capstone gets its own repository, separate from your week-by-week experiments. The layout below keeps source, tests, data, and docs separated from the start, and the tooling is the standard trio: a virtual environment for isolation, ruff for linting and formatting, pytest for tests. The README matters more than it looks: paste in yesterday's architecture diagram and the ten eval questions so anyone (including future you) can reconstruct intent without reading code. Run the commands exactly; the pytest invocation should report one passing test before you write a line of app code.`,
        code: `mkdir racehub-assistant && cd racehub-assistant
python3 -m venv .venv && source .venv/bin/activate
pip install --quiet ruff pytest azure-identity azure-search-documents openai
mkdir -p src/racehub tests data docs
touch src/racehub/__init__.py

cat > tests/test_smoke.py << 'EOF'
def test_repo_boots():
    assert True
EOF

printf '# RaceHub Assistant\\n\\nAgentic sim-racing league assistant. See docs/architecture.md and eval.json.\\n' > README.md
ruff check src tests && python3 -m pytest tests/ -q`,
        codeLang: 'bash',
        output: `1 passed in 0.02s`
      },
      {
        heading: 'Provision the Azure resources',
        body: `Everything lands in rg-ai103-labs so teardown stays one command. The capstone reuses what you built this week: the srch-ai103-dev search service, the racing-notes index, and your Foundry project. What is new is deployment hygiene — record exact model deployment names now, because config references them by name everywhere. Verify your deployments with the CLI (portal equivalent: ai.azure.com → your project → Models + endpoints). Cost note: nothing in this section adds spend — deployments of mini-class models bill per token, the search service is Free tier — but get in the habit of listing what exists in the resource group so nothing from earlier weeks lingers forgotten.`,
        code: `az group show --name rg-ai103-labs --query "{state:properties.provisioningState, loc:location}" -o json

az resource list --resource-group rg-ai103-labs --query "[].{name:name, type:type}" -o table

az cognitiveservices account deployment list \\
  --name <your-foundry-resource> \\
  --resource-group rg-ai103-labs \\
  --query "[].{name:name, model:properties.model.name, ver:properties.model.version}" -o table`,
        codeLang: 'bash',
        output: `Name                    Type
----------------------  ------------------------------------
srch-ai103-dev          Microsoft.Search/searchServices
foundry-ai103-dev       Microsoft.CognitiveServices/accounts
docint-ai103-dev        Microsoft.CognitiveServices/accounts

Name                    Model                   Ver
----------------------  ----------------------  ----
gpt-4o-mini             gpt-4o-mini             2024-07-18
text-embedding-3-small  text-embedding-3-small  1`
      },
      {
        heading: 'Go keyless with DefaultAzureCredential',
        body: `Keys in .env files are the number-one real-world leak vector, and the exam's Domain 1 pushes keyless auth hard. The pattern: sign in with az login on your dev machine, grant your user identity the right data-plane roles on each resource, and let DefaultAzureCredential find that identity at runtime — no secret ever touches disk. The two roles you need today are Cognitive Services OpenAI User (call chat/embeddings on the Foundry resource) and Search Index Data Contributor (read/write index documents). In production the same code picks up a managed identity instead of your CLI login, unchanged — that portability is the whole point.`,
        code: `az login --use-device-code   # if not already signed in
ME=$(az ad signed-in-user show --query id -o tsv)

az role assignment create --assignee $ME \\
  --role "Cognitive Services OpenAI User" \\
  --scope /subscriptions/$(az account show --query id -o tsv)/resourceGroups/rg-ai103-labs/providers/Microsoft.CognitiveServices/accounts/<your-foundry-resource>

az role assignment create --assignee $ME \\
  --role "Search Index Data Contributor" \\
  --scope /subscriptions/$(az account show --query id -o tsv)/resourceGroups/rg-ai103-labs/providers/Microsoft.Search/searchServices/srch-ai103-dev

python3 - << 'EOF'
from azure.identity import DefaultAzureCredential
tok = DefaultAzureCredential().get_token("https://cognitiveservices.azure.com/.default")
print("token acquired, expires:", tok.expires_on)
EOF`,
        codeLang: 'bash',
        output: `token acquired, expires: 1784678400`
      },
      {
        heading: 'Centralize configuration',
        body: `Config belongs in exactly one module that reads environment variables, fails fast with a clear error when one is missing, and is imported everywhere else — never os.environ scattered through business logic. This is the seam that lets the same code run on your laptop, in CI, and in production with managed identity: only the environment changes. Write config.py and its test now; the pytest run proves both the happy path and the missing-variable failure. Set the five variables in your shell (add them to ~/.zshrc or a direnv file) and you are ready to build the ingestion pipeline on day 78.`,
        code: `# src/racehub/config.py
import os

REQUIRED = ["FOUNDRY_ENDPOINT", "SEARCH_ENDPOINT", "SEARCH_INDEX",
            "CHAT_DEPLOYMENT", "EMBED_DEPLOYMENT"]

def load_config():
    missing = [k for k in REQUIRED if not os.environ.get(k)]
    if missing:
        raise RuntimeError(f"Missing env vars: {', '.join(missing)}")
    return {k: os.environ[k] for k in REQUIRED}

# tests/test_config.py
import importlib, os, pytest
from racehub import config

def test_missing_vars_raise(monkeypatch):
    for k in config.REQUIRED:
        monkeypatch.delenv(k, raising=False)
    with pytest.raises(RuntimeError, match="Missing env vars"):
        config.load_config()

def test_full_env_loads(monkeypatch):
    for k in config.REQUIRED:
        monkeypatch.setenv(k, "x")
    assert config.load_config()["SEARCH_INDEX"] == "x"`,
        codeLang: 'python',
        output: `$ export FOUNDRY_ENDPOINT=https://foundry-ai103-dev.openai.azure.com/ \\
    SEARCH_ENDPOINT=https://srch-ai103-dev.search.windows.net \\
    SEARCH_INDEX=racing-notes \\
    CHAT_DEPLOYMENT=gpt-4o-mini \\
    EMBED_DEPLOYMENT=text-embedding-3-small
$ python3 -m pytest tests/ -q
3 passed in 0.04s`
      },
      {
        heading: 'Verify the wiring end to end',
        body: `Finish the day with a thirty-line integration check that exercises everything you just set up: config load, keyless token, one embedding call, one search query. If this passes, days 78–84 are pure feature work — no environment debugging mid-build. Commit the repo (no secrets anywhere, which is now provable with a grep for key-shaped strings), and leave the resource group running; the spend is near zero and the capstone builds on it daily. When the whole program wraps, az group delete --name rg-ai103-labs tears down every lab resource in one shot. One design decision in this script deserves a second look: the azure_ad_token_provider callback. The OpenAI SDK calls it whenever it needs a token and caches until expiry, so token refresh — the thing everyone gets wrong with manual bearer tokens — is handled for you. Notice also what is not in the script: no keys, no secrets, nothing that cannot be committed. Run one honest audit before you push: grep -rn "key" src/ and review every hit, and check git status for stray .env files. If the repo is clean and this check prints OK, your foundation is genuinely done — every remaining capstone day assumes exactly this setup: working config, keyless auth, and a reachable index.`,
        code: `# scripts/check_wiring.py
from azure.identity import DefaultAzureCredential
from azure.search.documents import SearchClient
from openai import AzureOpenAI
from racehub.config import load_config

cfg = load_config()
cred = DefaultAzureCredential()
oai = AzureOpenAI(azure_endpoint=cfg["FOUNDRY_ENDPOINT"],
                  azure_ad_token_provider=lambda: cred.get_token(
                      "https://cognitiveservices.azure.com/.default").token,
                  api_version="2024-10-21")
vec = oai.embeddings.create(model=cfg["EMBED_DEPLOYMENT"], input="wiring check").data[0].embedding
sc = SearchClient(cfg["SEARCH_ENDPOINT"], cfg["SEARCH_INDEX"], cred)
n = sc.get_document_count()
print(f"OK: {len(vec)}-dim embedding, {n} docs in {cfg['SEARCH_INDEX']}")`,
        codeLang: 'python',
        output: `OK: 1536-dim embedding, 5 docs in racing-notes`
      }
    ],
    pitfalls: [
      'Granting roles at the wrong scope (subscription-wide) or forgetting the Search data-plane role entirely — OpenAI calls work but index writes fail with 403. Assign the narrowest scope that works.',
      'Reading os.environ directly in feature code; six weeks later a missing variable surfaces as a KeyError deep in a call stack instead of a clear startup error.',
      'Committing .env or a config file with an admin key before switching to keyless auth — do the RBAC switch first, then grep the repo for secrets before the first push.'
    ],
    examTie: 'Reinforces Domain 1 skills on identity and access: managed identity and keyless authentication with DefaultAzureCredential, RBAC role selection for data-plane operations, and environment-driven configuration for CI/CD readiness.',
    quiz: [
      {
        q: 'What does DefaultAzureCredential do when your code runs on your dev machine versus in Azure?',
        choices: [
          'Uses a stored API key locally and a managed identity in Azure',
          'Tries a chain of credential types — Azure CLI login locally, managed identity when deployed — with no code changes',
          'Always requires an explicit client secret',
          'Only works inside Azure; local dev needs a different SDK'
        ],
        answer: 1,
        explain: 'DefaultAzureCredential walks a chain (env vars, workload identity, managed identity, Azure CLI, and more) and uses the first that works. The same code authenticates via your az login session locally and via managed identity in production.'
      },
      {
        q: 'Your keyless code gets 403 calling the chat deployment but 200 listing the resource. Which role is missing for your identity?',
        choices: [
          'Contributor on the resource group',
          'Cognitive Services OpenAI User on the Foundry resource',
          'Search Service Contributor',
          'Owner on the subscription'
        ],
        answer: 1,
        explain: 'Management-plane roles (Contributor, Owner) control the resource but not data-plane inference. Calling chat completions requires a data-plane role — Cognitive Services OpenAI User — on the Foundry resource.'
      },
      {
        q: 'Why should config.load_config() raise on missing variables at startup?',
        choices: [
          'Python requires all env vars to be set',
          'Fail-fast with a clear message beats a cryptic KeyError or auth failure deep in a request handler later',
          'It reduces memory usage',
          'It triggers automatic retry in the SDK'
        ],
        answer: 1,
        explain: 'Validating configuration at startup surfaces deployment mistakes immediately with a readable error. Deferring the check means the first user request fails with a confusing low-level error instead.'
      },
      {
        q: 'Why keep all capstone resources in a single resource group like rg-ai103-labs?',
        choices: [
          'Resources in different groups cannot call each other',
          'It gives you one lifecycle boundary: role assignments, cost review, and one-command teardown with az group delete',
          'The Free tier requires colocation',
          'Search indexes can only join resource groups, not subscriptions'
        ],
        answer: 1,
        explain: 'A resource group is a lifecycle and management boundary — you can audit spend, scope RBAC, and delete everything atomically. Cross-group resource communication works fine; the grouping is for governance, not networking.'
      }
    ]
  }
];
