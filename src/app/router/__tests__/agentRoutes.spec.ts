import { initRouter } from '../index';

describe('agent card routes', () => {
	let router: Awaited<ReturnType<typeof initRouter>>;

	beforeAll(async () => {
		router = await initRouter();
	});

	it.each([
		'/agents/1/skills',
		'/agents/1/skills/7',
		'/agents/1/skills/new',
		'/agents/12/screenshots',
	])('matches %s', (path) => {
		expect(router.resolve(path).name).not.toBe('not-found');
	});

	it.each([
		'/agents/1%2F2/skills',
		'/agents/abc/general',
		'/agents/1/skills/1%2F2',
	])('does not match %s', (path) => {
		expect(router.resolve(path).name).toBe('not-found');
	});
});
