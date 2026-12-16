import { cases, categories } from '../cases';

export function GET() {
  return Response.json({
    version: 1,
    revision: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
    total: cases.length,
    categories,
    result: { selector: '[data-case-result]', successValue: 'passed', textField: 'expected' },
    cases,
  });
}
