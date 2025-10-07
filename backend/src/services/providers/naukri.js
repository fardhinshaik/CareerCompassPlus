import axios from 'axios';

export async function fetchNaukri({ query, location, page = 1 }) {
  const rapidKey = process.env.RAPIDAPI_KEY;
  if (!rapidKey) throw new Error('RAPIDAPI_KEY not set');
  const options = {
    method: 'GET',
    url: 'https://naukri-jobs-api.p.rapidapi.com/jobs/search',
    params: { q: query, l: location, page },
    headers: {
      'x-rapidapi-key': rapidKey,
      'x-rapidapi-host': 'naukri-jobs-api.p.rapidapi.com',
    },
    timeout: 20000,
  };
  const { data } = await axios.request(options);
  const list = data?.data || [];
  return list.map((j) => ({
    title: j.title,
    company: j.companyName,
    location: (j.location || []).join(', '),
    description: j.jobDescription,
    url: j.jdURL,
    source: 'Naukri',
    postedAt: j.createdDate ? new Date(j.createdDate) : undefined,
    skills: j.tags || [],
    externalId: String(j.jobId || j.id || j.jdURL),
    employmentType: j.employmentType,
  }));
}

