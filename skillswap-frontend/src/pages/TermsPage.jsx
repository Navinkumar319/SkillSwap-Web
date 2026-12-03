import React from 'react'
import LegalLayout from '../components/common/LegalLayout'

const TERMS_SECTIONS = [
  {
    heading: '1. Acceptance of Terms',
    paragraphs: [
      'By registering for SkillSwap, you confirm that you have read and agreed to these terms. If you do not agree, please do not use the platform.',
    ],
  },
  {
    heading: '2. Account Registration',
    bullets: [
      'You must provide accurate and complete information when creating an account.',
      'You are responsible for maintaining the confidentiality of your login credentials.',
      'You are responsible for all activities performed through your account.',
      'Do not create fake accounts or impersonate another person.',
      'Notify us if you suspect unauthorized access to your account.',
    ],
  },
  {
    heading: '3. Skill Sharing and Learning',
    bullets: [
      'Users can list skills they are willing to teach and skills they want to learn.',
      'Users should provide accurate descriptions of their skills and experience.',
      'SkillSwap helps users connect, but does not guarantee that every learning request will receive a response or match.',
      'Users are responsible for arranging and participating in their learning sessions.',
    ],
  },
  {
    heading: '4. User Responsibilities',
    paragraphs: ['All users must:'],
    bullets: [
      'Treat other members with respect.',
      'Communicate politely and professionally.',
      'Share genuine and appropriate learning information.',
      "Respect other users' privacy.",
      'Avoid harassment, bullying, discrimination, spam, and abusive behaviour.',
      'Avoid sharing misleading, harmful, or illegal content.',
    ],
  },
  {
    heading: '5. Messaging and Learning Sessions',
    bullets: [
      'Users must communicate respectfully through the platform.',
      'Do not share sensitive personal information unnecessarily.',
      'Users are responsible for verifying external meeting links before joining.',
      "Do not record or distribute another person's session without their permission.",
    ],
  },
  {
    heading: '6. Prohibited Activities',
    paragraphs: ['Users must not:'],
    bullets: [
      'Use SkillSwap for fraudulent or illegal activities.',
      "Attempt to access another user's account.",
      'Upload malicious files or harmful links.',
      'Misuse personal information obtained through the platform.',
      'Harass, threaten, or exploit other members.',
      'Misrepresent qualifications, experience, or abilities.',
    ],
  },
  {
    heading: '7. User Content',
    paragraphs: [
      'You retain ownership of the content you create and share. By submitting content to SkillSwap, you allow the platform to display and use it as necessary to operate the service, such as displaying your profile, skills, and learning materials to other users.',
      'You must have the necessary rights to share any content you upload.',
    ],
  },
  {
    heading: '8. Account Suspension and Termination',
    paragraphs: [
      'SkillSwap may restrict, suspend, or terminate accounts that violate these terms, misuse the platform, or create safety concerns.',
      'Users may request account deletion through the available account settings or support channels.',
    ],
  },
  {
    heading: '9. Platform Availability',
    paragraphs: [
      'We aim to keep SkillSwap available and functional. However, uninterrupted service cannot be guaranteed. Features may be updated, modified, or temporarily unavailable for maintenance.',
    ],
  },
  {
    heading: '10. Disclaimer',
    paragraphs: [
      "SkillSwap provides a platform for connecting learners and skill sharers. We do not guarantee the accuracy of every user's claims, the quality of lessons, learning outcomes, or the behaviour of individual members.",
      'Users participate in skill exchanges at their own discretion.',
    ],
  },
  {
    heading: '11. Changes to These Terms',
    paragraphs: [
      'We may update these Terms & Conditions when necessary. Updated terms will be published on this page with a revised date.',
    ],
  },
  {
    heading: '12. Contact Us',
    paragraphs: ['For questions or concerns about these terms, contact:'],
    contactEmail: 'hamk.official7@gmail.com',
  },
]

export default function TermsPage() {
  return (
    <LegalLayout
      activeTab="terms"
      title="SkillSwap – Terms & Conditions"
      lastUpdated="December 3, 2026"
      intro={[
        'Welcome to SkillSwap! SkillSwap is a peer-to-peer learning platform where users can share their knowledge, teach skills, and learn new skills from other members.',
        'By creating an account or using SkillSwap, you agree to the following Terms & Conditions.',
      ]}
      sections={TERMS_SECTIONS}
    />
  )
}
