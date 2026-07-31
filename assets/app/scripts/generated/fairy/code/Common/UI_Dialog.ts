/** This is an automatically generated class by FairyGUI. Please do not modify it. **/

import * as fgui from 'fairygui-cc';

import UI_title from "./UI_title";

export default class UI_Dialog extends fgui.GComponent {

	public m_bg!: fgui.GLoader;
	public m_text!: fgui.GRichTextField;
	public m_Confirm!: fgui.GButton;
	public m_Cancel!: fgui.GButton;
	public m_title!: UI_title;
	public static URL:string = "ui://132qvucatdk10";

	public static createInstance():UI_Dialog {
		return <UI_Dialog>(fgui.UIPackage.createObject("Common", "Dialog"));
	}

	protected onConstruct():void {
		this.m_bg = <fgui.GLoader>(this.getChildAt(0));
		this.m_text = <fgui.GRichTextField>(this.getChildAt(1));
		this.m_Confirm = <fgui.GButton>(this.getChildAt(2));
		this.m_Cancel = <fgui.GButton>(this.getChildAt(3));
		this.m_title = <UI_title>(this.getChildAt(4));
	}
}
