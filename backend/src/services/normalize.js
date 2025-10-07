import crypto from 'crypto';

export function normalizeJob(raw) {
  const title = (raw.title || '').trim();
  const company = (raw.company || '').trim();
  const location = raw.location || '';
  const url = raw.url;
  const source = raw.source;
  const description = raw.description || '';
  const employmentType = raw.employmentType || undefined;
  const postedAt = raw.postedAt ? new Date(raw.postedAt) : undefined;
  const skills = Array.isArray(raw.skills) ? raw.skills.map((s) => s.toLowerCase()) : [];
  const remote = Boolean(raw.remote);
  const externalId = raw.externalId || url;

  const hash = crypto
    .createHash('sha256')
    .update([title.toLowerCase(), company.toLowerCase(), location.toLowerCase(), source, externalId].join('|'))
    .digest('hex');

  return {
    title,
    company,
    location,
    description,
    url,
    source,
    employmentType,
    postedAt,
    skills,
    remote,
    externalId,
    normalizedHash: hash,
  };
}

