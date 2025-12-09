# backend/job_scraper/nav_scraper.py
"""
Scraper for Arbeidsplassen (NAV) - Official Norwegian job portal
Uses their public API which is well-documented and reliable
API Docs: https://arbeidsplassen.nav.no/api
"""
import aiohttp
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from urllib.parse import urlencode
from .base_scraper import BaseScraper, Job


class NAVScraper(BaseScraper):
    """Scraper for Arbeidsplassen (NAV) using their public API"""
    
    BASE_URL = "https://arbeidsplassen.nav.no/public-feed/api/v1/ads"
    
    def __init__(self):
        super().__init__()
        self.source_name = "nav"
    
    async def search(
        self,
        keywords: str,
        location: str = "",
        job_type: str = "",
        date_posted: str = "",
        **kwargs
    ) -> List[Job]:
        """Search NAV's job portal"""
        
        jobs = []
        
        # Build query parameters
        params = {
            "q": keywords,
            "size": 50,  # Max results per page
        }
        
        # Add location filter if provided
        if location and location.lower() != "norge":
            # NAV uses municipal codes, but we can search by name
            params["municipal"] = location
        
        # Add date filter
        if date_posted:
            published_after = self._get_date_filter(date_posted)
            if published_after:
                params["published"] = f"[{published_after} TO *]"
        
        try:
            timeout = aiohttp.ClientTimeout(total=30)
            async with aiohttp.ClientSession(timeout=timeout) as session:
                url = f"{self.BASE_URL}?{urlencode(params)}"
                
                headers = {
                    "Accept": "application/json",
                    "User-Agent": "JobScraper/1.0 (Educational/Personal Use)"
                }
                
                async with session.get(url, headers=headers) as response:
                    if response.status != 200:
                        print(f"[NAV] API returned status {response.status}")
                        return jobs
                    
                    data = await response.json()
                    
                    # Parse results
                    content = data.get("content", [])
                    print(f"[NAV] Found {len(content)} jobs")
                    
                    for item in content:
                        try:
                            job = self._parse_job(item)
                            if job:
                                jobs.append(job)
                        except Exception as e:
                            print(f"[NAV] Error parsing job: {e}")
                            continue
        
        except asyncio.TimeoutError:
            print("[NAV] Request timed out")
        except aiohttp.ClientError as e:
            print(f"[NAV] Connection error: {e}")
        except Exception as e:
            print(f"[NAV] Error: {e}")
        
        return jobs
    
    def _parse_job(self, item: Dict[str, Any]) -> Optional[Job]:
        """Parse a job from NAV API response"""
        
        try:
            # Extract basic info
            uuid = item.get("uuid", "")
            title = item.get("title", "Unknown Position")
            
            # Employer info
            employer = item.get("employer", {})
            company = employer.get("name", "Unknown Company")
            
            # Location
            workplace = item.get("workLocations", [{}])
            if workplace:
                location = workplace[0].get("municipal", "") or workplace[0].get("county", "Norway")
            else:
                location = "Norway"
            
            # Description
            description = item.get("description", "")
            if not description:
                description = item.get("jobDescription", "No description available")
            
            # Clean up HTML in description
            description = self._clean_html(description)
            
            # URL
            url = f"https://arbeidsplassen.nav.no/stillinger/stilling/{uuid}"
            
            # Date
            published = item.get("published", "")
            posted_date = self._parse_nav_date(published)
            
            # Job type (extent)
            extent = item.get("extent", "")
            job_type = self._map_job_type(extent)
            
            # Salary (if available)
            salary = None
            
            return Job(
                id=Job.generate_id(url),
                title=self._clean_text(title),
                company=self._clean_text(company),
                location=self._clean_text(location),
                description=self._clean_text(description[:1000]),  # Truncate long descriptions
                url=url,
                source=self.source_name,
                postedDate=posted_date,
                salary=salary,
                jobType=job_type
            )
        except Exception as e:
            print(f"[NAV] Error creating job object: {e}")
            return None
    
    def _parse_nav_date(self, date_str: str) -> str:
        """Parse NAV's date format (ISO 8601)"""
        if not date_str:
            return datetime.now().isoformat()
        
        try:
            # NAV uses ISO format: 2024-01-15T10:30:00
            if "T" in date_str:
                date_str = date_str.split("T")[0]
            dt = datetime.fromisoformat(date_str.replace("Z", ""))
            return dt.isoformat()
        except:
            return datetime.now().isoformat()
    
    def _get_date_filter(self, date_posted: str) -> Optional[str]:
        """Convert date filter to NAV API format"""
        now = datetime.now()
        
        if date_posted == "24h":
            delta = timedelta(days=1)
        elif date_posted == "7d":
            delta = timedelta(days=7)
        elif date_posted == "30d":
            delta = timedelta(days=30)
        else:
            return None
        
        return (now - delta).strftime("%Y-%m-%d")
    
    def _map_job_type(self, extent: str) -> Optional[str]:
        """Map NAV extent values to standard job types"""
        extent_lower = extent.lower() if extent else ""
        
        if "heltid" in extent_lower or "full" in extent_lower:
            return "full-time"
        elif "deltid" in extent_lower or "part" in extent_lower:
            return "part-time"
        elif "vikar" in extent_lower or "temp" in extent_lower:
            return "contract"
        elif "lærling" in extent_lower or "trainee" in extent_lower:
            return "internship"
        
        return None
    
    def _clean_html(self, text: str) -> str:
        """Remove HTML tags from text"""
        import re
        if not text:
            return ""
        # Remove HTML tags
        clean = re.sub(r'<[^>]+>', ' ', text)
        # Remove extra whitespace
        clean = ' '.join(clean.split())
        return clean
