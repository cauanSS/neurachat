import httpx

async def search_web(query: str, max_results: int = 5) -> list:
    """Busca usando DuckDuckGo (gratis, sem chave)"""
    try:
        url = "https://api.duckduckgo.com/"
        params = {
            "q": query,
            "format": "json",
            "no_html": 1,
            "skip_disambig": 1
        }
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url, params=params)
            data = resp.json()
            
            results = []
            if data.get("AbstractText"):
                results.append({
                    "title": data.get("Heading", ""),
                    "snippet": data["AbstractText"],
                    "url": data.get("AbstractURL", "")
                })
            
            for r in data.get("RelatedTopics", [])[:max_results]:
                if isinstance(r, dict) and r.get("Text"):
                    results.append({
                        "title": r.get("Text", "")[:100],
                        "snippet": r.get("Text", ""),
                        "url": r.get("FirstURL", "")
                    })
            
            return results[:max_results]
    except Exception as e:
        print(f"Erro busca web: {e}")
        return []