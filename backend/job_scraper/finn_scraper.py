# backend/job_scraper/finn_scraper.py
"""
Scraper for Finn.no - Norway's largest online marketplace
Uses web scraping since they don't have a public job API
"""
import aiohttp
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from urllib.parse import urlencode, quote_plus
from bs4 import BeautifulSoup
import re
from .base_scraper import BaseScraper, Job


class FinnScraper(BaseScraper):
    """Scraper for Finn.no jobs section"""
    
    BASE_URL = "https://www.finn.no/job/fulltime/search.html"
    
    def __init__(self):
        super().__init__()
        self.source_name = "finn"
    
    async def search(
        self,
        keywords: str,
        location: str = "",
        job_type: str = "",
        date_posted: str = "",
        **kwargs
    ) -> List[Job]:
        """Search Finn.no for jobs"""
        
        jobs = []
        
        # Build query parameters
        params = {
            "q": keywords,
            "sort": "RELEVANCE",
        }
        
        # Add location filter
        if location and location.lower() not in ["norge", "norway", ""]:
            # Finn uses location IDs, but we can include in query
            params["q"] = f"{keywords} {location}"
        
        # Date filter (Finn uses "published" parameter)
        if date_posted == "24h":
            params["published"] = "1"
        elif date_posted == "7d":
            params["published"] = "2"  # Last week
        elif date_posted == "30d":
            params["published"] = "3"  # Last month
        
        try:
            timeout = aiohttp.ClientTimeout(total=30)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                url = f"{self.BASE_URL}?{urlencode(params)}"
                
                headers = {
                    "Accept": "text/html,application/xhtml+xml",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                    "Accept-Language": "nb-NO,nb;q=0.9,no;q=0.8,en;q=0.7",
                }
                
                async with session.get(url, headers=headers) as response:
                    if response.status != 200:
                        print(f"[FINN] Request returned status {response.status}")
                        return jobs
                    
                    html = await response.text()
                    jobs = self._parse_search_results(html)
                    print(f"[FINN] Found {len(jobs)} jobs")
        
        except asyncio.TimeoutError:
            print("[FINN] Request timed out")
        except aiohttp.ClientError as e:
            print(f"[FINN] Connection error: {e}")
        except Exception as e:
            print(f"[FINN] Error: {e}")
        
        return jobs
    
    def _parse_search_results(self, html: str) -> List[Job]:
        """Parse search results from Finn.no HTML"""
        jobs = []
        
        try:
            soup = BeautifulSoup(html, 'html.parser')
            
            # Finn uses article tags for job listings
            # Look for job ad containers
            job_cards = soup.find_all('article', {'class': re.compile(r'sf-search-ad|ads__unit')})
            
            if not job_cards:
                # Try alternative selectors
                job_cards = soup.find_all('a', {'class': re.compile(r'ads__unit__link')})
            
            if not job_cards:
                # Another pattern Finn might use
                job_cards = soup.select('[data-testid="job-ad"]')
            
            if not job_cards:
                # Generic search for links containing /job/
                job_links = soup.find_all('a', href=re.compile(r'/job/'))
                job_cards = list(set(job_links))[:50]  # Dedupe and limit
            
            for card in job_cards[:50]:  # Limit to 50 results
                try:
                    job = self._parse_job_card(card)
                    if job:
                        jobs.append(job)
                except Exception as e:
                    print(f"[FINN] Error parsing card: {e}")
                    continue
        
        except Exception as e:
            print(f"[FINN] Error parsing HTML: {e}")
        
        return jobs
    
    def _parse_job_card(self, card) -> Optional[Job]:
        """Parse a single job card from Finn.no"""
        
        try:
            # Try to find the link
            link = card.find('a', href=True) if card.name != 'a' else card
            if not link:
                return None
            
            href = link.get('href', '')
            if '/job/' not in href:
                return None
            
            # Build full URL
            if href.startswith('/'):
                url = f"https://www.finn.no{href}"
            else:
                url = href
            
            # Extract title
            title_elem = card.find(['h2', 'h3', 'span'], {'class': re.compile(r'title|heading|ad-title')})
            if not title_elem:
                title_elem = link
            title = title_elem.get_text(strip=True) if title_elem else "Unknown Position"
            
            # Extract company
            company_elem = card.find(['span', 'div'], {'class': re.compile(r'company|employer|ad-company')})
            company = company_elem.get_text(strip=True) if company_elem else "Unknown Company"
            
            # Extract location
            location_elem = card.find(['span', 'div'], {'class': re.compile(r'location|place|ad-location')})
            location = location_elem.get_text(strip=True) if location_elem else "Norway"
            
            # Extract date
            date_elem = card.find(['time', 'span'], {'class': re.compile(r'date|time|published')})
            if date_elem:
                posted_date = date_elem.get('datetime', '') or date_elem.get_text(strip=True)
                posted_date = self._parse_date(posted_date)
            else:
                posted_date = datetime.now().isoformat()
            
            # Short description (snippet)
            desc_elem = card.find(['p', 'div'], {'class': re.compile(r'description|snippet|text')})
            description = desc_elem.get_text(strip=True) if desc_elem else "Click to view full job description"
            
            # Don't add duplicate or invalid entries
            if not title or title == "Unknown Position" and not company:
                return None
            
            return Job(
                id=Job.generate_id(url),
                title=self._clean_text(title)[:200],
                company=self._clean_text(company)[:100],
                location=self._clean_text(location)[:100],
                description=self._clean_text(description)[:500],
                url=url,
                source=self.source_name,
                postedDate=posted_date,
                salary=None,
                jobType=None
            )
        
        except Exception as e:
            print(f"[FINN] Error creating job object: {e}")
            return None
