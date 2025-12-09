import React, { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  ArrowPathIcon,
  FunnelIcon,
  ArrowTopRightOnSquareIcon,
  BookmarkIcon,
  TrashIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  source: string;
  postedDate: string;
  salary?: string;
  jobType?: string;
  saved?: boolean;
}

interface SearchFilters {
  keywords: string;
  location: string;
  sources: string[];
  jobType: string;
  datePosted: string;
}

const JOB_SOURCES = [
  { id: 'nav', name: 'Arbeidsplassen (NAV)', description: 'Official Norwegian job portal' },
  { id: 'finn', name: 'Finn.no', description: 'Norway\'s largest marketplace' },
  { id: 'linkedin', name: 'LinkedIn', description: 'Professional network' },
  { id: 'jobbnorge', name: 'Jobbnorge', description: 'Public sector jobs' },
];

const JOB_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
];

const DATE_FILTERS = [
  { value: '', label: 'Any time' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
];

const SUGGESTED_SEARCHES = [
  'AI Engineer',
  'Machine Learning',
  'LLM Developer',
  'Data Scientist',
  'MLOps Engineer',
  'AI Agent Developer',
  'NLP Engineer',
  'Computer Vision',
];

const JobScraperView: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [searchProgress, setSearchProgress] = useState<{ current: number; total: number; source: string } | null>(null);

  const [filters, setFilters] = useState<SearchFilters>({
    keywords: '',
    location: 'Norge',
    sources: ['nav'],
    jobType: '',
    datePosted: '',
  });

  // Load saved jobs from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('savedJobs');
    if (saved) {
      setSavedJobs(JSON.parse(saved));
    }
  }, []);

  // Save jobs to localStorage when savedJobs changes
  useEffect(() => {
    localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
  }, [savedJobs]);

  // Listen for search progress updates
  useEffect(() => {
    if (!window.electronAPI?.onJobSearchProgress) return;
    
    const cleanup = window.electronAPI.onJobSearchProgress((data: { current: number; total: number; source: string }) => {
      setSearchProgress(data);
    });

    return cleanup;
  }, []);

  const handleSearch = async () => {
    if (!filters.keywords.trim()) {
      toast.error('Please enter search keywords');
      return;
    }

    if (filters.sources.length === 0) {
      toast.error('Please select at least one job source');
      return;
    }

    setIsLoading(true);
    setJobs([]);
    setSearchProgress({ current: 0, total: filters.sources.length, source: '' });

    try {
      const result = await window.electronAPI.searchJobs(filters);
      
      if (result.success) {
        // Mark saved jobs
        const jobsWithSavedStatus = result.jobs.map((job: Job) => ({
          ...job,
          saved: savedJobs.some(saved => saved.id === job.id),
        }));
        setJobs(jobsWithSavedStatus);
        toast.success(`Found ${result.jobs.length} jobs`, { icon: '🎯' });
      } else {
        toast.error(result.error || 'Search failed');
      }
    } catch (err) {
      toast.error(`Search error: ${err}`);
    } finally {
      setIsLoading(false);
      setSearchProgress(null);
    }
  };

  const handleToggleSaved = (job: Job) => {
    const isCurrentlySaved = savedJobs.some(saved => saved.id === job.id);
    
    if (isCurrentlySaved) {
      setSavedJobs(prev => prev.filter(saved => saved.id !== job.id));
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, saved: false } : j));
      toast.success('Removed from saved jobs');
    } else {
      setSavedJobs(prev => [...prev, { ...job, saved: true }]);
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, saved: true } : j));
      toast.success('Job saved!', { icon: '⭐' });
    }
  };

  const handleClearSaved = () => {
    if (window.confirm('Are you sure you want to clear all saved jobs?')) {
      setSavedJobs([]);
      setJobs(prev => prev.map(j => ({ ...j, saved: false })));
      toast.success('Cleared all saved jobs');
    }
  };

  const handleSourceToggle = (sourceId: string) => {
    setFilters(prev => ({
      ...prev,
      sources: prev.sources.includes(sourceId)
        ? prev.sources.filter(s => s !== sourceId)
        : [...prev.sources, sourceId],
    }));
  };

  const openJobUrl = (url: string) => {
    window.electronAPI.openExternal(url);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'Unknown date';
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('nb-NO');
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case 'nav': return 'bg-blue-600';
      case 'finn': return 'bg-cyan-600';
      case 'linkedin': return 'bg-blue-700';
      case 'jobbnorge': return 'bg-green-600';
      default: return 'bg-gray-600';
    }
  };

  const displayJobs = showSaved ? savedJobs : jobs;

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Header */}
      <div className="flex-shrink-0 p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-white">Norwegian Job Scraper</h1>
            <p className="text-sm text-gray-400">Search AI/ML positions across Norwegian job sites</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSaved(!showSaved)}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
                showSaved ? 'bg-yellow-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              <BookmarkSolidIcon className="h-4 w-4" />
              Saved ({savedJobs.length})
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex gap-2 mb-3">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={filters.keywords}
              onChange={(e) => setFilters(prev => ({ ...prev, keywords: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search for jobs (e.g., AI Engineer, Machine Learning, LLM)"
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <input
            type="text"
            value={filters.location}
            onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
            placeholder="Location"
            className="w-40 px-4 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
              showFilters ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            <FunnelIcon className="h-5 w-5" />
            Filters
          </button>
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white rounded-md transition-colors"
          >
            {isLoading ? (
              <ArrowPathIcon className="h-5 w-5 animate-spin" />
            ) : (
              <MagnifyingGlassIcon className="h-5 w-5" />
            )}
            Search
          </button>
        </div>

        {/* Suggested Searches */}
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="text-xs text-gray-400">Quick search:</span>
          {SUGGESTED_SEARCHES.map(term => (
            <button
              key={term}
              onClick={() => {
                setFilters(prev => ({ ...prev, keywords: term }));
              }}
              className="text-xs px-2 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded transition-colors"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-gray-800 rounded-md p-4 space-y-4">
            {/* Job Sources */}
            <div>
              <label className="text-sm font-medium text-gray-300 mb-2 block">Job Sources</label>
              <div className="grid grid-cols-2 gap-2">
                {JOB_SOURCES.map(source => (
                  <label
                    key={source.id}
                    className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors ${
                      filters.sources.includes(source.id) ? 'bg-blue-600/20 border border-blue-500' : 'bg-gray-700 border border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={filters.sources.includes(source.id)}
                      onChange={() => handleSourceToggle(source.id)}
                      className="rounded text-blue-500 focus:ring-blue-500"
                    />
                    <div>
                      <div className="text-sm text-white">{source.name}</div>
                      <div className="text-xs text-gray-400">{source.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Job Type & Date */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-300 mb-2 block">Job Type</label>
                <select
                  value={filters.jobType}
                  onChange={(e) => setFilters(prev => ({ ...prev, jobType: e.target.value }))}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {JOB_TYPES.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-300 mb-2 block">Date Posted</label>
                <select
                  value={filters.datePosted}
                  onChange={(e) => setFilters(prev => ({ ...prev, datePosted: e.target.value }))}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {DATE_FILTERS.map(filter => (
                    <option key={filter.value} value={filter.value}>{filter.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {searchProgress && (
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-xs text-gray-400">
              <span>Searching {searchProgress.source || 'job sites'}...</span>
              <span>{searchProgress.current} / {searchProgress.total}</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(searchProgress.current / searchProgress.total) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Results Header */}
      {!showSaved && jobs.length > 0 && (
        <div className="flex-shrink-0 px-4 py-2 bg-gray-800/50 border-b border-gray-700 flex items-center justify-between">
          <span className="text-sm text-gray-400">
            Found {jobs.length} jobs matching "{filters.keywords}"
          </span>
          <div className="flex items-center gap-2 text-xs">
            {['nav', 'finn', 'linkedin', 'jobbnorge'].map(source => {
              const count = jobs.filter(j => j.source === source).length;
              if (count === 0) return null;
              return (
                <span key={source} className={`px-2 py-1 rounded ${getSourceColor(source)} text-white`}>
                  {source}: {count}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Saved Jobs Header */}
      {showSaved && (
        <div className="flex-shrink-0 px-4 py-2 bg-yellow-900/20 border-b border-gray-700 flex items-center justify-between">
          <span className="text-sm text-yellow-400">
            {savedJobs.length} saved job{savedJobs.length !== 1 ? 's' : ''}
          </span>
          {savedJobs.length > 0 && (
            <button
              onClick={handleClearSaved}
              className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
            >
              <TrashIcon className="h-4 w-4" />
              Clear All
            </button>
          )}
        </div>
      )}

      {/* Job List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {displayJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            {showSaved ? (
              <>
                <BookmarkIcon className="h-16 w-16 mb-4 opacity-50" />
                <p className="text-lg">No saved jobs yet</p>
                <p className="text-sm">Search for jobs and save the ones you're interested in</p>
              </>
            ) : isLoading ? (
              <>
                <ArrowPathIcon className="h-16 w-16 mb-4 animate-spin" />
                <p className="text-lg">Searching job sites...</p>
                <p className="text-sm">This may take a moment</p>
              </>
            ) : (
              <>
                <MagnifyingGlassIcon className="h-16 w-16 mb-4 opacity-50" />
                <p className="text-lg">Search for Norwegian job positions</p>
                <p className="text-sm">Enter keywords like "AI Engineer", "Machine Learning", or "LLM Developer"</p>
              </>
            )}
          </div>
        ) : (
          displayJobs.map(job => (
            <div
              key={job.id}
              className="bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors overflow-hidden"
            >
              {/* Job Header */}
              <div 
                className="p-4 cursor-pointer"
                onClick={() => setExpandedJob(expandedJob === job.id ? null : job.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded ${getSourceColor(job.source)} text-white`}>
                        {job.source.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-400">{formatDate(job.postedDate)}</span>
                      {job.jobType && (
                        <span className="text-xs px-2 py-0.5 rounded bg-gray-600 text-gray-300">
                          {job.jobType}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-medium text-white truncate">{job.title}</h3>
                    <p className="text-sm text-gray-400">{job.company} • {job.location}</p>
                    {job.salary && (
                      <p className="text-sm text-green-400 mt-1">{job.salary}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSaved(job);
                      }}
                      className={`p-2 rounded-md transition-colors ${
                        job.saved ? 'text-yellow-400 hover:text-yellow-300' : 'text-gray-400 hover:text-gray-300'
                      }`}
                      title={job.saved ? 'Remove from saved' : 'Save job'}
                    >
                      {job.saved ? (
                        <BookmarkSolidIcon className="h-5 w-5" />
                      ) : (
                        <BookmarkIcon className="h-5 w-5" />
                      )}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openJobUrl(job.url);
                      }}
                      className="p-2 rounded-md text-gray-400 hover:text-blue-400 transition-colors"
                      title="Open in browser"
                    >
                      <ArrowTopRightOnSquareIcon className="h-5 w-5" />
                    </button>
                    {expandedJob === job.id ? (
                      <ChevronUpIcon className="h-5 w-5 text-gray-400" />
                    ) : (
                      <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Description */}
              {expandedJob === job.id && (
                <div className="px-4 pb-4 border-t border-gray-700 pt-3">
                  <p className="text-sm text-gray-300 whitespace-pre-wrap">{job.description}</p>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => openJobUrl(job.url)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm transition-colors"
                    >
                      <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                      View Full Job Posting
                    </button>
                    <button
                      onClick={() => handleToggleSaved(job)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm transition-colors ${
                        job.saved
                          ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                          : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      }`}
                    >
                      {job.saved ? (
                        <>
                          <BookmarkSolidIcon className="h-4 w-4" />
                          Saved
                        </>
                      ) : (
                        <>
                          <BookmarkIcon className="h-4 w-4" />
                          Save Job
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default JobScraperView;
