import axios from 'axios';

export async function fetchIndeed({ query, location, page = 1 }) {
  // Indeed can be fetched via SerpAPI as well (google_jobs) but we try a basic feed
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) throw new Error('SERPAPI_KEY not set');
  const params = {
    engine: 'google_jobs',
    q: `${query} site:indeed.com`,
    location,
    api_key: apiKey,
    start: (page - 1) * 10,
  };
  const { data } = await axios.get('https://serpapi.com/search.json', { params, timeout: 20000 });
  const results = data.jobs_results || [];
  return results.map((r) => ({
    title: r.title,
    company: r.company_name,
    location: r.location,
    description: r.description,
    url: r.apply_link || r.job_id_link || r.link,
    source: 'Indeed',
    postedAt: r.detected_extensions?.posted_at ? new Date(r.detected_extensions.posted_at) : undefined,
    skills: [],
    externalId: r.job_id || r.cid || r.link,
    employmentType: r.detected_extensions?.schedule_type,
  }));
}

