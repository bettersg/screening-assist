import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  Sparkles
} from 'lucide-react';

export default function PublicHome() {
  const navigate = useNavigate();

  return (
    <div className="public-landing min-h-screen" style={{ backgroundColor: '#f9fafb' }}>
      {/* Navigation */}
      <header className="bg-white" style={{ borderBottom: '1px solid #e5e7eb' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#3b82f6' }}>
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-semibold" style={{ color: '#111827' }}>ScreeningAssist</span>
            </div>
            <nav className="flex items-center space-x-6">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="px-4 py-2 text-white rounded-lg transition-colors font-medium text-sm"
                style={{ backgroundColor: '#3b82f6' }}
              >
                Caseworker Login
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="text-center">
          {/* Badge */}
          <div
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium mb-8"
            style={{ backgroundColor: '#eff6ff', color: '#3b82f6' }}
          >
            <Sparkles className="w-4 h-4" />
            <span>Official forms directory</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl font-bold mb-6" style={{ color: '#111827', lineHeight: '1.1' }}>
            Find the right <span style={{ color: '#3b82f6' }}>forms</span>
            <br />in minutes
          </h1>

          <p className="text-lg mb-10 max-w-2xl mx-auto" style={{ color: '#4b5563' }}>
            Browse official government forms and templates by scenario. Document search is coming soon for logged-in caseworkers.
          </p>

          {/* Action Buttons */}
          <div className="flex items-center justify-center space-x-4 text-sm mb-12">
            <button
              type="button"
              onClick={() => navigate('/forms')}
              className="px-6 py-3 rounded-xl transition-colors font-semibold text-base"
              style={{ backgroundColor: '#111827', color: '#ffffff' }}
            >
              Browse forms directory
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-3xl mx-auto">
          <details
            className="rounded-2xl p-6"
            style={{ backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb' }}
          >
            <summary
              className="cursor-pointer select-none font-semibold"
              style={{ color: '#111827' }}
            >
              Coming soon
            </summary>
            <div className="mt-3">
              <p className="text-sm" style={{ color: '#4b5563', lineHeight: '1.6' }}>
                These capabilities are planned but not yet available:
              </p>
              <ul className="mt-3 text-sm space-y-2" style={{ color: '#4b5563' }}>
                <li>
                  Protocol Search for logged-in caseworkers
                </li>
                <li>
                  Guided report logging before completing official forms
                </li>
                <li>
                  Document references with page/section citations
                </li>
              </ul>
            </div>
          </details>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20" style={{ backgroundColor: '#1e293b', color: '#ffffff' }}>
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          <h2 className="text-4xl font-bold mb-4" style={{ color: '#ffffff', textAlign: 'center' }}>Are you a caseworker?</h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto" style={{ color: '#cbd5e1', textAlign: 'center' }}>
            Access the full screening workflow with AI-assisted assessments, decision trees, and integrated reporting specifically designed for your jurisdiction.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="px-6 py-3 text-white rounded-lg transition-colors font-medium text-base"
            style={{ backgroundColor: '#3b82f6' }}
          >
            Explore Caseworker Tools
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8" style={{ backgroundColor: '#f9fafb', borderTop: '1px solid #e5e7eb' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center space-x-6 mb-4">
            <a href="#" className="text-sm" style={{ color: '#3b82f6' }}>About</a>
            <a href="#" className="text-sm" style={{ color: '#3b82f6' }}>Privacy</a>
            <a href="#" className="text-sm" style={{ color: '#3b82f6' }}>Terms</a>
            <a href="#" className="text-sm" style={{ color: '#3b82f6' }}>Help</a>
          </div>
          <p className="text-center text-sm" style={{ color: '#6b7280' }}>© 2025 ScreeningAssist. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
