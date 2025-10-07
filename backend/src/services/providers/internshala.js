import axios from 'axios';

export async function fetchInternshala({ query, location, page = 1 }) {
  // Internshala public listing pages can be scraped via their JSON endpoints
  const params = {
    page,
    keyword: query,
    location,
  };
  const { data } = await axios.get('https://internshala.com/json/internships', { params, timeout: 20000 });
  const list = data.internships_meta || [];
  return list.map((i) => ({
    title: i.title,
    company: i.company_name,
    location: i.location_name,
    description: i.profile_name,
    url: `https://internshala.com/internship/detail/${i.seo_url}`,
    source: 'Internshala',
    postedAt: i.posted_on ? new Date(i.posted_on) : undefined,
    skills: (i.keywords || '').split(',').map((s) => s.trim()).filter(Boolean),
    externalId: String(i.id),
    employmentType: 'Internship',
    remote: i.is_vcf === '1' || i.is_remote === '1',
  }));
}

