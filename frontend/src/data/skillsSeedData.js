export const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Database',
  'Tools and Platforms',
  'Programming Language',
  'Frontend',
  'Backend',
  'DevOps & Cloud',
  'Data Science & ML',
  'CS Fundamentals',
  'Tools & Platforms',
  'Other',
]

export const SKILL_PROFICIENCY_LEVELS = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
]

function timestampDaysAgo(daysAgo) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString()
}

/**
 * Sample preview skills persisted only in browser localStorage.
 * Proficiency levels represent self-assessed comfort, not measured exam scores.
 */
export function createInitialSampleSkills() {
  return [
    {
      id: 'sample-skill-1',
      name: 'Python',
      category: 'Programming Languages',
      proficiency: 'Advanced',
      createdAt: timestampDaysAgo(60),
      updatedAt: timestampDaysAgo(10),
      isSample: true,
    },
    {
      id: 'sample-skill-2',
      name: 'JavaScript (ES6+)',
      category: 'Programming Languages',
      proficiency: 'Advanced',
      createdAt: timestampDaysAgo(58),
      updatedAt: timestampDaysAgo(8),
      isSample: true,
    },
    {
      id: 'sample-skill-3',
      name: 'C++',
      category: 'Programming Languages',
      proficiency: 'Intermediate',
      createdAt: timestampDaysAgo(50),
      updatedAt: timestampDaysAgo(14),
      isSample: true,
    },
    {
      id: 'sample-skill-4',
      name: 'React.js',
      category: 'Frontend Development',
      proficiency: 'Advanced',
      createdAt: timestampDaysAgo(45),
      updatedAt: timestampDaysAgo(4),
      isSample: true,
    },
    {
      id: 'sample-skill-5',
      name: 'Tailwind CSS',
      category: 'Frontend Development',
      proficiency: 'Intermediate',
      createdAt: timestampDaysAgo(40),
      updatedAt: timestampDaysAgo(5),
      isSample: true,
    },
    {
      id: 'sample-skill-6',
      name: 'Flask',
      category: 'Backend Development',
      proficiency: 'Intermediate',
      createdAt: timestampDaysAgo(35),
      updatedAt: timestampDaysAgo(6),
      isSample: true,
    },
    {
      id: 'sample-skill-7',
      name: 'REST API Design',
      category: 'Backend Development',
      proficiency: 'Intermediate',
      createdAt: timestampDaysAgo(30),
      updatedAt: timestampDaysAgo(9),
      isSample: true,
    },
    {
      id: 'sample-skill-8',
      name: 'MySQL',
      category: 'Database',
      proficiency: 'Intermediate',
      createdAt: timestampDaysAgo(28),
      updatedAt: timestampDaysAgo(7),
      isSample: true,
    },
    {
      id: 'sample-skill-9',
      name: 'Redis',
      category: 'Database',
      proficiency: 'Beginner',
      createdAt: timestampDaysAgo(20),
      updatedAt: timestampDaysAgo(12),
      isSample: true,
    },
    {
      id: 'sample-skill-10',
      name: 'Git & GitHub',
      category: 'Tools and Platforms',
      proficiency: 'Advanced',
      createdAt: timestampDaysAgo(65),
      updatedAt: timestampDaysAgo(3),
      isSample: true,
    },
    {
      id: 'sample-skill-11',
      name: 'Docker',
      category: 'Tools and Platforms',
      proficiency: 'Beginner',
      createdAt: timestampDaysAgo(15),
      updatedAt: timestampDaysAgo(15),
      isSample: true,
    },
    {
      id: 'sample-skill-12',
      name: 'System Design Basics',
      category: 'Other',
      proficiency: 'Beginner',
      createdAt: timestampDaysAgo(11),
      updatedAt: timestampDaysAgo(11),
      isSample: true,
    },
  ]
}
