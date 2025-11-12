export interface LocationSuggestion {
  display: string;
  city: string;
  state?: string;
  country: string;
}

export interface AutoCompletionService {
  getCompanySuggestions(query: string): Promise<string[]>;
  getJobTitleSuggestions(query: string, industry?: string): Promise<string[]>;
  getSkillSuggestions(query: string, category?: string): Promise<string[]>;
  getLocationSuggestions(query: string): Promise<LocationSuggestion[]>;
  getIndustrySuggestions(query: string): Promise<string[]>;
  getAchievementSuggestions(role: string, industry?: string): Promise<string[]>;
}

// Common companies database
const COMMON_COMPANIES = [
  'Google', 'Microsoft', 'Apple', 'Amazon', 'Meta', 'Netflix', 'Tesla', 'Uber', 'Airbnb',
  'Spotify', 'Adobe', 'Salesforce', 'Oracle', 'IBM', 'Intel', 'NVIDIA', 'PayPal', 'Square',
  'Stripe', 'Shopify', 'Zoom', 'Slack', 'Atlassian', 'GitHub', 'GitLab', 'Figma', 'Canva',
  'Dropbox', 'Box', 'Twilio', 'SendGrid', 'Mailchimp', 'HubSpot', 'Zendesk', 'Intercom',
  'Coinbase', 'Robinhood', 'Palantir', 'Snowflake', 'Databricks', 'MongoDB', 'Redis',
  'Elastic', 'Splunk', 'New Relic', 'Datadog', 'PagerDuty', 'Okta', 'Auth0', 'Twitch',
  'Discord', 'Reddit', 'Twitter', 'LinkedIn', 'Pinterest', 'Snapchat', 'TikTok', 'YouTube',
  'Goldman Sachs', 'JPMorgan Chase', 'Morgan Stanley', 'Bank of America', 'Wells Fargo',
  'Citigroup', 'American Express', 'Visa', 'Mastercard', 'BlackRock', 'Vanguard',
  'McKinsey & Company', 'Boston Consulting Group', 'Bain & Company', 'Deloitte', 'PwC',
  'EY', 'KPMG', 'Accenture', 'IBM Consulting', 'Capgemini'
];

// Common job titles by category
const JOB_TITLES = {
  engineering: [
    'Software Engineer', 'Senior Software Engineer', 'Staff Software Engineer', 'Principal Software Engineer',
    'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Mobile Developer',
    'DevOps Engineer', 'Site Reliability Engineer', 'Platform Engineer', 'Infrastructure Engineer',
    'Data Engineer', 'Machine Learning Engineer', 'AI Engineer', 'Research Scientist',
    'Engineering Manager', 'Technical Lead', 'Architect', 'Principal Architect',
    'QA Engineer', 'Test Engineer', 'Automation Engineer', 'Security Engineer'
  ],
  product: [
    'Product Manager', 'Senior Product Manager', 'Principal Product Manager', 'VP of Product',
    'Product Owner', 'Product Analyst', 'Product Designer', 'UX Designer', 'UI Designer',
    'UX Researcher', 'Design Manager', 'Creative Director', 'Brand Manager'
  ],
  data: [
    'Data Scientist', 'Senior Data Scientist', 'Principal Data Scientist', 'Data Analyst',
    'Business Analyst', 'Research Analyst', 'Quantitative Analyst', 'Data Engineer',
    'Analytics Engineer', 'Business Intelligence Analyst', 'Statistician'
  ],
  marketing: [
    'Marketing Manager', 'Digital Marketing Manager', 'Content Marketing Manager',
    'Social Media Manager', 'SEO Specialist', 'PPC Specialist', 'Email Marketing Specialist',
    'Brand Manager', 'Product Marketing Manager', 'Growth Marketing Manager',
    'Marketing Director', 'VP of Marketing', 'CMO'
  ],
  sales: [
    'Sales Representative', 'Account Executive', 'Senior Account Executive',
    'Sales Development Representative', 'Business Development Representative',
    'Account Manager', 'Customer Success Manager', 'Sales Manager', 'Sales Director',
    'VP of Sales', 'Chief Revenue Officer'
  ],
  finance: [
    'Financial Analyst', 'Senior Financial Analyst', 'Finance Manager', 'Controller',
    'CFO', 'Accountant', 'Senior Accountant', 'Tax Analyst', 'Investment Analyst',
    'Portfolio Manager', 'Risk Analyst', 'Compliance Officer'
  ]
};

