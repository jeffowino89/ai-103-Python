"""Live lexical query against an existing Azure AI Search index (id/title).
Requires azure-search-documents, azure-identity, az login and scoped RBAC.
See README before running. No resources are provisioned by this script.
"""
import os
import sys
from urllib.parse import urlparse


def main() -> None:
    endpoint = os.environ.get('AZURE_SEARCH_ENDPOINT', '')
    index = os.environ.get('AZURE_SEARCH_INDEX', '')
    if urlparse(endpoint).scheme != 'https' or not index:
        raise SystemExit('Set an HTTPS AZURE_SEARCH_ENDPOINT and AZURE_SEARCH_INDEX first.')
    from azure.identity import DefaultAzureCredential
    from azure.search.documents import SearchClient

    with DefaultAzureCredential() as credential:
        with SearchClient(endpoint, index, credential) as client:
            results = list(client.search(search_text=' '.join(sys.argv[1:]) or '*',
                                         select=['id', 'title'], top=5))
            for result in results:
                print(result['id'], result['title'])
            if not results:
                print('No matching evidence. A downstream agent should not invent an answer.')


if __name__ == '__main__':
    main()
