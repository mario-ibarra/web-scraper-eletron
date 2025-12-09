# backend/job_scraper/jobbnorge_scraper.py
"""
Scraper for Jobbnorge.no - Norwegian public sector job portal
"""
import aiohttp
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from urllib.parse import urlencode, quote_plus
from bs4 import BeautifulSoup
import re
from .base_scraper import BaseScraper, Job


class JobbnorgeScraper(BaseScraper):
    """Scraper for Jobbnorge.no"""
    
    BASE_URL = "https://www.jobbnorge.no/ledige-stillinger"
    
    def __init__(self):
        super().__init__()
        self.source_name = "jobbnorge"
    
    async def search(
        self,
        keywords: str,
        location: str = "",
        job_type: str = "",
        date_posted: str = "",
        **kwargs
    ) -> List[Job]:
        """Search Jobbnorge for jobs"""
        
        jobs = []
        
        # Build search URL
        search_url = f"{self.BASE_URL}?q={quote_plus(keywords)}"
        
        if location and location.lower() not in ["norge", "norway", ""]:
            search_url += f"&location={quote_plus(location)}"
        
        try:
            timeout = aiohttp.ClientTimeout(total=30)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                headers = {
                    "Accept": "text/html,application/xhtml+xml",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                    "Accept-Language": "nb-NO,nb;q=0.9,no;q=0.8",
                }
                
                async with session.get(search_url, headers=headers) as response:
                    if response.status != 200:
                        print(f"[JOBBNORGE] Request returned status {response.status}")
                        return jobs
                    
                    html = await response.text()
                    jobs = self._parse_search_results(html)
                    print(f"[JOBBNORGE] Found {len(jobs)} jobs")
        
        except asyncio.TimeoutError:
            print("[JOBBNORGE] Request timed out")
        except aiohttp.ClientError as e:
            print(f"[JOBBNORGE] Connection error: {e}")
        except Exception as e:
            print(f"[JOBBNORGE] Error: {e}")
        
        return jobs
    
    def _parse_search_results(self, html: str) -> List[Job]:
        """Parse search results from Jobbnorge HTML"""
        jobs = []
        
        try:
            soup = BeautifulSoup(html, 'html.parser')
            
            # Jobbnorge job listings
            job_cards = soup.find_all('div', {'class': re.compile(r'job-listing|vacancy')})
            
            if not job_cards:
                # Try finding links to job pages
                job_cards = soup.find_all('a', href=re.compile(r'/ledige-stillinger/'))
            
            if not job_cards:
                # Alternative: find all article or li elements that might be jobs
                job_cards = soup.select('.search-results li, .job-list li, article.job')
            
            for card in job_cards[:50]:
                try:
                    job = self._parse_job_card(card)
                    if job:
                        jobs.append(job)
                except Exception as e:
                    print(f"[JOBBNORGE] Error parsing card: {e}")
                    continue
        
        except Exception as e:
            print(f"[JOBBNORGE] Error parsing HTML: {e}")
        
        return jobs
    
    def _parse_job_card(self, card) -> Optional[Job]:
        """Parse a single job card from Jobbnorge"""
        
        try:
            # Find link
            link = card.find('a', href=True) if card.name != 'a' else card
            if not link:
                return None
            
            href = link.get('href', '')
            
            # Build full URL
            if href.startswith('/'):
                url = f"https://www.jobbnorge.no{href}"
            elif href.startswith('http'):
                url = href
            else:
                return None
            
            # Must be a job listing URL
            if '/ledige-stillinger/' not in url and '/job/' not in url:
                return None
            
            # Title
            title_elem = card.find(['h2', 'h3', 'span'], {'class': re.compile(r'title|heading')})
            if not title_elem:
                title_elem = link
            title = title_elem.get_text(strip=True) if title_elem else ""
            
            # Company/Employer
            company_elem = card.find(['span', 'div', 'p'], {'class': re.compile(r'employer|company|org')})
            company = company_elem.get_text(strip=True) if company_elem else "Public Sector"
            
            # Location
            location_elem = card.find(['span', 'div'], {'class': re.compile(r'location|place|sted')})
            location = location_elem.get_text(strip=True) if location_elem else "Norway"
            
            # Date
            date_elem = card.find(['time', 'span'], {'class': re.compile(r'date|deadline|frist')})
            if date_elem:
                posted_date = date_elem.get('datetime', '') or date_elem.get_text(strip=True)
                posted_date = self._parse_date(posted_date)
            else:
                posted_date = datetime.now().isoformat()
            
            # Description snippet
            desc_elem = card.find(['p', 'div'], {'class': re.compile(r'description|excerpt|summary')})
            description = desc_elem.get_text(strip=True) if desc_elem else "Click to view full job description"
            
            if not title:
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
            print(f"[JOBBNORGE] Error creating job: {e}")
            return None
