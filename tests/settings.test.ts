import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, mergeSettings } from '../src/settings.ts';

test('defaults enable the status bar indicator and start Live Read off', () => {
	assert.deepEqual(DEFAULT_SETTINGS, {
		enabled: false,
		showStatusBar: true,
	});
});

test('mergeSettings handles empty or legacy data', () => {
	assert.deepEqual(mergeSettings(null), DEFAULT_SETTINGS);
	assert.deepEqual(mergeSettings(undefined), DEFAULT_SETTINGS);
	assert.deepEqual(mergeSettings({ enabled: true }), {
		enabled: true,
		showStatusBar: true,
	});
});

test('mergeSettings preserves explicit showStatusBar setting', () => {
	assert.deepEqual(mergeSettings({ enabled: true, showStatusBar: false }), {
		enabled: true,
		showStatusBar: false,
	});
});
