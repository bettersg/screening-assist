import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Separator } from '../components/ui/separator';

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 rounded-xl bg-blue-500 items-center justify-center mb-4">
            <Shield className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Screening Assistant</h1>
          <p className="text-sm text-gray-500 mt-1">Child Protection Decision Support</p>
        </div>

        {/* Login Card */}
        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-lg">Sign in</CardTitle>
            <CardDescription>Enter your credentials to continue</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email
              </label>
              <Input 
                id="email" 
                type="email" 
                placeholder="name@agency.gov"
                defaultValue="sarah.johnson@socialservices.gov"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password
              </label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••"
              />
            </div>
            
            <Button onClick={onLogin} className="w-full">
              Sign in
            </Button>

            <Separator />

            <div className="text-center">
              <Link
                to="/forms"
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                Find a form
              </Link>
            </div>
            
            <p className="text-xs text-center text-gray-400">
              Demo mode — click Sign in to continue
            </p>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-xs text-center text-gray-400 mt-6">
          Protected system for authorized personnel only
        </p>
      </div>
    </div>
  );
}
