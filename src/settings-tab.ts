import { App, PluginSettingTab, Setting } from 'obsidian';
import type LiveReadPlugin from './main';

export class LiveReadSettingTab extends PluginSettingTab {
	plugin: LiveReadPlugin;

	constructor(app: App, plugin: LiveReadPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName('Show status bar indicator')
			.setDesc('Show the Live Read on/off indicator in the status bar.')
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.showStatusBar)
					.onChange(async (value) => {
						await this.plugin.setShowStatusBar(value);
					}),
			);
	}
}
