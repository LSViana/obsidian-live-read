import { Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { Menu, Notice, Plugin } from 'obsidian';
import { wrapEditorCommands, wrapStyleCommands } from './command-wrap';
import { applyLinkEdit, linkContext, liveReadExtension, toggleStyleAtCursor } from './extension';
import { LanguageModal } from './language-modal';
import { CALLOUT_TYPES, calloutIcon, calloutTitlePlaceholder } from './callouts';
import { LinkModal } from './link-modal';
import { DEFAULT_SETTINGS, LiveReadSettings, mergeSettings } from './settings';
import { LiveReadSettingTab } from './settings-tab';

export default class LiveReadPlugin extends Plugin {
	settings: LiveReadSettings = { ...DEFAULT_SETTINGS };

	// Obsidian keeps a reference to this array. We change its contents and
	// call updateOptions() so open editors pick up the change.
	private editorExtensions: Extension[] = [];
	private statusBarEl: HTMLElement | null = null;

	async onload() {
		await this.loadSettings();

		this.registerEditorExtension(this.editorExtensions);

		this.addCommand({
			id: 'toggle',
			name: 'Toggle Live Read',
			hotkeys: [{ modifiers: ['Mod', 'Shift'], key: 'l' }],
			callback: () => this.setEnabled(!this.settings.enabled),
		});

		this.addSettingTab(new LiveReadSettingTab(this.app, this));

		this.applyState();

		// Ctrl+B, Ctrl+I and the other style toggles: Live Read behavior with
		// no selection, Obsidian's own behavior otherwise.
		this.register(
			wrapStyleCommands(this.app, (editor, kind) => {
				const view = this.liveView(editor);
				return view !== null && toggleStyleAtCursor(view, kind);
			}),
		);

		// Ctrl+K opens the link popup while Live Read is on.
		this.register(
			wrapEditorCommands(this.app, {
				'editor:insert-link': (editor) => this.openLinkPopup(editor, false),
			}),
		);

		this.addCommand({
			id: 'edit-link',
			name: 'Edit link',
			editorCheckCallback: (checking, editor) => this.openLinkPopup(editor, checking),
		});
	}

	/** The CodeMirror view of an Obsidian editor, when Live Read is on. */
	private liveView(editor: unknown): EditorView | null {
		if (!this.settings.enabled) return null;
		const view = (editor as { cm?: unknown } | null)?.cm;
		return view instanceof EditorView ? view : null;
	}

	/** Opens the link popup. Returns false when Obsidian should handle it. */
	private openLinkPopup(editor: unknown, checking: boolean): boolean {
		const view = this.liveView(editor);
		const ctx = view && linkContext(view);
		if (!view || !ctx) return false;
		if (checking) return true;
		new LinkModal(
			this.app,
			{
				editing: ctx.link !== null,
				text: ctx.text,
				target: ctx.target,
				sourcePath: this.app.workspace.getActiveFile()?.path ?? '',
			},
			(text, target, kind) => {
				if (!applyLinkEdit(view, ctx, text, target, kind)) view.focus();
			},
			() => view.focus(),
		).open();
		return true;
	}

	onunload() {
		this.statusBarEl?.remove();
		this.statusBarEl = null;
	}

	async setEnabled(enabled: boolean) {
		this.settings.enabled = enabled;
		await this.saveSettings();
		this.applyState();
		new Notice(`Live Read ${enabled ? 'on' : 'off'}`);
	}

	async setShowStatusBar(show: boolean) {
		this.settings.showStatusBar = show;
		await this.saveSettings();
		this.updateStatusBar();
	}

	private applyState() {
		this.editorExtensions.length = 0;
		if (this.settings.enabled) {
			this.editorExtensions.push(...this.buildExtensions());
		}
		this.app.workspace.updateOptions();
		this.updateStatusBar();
	}

	private buildExtensions(): Extension[] {
		return liveReadExtension({
			pickLanguage: (current, apply) => new LanguageModal(this.app, current, apply).open(),
			pickCalloutType: (current, apply, anchor) => {
				const menu = new Menu();
				for (const type of CALLOUT_TYPES) {
					menu.addItem((item) =>
						item
							.setTitle(calloutTitlePlaceholder(type))
							.setIcon(calloutIcon(type))
							.setChecked(type === current.toLowerCase())
							.onClick(() => apply(type)),
					);
				}
				const rect = anchor.getBoundingClientRect();
				menu.showAtPosition({ x: rect.left, y: rect.bottom });
			},
		});
	}

	private updateStatusBar() {
		if (!this.settings.showStatusBar) {
			this.statusBarEl?.remove();
			this.statusBarEl = null;
			return;
		}

		if (!this.statusBarEl) {
			this.statusBarEl = this.addStatusBarItem();
			this.statusBarEl.addClass('mod-clickable');
			this.statusBarEl.addEventListener('click', () => {
				void this.setEnabled(!this.settings.enabled);
			});
		}

		const on = this.settings.enabled;
		this.statusBarEl.setText(`Live Read: ${on ? 'on' : 'off'}`);
		this.statusBarEl.setAttr('aria-label', 'Click to toggle Live Read');
	}

	async loadSettings() {
		this.settings = mergeSettings(await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
