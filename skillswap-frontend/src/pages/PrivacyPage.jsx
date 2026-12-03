import React from 'react'
import LegalLayout from '../components/common/LegalLayout'

const PRIVACY_SECTIONS = [
  {
    heading: '1. Information We Collect',
    paragraphs: ['When you use SkillSwap, we may collect:'],
    groups: [
      {
        label: 'Account Information',
        items: [
          'Full name',
          'Email address',
          'Username',
          'Profile picture',
          'Password (stored securely as a hash, not in plain text)',
        ],
      },
      {
        label: 'Profile and Skill Information',
        items: [
          'Skills you want to teach',
          'Skills you want to learn',
          'Skill descriptions and experience levels',
          'Learning interests and preferences',
          'Availability for learning sessions',
        ],
      },
      {
        label: 'Platform Activity',
        items: [
          'Learning requests and connections',
          'Messages and session details',
          'Reviews and ratings',
          'XP points, achievements, and leaderboard activity',
        ],
      },
      {
        label: 'Technical Information',
        items: [
          'Basic device and browser information',
          'Login and activity timestamps',
          'Technical logs required for platform security and troubleshooting',
        ],
      },
    ],
    afterParagraphs: ["We only collect information that is necessary for the platform's functionality."],
  },
  {
    heading: '2. How We Use Your Information',
    paragraphs: ['We use your information to:'],
    bullets: [
      'Create and manage your account.',
      'Authenticate users and verify email addresses.',
      'Display your profile and skills.',
      'Help users discover potential learning partners.',
      'Manage learning requests and connections.',
      'Support messaging and learning sessions.',
      'Display achievements, XP points, and leaderboards.',
      'Send important account and platform notifications.',
      'Improve platform security and performance.',
    ],
  },
  {
    heading: '3. Information Visibility',
    paragraphs: ['Some profile information may be visible to other registered users, including:'],
    bullets: [
      'Your display name and profile picture.',
      'Skills you teach and want to learn.',
      'Your skill descriptions and experience levels.',
      'Public achievements and reviews.',
    ],
    afterParagraphs: [
      'Private account credentials and authentication information must never be displayed publicly.',
      'Messages and private account information should only be accessible to authorized users and systems.',
    ],
  },
  {
    heading: '4. Information Sharing',
    paragraphs: [
      'We do not sell your personal information.',
      'Information may be shared only when necessary:',
    ],
    bullets: [
      'With other users as part of normal platform features.',
      'With service providers required to operate the platform, such as email or hosting services.',
      'When required by applicable law or a valid legal request.',
      'To protect platform security and prevent misuse.',
    ],
  },
  {
    heading: '5. Data Security',
    paragraphs: ['We use reasonable security measures to protect your information, including:'],
    bullets: [
      'Secure password hashing.',
      'Authentication and authorization controls.',
      'Protected API access.',
      'Restricted access to private information.',
    ],
    afterParagraphs: ['However, no online system can guarantee absolute security.'],
  },
  {
    heading: '6. Data Retention and Account Deletion',
    paragraphs: [
      'We retain information while it is necessary to provide our services or meet applicable legal requirements.',
      'You may request account deletion. We will delete or anonymize eligible personal information, subject to applicable legal obligations and legitimate retention requirements.',
    ],
  },
  {
    heading: '7. Cookies and Technical Data',
    paragraphs: [
      'SkillSwap may use cookies or similar technologies to maintain login sessions, remember preferences, and support essential website functionality.',
      'Where required, optional cookies will be used only with appropriate consent.',
    ],
  },
  {
    heading: '8. Third-Party Services',
    paragraphs: [
      'SkillSwap may integrate with third-party services such as email providers, hosting platforms, or calendar and meeting services.',
      'These services may process information according to their own privacy policies and terms.',
    ],
  },
  {
    heading: '9. Your Privacy Rights',
    paragraphs: ['Subject to applicable law, you may:'],
    bullets: [
      'Request access to your personal information.',
      'Request correction of inaccurate information.',
      'Request deletion of eligible personal information.',
      'Withdraw consent where processing is based on consent.',
      'Ask questions about how your information is used.',
    ],
  },
  {
    heading: "10. Children's Privacy",
    paragraphs: [
      'SkillSwap is intended for users aged 18 and above. We do not knowingly collect personal information from children.',
      'If we become aware that a child has provided personal information, we will take appropriate steps to address it.',
    ],
  },
  {
    heading: '11. Policy Updates',
    paragraphs: [
      'We may update this Privacy Policy as our platform evolves. Any changes will be published on this page with a revised update date.',
    ],
  },
  {
    heading: '12. Contact Us',
    paragraphs: ['For privacy-related questions or requests, contact:'],
    contactEmail: 'hamk.official7@gmail.com',
  },
]

export default function PrivacyPage() {
  return (
    <LegalLayout
      activeTab="privacy"
      title="SkillSwap – Privacy Policy"
      lastUpdated="December 3, 2026"
      intro={[
        'At SkillSwap, we respect your privacy. This Privacy Policy explains what information we collect, how we use it, and how we protect it when you use our platform.',
      ]}
      sections={PRIVACY_SECTIONS}
    />
  )
}