// Technical skills by category
const SKILLS = {
  programming: [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'Swift', 'Kotlin',
    'PHP', 'Ruby', 'Scala', 'R', 'MATLAB', 'SQL', 'HTML', 'CSS', 'Sass', 'Less'
  ],
  frameworks: [
    'React', 'Angular', 'Vue.js', 'Node.js', 'Express.js', 'Django', 'Flask', 'FastAPI',
    'Spring Boot', 'Laravel', 'Ruby on Rails', 'ASP.NET', 'Next.js', 'Nuxt.js', 'Svelte'
  ],
  databases: [
    'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch', 'Cassandra', 'DynamoDB',
    'SQLite', 'Oracle', 'SQL Server', 'Neo4j', 'InfluxDB', 'CouchDB'
  ],
  cloud: [
    'AWS', 'Google Cloud Platform', 'Microsoft Azure', 'Docker', 'Kubernetes', 'Terraform',
    'CloudFormation', 'Ansible', 'Jenkins', 'GitLab CI', 'GitHub Actions', 'CircleCI'
  ],
  tools: [
    'Git', 'GitHub', 'GitLab', 'Jira', 'Confluence', 'Slack', 'Figma', 'Adobe Creative Suite',
    'Sketch', 'InVision', 'Postman', 'Insomnia', 'VS Code', 'IntelliJ IDEA', 'Vim'
  ],
  soft: [
    'Leadership', 'Team Management', 'Project Management', 'Agile', 'Scrum', 'Kanban',
    'Communication', 'Problem Solving', 'Critical Thinking', 'Analytical Skills',
    'Attention to Detail', 'Time Management', 'Adaptability', 'Creativity'
  ]
};

// Major cities and locations
const LOCATIONS = [
  { display: 'San Francisco, CA, USA', city: 'San Francisco', state: 'CA', country: 'USA' },
  { display: 'New York, NY, USA', city: 'New York', state: 'NY', country: 'USA' },
  { display: 'Los Angeles, CA, USA', city: 'Los Angeles', state: 'CA', country: 'USA' },
  { display: 'Seattle, WA, USA', city: 'Seattle', state: 'WA', country: 'USA' },
  { display: 'Austin, TX, USA', city: 'Austin', state: 'TX', country: 'USA' },
  { display: 'Boston, MA, USA', city: 'Boston', state: 'MA', country: 'USA' },
  { display: 'Chicago, IL, USA', city: 'Chicago', state: 'IL', country: 'USA' },
  { display: 'Denver, CO, USA', city: 'Denver', state: 'CO', country: 'USA' },
  { display: 'Atlanta, GA, USA', city: 'Atlanta', state: 'GA', country: 'USA' },
  { display: 'Miami, FL, USA', city: 'Miami', state: 'FL', country: 'USA' },
  { display: 'London, UK', city: 'London', country: 'UK' },
  { display: 'Berlin, Germany', city: 'Berlin', country: 'Germany' },
  { display: 'Paris, France', city: 'Paris', country: 'France' },
  { display: 'Amsterdam, Netherlands', city: 'Amsterdam', country: 'Netherlands' },
  { display: 'Toronto, ON, Canada', city: 'Toronto', state: 'ON', country: 'Canada' },
  { display: 'Vancouver, BC, Canada', city: 'Vancouver', state: 'BC', country: 'Canada' },
  { display: 'Sydney, Australia', city: 'Sydney', country: 'Australia' },
  { display: 'Melbourne, Australia', city: 'Melbourne', country: 'Australia' },
  { display: 'Singapore', city: 'Singapore', country: 'Singapore' },
  { display: 'Tokyo, Japan', city: 'Tokyo', country: 'Japan' }
];

// Industries
const INDUSTRIES = [
  'Technology', 'Software', 'Internet', 'E-commerce', 'Fintech', 'Healthcare', 'Biotech',
  'Education', 'EdTech', 'Media', 'Entertainment', 'Gaming', 'Automotive', 'Aerospace',
  'Energy', 'Renewable Energy', 'Real Estate', 'Construction', 'Manufacturing',
  'Retail', 'Fashion', 'Food & Beverage', 'Travel', 'Hospitality', 'Sports',
  'Non-profit', 'Government', 'Consulting', 'Legal', 'Accounting', 'Insurance'
];

