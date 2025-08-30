import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, Download, Users, Calendar } from "lucide-react";

export default function TransitionGuide() {
  return (
    <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
      <CardHeader>
        <CardTitle className="text-amber-800 dark:text-amber-200 flex items-center">
          <Calendar className="w-6 h-6 mr-3" />
          🚀 Smooth Transition from Google Sheets
        </CardTitle>
      </CardHeader>
      <CardContent className="text-amber-900 dark:text-amber-100 space-y-6">
        {/* Transition Steps */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-amber-200 dark:bg-amber-800 rounded-full flex items-center justify-center text-amber-800 dark:text-amber-200 font-bold text-sm">1</div>
              <div>
                <h4 className="font-semibold mb-1">Parallel Running (1-2 weeks)</h4>
                <p className="text-sm opacity-90">Keep both systems active while members get familiar with the new platform.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-amber-200 dark:bg-amber-800 rounded-full flex items-center justify-center text-amber-800 dark:text-amber-200 font-bold text-sm">2</div>
              <div>
                <h4 className="font-semibold mb-1">User Onboarding</h4>
                <p className="text-sm opacity-90">Members login with their email and password "password123". They can change it later.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-amber-200 dark:bg-amber-800 rounded-full flex items-center justify-center text-amber-800 dark:text-amber-200 font-bold text-sm">3</div>
              <div>
                <h4 className="font-semibold mb-1">Data Verification</h4>
                <p className="text-sm opacity-90">Use the export feature to compare data and ensure accuracy.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-amber-200 dark:bg-amber-800 rounded-full flex items-center justify-center text-amber-800 dark:text-amber-200 font-bold text-sm">4</div>
              <div>
                <h4 className="font-semibold mb-1">Full Migration</h4>
                <p className="text-sm opacity-90">Stop updating Google Sheets and use only this platform.</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-green-100 dark:bg-green-900 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2 flex items-center">
                <CheckCircle className="w-4 h-4 mr-2" />
                Benefits of the Platform
              </h4>
              <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                <li>• Real-time updates and progress tracking</li>
                <li>• Role-based access and permissions</li>
                <li>• Questions and meeting scheduling</li>
                <li>• Automatic data backup and security</li>
                <li>• Mobile-friendly interface</li>
              </ul>
            </div>

            <div className="bg-blue-100 dark:bg-blue-900 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2 flex items-center">
                <Users className="w-4 h-4 mr-2" />
                Member Communication
              </h4>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Send this message to your members: "We're transitioning to a new digital platform. Login with your email and password 'password123' to access your personalized accountability dashboard."
              </p>
            </div>
          </div>
        </div>

        {/* Admin Checklist */}
        <div className="border-t border-amber-200 dark:border-amber-700 pt-4">
          <h4 className="font-semibold mb-3">Admin Checklist for Smooth Transition:</h4>
          <div className="grid md:grid-cols-2 gap-3">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm">✓ All 80 members imported from spreadsheet</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm">✓ Individual discipline targets set</span>
            </div>
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span className="text-sm">→ Assign Commander and Moderator roles</span>
            </div>
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span className="text-sm">→ Test with a small group first</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}