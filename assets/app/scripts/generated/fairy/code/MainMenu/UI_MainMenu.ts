/** This is an automatically generated class by FairyGUI. Please do not modify it. **/

import * as fgui from 'fairygui-cc';

export default class UI_MainMenu extends fgui.GComponent {

	public m_startBtn!: fgui.GButton;
	public static URL:string = "ui://0f94ks39ns2v2";

	public static createInstance():UI_MainMenu {
		return <UI_MainMenu>(fgui.UIPackage.createObject("MainMenu", "MainMenu"));
	}

	protected onConstruct():void {
		this.m_startBtn = <fgui.GButton>(this.getChildAt(0));
	}
}
