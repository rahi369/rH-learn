import { AiAssistantConfig, DeveloperProfileConfig } from '../types';

export const AUTHORIZED_FOUNDER_NAME = 'Md. Humaun Husen Rahi';
export const PLATFORM_TAGLINE = 'Learn Today. Lead Tomorrow.';

export const DEFAULT_DEVELOPER_PROFILE: DeveloperProfileConfig = {
  developerName: 'Md. Humaun Husen Rahi',
  roleTitleBn: 'RH Learn-এর প্রতিষ্ঠাতা ও ডেভেলপার',
  roleTitleEn: 'Founder & Developer of RH Learn',
  platformName: 'RH Learn',
  tagline: 'Learn Today. Lead Tomorrow.',
  shortBioBn:
    'Md. Humaun Husen Rahi বাংলাদেশের ৬ষ্ঠ–১২শ শ্রেণির শিক্ষার্থীদের জন্য মানসম্মত, সহজলভ্য ও প্রযুক্তিনির্ভর ডিজিটাল শিক্ষা প্ল্যাটফর্ম RH Learn তৈরি করেছেন।',
  shortBioEn:
    'Md. Humaun Husen Rahi designed and developed RH Learn to provide structured, accessible, and free digital education tools for Class 6–12 students in Bangladesh.',
  missionBn:
    'বাংলাদেশের প্রতিটি শিক্ষার্থী যেন কোনো বাধ্যতামূলক সাবস্ক্রিপশন ছাড়াই NCTB পাঠ্যক্রম, অধ্যায়ভিত্তিক অনুশীলন, মক টেস্ট ও AI শিক্ষা সহায়তা ব্যবহার করতে পারে।',
  missionEn:
    'To ensure every student in Bangladesh can access structured NCTB curriculum study, interactive practice, mock exams, and AI learning assistance freely.',
  visionBn:
    'প্রযুক্তি ও সুশৃঙ্খল শিক্ষাব্যবস্থার সমন্বয়ে এমন একটি নির্ভরযোগ্য লার্নিং প্ল্যাটফর্ম গড়ে তোলা যা শিক্ষার্থীদের আত্মবিশ্বাসী ভবিষ্যৎ গঠনে সাহায্য করবে।',
  visionEn:
    'To build a trustworthy, technology-driven educational platform that empowers students to learn today and lead tomorrow.',
  publicContactNoteBn:
    'প্ল্যাটফর্ম বিষয়ক যেকোনো সহায়তা বা পরামর্শের জন্য RH Learn-এর সাপোর্ট হেল্পডেস্ক ব্যবহার করুন।',
  publicContactNoteEn:
    'For platform support or feedback, please use the official RH Learn Support Helpdesk.',
};

export const DEFAULT_AI_ASSISTANT_CONFIG: AiAssistantConfig = {
  enabled: true,
  assistantTitleBn: 'RH Learn AI টিউটর',
  assistantTitleEn: 'RH Learn AI Tutor',
  allowDeveloperBioResponses: true,
  strictPrivacyMode: true,
  customSystemNotes: '',
};
