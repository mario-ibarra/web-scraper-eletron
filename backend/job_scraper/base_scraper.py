# backend/job_scraper/base_scraper.py
"""Base class for job scrapers"""
from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from dataclasses import dataclass, asdict
from datetime import datetime
import hashlib


@dataclass
class Job:
    """Represents a job posting"""
    id: str
    title: str
    company: str
    location: str
    description: str
    url: str
    source: str
    postedDate: str
    salary: Optional[str] = None
    jobType: Optional[str] = None
    
    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)
    
    @staticmethod
    def generate_id(url: str) -> str:
        """Generate a unique ID from URL"""
        return hashlib.md5(url.encode()).hexdigest()[:12]


class BaseScraper(ABC):
    """Abstract base class for job scrapers"""
    
    def __init__(self):
        self.source_name = "unknown"
    
    @abstractmethod
    async def search(
        self,
        keywords: str,
        location: str = "",
        job_type: str = "",
        date_posted: str = "",
        **kwargs
    ) -> List[Job]:
        """
        Search for jobs with the given criteria
        
        Args:
            keywords: Search keywords (e.g., "AI Engineer")
            location: Location filter (e.g., "Oslo", "Norge")
            job_type: Job type filter (e.g., "full-time", "contract")
            date_posted: Date filter (e.g., "24h", "7d", "30d")
            
        Returns:
            List of Job objects
        """
        pass
    
    def _parse_date(self, date_str: str) -> str:
        """Parse date string to ISO format"""
        if not date_str:
            return datetime.now().isoformat()
        
        try:
            # Try common Norwegian date formats
            for fmt in ["%d.%m.%Y", "%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y"]:
                try:
                    dt = datetime.strptime(date_str.strip(), fmt)
                    return dt.isoformat()
                except ValueError:
                    continue
            
            # If "i dag" (today) or similar
            if "dag" in date_str.lower():
                return datetime.now().isoformat()
            if "går" in date_str.lower():  # i går = yesterday
                return (datetime.now().replace(hour=0, minute=0, second=0) 
                       - timedelta(days=1)).isoformat()
            
            return datetime.now().isoformat()
        except:
            return datetime.now().isoformat()
    
    def _clean_text(self, text: str) -> str:
        """Clean and normalize text"""
        if not text:
            return ""
        # Remove extra whitespace
        return " ".join(text.split())
