import { Link, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  ArrowRight,
  Shield,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

interface FormItem {
  id: string;
  name: string;
  description: string;
  agency: string;
  category: string;
  url: string;
  required?: boolean;
  internal?: boolean;
}

const forms: FormItem[] = [
  {
    id: 'carg',
    name: 'CARG — Child Abuse Reporting Guide',
    description: 'Intended to assist reporters who are concerned about possible abuse or neglect of a child/young person (CYP) and must decide whether to consult or report their concerns to the National Anti-Violence and Sexual Harassment Helpline (NAVH).',
    agency: 'form.gov.sg',
    category: 'reporting',
    url: 'https://form.gov.sg/68cbc838143edcac15f6fea9',
  },
  {
    id: 'varg',
    name: 'VARG — Vulnerable Adult Reporting Guide',
    description: 'Intended to assist reporters who are concerned about possible abuse or neglect of an adult so they can assess the need to report the concerns to the National Anti-Violence and Sexual Harassment Helpline (NAVH).',
    agency: 'form.gov.sg',
    category: 'reporting',
    url: 'https://form.gov.sg/68352bf4b1501f0fca64984a',
  },
  {
    id: 'navh',
    name: 'NAVH — National Anti-Violence and Sexual Harassment Helpline',
    description: 'National Anti-Violence and Sexual Harassment Helpline (NAVH).',
    agency: 'form.gov.sg',
    category: 'reporting',
    url: 'https://form.gov.sg/684907aa2bb4de915c12c755',
  },
  {
    id: 'fsc-aim',
    name: 'FSC-AIM — Suicide Screening & Intervention',
    description: 'Guided suicide screening and intervention assessment following the FSC-AIM framework. Includes C-SSRS screening, risk assessment, safety planning, and monitoring.',
    agency: 'ScreeningAssist',
    category: 'assessment',
    url: '/forms/fsc-aim',
    internal: true,
  },
];

export default function FormsDirectory() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-blue-500 flex items-center justify-center">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900">
                ScreeningAssist
              </span>
            </Link>
            <div className="flex items-center gap-3">
              <Button 
                onClick={() => navigate('/login')}
              >
                Caseworker Login
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
            <Link to="/" className="hover:text-blue-600">Home</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-slate-900">Forms Directory</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-3">
            Government Forms Directory
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl">
            Access official reporting guides and helpline resources. All links open directly on the official form site.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {forms.map((form) => {
            const cardContent = (
              <Card className="h-full hover:shadow-lg hover:border-blue-200 transition-all duration-300 group">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors flex-shrink-0">
                      <AlertTriangle className="h-6 w-6 text-blue-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                            {form.name}
                          </h3>
                          <p
                            className={`text-sm text-slate-600 mt-2 lg:mt-3 ${
                              [
                                'overflow-hidden',
                                '[display:-webkit-box]',
                                '[-webkit-line-clamp:2]',
                                '[-webkit-box-orient:vertical]',
                                'lg:overflow-visible',
                                'lg:[display:block]',
                                'lg:[-webkit-line-clamp:unset]',
                                'lg:[-webkit-box-orient:unset]',
                              ].join(' ')
                            }`}
                          >
                            {form.description}
                          </p>

                          <div className="mt-4 flex items-center justify-between">
                            <Badge variant="outline" className="text-xs capitalize">
                              {form.category}
                            </Badge>
                            <div className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 group-hover:text-blue-700 transition-colors">
                              <span>{form.internal ? 'Start assessment' : 'Open form'}</span>
                              {form.internal ? <ArrowRight className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );

            return form.internal ? (
              <Link key={form.id} to={form.url} className="block">
                {cardContent}
              </Link>
            ) : (
              <a
                key={form.id}
                href={form.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                {cardContent}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
