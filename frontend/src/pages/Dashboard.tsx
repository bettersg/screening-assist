import { Link, useNavigate } from 'react-router-dom';
import { 
  ClipboardList, 
  FolderOpen, 
  History, 
  Search,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { mockCases } from '../data/mockData';

// Action cards for the landing page
const actionCards = [
  {
    id: 'new-assessment',
    title: 'New Assessment',
    description: 'Start a new screening case',
    icon: ClipboardList,
    href: '/app/assessment/new',
    color: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white border-2 border-blue-500 hover:from-blue-600 hover:to-blue-700 hover:border-blue-600',
    iconColor: 'text-white',
  },
  {
    id: 'continue-case',
    title: 'Continue Case',
    description: 'Resume an existing assessment',
    icon: FolderOpen,
    href: '/app/cases',
    color: 'bg-white border-2 border-gray-200 hover:border-gray-300',
    iconColor: 'text-slate-700',
  },
  {
    id: 'case-history',
    title: 'Case History',
    description: 'View past assessments',
    icon: History,
    href: '/app/history',
    color: 'bg-white border-2 border-gray-200 hover:border-gray-300',
    iconColor: 'text-slate-700',
  },
  {
    id: 'protocol-search',
    title: 'Protocol Search',
    description: 'Search reference documents',
    icon: Search,
    href: '/app/search',
    color: 'bg-white border-2 border-gray-200 hover:border-gray-300',
    iconColor: 'text-slate-700',
  },
];

// Quick stats
const quickStats = [
  { label: 'In Progress', value: 3, icon: Clock, color: 'text-blue-600' },
  { label: 'Completed This Week', value: 12, icon: CheckCircle2, color: 'text-green-600' },
  { label: 'Pending Review', value: 2, icon: AlertCircle, color: 'text-amber-600' },
];

export default function Dashboard() {
  const navigate = useNavigate();

  // Get recent cases (last 3)
  const recentCases = mockCases.slice(0, 3);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'screening':
        return <Badge variant="default">Screening</Badge>;
      case 'reporting':
        return <Badge variant="warning">Reporting</Badge>;
      case 'completed':
        return <Badge variant="success">Completed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Welcome back</h1>
        <p className="text-gray-500 mt-1">What would you like to do today?</p>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actionCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.id} to={card.href}>
              <Card className={`h-full transition-all hover:shadow-md cursor-pointer ${card.color}`}>
                <CardContent className="pt-6">
                  <div className="flex flex-col h-full">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center mb-4 ${
                      card.id === 'new-assessment' ? 'bg-white/15' : 'bg-blue-50'
                    }`}>
                      <Icon className={`h-5 w-5 ${card.iconColor}`} />
                    </div>
                    <h3 className={`font-medium ${card.id === 'new-assessment' ? 'text-white' : 'text-gray-900'}`}>
                      {card.title}
                    </h3>
                    <p className={`text-sm mt-1 ${card.id === 'new-assessment' ? '!text-white' : 'text-gray-500'}`}>
                      {card.description}
                    </p>
                    <div className="mt-4 flex items-center gap-1">
                      <span className={`text-sm font-medium ${card.id === 'new-assessment' ? 'text-white' : 'text-gray-900'}`}>
                        {card.id === 'new-assessment' ? 'Start' : 'View'}
                      </span>
                      <ArrowRight className={`h-4 w-4 ${card.id === 'new-assessment' ? 'text-white' : 'text-gray-900'}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <Separator />

      {/* Stats and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Stats */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {quickStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                    <span className="text-sm text-gray-600">{stat.label}</span>
                  </div>
                  <span className="font-semibold text-gray-900">{stat.value}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">Recent Activity</CardTitle>
              <Link to="/app/history">
                <Button variant="ghost" size="sm" className="text-gray-500">
                  View all
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentCases.length > 0 ? (
              <div className="space-y-3">
                {recentCases.map((caseItem) => (
                  <div
                    key={caseItem.id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => {
                      if (caseItem.status === 'screening') {
                        navigate(`/app/case/${caseItem.id}/screening`);
                      } else if (caseItem.status === 'reporting') {
                        navigate(`/app/case/${caseItem.id}/decision-tree`);
                      }
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-gray-100 flex items-center justify-center">
                        <FileText className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{caseItem.caseNumber}</p>
                        <p className="text-xs text-gray-500">{caseItem.concernType}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getStatusBadge(caseItem.status)}
                      <span className="text-xs text-gray-400">
                        {new Date(caseItem.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FileText className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
