# backend/job_scraper/linkedin_scraper.py
"""
Scraper for LinkedIn Jobs
Note: LinkedIn has strict anti-scraping measures. This scraper uses their 
public job search page which doesn't require authentication.
"""
import aiohttp
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from urllib.parse import urlencode, quote_plus
from bs4 import BeautifulSoup
import re
import json
from .base_scraper import BaseScraper, Job


class LinkedInScraper(BaseScraper):
    """Scraper for LinkedIn Jobs (public listings)"""
    
    # Use LinkedIn's public job search (no auth required)
    BASE_URL = "https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search"
    
    def __init__(self):
        super().__init__()
        self.source_name = "linkedin"
    
    async def search(
        self,
        keywords: str,
        location: str = "",
        job_type: str = "",
        date_posted: str = "",
        **kwargs
    ) -> List[Job]:
        """Search LinkedIn for jobs"""
        
        jobs = []
        
        # Build query parameters
        params = {
            "keywords": keywords,
            "location": location if location else "Norway",
            "geoId": "103819153",  # Norway's LinkedIn geoId
            "trk": "public_jobs_jobs-search-bar_search-submit",
            "start": 0,
        }
        
        # Date filter
        if date_posted == "24h":
            params["f_TPR"] = "r86400"  # Past 24 hours
        elif date_posted == "7d":
            params["f_TPR"] = "r604800"  # Past week
        elif date_posted == "30d":
            params["f_TPR"] = "r2592000"  # Past month
        
        # Job type
        if job_type == "full-time":
            params["f_JT"] = "F"
        elif job_type == "part-time":
            params["f_JT"] = "P"
        elif job_type == "contract":
            params["f_JT"] = "C"
        elif job_type == "internship":
            params["f_JT"] = "I"
        
        try:
            timeout = aiohttp.ClientTimeout(total=30)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                url = f"{self.BASE_URL}?{urlencode(params)}"
                
                headers = {
                    "Accept": "text/html,application/xhtml+xml",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                    "Accept-Language": "en-US,en;q=0.9,nb;q=0.8",
                }
                
                async with session.get(url, headers=headers) as response:
                    if response.status != 200:
                        print(f"[LINKEDIN] Request returned status {response.status}")
                        # Try alternative URL
                        return await self._search_alternative(session, keywords, location)
                    
                    html = await response.text()
                    jobs = self._parse_search_results(html)
                    print(f"[LINKEDIN] Found {len(jobs)} jobs")
        
        except asyncio.TimeoutError:
            print("[LINKEDIN] Request timed out")
        except aiohttp.ClientError as e:
            print(f"[LINKEDIN] Connection error: {e}")
        except Exception as e:
            print(f"[LINKEDIN] Error: {e}")
        
        return jobs
    
    async def _search_alternative(self, session: aiohttp.ClientSession, keywords: str, location: str) -> List[Job]:
        """Try alternative LinkedIn job search URL"""
        jobs = []
        
        try:
            # Alternative public search URL
            alt_url = f"https://www.linkedin.com/jobs/search/?keywords={quote_plus(keywords)}&location={quote_plus(location or 'Norway')}"
            
            headers = {
                "Accept": "text/html",
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            }
            
            async with session.get(alt_url, headers=headers) as response:
                if response.status == 200:
                    html = await response.text()
                    jobs = self._parse_search_results(html)
        except Exception as e:
            print(f"[LINKEDIN] Alternative search failed: {e}")
        
        return jobs
    
    def _parse_search_results(self, html: str) -> List[Job]:
        """Parse search results from LinkedIn HTML"""
        jobs = []
        
        try:
            soup = BeautifulSoup(html, 'html.parser')
            
            # LinkedIn job cards
            job_cards = soup.find_all('div', {'class': re.compile(r'base-card|job-search-card')})
            
            if not job_cards:
                # Try alternative selectors
                job_cards = soup.find_all('li', {'class': re.compile(r'jobs-search')})
            
            if not job_cards:
                # Look for job result items
                job_cards = soup.select('.jobs-search__results-list > li')
            
            for card in job_cards[:50]:
                try:
                    job = self._parse_job_card(card)
                    if job:
                        jobs.append(job)
                except Exception as e:
                    print(f"[LINKEDIN] Error parsing card: {e}")
                    continue
        
        except Exception as e:
            print(f"[LINKEDIN] Error parsing HTML: {e}")
        
        return jobs
    
    def _parse_job_card(self, card) -> Optional[Job]:
        """Parse a single job card from LinkedIn"""
        
        try:
            # Find link
            link = card.find('a', {'class': re.compile(r'base-card__full-link|job-card')})
            if not link:
                link = card.find('a', href=re.compile(r'/jobs/view/'))
            
            if not link:
                return None
            
            url = link.get('href', '')
            if not url:
                return None
            
            # Clean up URL (remove tracking params)
            if '?' in url:
                url = url.split('?')[0]
            
            # Title
            title_elem = card.find(['h3', 'h4', 'span'], {'class': re.compile(r'base-search-card__title|job-title')})
            title = title_elem.get_text(strip=True) if title_elem else "Unknown Position"
            
            # Company
            company_elem = card.find(['h4', 'a', 'span'], {'class': re.compile(r'base-search-card__subtitle|company-name')})
            company = company_elem.get_text(strip=True) if company_elem else "Unknown Company"
            
            # Location
            location_elem = card.find(['span'], {'class': re.compile(r'job-search-card__location|job-location')})
            location = location_elem.get_text(strip=True) if location_elem else "Norway"
            
            # Date
            date_elem = card.find(['time'], {'class': re.compile(r'job-search-card__listdate')})
            if date_elem:
                posted_date = date_elem.get('datetime', '') or self._parse_linkedin_date(date_elem.get_text(strip=True))
            else:
                posted_date = datetime.now().isoformat()
            
            if not title or title == "Unknown Position":
                return None
            
            return Job(
                id=Job.generate_id(url),
                title=self._clean_text(title)[:200],
                company=self._clean_text(company)[:100],
                location=self._clean_text(location)[:100],
                description="Click to view full job description on LinkedIn",
                url=url,
                source=self.source_name,
                postedDate=posted_date,
                salary=None,
                jobType=None
            )
        
        except Exception as e:
            print(f"[LINKEDIN] Error creating job: {e}")
            return None
    
    def _parse_linkedin_date(self, date_text: str) -> str:
        """Parse LinkedIn's relative date format"""
        date_text = date_text.lower()
        now = datetime.now()
        
        def extract_number(text: str) -> int:
            match = re.search(r'\d+', text)
            return int(match.group()) if match else 1
        
        try:
            if "hour" in date_text or "time" in date_text:
                return now.isoformat()
            elif "day" in date_text or "dag" in date_text:
                days = extract_number(date_text)
                return (now - timedelta(days=days)).isoformat()
            elif "week" in date_text or "uke" in date_text:
                weeks = extract_number(date_text)
                return (now - timedelta(weeks=weeks)).isoformat()
            elif "month" in date_text or "måned" in date_text:
                months = extract_number(date_text)
                return (now - timedelta(days=months*30)).isoformat()
        except:
            pass
        
        return now.isoformat()
