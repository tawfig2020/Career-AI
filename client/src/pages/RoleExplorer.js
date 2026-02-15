import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getRoles, getDomains, searchRoles, getSearchSuggestions } from '../api';
import {
  Search, Filter, Grid3X3, List, ChevronDown, TrendingUp,
  Zap, ArrowRight, X, Briefcase
} from 'lucide-react';

const demandBadge = {
  'very-high': 'bg-red-100 text-red-700',
  'high': 'bg-orange-100 text-orange-700',
  'moderate': 'bg-yellow-100 text-yellow-700',
  'low': 'bg-gray-100 text-gray-600',
};

const growthBadge = {
  'rapid-growth': 'bg-green-100 text-green-700',
  'growing': 'bg-emerald-100 text-emerald-700',
  'stable': 'bg-blue-100 text-blue-700',
  'declining': 'bg-red-100 text-red-700',
};

export default function RoleExplorer() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [roles, setRoles] = useState([]);
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedDomain, setSelectedDomain] = useState(searchParams.get('domain') || '');
  const [selectedSeniority, setSelectedSeniority] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [suggestions, setSuggestions] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const searchRef = useRef(null);

  const fetchRoles = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (selectedDomain) params.domain = selectedDomain;
      if (selectedSeniority) params.seniority = selectedSeniority;

      let res;
      if (query.trim()) {
        params.q = query.trim();
        res = await searchRoles(params);
      } else {
        res = await getRoles(params);
      }
      setRoles(res.data.roles);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } catch {
      setRoles([]);
    } finally {
      setLoading(false);
    }
  }, [query, selectedDomain, selectedSeniority, page]);

  useEffect(() => {
    getDomains().then(res => setDomains(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  useEffect(() => {
    const params = {};
    if (query) params.q = query;
    if (selectedDomain) params.domain = selectedDomain;
    setSearchParams(params, { replace: true });
  }, [query, selectedDomain, setSearchParams]);

  const handleSearchInput = async (val) => {
    setQuery(val);
    setActiveSuggestionIndex(-1);
    if (val.length >= 2) {
      try {
        const res = await getSearchSuggestions(val);
        setSuggestions(res.data);
      } catch {
        setSuggestions([]);
      }
    } else {
      setSuggestions([]);
    }
  };

  const clearFilters = () => {
    setQuery('');
    setSelectedDomain('');
    setSelectedSeniority('');
    setPage(1);
    setSuggestions([]);
  };

  const selectSuggestion = useCallback((index) => {
    const selected = suggestions[index];
    if (!selected) return;
    setSuggestions([]);
    setActiveSuggestionIndex(-1);
    navigate(`/roles/${selected.slug}`);
  }, [navigate, suggestions]);

  const handleSearchKeyDown = (e) => {
    if (suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev + 1) % suggestions.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      return;
    }
    if (e.key === 'Enter' && activeSuggestionIndex >= 0) {
      e.preventDefault();
      selectSuggestion(activeSuggestionIndex);
      return;
    }
    if (e.key === 'Escape') {
      setSuggestions([]);
      setActiveSuggestionIndex(-1);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSuggestions([]);
        setActiveSuggestionIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Role Explorer</h1>
        <p className="text-gray-600">Discover {total} roles across the AI career landscape</p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1" ref={searchRef}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search roles, skills, domains..."
              value={query}
              onChange={(e) => handleSearchInput(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              aria-label="Search roles"
              aria-autocomplete="list"
              aria-controls="role-search-suggestions"
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {suggestions.length > 0 && (
              <div id="role-search-suggestions" className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                {suggestions.map((s, index) => (
                  <Link
                    key={s.slug}
                    to={`/roles/${s.slug}`}
                    className={`flex items-center gap-3 px-4 py-2.5 text-sm ${
                      activeSuggestionIndex === index ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => {
                      setSuggestions([]);
                      setActiveSuggestionIndex(-1);
                    }}
                  >
                    <Briefcase className="h-4 w-4 text-gray-400" />
                    <div>
                      <div className="font-medium text-gray-900">{s.title}</div>
                      <div className="text-xs text-gray-500">{s.domain}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-sm font-medium text-gray-700"
          >
            <Filter className="h-4 w-4" />
            Filters
            <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          <div className="flex items-center gap-1 border border-gray-200 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-100 text-blue-700' : 'text-gray-400'}`}
            >
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-blue-100 text-blue-700' : 'text-gray-400'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-100">
            <select
              value={selectedDomain}
              onChange={(e) => { setSelectedDomain(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Domains</option>
              {domains.map(d => (
                <option key={d.domain} value={d.domain}>{d.domain} ({d.count})</option>
              ))}
            </select>
            <select
              value={selectedSeniority}
              onChange={(e) => { setSelectedSeniority(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Levels</option>
              <option value="entry">Entry Level</option>
              <option value="mid">Mid Level</option>
              <option value="senior">Senior Level</option>
              <option value="lead">Lead</option>
              <option value="executive">Executive</option>
            </select>
            {(query || selectedDomain || selectedSeniority) && (
              <button onClick={clearFilters} className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
                <X className="h-4 w-4" /> Clear All
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'grid-cols-1 gap-3'}`}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 bg-gray-200 rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : roles.length === 0 ? (
        <div className="text-center py-16">
          <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No roles found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
          <button onClick={clearFilters} className="text-blue-600 font-medium hover:underline">Clear all filters</button>
        </div>
      ) : (
        <>
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
            {roles.map(role => (
              <Link
                key={role._id}
                to={`/roles/${role.slug}`}
                className={`bg-white border border-gray-200 rounded-xl card-hover block ${
                  viewMode === 'list' ? 'flex items-center gap-6 p-4' : 'p-5'
                }`}
              >
                <div className={viewMode === 'list' ? 'flex-1' : ''}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{role.title}</h3>
                      <p className="text-xs text-gray-500">{role.domain} &middot; {role.seniority} level</p>
                    </div>
                    {role.featured && (
                      <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded-full font-medium">Featured</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{role.shortDescription}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {role.skills?.slice(0, 3).map(s => (
                      <span key={s.name} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-md">{s.name}</span>
                    ))}
                    {role.skills?.length > 3 && (
                      <span className="text-xs text-gray-400">+{role.skills.length - 3} more</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className={`px-2 py-0.5 rounded-full ${demandBadge[role.demandLevel] || ''}`}>
                      <Zap className="h-3 w-3 inline mr-1" />{role.demandLevel?.replace('-', ' ')}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full ${growthBadge[role.growthOutlook] || ''}`}>
                      <TrendingUp className="h-3 w-3 inline mr-1" />{role.growthOutlook?.replace('-', ' ')}
                    </span>
                  </div>
                  {role.salaryRange && (
                    <div className="mt-3 text-sm font-medium text-gray-700">
                      ${(role.salaryRange.min / 1000).toFixed(0)}K – ${(role.salaryRange.max / 1000).toFixed(0)}K
                    </div>
                  )}
                </div>
                <ArrowRight className="h-5 w-5 text-gray-300 flex-shrink-0 hidden lg:block" />
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    page === i + 1 ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
