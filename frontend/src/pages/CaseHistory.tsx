import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  ArrowRight,
  Calendar,
  FileText,
  Filter
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { mockCases } from '../data/mockData';

// Extended mock data for history
const caseHistory = [
  ...mockCases,
  {
    id: '3',
    caseNumber: 'CASE-2024-003',
    childAge: 12,
    childGender: 'Male',
    concernType: 'Emotional Abuse',
    initialDescription: 'School counselor reported signs of emotional distress',
    severityLevel: 'medium' as const,
    status: 'completed' as const,
    createdAt: '2024-11-15T09:00:00Z',
    updatedAt: '2024-11-18T16:30:00Z',
    outcome: 'Referred to family services',
  },
  {
    id: '4',
    caseNumber: 'CASE-2024-004',
    childAge: 3,
    childGender: 'Female',
    concernType: 'Neglect',
    initialDescription: 'Daycare reported hygiene concerns',
    severityLevel: 'low' as const,
    status: 'closed' as const,
    createdAt: '2024-11-10T11:00:00Z',
    updatedAt: '2024-11-12T14:00:00Z',
    outcome: 'No action required - resolved',
  },
];

const statusFilters = [
  { value: 'all', label: 'All Cases' },
  { value: 'screening', label: 'Screening' },
  { value: 'reporting', label: 'Reporting' },
  { value: 'completed', label: 'Completed' },
  { value: 'closed', label: 'Closed' },
];

export default function CaseHistory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredCases = caseHistory.filter((c) => {
    const matchesSearch = 
      c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.concernType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.initialDescription?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'screening':
        return <Badge variant="default">Screening</Badge>;
      case 'reporting':
        return <Badge variant="info">Reporting</Badge>;
      case 'completed':
        return <Badge variant="success">Completed</Badge>;
      case 'closed':
        return <Badge variant="secondary">Closed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getSeverityBadge = (severity?: string) => {
    switch (severity) {
      case 'critical':
        return <Badge variant="destructive">Critical</Badge>;
      case 'high':
        return <Badge variant="destructive">High Risk</Badge>;
      case 'medium':
        return <Badge variant="warning">Medium Risk</Badge>;
      case 'low':
        return <Badge variant="secondary">Low Risk</Badge>;
      default:
        return null;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Case History</h1>
        <p className="text-gray-500 mt-1">
          View and search past assessments and their outcomes
        </p>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by case number, concern type, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 bg-white"
          />
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Filter className="h-4 w-4" />
            <span>Filter:</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {statusFilters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setStatusFilter(filter.value)}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                  statusFilter === filter.value
                    ? 'bg-gray-900 text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Showing <span className="font-medium text-gray-900">{filteredCases.length}</span> of {caseHistory.length} cases
        </p>
      </div>

      {/* Case List */}
      <div className="space-y-3">
        {filteredCases.map((caseItem) => (
          <Card 
            key={caseItem.id} 
            className="group hover:shadow-md hover:border-gray-300 transition-all duration-200"
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                {/* Main Content */}
                <div className="flex-1 min-w-0 space-y-3">
                  {/* Top Row: Case Number + Badges */}
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-medium text-gray-900">
                      {caseItem.caseNumber}
                    </span>
                    <Separator orientation="vertical" className="h-4" />
                    {getStatusBadge(caseItem.status)}
                    {getSeverityBadge(caseItem.severityLevel)}
                  </div>

                  {/* Middle Row: Metadata */}
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" />
                      <span>{caseItem.concernType}</span>
                    </div>
                    <span className="text-gray-300">•</span>
                    <span>{caseItem.childAge} years, {caseItem.childGender}</span>
                    <span className="text-gray-300">•</span>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{formatDate(caseItem.createdAt)}</span>
                    </div>
                  </div>

                  {/* Description */}
                  {caseItem.initialDescription && (
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {caseItem.initialDescription}
                    </p>
                  )}

                  {/* Outcome */}
                  {'outcome' in caseItem && caseItem.outcome && (
                    <div className="inline-flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 text-sm">
                      <span className="font-medium text-gray-700">Outcome:</span>
                      <span className="text-gray-600">{caseItem.outcome}</span>
                    </div>
                  )}
                </div>

                {/* Action Button */}
                <Link to={`/app/case/${caseItem.id}/screening`} className="flex-shrink-0">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-gray-500 hover:text-gray-900 group-hover:bg-gray-100"
                  >
                    View
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Empty State */}
        {filteredCases.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <Search className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-base font-medium text-gray-900 mb-1">
                No cases found
              </h3>
              <p className="text-sm text-gray-500">
                Try adjusting your search or filter criteria
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
