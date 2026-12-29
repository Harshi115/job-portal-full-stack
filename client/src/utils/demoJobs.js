// Fictional portfolio data only — never sent to the production API.
const fixture = [
    ['frontend', 'Frontend Developer', 'Pixel Grove Studio', 'Programming', 'Bangalore', 'Hybrid', 'Intermediate', '₹8–12 LPA', 'Build accessible, responsive React experiences and collaborate with product designers.', ['React', 'TypeScript', 'CSS']],
    ['fullstack', 'Full Stack Engineer', 'Orbit Foundry', 'Programming', 'Remote', 'Remote', 'Intermediate', '₹10–16 LPA', 'Build modern web products from API to interface. Work with Node.js, React and database-backed services.', ['React', 'Node.js', 'MongoDB']],
    ['analyst', 'Data Analyst', 'Clearview Labs', 'Data Science', 'Hyderabad', 'Hybrid', 'Entry level', '₹5–8 LPA', 'Turn datasets into actionable reports and clear visualizations. Collaborate with business teams.', ['SQL', 'Python', 'Dashboards']],
    ['designer', 'UI/UX Designer', 'Moss & Metric', 'Designing', 'Mumbai', 'On-site', 'Entry level', '₹6–9 LPA', 'Design intuitive product journeys, prototype features and run usability studies.', ['Figma', 'Prototyping', 'Research']],
    ['backend', 'Backend Developer', 'Northstar Works', 'Programming', 'Chennai', 'Hybrid', 'Intermediate', '₹9–14 LPA', 'Develop reliable REST services, data models and integrations with automated tests.', ['Express', 'PostgreSQL', 'REST']],
    ['security', 'Security Analyst', 'Cedar Shield', 'Cybersecurity', 'Remote', 'Remote', 'Entry level', '₹6–10 LPA', 'Review security events, document findings and support vulnerability management.', ['Networking', 'Linux', 'Security']],
    ['product', 'Product Associate', 'Juniper Collective', 'Management', 'Bangalore', 'On-site', 'Entry level', '₹6–9 LPA', 'Support product discovery, requirements and user research for a growing digital platform.', ['Research', 'Analytics', 'Product']],
    ['marketing', 'Digital Marketing Specialist', 'Bloomline Creative', 'Marketing', 'Mumbai', 'Hybrid', 'Intermediate', '₹7–10 LPA', 'Plan campaigns, analyze their performance and experiment with creative channels.', ['SEO', 'Analytics', 'Content']]
];
export const demoJobs = fixture.map(([id,title,company,category,location,mode,level,salary,description,skills]) => ({ id,title,company,category,location,mode,level,salary,description,skills }));
export function filterDemoJobs(jobs, { query = '', location = '', category = '', mode = '', savedOnly = false, saved = [] } = {}) {
    const search = query.trim().toLowerCase();
    return jobs.filter(job => (!search || [job.title,job.company,job.category,...job.skills].some(value => value.toLowerCase().includes(search)))
        && (!location || job.location === location) && (!category || job.category === category) && (!mode || job.mode === mode)
        && (!savedOnly || saved.includes(job.id)));
}
export function readDemoState(storage) {
    try {
        const data = JSON.parse(storage.getItem('job-portal-demo-v1') || '{}');
        const ids = new Set(demoJobs.map(job => job.id));
        return { saved: Array.isArray(data.saved) ? [...new Set(data.saved.filter(id => ids.has(id)))] : [],
            applied: Array.isArray(data.applied) ? [...new Set(data.applied.filter(id => ids.has(id)))] : [] };
    } catch { return { saved: [], applied: [] }; }
}
