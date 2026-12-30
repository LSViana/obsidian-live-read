export interface LiveReadSettings {
	enabled: boolean;
	showStatusBar: boolean;
}

export const DEFAULT_SETTINGS: LiveReadSettings = {
	enabled: false,
	showStatusBar: true,
};

export function mergeSettings(
	data: Partial<LiveReadSettings> | null | undefined,
): LiveReadSettings {
	return {
		enabled: typeof data?.enabled === 'boolean' ? data.enabled : DEFAULT_SETTINGS.enabled,
		showStatusBar:
			typeof data?.showStatusBar === 'boolean'
				? data.showStatusBar
				: DEFAULT_SETTINGS.showStatusBar,
	};
}
