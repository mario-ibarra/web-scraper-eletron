# backend/job_scraper/service.py
"""
Job Scraper Service - Coordinates scraping across multiple sources
"""
import asyncio
from typing import List, Dict, Any, Callable, Optional
from .base_scraper import Job
from .nav_scraper import NAVScraper
from .finn_scraper import FinnScraper
from .linkedin_scraper import LinkedInScraper
from .jobbnorge_scraper import JobbnorgeScraper


class JobScraperService:
    """Service to coordinate job scraping across multiple sources"""
    
    def __init__(self):
        self.scrapers = {
            'nav': NAVScraper(),
            'finn': FinnScraper(),
            'linkedin': LinkedInScraper(),
            'jobbnorge': JobbnorgeScraper(),
        }
        self.progress_callback: Optional[Callable[[Dict[str, Any]], None]] = None
    
    def set_progress_callback(self, callback: Callable[[Dict[str, Any]], None]):
        """Set callback for progress updates"""
        self.progress_callback = callback
    
    async def search(
        self,
        keywords: str,
        location: str = "Norge",
        sources: Optional[List[str]] = None,
        job_type: str = "",
        date_posted: str = "",
    ) -> Dict[str, Any]:
        """
        Search for jobs across selected sources
        
        Args:
            keywords: Search keywords
            location: Location filter
            sources: List of source IDs to search (e.g., ['nav', 'finn'])
            job_type: Job type filter
            date_posted: Date filter
            
        Returns:
            Dict with 'success', 'jobs', and optionally 'error'
        """
        
        if not sources:
            sources = ['nav']  # Default to NAV only
        
        # Filter to valid sources
        valid_sources = [s for s in sources if s in self.scrapers]
        
        if not valid_sources:
            return {
                'success': False,
                'error': 'No valid job sources selected',
                'jobs': []
            }
        
        all_jobs: List[Job] = []
        errors: List[str] = []
        
        print(f"[JobScraperService] Searching {len(valid_sources)} sources for: {keywords}")
        
        for i, source_id in enumerate(valid_sources):
            # Send progress update
            if self.progress_callback:
                self.progress_callback({
                    'current': i,
                    'total': len(valid_sources),
                    'source': self.scrapers[source_id].source_name.upper()
                })
            
            try:
                scraper = self.scrapers[source_id]
                print(f"[JobScraperService] Searching {source_id}...")
                
                jobs = await scraper.search(
                    keywords=keywords,
                    location=location,
                    job_type=job_type,
                    date_posted=date_posted
                )
                
                all_jobs.extend(jobs)
                print(f"[JobScraperService] {source_id} returned {len(jobs)} jobs")
                
            except Exception as e:
                error_msg = f"{source_id}: {str(e)}"
                print(f"[JobScraperService] Error with {source_id}: {e}")
                errors.append(error_msg)
        
        # Final progress update
        if self.progress_callback:
            self.progress_callback({
                'current': len(valid_sources),
                'total': len(valid_sources),
                'source': 'Complete'
            })
        
        # Remove duplicates based on URL
        seen_urls = set()
        unique_jobs = []
        for job in all_jobs:
            if job.url not in seen_urls:
                seen_urls.add(job.url)
                unique_jobs.append(job)
        
        # Sort by date (newest first)
        unique_jobs.sort(key=lambda j: j.postedDate, reverse=True)
        
        print(f"[JobScraperService] Total unique jobs: {len(unique_jobs)}")
        
        return {
            'success': True,
            'jobs': [job.to_dict() for job in unique_jobs],
            'errors': errors if errors else None,
            'sources_searched': valid_sources,
            'total_found': len(unique_jobs)
        }
    
    def search_sync(
        self,
        keywords: str,
        location: str = "Norge",
        sources: Optional[List[str]] = None,
        job_type: str = "",
        date_posted: str = "",
    ) -> Dict[str, Any]:
        """Synchronous wrapper for search"""
        
        # Create new event loop for this thread
        try:
            loop = asyncio.get_event_loop()
        except RuntimeError:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
        
        return loop.run_until_complete(
            self.search(
                keywords=keywords,
                location=location,
                sources=sources,
                job_type=job_type,
                date_posted=date_posted
            )
        )


# Singleton instance
_service_instance = None

def get_job_scraper_service() -> JobScraperService:
    """Get or create singleton JobScraperService instance"""
    global _service_instance
    if _service_instance is None:
        _service_instance = JobScraperService()
    return _service_instance
