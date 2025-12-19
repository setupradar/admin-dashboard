import React, { useState } from "react";
import PageLayout from "../layout/PageLayout";
import { Search, Mail, Globe, Book, Shield, FileText, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const HelpSupport: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<string>("about");

  const faqs: FAQItem[] = [
    {
      question: "How do I create an account?",
      answer: "You can create an account by clicking on the 'Sign Up' button on the login page. You'll need to provide accurate and complete information as required.",
      category: "account"
    },
    {
      question: "What should I do if I forget my password?",
      answer: "Click on 'Forgot Password' on the login page. You'll receive an email with instructions to reset your password.",
      category: "account"
    },
    {
      question: "How do I report unauthorized account access?",
      answer: "Immediately contact support at support@penetraliahub.com with details of the suspected unauthorized access.",
      category: "security"
    },
    {
      question: "Are there any subscription fees?",
      answer: "Some features may require payment. You'll be notified before any charges. All fees are final and non-refundable unless stated otherwise.",
      category: "billing"
    },
    {
      question: "How do I cancel my subscription?",
      answer: "You can cancel your subscription through your account settings before the renewal date to avoid automatic charges.",
      category: "billing"
    },
    {
      question: "Is my data secure?",
      answer: "Yes, we comply with the Nigeria Data Protection Act (NDPA) 2023. Your data is processed according to our Privacy Policy.",
      category: "privacy"
    },
    {
      question: "Can I use the platform on mobile?",
      answer: "Yes, the platform is accessible via web browsers on all devices. We also offer mobile applications for better experience.",
      category: "technical"
    }
  ];

  const filteredFaqs = faqs.filter(faq =>
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const sections = [
    { id: "about", label: "About Us", icon: <Globe size={20} /> },
    { id: "terms", label: "Terms of Service", icon: <FileText size={20} /> },
    { id: "faq", label: "FAQs", icon: <Book size={20} /> },
    { id: "contact", label: "Contact", icon: <Mail size={20} /> },
  ];

  const renderAboutUs = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4">About The Penetralia Hub Limited</h2>
        <p className="text-gray-600 mb-4">
          This platform is owned and managed by The Penetralia Hub Limited, an innovative software development 
          and technology solutions company committed to delivering intelligent, scalable, and high-impact digital 
          systems. Our solutions enhance efficiency, transparency, and growth across various sectors, including agriculture.
        </p>
        <p className="text-gray-600 mb-4">
          Headquartered in Abuja, Nigeria, and operating across multiple states, Penetralia Hub serves as a trusted 
          partner for organizations looking to leverage technology for transformation, compliance, and strategic advantage.
        </p>
        
        <div className="mt-6 space-y-4">
          <div className="flex items-start">
            <span className="font-medium min-w-48">Company Registration:</span>
            <span className="text-gray-600">1513417</span>
          </div>
          <div className="flex items-start">
            <span className="font-medium min-w-48">Nigerian Office:</span>
            <span className="text-gray-600">Plot 1504, cadastral zone B06 Lanre Shittu Motors Building, Mabushi, Abuja</span>
          </div>
          <div className="flex items-start">
            <span className="font-medium min-w-48">USA Office:</span>
            <span className="text-gray-600">9550 Skillman Street, suite 300E, Dallas Texas</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTerms = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6">
        <div className="flex items-start">
          <AlertCircle className="text-blue-500 mt-0.5 mr-3 flex-shrink-0" size={20} />
          <p className="text-blue-700 text-sm">
            Last Updated: 25th November 2025. By accessing or using the Agritech System Application, 
            you agree to be bound by these Terms of Service.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 space-y-8">
        {[
          {
            title: "1. User Accounts",
            content: "Certain features of the Platform require you to create an account. By creating an account, you agree to:",
            items: [
              "Provide accurate, complete, and up-to-date information.",
              "Refrain from creating multiple or fraudulent accounts.",
              "Keep your login details secure and confidential.",
              "Notify us immediately at support@penetraliahub.com if you suspect unauthorized access to your account.",
              "Understand that The Penetralia Hub Limited reserves the right to suspend or delete any account that violates these Terms."
            ]
          },
          {
            title: "2. Use of the Platform",
            content: "You agree not to:",
            items: [
              "Use the Platform for unlawful, harmful, or fraudulent purposes.",
              "Reverse-engineer, copy, modify, or resell any part of the Platform.",
              "Use bots, automation tools, or proxies to exploit or manipulate the Platform.",
              "Upload viruses, malicious code, or disrupt the Platform's functionality.",
              "Infringe on intellectual property rights belonging to the Platform or third parties.",
              "Use the Platform for unauthorized promotions, pyramid schemes, or illegal financial activities.",
              "Violations may result in immediate account suspension, termination, legal action, or all applicable remedies."
            ]
          },
          {
            title: "3. Fees, Payments & Subscriptions",
            content: "Some features of the Platform may require payment. By making a purchase, you agree that:",
            items: [
              "All fees are final and non-refundable unless expressly stated otherwise.",
              "Subscription charges may automatically renew unless cancelled before the renewal date.",
              "You are responsible for any taxes, bank charges, or transaction fees applied by your payment provider.",
              "Prices may be adjusted from time to time, and you will be notified where required by law.",
              "Failure to pay may result in limited access or account suspension."
            ]
          },
          {
            title: "4. Third-Party Services & Links",
            content: "The Platform may include links or integrations with third-party services. We do not control or guarantee:",
            items: [
              "Their security",
              "Their content",
              "Their policies",
              "Use of third-party services is at your own risk."
            ]
          },
          {
            title: "5. Intellectual Property",
            content: "All software, source code, trademarks, graphics, designs, content, and features are the property of The Penetralia Hub Limited. You may not:",
            items: [
              "Copy",
              "Modify",
              "Distribute",
              "Reverse-engineer",
              "Publish",
              "Sell or share any proprietary material without prior written permission."
            ]
          }
        ].map((section, index) => (
          <div key={index} className="border-b pb-6 last:border-b-0 last:pb-0">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">{section.title}</h3>
            <p className="text-gray-600 mb-3">{section.content}</p>
            <ul className="space-y-2 ml-4">
              {section.items.map((item, itemIndex) => (
                <li key={itemIndex} className="flex items-start">
                  <span className="text-gray-400 mr-2">•</span>
                  <span className="text-gray-600">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">For the complete Terms of Service including:</h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            {[
              "Data Protection & Privacy",
              "Disclaimer of Warranties",
              "Limitation of Liability",
              "Indemnification",
              "Termination",
              "Changes to Terms",
              "Assignment",
              "Severability",
              "Force Majeure",
              "Governing Law & Dispute Resolution"
            ].map((item, idx) => (
              <li key={idx} className="flex items-center">
                <ChevronDown size={16} className="text-gray-400 mr-2" />
                <span className="text-gray-600">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  const renderFAQs = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => (
              <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full p-4 text-left flex justify-between items-center hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start">
                    <div className="mr-3 mt-1">
                      {faq.category === 'account' && <Shield size={18} className="text-blue-500" />}
                      {faq.category === 'billing' && <FileText size={18} className="text-green-500" />}
                      {faq.category === 'security' && <Shield size={18} className="text-red-500" />}
                      {faq.category === 'privacy' && <Shield size={18} className="text-purple-500" />}
                      {faq.category === 'technical' && <Globe size={18} className="text-orange-500" />}
                    </div>
                    <span className="font-medium text-gray-800">{faq.question}</span>
                  </div>
                  {activeFaq === index ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                {activeFaq === index && (
                  <div className="p-4 pt-0">
                    <div className="pl-9">
                      <p className="text-gray-600">{faq.answer}</p>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <Search size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No FAQs found matching your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderContact = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-6">Get in Touch</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-4">Support Channels</h3>
              <div className="space-y-4">
                <div className="flex items-start">
                  <Mail className="text-blue-500 mt-1 mr-3 flex-shrink-0" size={20} />
                  <div>
                    <p className="font-medium">Email Support</p>
                    <p className="text-gray-600">support@penetraliahub.com</p>
                    <p className="text-sm text-gray-500 mt-1">For account issues, technical support, and general inquiries</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <Globe className="text-green-500 mt-1 mr-3 flex-shrink-0" size={20} />
                  <div>
                    <p className="font-medium">Website</p>
                    <p className="text-gray-600">www.penetraliahub.com</p>
                    <p className="text-sm text-gray-500 mt-1">Visit our website for more information about our services</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-4">Our Applications</h3>
              <div className="space-y-3">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="font-medium">Penetralia Agritech System</p>
                  <p className="text-sm text-gray-600">Available on web and mobile platforms</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="font-medium">The Penetralia VET App</p>
                  <p className="text-sm text-gray-600">Veterinary services application</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-medium mb-4">Response Time</h3>
            <p className="text-gray-600 mb-4">
              We strive to respond to all inquiries within 24-48 hours during business days.
            </p>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-3 border-b">
                <span className="text-gray-600">Email Support:</span>
                <span className="font-medium">24-48 hours</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b">
                <span className="text-gray-600">Business Hours:</span>
                <span className="font-medium">Mon - Fri, 9am - 5pm WAT</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Emergency Support:</span>
                <span className="font-medium text-blue-600">Available for critical issues</span>
              </div>
            </div>

            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>Note:</strong> For account security purposes, always contact us from the email 
                associated with your account. Include your account details for faster resolution.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <PageLayout>
      <div className="w-full min-h-screen flex flex-col">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-2">Help & Support</h2>
          <p className="text-gray-600">Find answers to common questions and get support</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm p-4 sticky top-6">
              <nav className="space-y-2">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${activeSection === section.id
                        ? 'bg-blue-50 text-blue-600 border border-blue-100'
                        : 'text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    <span className="mr-3">{section.icon}</span>
                    <span className="font-medium">{section.label}</span>
                  </button>
                ))}
              </nav>

              <div className="mt-8 pt-6 border-t">
                <div className="flex items-center text-gray-600 mb-3">
                  <AlertCircle size={18} className="mr-2" />
                  <span className="text-sm font-medium">Quick Tip</span>
                </div>
                <p className="text-sm text-gray-500">
                  Check our FAQs first — you might find an immediate answer to your question.
                </p>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {activeSection === "about" && renderAboutUs()}
            {activeSection === "terms" && renderTerms()}
            {activeSection === "faq" && renderFAQs()}
            {activeSection === "contact" && renderContact()}
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default HelpSupport;