// Achievement templates by role
const ACHIEVEMENT_TEMPLATES = {
  'Software Engineer': [
    'Developed and maintained web applications serving X users',
    'Improved application performance by X% through optimization',
    'Reduced bug reports by X% through comprehensive testing',
    'Implemented new features that increased user engagement by X%',
    'Collaborated with cross-functional teams to deliver projects on time'
  ],
  'Product Manager': [
    'Led product development for features used by X users',
    'Increased user retention by X% through data-driven improvements',
    'Managed product roadmap and prioritized features based on user feedback',
    'Coordinated with engineering and design teams to deliver X releases',
    'Conducted user research and A/B tests to validate product decisions'
  ],
  'Data Scientist': [
    'Built machine learning models that improved accuracy by X%',
    'Analyzed large datasets to identify trends and insights',
    'Developed predictive models that increased revenue by X%',
    'Created dashboards and reports for stakeholder decision-making',
    'Collaborated with engineering teams to deploy models in production'
  ],
  'Marketing Manager': [
    'Increased brand awareness by X% through targeted campaigns',
    'Generated X leads through digital marketing initiatives',
    'Improved conversion rates by X% through A/B testing',
    'Managed marketing budget of $X and achieved ROI of X%',
    'Developed content strategy that increased engagement by X%'
  ]
};

class AutoCompletionServiceImpl implements AutoCompletionService {
  private cache = new Map<string, any>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  private getCacheKey(method: string, ...args: any[]): string {
    return `${method}:${JSON.stringify(args)}`;
  }

