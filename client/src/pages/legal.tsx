import { useState } from "react";
import { Link } from "wouter";
import { ChevronLeft, FileText, Shield, AlertTriangle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function LegalPages() {
  const [activeTab, setActiveTab] = useState("cancellation");

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="p-4 flex items-center justify-between border-b border-white/10">
        <Link href="/app">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" data-testid="button-back">
            <ChevronLeft className="w-6 h-6" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Legal & Safety</h1>
        <div className="w-10" />
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="p-4">
        <TabsList className="w-full bg-white/5 border border-white/10 grid grid-cols-3">
          <TabsTrigger value="cancellation" className="text-xs" data-testid="tab-cancellation">
            Cancellation
          </TabsTrigger>
          <TabsTrigger value="safety" className="text-xs" data-testid="tab-safety">
            Safety
          </TabsTrigger>
          <TabsTrigger value="terms" className="text-xs" data-testid="tab-terms">
            Terms
          </TabsTrigger>
        </TabsList>

        <ScrollArea className="h-[calc(100vh-180px)] mt-4">
          <TabsContent value="cancellation" className="mt-0">
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <XCircle className="w-8 h-8 text-red-400" />
                <h2 className="text-2xl font-bold">Cancellation Policy</h2>
              </div>
              
              <div className="space-y-6 text-gray-300">
                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Membership Cancellation</h3>
                  <ul className="list-disc list-inside space-y-2">
                    <li>All memberships can be cancelled at any time through your account settings</li>
                    <li>Cancellation takes effect at the end of your current billing period</li>
                    <li>No refunds are provided for partial billing periods</li>
                    <li>Premium features remain accessible until the end of your paid period</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Event Cancellations</h3>
                  <ul className="list-disc list-inside space-y-2">
                    <li>Pool Party events can be cancelled up to 24 hours in advance for a full refund</li>
                    <li>Cancellations within 24 hours are subject to a 50% cancellation fee</li>
                    <li>No-shows forfeit the full event fee</li>
                    <li>AssAppLive reserves the right to cancel events due to safety concerns</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Verification Cancellation</h3>
                  <ul className="list-disc list-inside space-y-2">
                    <li>Pending verification requests can be cancelled at any time</li>
                    <li>Approved verifications cannot be reversed without account deletion</li>
                    <li>Rejected verifications may be resubmitted after 30 days</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">How to Cancel</h3>
                  <p>To cancel your membership or event registration:</p>
                  <ol className="list-decimal list-inside space-y-2 mt-2">
                    <li>Navigate to your Account Settings</li>
                    <li>Select "Manage Subscription" or "My Events"</li>
                    <li>Click "Cancel" on the relevant item</li>
                    <li>Confirm your cancellation</li>
                  </ol>
                </section>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="safety" className="mt-0">
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-8 h-8 text-green-400" />
                <h2 className="text-2xl font-bold">Online Safety Measures</h2>
              </div>
              
              <div className="space-y-6 text-gray-300">
                <section>
                  <h3 className="text-lg font-bold text-white mb-2">User Verification</h3>
                  <ul className="list-disc list-inside space-y-2">
                    <li>All users must be 21 years of age or older</li>
                    <li>DarkStar verification provides additional identity confirmation</li>
                    <li>Verified users undergo manual review by our security team</li>
                    <li>Suspicious accounts are flagged and investigated</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Content Moderation</h3>
                  <ul className="list-disc list-inside space-y-2">
                    <li>All public content is monitored for policy violations</li>
                    <li>Users can report inappropriate content or behavior</li>
                    <li>Reports are reviewed within 24 hours</li>
                    <li>Violations result in warnings, suspensions, or permanent bans</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Data Protection</h3>
                  <ul className="list-disc list-inside space-y-2">
                    <li>All data is encrypted in transit and at rest</li>
                    <li>Personal information is never sold to third parties</li>
                    <li>Location data is anonymized for radar features</li>
                    <li>Users can request data deletion at any time</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Community Guidelines</h3>
                  <ul className="list-disc list-inside space-y-2">
                    <li>Respect all community members regardless of identity</li>
                    <li>No harassment, hate speech, or discriminatory behavior</li>
                    <li>Consent is mandatory for all interactions</li>
                    <li>Pride spaces are protected inclusive environments</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Emergency Contacts</h3>
                  <p>If you experience harassment or feel unsafe:</p>
                  <ul className="list-disc list-inside space-y-2 mt-2">
                    <li>Use the in-app "Report" button immediately</li>
                    <li>Contact safety@assapp.world for urgent concerns</li>
                    <li>Call local authorities if in immediate danger</li>
                  </ul>
                </section>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="terms" className="mt-0">
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-6">
                <FileText className="w-8 h-8 text-blue-400" />
                <h2 className="text-2xl font-bold">Terms of Service & Liability</h2>
              </div>
              
              <div className="space-y-6 text-gray-300">
                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Acceptance of Terms</h3>
                  <p>
                    By accessing or using AssAppLive, you agree to be bound by these Terms of Service. 
                    If you do not agree to these terms, you may not use our services.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Eligibility</h3>
                  <ul className="list-disc list-inside space-y-2">
                    <li>You must be at least 21 years of age</li>
                    <li>You must provide accurate registration information</li>
                    <li>You are responsible for maintaining account security</li>
                    <li>One account per person only</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Limitation of Liability</h3>
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-yellow-400 mb-2">Important Disclaimer</p>
                        <p className="text-sm">
                          AssAppLive and its employees, officers, directors, and affiliates shall not be liable 
                          for any direct, indirect, incidental, special, consequential, or punitive damages 
                          arising from your use of the service.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">User Conduct</h3>
                  <p>You agree NOT to:</p>
                  <ul className="list-disc list-inside space-y-2 mt-2">
                    <li>Use the service for any illegal purpose</li>
                    <li>Harass, abuse, or harm other users</li>
                    <li>Impersonate any person or entity</li>
                    <li>Upload malicious content or spam</li>
                    <li>Attempt to circumvent security measures</li>
                    <li>Use automated tools to access the service</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Indemnification</h3>
                  <p>
                    You agree to indemnify and hold harmless AssAppLive and its employees from any claims, 
                    damages, losses, or expenses arising from your use of the service or violation of these terms.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Assumption of Risk</h3>
                  <p>
                    By participating in events or meeting other users, you acknowledge and accept all inherent 
                    risks associated with social interactions. AssAppLive is a platform for connection only and 
                    does not guarantee the conduct or safety of any user.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Modifications</h3>
                  <p>
                    AssAppLive reserves the right to modify these terms at any time. Continued use of the 
                    service after changes constitutes acceptance of the new terms.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-bold text-white mb-2">Contact</h3>
                  <p>
                    For questions about these terms, contact legal@assapp.world
                  </p>
                </section>

                <div className="pt-4 border-t border-white/10 text-xs text-gray-500">
                  Last updated: December 2024
                </div>
              </div>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