  private getFromCache<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }
    return null;
  }

  private setCache<T>(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private filterSuggestions(items: string[], query: string, limit = 10): string[] {
    if (!query.trim()) return items.slice(0, limit);
    
    const lowerQuery = query.toLowerCase();
    const filtered = items.filter(item => 
      item.toLowerCase().includes(lowerQuery)
    );
    
    // Sort by relevance (starts with query first, then contains)
    filtered.sort((a, b) => {
      const aLower = a.toLowerCase();
      const bLower = b.toLowerCase();
      const aStarts = aLower.startsWith(lowerQuery);
      const bStarts = bLower.startsWith(lowerQuery);
      
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;
      return a.localeCompare(b);
    });
    
    return filtered.slice(0, limit);
  }

  async getCompanySuggestions(query: string): Promise<string[]> {
    const cacheKey = this.getCacheKey('companies', query);
    const cached = this.getFromCache<string[]>(cacheKey);
    if (cached) return cached;

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const suggestions = this.filterSuggestions(COMMON_COMPANIES, query);
    this.setCache(cacheKey, suggestions);
    return suggestions;
  }

  async getJobTitleSuggestions(query: string, industry?: string): Promise<string[]> {
    const cacheKey = this.getCacheKey('jobTitles', query, industry);
    const cached = this.getFromCache<string[]>(cacheKey);
    if (cached) return cached;

    await new Promise(resolve => setTimeout(resolve, 100));
    
    let allTitles: string[] = [];
    
    if (industry) {
      // Try to match industry to job title categories
      const industryLower = industry.toLowerCase();
      if (industryLower.includes('tech') || industryLower.includes('software')) {
        allTitles = [...JOB_TITLES.engineering, ...JOB_TITLES.product];
      } else if (industryLower.includes('data') || industryLower.includes('analytics')) {
        allTitles = JOB_TITLES.data;
      } else if (industryLower.includes('marketing')) {
        allTitles = JOB_TITLES.marketing;
      } else if (industryLower.includes('sales')) {
        allTitles = JOB_TITLES.sales;
      } else if (industryLower.includes('finance')) {
        allTitles = JOB_TITLES.finance;
      } else {
        allTitles = Object.values(JOB_TITLES).flat();
      }
    } else {
      allTitles = Object.values(JOB_TITLES).flat();
    }
    
    const suggestions = this.filterSuggestions(allTitles, query);
    this.setCache(cacheKey, suggestions);
    return suggestions;
  }

  async getSkillSuggestions(query: string, category?: string): Promise<string[]> {
    const cacheKey = this.getCacheKey('skills', query, category);
    const cached = this.getFromCache<string[]>(cacheKey);
    if (cached) return cached;

    await new Promise(resolve => setTimeout(resolve, 100));
    
    let skillList: string[] = [];
    
    if (category) {
      const categoryLower = category.toLowerCase();
      if (categoryLower.includes('programming') || categoryLower.includes('language')) {
        skillList = SKILLS.programming;
      } else if (categoryLower.includes('framework') || categoryLower.includes('library')) {
        skillList = SKILLS.frameworks;
      } else if (categoryLower.includes('database') || categoryLower.includes('db')) {
        skillList = SKILLS.databases;
      } else if (categoryLower.includes('cloud') || categoryLower.includes('devops')) {
        skillList = SKILLS.cloud;
      } else if (categoryLower.includes('tool')) {
        skillList = SKILLS.tools;
      } else if (categoryLower.includes('soft') || categoryLower.includes('management')) {
        skillList = SKILLS.soft;
      } else {
        skillList = Object.values(SKILLS).flat();
      }
    } else {
      skillList = Object.values(SKILLS).flat();
    }
    
    const suggestions = this.filterSuggestions(skillList, query);
    this.setCache(cacheKey, suggestions);
    return suggestions;
  }

  async getLocationSuggestions(query: string): Promise<LocationSuggestion[]> {
    const cacheKey = this.getCacheKey('locations', query);
    const cached = this.getFromCache<LocationSuggestion[]>(cacheKey);
    if (cached) return cached;

    await new Promise(resolve => setTimeout(resolve, 100));
    
    if (!query.trim()) {
      const suggestions = LOCATIONS.slice(0, 10);
      this.setCache(cacheKey, suggestions);
      return suggestions;
    }
    
    const lowerQuery = query.toLowerCase();
    const filtered = LOCATIONS.filter(location => 
      location.display.toLowerCase().includes(lowerQuery) ||
      location.city.toLowerCase().includes(lowerQuery) ||
      (location.state && location.state.toLowerCase().includes(lowerQuery)) ||
      location.country.toLowerCase().includes(lowerQuery)
    );
    
    // Sort by relevance
    filtered.sort((a, b) => {
      const aDisplay = a.display.toLowerCase();
      const bDisplay = b.display.toLowerCase();
      const aStarts = aDisplay.startsWith(lowerQuery);
      const bStarts = bDisplay.startsWith(lowerQuery);
      
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;
      return a.display.localeCompare(b.display);
    });
    
    const suggestions = filtered.slice(0, 10);
    this.setCache(cacheKey, suggestions);
    return suggestions;
  }

  async getIndustrySuggestions(query: string): Promise<string[]> {
    const cacheKey = this.getCacheKey('industries', query);
    const cached = this.getFromCache<string[]>(cacheKey);
    if (cached) return cached;

    await new Promise(resolve => setTimeout(resolve, 100));
    
    const suggestions = this.filterSuggestions(INDUSTRIES, query);
    this.setCache(cacheKey, suggestions);
    return suggestions;
  }

  async getAchievementSuggestions(role: string, industry?: string): Promise<string[]> {
    const cacheKey = this.getCacheKey('achievements', role, industry);
    const cached = this.getFromCache<string[]>(cacheKey);
    if (cached) return cached;

    await new Promise(resolve => setTimeout(resolve, 150));
    
    // Find matching templates based on role
    const roleLower = role.toLowerCase();
    let templates: string[] = [];
    
    for (const [templateRole, achievements] of Object.entries(ACHIEVEMENT_TEMPLATES)) {
      if (roleLower.includes(templateRole.toLowerCase()) || 
          templateRole.toLowerCase().includes(roleLower)) {
        templates = achievements;
        break;
      }
    }
    
    // If no specific match, use generic templates
    if (templates.length === 0) {
      templates = [
        'Achieved X% improvement in key performance metrics',
        'Led team of X members to deliver project ahead of schedule',
        'Increased efficiency by X% through process optimization',
        'Collaborated with stakeholders to implement strategic initiatives',
        'Managed budget of $X and delivered results within constraints'
      ];
    }
    
    this.setCache(cacheKey, templates);
    return templates;
  }
}

// Export singleton instance
export const autoCompletionService = new AutoCompletionServiceImpl();